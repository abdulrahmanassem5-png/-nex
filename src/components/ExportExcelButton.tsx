"use client";

import { Download } from "lucide-react";

export default function ExportExcelButton({ data, filename, headers }: { data: any[], filename: string, headers: Record<string, string> }) {
  const handleExport = () => {
    // 1. Convert data to CSV format
    const keys = Object.keys(headers);
    const csvRows = [];

    // Header row
    csvRows.push(Object.values(headers).join(","));

    // Data rows
    for (const row of data) {
      const values = keys.map(k => {
        const val = row[k] === null || row[k] === undefined ? "" : String(row[k]);
        // Escape quotes and commas
        const escapedVal = val.replace(/"/g, '""');
        return `"${escapedVal}"`;
      });
      csvRows.push(values.join(","));
    }

    const csvContent = csvRows.join("\n");
    // Add BOM for UTF-8 so Excel opens it with correct Arabic encoding
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button onClick={handleExport} className="btn-secondary flex items-center gap-2" style={{ margin: 0 }}>
      <Download size={18} />
      <span>تصدير Excel</span>
    </button>
  );
}
