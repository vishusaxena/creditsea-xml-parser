import React from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  CreditCard,
  Lock,
  Unlock,
  TrendingUp,
  PiggyBank,
} from "lucide-react";

export default function SummaryCards({ summary }) {
  const items = [
    { label: "Total Accounts", value: summary.totalAccounts, icon: Wallet },
    {
      label: "Active Accounts",
      value: summary.activeAccounts,
      icon: CreditCard,
    },
    { label: "Closed Accounts", value: summary.closedAccounts, icon: Lock },
    { label: "Secured Amount", value: summary.securedAmount, icon: PiggyBank },
    { label: "Unsecured Amount", value: summary.unsecuredAmount, icon: Unlock },
    {
      label: "Current Balance",
      value: summary.currentBalance,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {items.map(({ label, value, icon: Icon }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition"
        >
          <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600">
            <Icon size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-lg font-semibold text-slate-800">{value ?? 0}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
