// PURPOSE: All product reads from Supabase.
// USAGE: Inventory and billing screens use these helpers for live data.

import { supabase } from "./supabaseClient";

export async function getProducts({ search = "", category = "", pageSize = 50, page = 1 } = {}) {
  let query = supabase.from("products").select("*", { count: "exact" }).eq("is_active", true).order("name");
  if (search) query = query.ilike("name", `%${search}%`);
  if (category) query = query.eq("category", category);
  const from = (page - 1) * pageSize;
  const { data, error, count } = await query.range(from, from + pageSize - 1);
  if (error) throw error;
  return { items: data || [], total: count || 0 };
}

export async function getProductByBarcode(barcode) {
  const { data, error } = await supabase.from("products").select("*").eq("barcode", barcode).eq("is_active", true).single();
  if (error) throw error;
  return data;
}

export async function getProductById(id) {
  const { data, error } = await supabase.from("products").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function getLowStockItems() {
  const { data, error } = await supabase.from("products").select("*").eq("is_active", true).order("stock");
  if (error) throw error;
  return (data || []).filter((product) => Number(product.stock) <= Number(product.reorder_level));
}

export async function getProductCategories() {
  const { data, error } = await supabase.from("products").select("category").eq("is_active", true).order("category");
  if (error) throw error;
  return [...new Set((data || []).map((p) => p.category).filter(Boolean))];
}
