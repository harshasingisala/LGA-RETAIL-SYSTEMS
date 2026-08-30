-- LGA RETAIL SYSTEMS — Production billing hardening
-- Run after 001_core_schema.sql.

create or replace function create_sale(
  p_cashier_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_payment_mode payment_mode,
  p_amount_paid numeric,
  p_discount numeric,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale_id uuid;
  v_invoice_no text;
  v_item jsonb;
  v_product record;
  v_qty integer;
  v_subtotal numeric := 0;
  v_gst_total numeric := 0;
  v_total numeric := 0;
begin
  if auth.uid() is null or auth.uid() <> p_cashier_id then
    raise exception 'Unauthorized cashier';
  end if;

  if not exists (select 1 from profiles where id = auth.uid() and is_active) then
    raise exception 'Cashier account is inactive';
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'A sale must contain at least one item';
  end if;

  if p_amount_paid is null or p_amount_paid < 0 then
    raise exception 'Invalid amount paid';
  end if;

  if p_discount is null or p_discount < 0 then
    raise exception 'Invalid discount';
  end if;

  -- Lock each product row and use authoritative price/GST from the database.
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Quantity must be a positive integer';
    end if;

    select id, name, unit_price, gst_rate, stock
      into v_product
      from products
     where id = (v_item->>'product_id')::uuid
       and is_active = true
     for update;

    if not found then
      raise exception 'Product not found or inactive: %', v_item->>'product_id';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Insufficient stock for "%". Available: %, requested: %', v_product.name, v_product.stock, v_qty;
    end if;

    v_subtotal := v_subtotal + v_product.unit_price * v_qty;
    v_gst_total := v_gst_total + v_product.unit_price * v_qty * v_product.gst_rate / 100;
  end loop;

  v_subtotal := round(v_subtotal, 2);
  v_gst_total := round(v_gst_total, 2);
  v_total := round(v_subtotal + v_gst_total - p_discount, 2);

  if v_total < 0 then
    raise exception 'Discount cannot exceed sale value';
  end if;

  if p_payment_mode = 'cash' and p_amount_paid < v_total then
    raise exception 'Amount paid is less than total';
  end if;

  if p_payment_mode in ('upi', 'card') and p_amount_paid <> v_total then
    raise exception 'Electronic payment must equal sale total';
  end if;

  v_invoice_no := generate_invoice_number();

  insert into sales (
    invoice_number, cashier_id, customer_name, customer_phone,
    subtotal, gst_total, discount, total_amount, amount_paid,
    payment_mode, notes
  ) values (
    v_invoice_no, p_cashier_id, p_customer_name, p_customer_phone,
    v_subtotal, v_gst_total, p_discount, v_total, p_amount_paid,
    p_payment_mode, p_notes
  ) returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;

    select id, name, unit_price, gst_rate
      into v_product
      from products
     where id = (v_item->>'product_id')::uuid;

    insert into sale_items (sale_id, product_id, product_name, quantity, unit_price, gst_rate)
    values (v_sale_id, v_product.id, v_product.name, v_qty, v_product.unit_price, v_product.gst_rate);

    update products
       set stock = stock - v_qty, updated_at = now()
     where id = v_product.id;
  end loop;

  return v_sale_id;
end;
$$;

create or replace function void_sale(p_sale_id uuid, p_reason text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale sales%rowtype;
  v_item record;
begin
  if auth.uid() is null then
    raise exception 'Unauthorized';
  end if;

  if current_user_role() not in ('admin', 'manager') then
    raise exception 'Only admin or manager can void a sale';
  end if;

  select * into v_sale from sales where id = p_sale_id for update;
  if not found then raise exception 'Sale not found'; end if;
  if v_sale.status <> 'completed' then raise exception 'Only completed sales can be voided'; end if;

  for v_item in select product_id, quantity from sale_items where sale_id = p_sale_id
  loop
    update products
       set stock = stock + v_item.quantity, updated_at = now()
     where id = v_item.product_id;
  end loop;

  update sales
     set status = 'voided', notes = coalesce(p_reason, 'Voided')
   where id = p_sale_id;

  insert into audit_log(actor_id, action, table_name, record_id, old_data, new_data)
  values (auth.uid(), 'void_sale', 'sales', p_sale_id,
          jsonb_build_object('status', 'completed'),
          jsonb_build_object('status', 'voided', 'reason', p_reason));

  return p_sale_id;
end;
$$;

revoke all on function create_sale(uuid, text, text, payment_mode, numeric, numeric, text, jsonb) from public;
grant execute on function create_sale(uuid, text, text, payment_mode, numeric, numeric, text, jsonb) to authenticated;
revoke all on function void_sale(uuid, text) from public;
grant execute on function void_sale(uuid, text) to authenticated;
