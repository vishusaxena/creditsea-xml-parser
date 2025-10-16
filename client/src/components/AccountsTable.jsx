import { motion } from "framer-motion";
import { Building2, Hash } from "lucide-react";
import React from "react";
export default function AccountsTable({ reports }) {
  const allAccounts = reports.flatMap((r) =>
    r.creditAccounts.map((acc) => ({
      ...acc,
      reportId: r._id,
    }))
  );

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h3 className="font-semibold mb-4 text-slate-800 flex items-center gap-2">
        <Building2 size={18} /> Credit Accounts
      </h3>

      {allAccounts.length === 0 ? (
        <p className="text-center text-slate-500 py-10">
          No credit accounts found in this report.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <motion.table
            layout
            className="min-w-full text-left text-sm border border-slate-100 rounded-xl"
          >
            <thead className="bg-gradient-to-r from-indigo-50 to-violet-50">
              <tr className="text-slate-600">
                <th className="px-4 py-2">Bank</th>
                <th className="px-4 py-2">Account #</th>
                <th className="px-4 py-2">Type</th>
                <th className="px-4 py-2">Current Balance</th>
                <th className="px-4 py-2">Amount Overdue</th>
                <th className="px-4 py-2">Address</th>
              </tr>
            </thead>
            <tbody>
              {allAccounts.map((acc, i) => (
                <motion.tr
                  key={acc.reportId + "-" + i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="border-t hover:bg-indigo-50/40 transition"
                >
                  <td className="px-4 py-2 font-medium text-slate-700">
                    {acc.bank}
                  </td>
                  <td className="px-4 py-2 text-slate-600">
                    {acc.accountNumber}
                  </td>
                  <td className="px-4 py-2 text-slate-600">{acc.type}</td>
                  <td className="px-4 py-2 text-indigo-600 font-semibold">
                    ₹{acc.currentBalance?.toLocaleString() ?? 0}
                  </td>
                  <td
                    className={`px-4 py-2 font-semibold ${
                      acc.amountOverdue > 0
                        ? "text-red-500"
                        : "text-emerald-600"
                    }`}
                  >
                    ₹{acc.amountOverdue?.toLocaleString() ?? 0}
                  </td>
                  <td className="px-4 py-2 text-slate-600">{acc.address}</td>
                </motion.tr>
              ))}
            </tbody>
          </motion.table>
        </div>
      )}
    </div>
  );
}
