"use client";

import React from 'react';
import { AreaChart, Area, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import './dashboard.css';

interface Props {
  productCount: number;
  lowStockCount: number;
  todayMovementsCount: number;
  totalValue: number;
  warehousePieData: any[];
  areaData: any[];
  recentMovements: any[];
  lowStockDetails: any[];
}

export function DashboardClient({ productCount, lowStockCount, todayMovementsCount, totalValue, warehousePieData, areaData, recentMovements, lowStockDetails }: Props) {
  const { t } = useLanguage();
  const COLORS = ['#8b5cf6', '#06b6d4', '#f43f5e', '#10b981'];

  const getBadgeClass = (type: string) => {
    if (type === 'RECEIPT') return 'badge badge-green';
    if (type === 'ISSUE' || type === 'SALES_ISSUE') return 'badge badge-red';
    return 'badge badge-blue';
  };

  const getBadgeLabel = (type: string) => {
    if (type === 'RECEIPT') return t.dashboard.receipt;
    if (type === 'ISSUE' || type === 'SALES_ISSUE') return t.dashboard.issue;
    return t.dashboard.transfer;
  };

  const getProgressColor = (percentage: number) => {
    if (percentage > 50) return 'bg-success';
    if (percentage > 25) return 'bg-warning';
    return 'bg-danger';
  };

  return (
    <div className="dashboard-container">
      {/* Top Cards */}
      <div className="dash-top-cards">
        <div className="dash-card">
          <div className="card-header">
            <span className="card-title">{t.dashboard.inventoryValue}</span>
          </div>
          <div className="card-value font-num">{totalValue.toLocaleString('en-US')} <span className="text-sm">{t.dashboard.currency}</span></div>
          <div className="mini-chart purple-glow">
            <svg viewBox="0 0 100 30" className="sparkline"><path d="M0,25 Q10,15 20,20 T40,10 T60,20 T80,5 T100,15" fill="none" stroke="#8b5cf6" strokeWidth="2"/></svg>
          </div>
        </div>
        
        <div className="dash-card">
          <div className="card-header">
            <span className="card-title">{t.dashboard.productCount}</span>
          </div>
          <div className="card-value font-num">{productCount.toLocaleString('en-US')}</div>
          <div className="mini-chart cyan-glow">
            <svg viewBox="0 0 100 30" className="sparkline"><path d="M0,20 Q15,5 30,15 T60,5 T80,25 T100,10" fill="none" stroke="#06b6d4" strokeWidth="2"/></svg>
          </div>
        </div>

        <div className="dash-card warning-card">
          <div className="card-header">
            <span className="card-title">{t.dashboard.lowStock}</span>
            <AlertTriangle size={16} className="text-warning" />
          </div>
          <div className="card-value font-num text-warning">{lowStockCount}</div>
          <div className="mini-chart amber-glow">
            <svg viewBox="0 0 100 30" className="sparkline"><path d="M0,25 Q10,20 20,25 T40,15 T60,20 T80,10 T100,15" fill="none" stroke="#f59e0b" strokeWidth="2"/></svg>
          </div>
        </div>

        <div className="dash-card">
          <div className="card-header">
            <span className="card-title">{t.dashboard.todayMovements}</span>
          </div>
          <div className="card-value font-num">{todayMovementsCount}</div>
          <div className="mini-chart teal-glow">
            <svg viewBox="0 0 100 30" className="sparkline"><path d="M0,15 Q15,25 30,15 T60,25 T80,5 T100,15" fill="none" stroke="#10b981" strokeWidth="2"/></svg>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="dash-charts-row">
        <div className="dash-card chart-card large-chart">
          <div className="card-header" style={{ justifyContent: 'space-between' }}>
            <span className="card-title">{t.dashboard.inventoryValue30Days}</span>
            <span className="text-sm text-muted">{t.dashboard.days30}</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
                <Tooltip contentStyle={{ background: 'var(--surface-strong)', border: 'none', borderRadius: '8px', color: 'var(--text)' }} />
                <Area type="monotone" dataKey="value" stroke="none" fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dash-card chart-card donut-chart">
          <div className="card-header">
            <span className="card-title">{t.dashboard.inventoryValueByWarehouse}</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={warehousePieData.length ? warehousePieData : [{ name: t.dashboard.noData, value: 1 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {warehousePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--surface-strong)', border: 'none', borderRadius: '8px', color: 'var(--text)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="dash-bottom-row">
        <div className="dash-card bottom-card">
          <div className="card-header">
            <span className="card-title">{t.dashboard.recentMovements}</span>
          </div>
          <div className="movement-badges">
            {recentMovements.length > 0 ? recentMovements.map((mov, i) => (
              <div className="move-row" key={i}>
                <span className={getBadgeClass(mov.type)}>{getBadgeLabel(mov.type)}</span>
                <span className="move-text">{mov.number}</span>
              </div>
            )) : <div className="text-muted text-sm text-center">{t.dashboard.noData}</div>}
          </div>
        </div>

        <div className="dash-card bottom-card warning-bg">
          <div className="card-header" style={{ justifyContent: 'space-between' }}>
            <span className="card-title">{t.dashboard.lowStock}</span>
            <AlertTriangle size={16} className="text-warning" />
          </div>
          <div className="progress-list">
            {lowStockDetails.length > 0 ? lowStockDetails.map((item, i) => (
              <div className="prog-row" key={i}>
                <span className="font-num prog-num w-8 text-left">{item.totalStock}</span>
                <div className="prog-bar"><div className={`prog-fill ${getProgressColor(item.percentage)}`} style={{ width: `${Math.max(10, item.percentage)}%` }}></div></div>
                <span className="prog-label w-24 overflow-hidden whitespace-nowrap text-ellipsis" title={item.name}>{item.name}</span>
              </div>
            )) : <div className="text-muted text-sm text-center">{t.dashboard.perfectStock}</div>}
          </div>
        </div>

        <div className="dash-card bottom-card">
          <div className="card-header">
            <span className="card-title">{t.dashboard.inventoryValue}</span>
          </div>
          <div className="list-items">
            {warehousePieData.slice(0,3).map(w => (
               <div className="list-row" key={w.name}>
                 <span className="list-title">{t.dashboard.warehouses}</span>
                 <span className="list-subtitle text-muted">{w.name}</span>
               </div>
            ))}
            {warehousePieData.length === 0 && <div className="text-center text-muted mt-4">{t.dashboard.noWarehouses}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
