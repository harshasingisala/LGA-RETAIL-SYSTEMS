// PURPOSE: All persisted sales reads/writes.
// USAGE: Billing uses createSale; registers/reports use the read helpers.

import { supabase } from "./supabaseClient";

function indiaDayBounds(date) {
  const day = date ?? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const start = new Date(`${day}T00:00:00+05:30`);
  const next = new Date(start.getTime() + 86400000);
  return { day, startIso: start.toISOString(), nextIso: next.toISOString() };
}

export async function createSale({ cashierId, customerName, customerPhone, paymentMode, amountPaid, discount = 0, notes, items }) {
  if (!items?.length) throw new Error("A sale must have at least one item.");
  const { data, error } = await supabase.rpc("create_sale", {
    p_cashier_id: cashierId,
    p_customer_name: customerName ?? null,
    p_customer_phone: customerPhone ?? null,
    p_payment_mode: paymentMode,
    p_amount_paid: amountPaid,
    p_discount: discount,
    p_notes: notes ?? null,
    p_items: items,
  });
  if (error) throw error;
  return data;
}

export async function getSalesSummary({ date } = {}) {
  const { day, startIso, nextIso } = indiaDayBounds(date);
  const { data, error } = await supabase.from("sales").select("total_amount, gst_total, status, sale_items(quantity)").eq("status", "completed").gte("created_at", startIso).lt("created_at", nextIso);
  if (error) throw error;
  return {
    totalRevenue: data.reduce((sum, row) => sum + Number(row.total_amount), 0),
    totalGst: data.reduce((sum, row) => sum + Number(row.gst_total), 0),
    totalTransactions: data.length,
    totalUnits: data.reduce((sum, row) => sum + (row.sale_items || []).reduce((s, item) => s + Number(item.quantity), 0), 0),
    date: day,
  };
}

export async function getSalesHistory({ page = 1, pageSize = 20, startDate, endDate } = {}) {
  let query = supabase.from("sales").select(`id, invoice_number, total_amount, payment_mode, status, customer_name, created_at, profiles:cashier_id (full_name), sale_items (product_name, quantity, unit_price, line_total)`, { count: "exact" }).order("created_at", { ascending: false });
  if (startDate) query = query.gte("created_at", indiaDayBounds(startDate).startIso);
  if (endDate) query = query.lt("created_at", indiaDayBounds(endDate).nextIso);
  const from = (page - 1) * pageSize;
  const { data, error, count } = await query.range(from, from + pageSize - 1);
  if (error) throw error;
  return { sales: data || [], total: count || 0 };
}

export async function getSaleById(id) {
  const { data, error } = await supabase.from("sales").select(`*, profiles:cashier_id (full_name), sale_items (*)`).eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function voidSale(id, reason) {
  const { data, error } = await supabase.rpc("void_sale", { p_sale_id: id, p_reason: reason ?? "Voided" });
  if (error) throw error;
  return data;
}
