"use client";

import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import Link from "next/link";
import { ArrowRightLeft, CalendarClock } from "lucide-react";

const COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#f43f5e"];

export default function ReportsClient({ valuationData, profitData, stats }: any) {
  return (
    <div className="flex flex-col gap-6 stagger-1">
      
      {/* Quick Links */}
      <div className="dashboard-grid">
        <Link href="/reports/item-ledger" className="glass-panel stat-card hover:border-[var(--brand)] text-center" style={{ textDecoration: 'none' }}>
          <ArrowRightLeft size={32} className="mx-auto mb-2 text-info" />
          <h3 className="font-bold">تقرير حركة صنف (Item Ledger)</h3>
        </Link>
        <Link href="/reports/expiry" className="glass-panel stat-card hover:border-yellow-500 text-center" style={{ textDecoration: 'none' }}>
          <CalendarClock size={32} className="mx-auto mb-2 text-yellow-500" />
          <h3 className="font-bold">تقرير تواريخ الصلاحية</h3>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Inventory Valuation */}
        <div className="glass-panel p-6">
          <h3 className="text-xl font-bold mb-4">قيمة المخزون بالمستودعات</h3>
          <div style={{ width: "100%", height: 300 }}>
            {valuationData.length > 0 ? (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={valuationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => percent ? `${name} ${(percent * 100).toFixed(0)}%` : name}
                  >
                    {valuationData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${Number(value).toLocaleString("ar-EG")} ج.م`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-muted mt-20">لا يوجد مخزون مقيم</p>
            )}
          </div>
        </div>

        {/* Sales Profitability */}
        <div className="glass-panel p-6">
          <h3 className="text-xl font-bold mb-4">أرباح المبيعات (أحدث الفواتير)</h3>
          <div style={{ width: "100%", height: 300 }}>
            {profitData.length > 0 ? (
              <ResponsiveContainer>
                <BarChart data={profitData.slice(-10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--surface-strong)', border: 'none', borderRadius: '8px' }}
                    formatter={(value) => `${Number(value).toLocaleString("ar-EG")} ج.م`}
                  />
                  <Legend />
                  <Bar dataKey="revenue" name="المبيعات" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="cost" name="التكلفة (COGS)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="profit" name="صافي الربح" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-muted mt-20">لا توجد مبيعات مرحلة</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
