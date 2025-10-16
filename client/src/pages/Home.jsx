import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, BarChart3 } from "lucide-react";
import axios from "axios";

export default function Home() {
  const [showModal, setShowModal] = useState(false);
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async () => {
    if (!file) return alert("Please select a file first!");
    const formData = new FormData();
    formData.append("file", file);
    try {
      setIsUploading(true);
      await axios.post("http://localhost:8000/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("File uploaded successfully!");
      setShowModal(false);
      setFile(null);
    } catch (err) {
      console.error(err);
      alert("Upload failed!");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="text-center py-20">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800">
          Simplify Your <span className="text-indigo-600">Credit Insights</span>
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto text-lg">
          Upload your Experian XML credit report and visualize your credit
          health with interactive dashboards and detailed analytics.
        </p>

        {/* Buttons */}
        <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-500 text-white font-medium shadow hover:opacity-90 transition"
          >
            <Upload size={20} /> Upload File
          </button>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-medium shadow-sm hover:shadow transition"
          >
            <BarChart3 size={20} /> View Dashboard
          </Link>
        </div>
      </motion.div>

      {/* Decorative Gradient Circles */}
      <div className="absolute top-20 left-10 w-40 h-40 bg-indigo-200 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute bottom-10 right-10 w-56 h-56 bg-violet-200 rounded-full blur-3xl opacity-40"></div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md relative"
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-3 right-4 text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>

              <h2 className="text-xl font-semibold mb-4 text-slate-800">
                Upload Experian XML File
              </h2>

              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-indigo-400 transition">
                <input
                  type="file"
                  accept=".xml"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer text-slate-600"
                >
                  {file ? (
                    <span className="font-medium text-indigo-600">
                      {file.name}
                    </span>
                  ) : (
                    <>
                      <Upload className="mx-auto mb-2 text-slate-400" />
                      <span>Select XML File</span>
                    </>
                  )}
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  disabled={isUploading}
                  onClick={handleUpload}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-500 text-white font-medium shadow hover:opacity-90 disabled:opacity-50"
                >
                  {isUploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
