// PURPOSE: Manager analytics using persisted sales data.
// USAGE: Rendered at `/analytics` inside `AppLayout`.

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardBody, CardHeader } from "../components/ui/Card";
import { useApi } from "../hooks/useApi";
import { getSalesHistory } from "../services/salesService";
import { formatINR } from "../utils/formatters";

export function AnalyticsPage() {
  const transactions = useApi(() => getSalesHistory({ page: 1, pageSize: 100 }));
  const chartData = useMemo(() => {
    const rows = (transactions.data?.sales || []).slice().reverse();
    return rows.slice(-10).map((sale) => ({
      date: new Date(sale.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      revenue: Number(sale.total_amount),
    }));
  }, [transactions.data]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Revenue trend"
          description="Last 10 persisted sales."
          action={<button type="button" onClick={() => transactions.execute().catch(() => undefined)} className="rounded-md px-3 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">Refresh</button>}
        />
        <CardBody>
          {transactions.error && <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{transactions.error.message}</p>}
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                <Tooltip formatter={(value) => formatINR(value)} />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
