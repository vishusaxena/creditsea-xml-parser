import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import React from "react";
export default function ChartOverview({ accounts }) {
  const map = new Map();
  accounts.forEach((acc) => {
    const bank = acc.bank || "Unknown Bank";
    const val = acc.currentBalance || 0;
    map.set(bank, (map.get(bank) || 0) + val);
  });

  const chartData = Array.from(map.entries()).map(([bank, totalBalance]) => ({
    bank,
    totalBalance,
  }));

  if (!chartData.length)
    return (
      <div className="bg-white rounded-2xl shadow p-6 text-center text-slate-500">
        No account data to visualize.
      </div>
    );

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h3 className="font-semibold mb-4 text-slate-800">
        Account Balances by Bank
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
          <XAxis dataKey="bank" />
          <YAxis />
          <Tooltip cursor={{ fill: "rgba(99,102,241,0.1)" }} />
          <Bar
            dataKey="totalBalance"
            fill="url(#colorIndigo)"
            radius={[6, 6, 0, 0]}
          />
          <defs>
            <linearGradient id="colorIndigo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#818cf8" stopOpacity={0.7} />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
