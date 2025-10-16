import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import SummaryCards from "../components/SummaryCards";
import ChartOverview from "../components/ChartOverview";
import AccountsTable from "../components/AccountsTable";

const fetchReportById = async (id) => {
  const { data } = await axios.get(`http://localhost:8000/reports/${id}`);
  return data.data || data;
};

export default function ReportView() {
  const { id } = useParams();

  const {
    data: report,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["report", id],
    queryFn: () => fetchReportById(id),
  });

  if (isLoading)
    return (
      <div className="flex justify-center py-20 text-slate-500">
        Loading report details...
      </div>
    );
  if (error)
    return (
      <div className="flex justify-center py-20 text-red-500">
        Error loading report.
      </div>
    );

  const basic = report.basicDetails || {};
  const summary = report.reportSummary || {};
  const accounts = report.creditAccounts || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Report Details</h2>
          <p className="text-slate-500 text-sm">
            Uploaded on {new Date(report.uploadedAt).toLocaleString()}
          </p>
        </div>
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-indigo-600 hover:underline"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>
      </div>

      {/* Basic Details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-white to-indigo-50 rounded-2xl shadow p-6 grid md:grid-cols-2 gap-6"
      >
        <div>
          <h3 className="font-semibold text-slate-800 mb-3">Basic Details</h3>
          <div className="space-y-1 text-slate-700">
            <p>
              <strong>Name:</strong> {basic.name || "N/A"}
            </p>
            <p>
              <strong>PAN:</strong> {basic.pan || "N/A"}
            </p>
            <p>
              <strong>Mobile:</strong> {basic.mobile || "N/A"}
            </p>
            <p>
              <strong>Credit Score:</strong>{" "}
              <span className="font-semibold text-indigo-600">
                {basic.creditScore || 0}
              </span>
            </p>
          </div>
        </div>

        <div className="space-y-1 text-slate-600 text-sm">
          <p>
            <strong>Report ID:</strong> {report._id}
          </p>
          <p>
            <strong>Total Accounts:</strong> {summary.totalAccounts || 0}
          </p>
          <p>
            <strong>Active Accounts:</strong> {summary.activeAccounts || 0}
          </p>
          <p>
            <strong>Closed Accounts:</strong> {summary.closedAccounts || 0}
          </p>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <SummaryCards summary={summary} />

      {/* Chart Overview */}
      <ChartOverview accounts={accounts} />

      {/* Accounts Table */}
      <AccountsTable reports={[report]} />
    </div>
  );
}
