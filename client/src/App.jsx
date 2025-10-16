import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import ReportsList from "./pages/ReportsList";
import ReportView from "./pages/ReportView";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 text-slate-900">
        <div className="max-w-7xl mx-auto px-4">
          <Header />
          <main className="py-8">
            <Routes>
              <Route path="/" element={<Home />} />

              <Route path="/dashboard" element={<ReportsList />} />
              <Route path="/dashboard/report/:id" element={<ReportView />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

function Header() {
  return (
    <header className="py-6 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-500 flex items-center justify-center text-white font-bold">
          CR
        </div>
        <div>
          <h1 className="text-xl font-semibold">CreditInsights</h1>
          <p className="text-xs text-slate-500">Experian XML Parser UI</p>
        </div>
      </Link>

      <nav className="flex items-center gap-4">
        <Link
          to="/dashboard"
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow hover:opacity-90 transition"
        >
          Dashboard
        </Link>
      </nav>
    </header>
  );
}
