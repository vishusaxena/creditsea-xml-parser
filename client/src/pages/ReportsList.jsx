import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, FileText, ArrowRight, AlertCircle } from "lucide-react";

const fetchReports = async () => {
  const { data } = await axios.get("http://localhost:8000/reports");
  if (Array.isArray(data)) return data;
  if (data?.data) return data.data;
  if (data?.reports) return data.reports;
  return [];
};

export default function ReportsList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["reports"],
    queryFn: fetchReports,
  });

  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const filteredData =
    data?.filter((r) =>
      r.basicDetails?.name?.toLowerCase().includes(search.toLowerCase())
    ) || [];

  if (isLoading)
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <div className="animate-pulse text-center">
          <FileText className="mx-auto mb-3 h-10 w-10 text-indigo-400" />
          <p>Loading reports...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="flex items-center justify-center py-20 text-red-500 gap-2">
        <AlertCircle />
        Error loading reports
      </div>
    );

  return (
    <div className="bg-white rounded-2xl shadow p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">
            Uploaded Reports
          </h2>
          <p className="text-sm text-slate-500">
            {filteredData.length} total uploaded reports
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name..."
            className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      {filteredData.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <FileText className="mx-auto mb-3 h-10 w-10 text-slate-400" />
          <p>No reports found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <motion.table
            layout
            className="min-w-full text-left border border-slate-100 rounded-xl overflow-hidden"
          >
            <thead className="bg-gradient-to-r from-indigo-50 to-violet-50">
              <tr className="text-sm text-slate-600">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">PAN</th>
                <th className="px-4 py-3 font-medium">Credit Score</th>
                <th className="px-4 py-3 font-medium">Total Accounts</th>
                <th className="px-4 py-3 font-medium">Uploaded</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((r, index) => (
                <motion.tr
                  key={r._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="border-t hover:bg-indigo-50/50 transition cursor-pointer"
                  onClick={() => navigate(`/dashboard/report/${r._id}`)}
                >
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {r.basicDetails?.name || "N/A"}
                  </td>
                  <td className="px-4 py-3">{r.basicDetails?.pan || "N/A"}</td>
                  <td className="px-4 py-3 text-indigo-600 font-semibold">
                    {r.basicDetails?.creditScore || 0}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {r.reportSummary?.totalAccounts || 0}
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-sm">
                    {new Date(r.uploadedAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button className="inline-flex items-center gap-1 text-indigo-600 hover:underline">
                      View <ArrowRight size={16} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </motion.table>
        </div>
      )}
    </div>
  );
}
