// PURPOSE: Live inventory register backed by Supabase.
// USAGE: Rendered at `/inventory` inside `AppLayout`.

import { useState } from "react";
import { Badge } from "../components/ui/Badge";
import { Card, CardBody, CardHeader } from "../components/ui/Card";
import { useApi } from "../hooks/useApi";
import { getProducts } from "../services/inventoryService";
import { formatINR } from "../utils/formatters";

export function InventoryPage() {
  const [search, setSearch] = useState("");
  const inventory = useApi(() => getProducts({ search, pageSize: 100 }));
  const items = inventory.data?.items || [];

  async function refresh() {
    await inventory.execute();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Inventory register"
          description="Live product stock and inventory value."
          action={
            <button type="button" onClick={() => refresh().catch(() => undefined)} className="rounded-md px-3 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
              Refresh
            </button>
          }
        />
        <CardBody>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="mb-4 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          />
          {inventory.error && <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{inventory.error.message}</p>}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">SKU</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Item</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Stock</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Unit price</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Stock value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {items.map((item) => {
                  const isLow = Number(item.stock) <= Number(item.reorder_level);
                  return (
                    <tr key={item.id}>
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-slate-600">{item.sku}</td>
                      <td className="min-w-56 px-4 py-3">
                        <p className="font-semibold text-ink">{item.name}</p>
                        <p className="text-sm text-slate-500">{item.category}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge tone={isLow ? "amber" : "green"}>{item.stock} {item.unit}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{formatINR(item.unit_price)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-ink">{formatINR(Number(item.stock) * Number(item.unit_price))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!inventory.loading && items.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No products found.</p>}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
