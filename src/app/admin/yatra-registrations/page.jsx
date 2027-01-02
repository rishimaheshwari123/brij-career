"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Download, Search, RefreshCw } from "lucide-react";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8080/api/v1";

const escapeCsvCell = (value) => {
  const str = String(value ?? "");
  if (str.includes('"') || str.includes(",") || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const asExcelText = (value) => `="${String(value ?? "").replace(/"/g, '""')}"`;

export default function YatraRegistrationsAdminPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/yatra/all`);
      setRegistrations(response.data?.data || []);
    } catch (error) {
      console.error("Error fetching yatra registrations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((item) => {
      const matchesCategory =
        categoryFilter === "ALL" || item.category === categoryFilter;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.fatherName?.toLowerCase().includes(q) ||
        item.aadharNumber?.includes(q) ||
        item.mobileNumber?.includes(q) ||
        item.city?.toLowerCase().includes(q) ||
        item.state?.toLowerCase().includes(q) ||
        item.yatraDate?.toLowerCase().includes(q)
      );
    });
  }, [registrations, search, categoryFilter]);

  const handleDownloadExcel = () => {
    if (filtered.length === 0) return;

    const headers = [
      "S.No",
      "Name / नाम",
      "Father's Name / पिता का नाम",
      "Aadhaar Number / आधार नंबर",
      "Category / वर्ग",
      "Mobile Number / मोबाइल नंबर",
      "Address / पता",
      "City / शहर",
      "State / राज्य",
      "Yatra Date / यात्रा तिथि",
      "Registered At / पंजीयन तिथि",
    ];

    const rows = filtered.map((item, idx) => [
      idx + 1,
      escapeCsvCell(item.name),
      escapeCsvCell(item.fatherName),
      asExcelText(item.aadharNumber),
      escapeCsvCell(item.category),
      asExcelText(item.mobileNumber),
      escapeCsvCell(item.address),
      escapeCsvCell(item.city),
      escapeCsvCell(item.state),
      escapeCsvCell(item.yatraDate || "-"),
      escapeCsvCell(
        item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : ""
      ),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.join(","))].join(
        "\n"
      );

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute("download", `yatra-registrations-${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Yatra Registrations / यात्रा पंजीयन सूची
          </h1>
          <p className="text-sm text-gray-600 mt-0.5">
            Total Records: <strong>{filtered.length}</strong>{" "}
            {filtered.length !== registrations.length &&
              `(filtered from ${registrations.length})`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchRegistrations}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleDownloadExcel}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-semibold shadow"
          >
            <Download className="w-4 h-4" />
            Download Excel (.csv)
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, father name, Aadhaar, mobile, city..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#7a1b14]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2 rounded-lg border border-gray-300 bg-white text-sm"
        >
          <option value="ALL">All Categories</option>
          <option value="General">General</option>
          <option value="OBC">OBC</option>
          <option value="SC">SC</option>
          <option value="ST">ST</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-600 py-8">Loading Yatra registrations...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-500">
          No Yatra registrations found.
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-100 text-gray-800 font-semibold border-b">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Father&apos;s Name</th>
                <th className="py-3 px-4">Aadhaar (12 Digits)</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Full Address</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">State</th>
                <th className="py-3 px-4">Yatra Date</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((item, idx) => (
                <tr key={item._id || idx} className="hover:bg-amber-50/40">
                  <td className="py-2.5 px-4 text-gray-500">{idx + 1}</td>
                  <td className="py-2.5 px-4 font-semibold text-gray-900">
                    {item.name}
                  </td>
                  <td className="py-2.5 px-4">{item.fatherName}</td>
                  <td className="py-2.5 px-4 font-mono">{item.aadharNumber}</td>
                  <td className="py-2.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono">{item.mobileNumber}</td>
                  <td className="py-2.5 px-4 max-w-xs">{item.address}</td>
                  <td className="py-2.5 px-4">{item.city}</td>
                  <td className="py-2.5 px-4">{item.state}</td>
                  <td className="py-2.5 px-4">{item.yatraDate || "-"}</td>
                  <td className="py-2.5 px-4 text-gray-600 whitespace-nowrap">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("en-IN")
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
