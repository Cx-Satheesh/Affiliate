"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Card } from "@/components/ui/card";

interface AnalyticsChartsProps {
  clicksByDay: { date: string; clicks: number }[];
  topProducts: { id: string; name: string; slug: string; clicks: number }[];
  clicksBySource: { source: string; clicks: number }[];
}

const COLORS = ["#6366f1", "#a855f7", "#ec4899", "#f43f5e", "#eab308", "#10b981"];

export function AnalyticsCharts({ clicksByDay, topProducts, clicksBySource }: AnalyticsChartsProps) {
  return (
    <div className="space-y-6">
      {/* Clicks over Time Chart */}
      <Card className="p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4 pb-2 border-b border-zinc-100 dark:border-zinc-850">
          Redirection Traffic (Last 30 Days)
        </h3>
        <div className="h-72 w-full">
          {clicksByDay.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={clicksByDay}>
                <defs>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-100 dark:stroke-zinc-800" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(str) => {
                    const date = new Date(str);
                    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
                  }}
                  className="text-[10px] fill-zinc-400 font-bold"
                />
                <YAxis className="text-[10px] fill-zinc-400 font-bold" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(9, 9, 11, 0.95)",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "11px",
                  }}
                />
                <Area type="monotone" dataKey="clicks" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorClicks)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-zinc-400 italic">No click data available yet</div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Clicked Products */}
        <Card className="p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4 pb-2 border-b border-zinc-100 dark:border-zinc-850">
            Top Clicked Products
          </h3>
          <div className="h-72 w-full">
            {topProducts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-100 dark:stroke-zinc-800" />
                  <XAxis type="number" className="text-[10px] fill-zinc-400 font-bold" />
                  <YAxis dataKey="name" type="category" width={100} className="text-[10px] fill-zinc-400 font-bold" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(9, 9, 11, 0.95)",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "11px",
                    }}
                  />
                  <Bar dataKey="clicks" fill="#a855f7" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-zinc-400 italic">No click data available yet</div>
            )}
          </div>
        </Card>

        {/* Traffic by Source */}
        <Card className="p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4 pb-2 border-b border-zinc-100 dark:border-zinc-850">
            Clicks by Referral Network
          </h3>
          <div className="h-72 w-full flex items-center justify-center">
            {clicksBySource.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={clicksBySource}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="clicks"
                    nameKey="source"
                  >
                    {clicksBySource.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(9, 9, 11, 0.95)",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "11px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", fontWeight: "bold" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-zinc-400 italic">No source click data available yet</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
