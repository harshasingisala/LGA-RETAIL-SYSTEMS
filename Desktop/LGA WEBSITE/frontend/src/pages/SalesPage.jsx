// PURPOSE: Live sales register backed by Supabase.
// USAGE: Rendered at `/sales` inside `AppLayout`.

import { useApi } from "../hooks/useApi";
import { getSalesHistory } from "../services/salesService";
import { formatDate, formatINR } from "../utils/formatters";

export function SalesPage() {
  const sales = useApi(() => getSalesHistory({ page: 1, pageSize: 50 }));
  const rows = sales.data?.sales || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-ink">Sales register</h1>
          <p className="text-sm text-slate-500">Persisted completed and voided transactions.</p>
        </div>
        <button type="button" onClick={() => sales.execute().catch(() => undefined)} className="rounded-md px-3 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
          Refresh
        </button>
      </div>
      {sales.error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{sales.error.message}</p>}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-100 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide text-slate-500">Invoice</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide text-slate-500">Customer</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide text-slate-500">Date</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide text-slate-500">Payment</th>
              <th className="px-4 py-3 text-left text-xs uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-4 py-3 text-right text-xs uppercase tracking-wide text-slate-500">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((sale) => (
              <tr key={sale.id}>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-ink">{sale.invoice_number}</td>
                <td className="px-4 py-3 text-slate-600">{sale.customer_name || "Walk-in"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(sale.created_at)}</td>
                <td className="px-4 py-3 uppercase text-slate-600">{sale.payment_mode}</td>
                <td className="px-4 py-3 capitalize text-slate-600">{sale.status}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-ink">{formatINR(sale.total_amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!sales.loading && rows.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No sales recorded.</p>}
      </div>
    </div>
  );
}
