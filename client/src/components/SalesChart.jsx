import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Users, IndianRupee } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel p-3 rounded-xl border border-indigo-500/30 text-xs shadow-xl">
        <p className="font-semibold text-white mb-1">{label}</p>
        <p className="text-indigo-300 flex items-center gap-1">
          <span>Tickets:</span> <span className="font-bold">{payload[0]?.value}</span>
        </p>
        {payload[1] && (
          <p className="text-emerald-300 flex items-center gap-1">
            <span>Revenue:</span> <span className="font-bold">₹{payload[1]?.value?.toLocaleString('en-IN')}</span>
          </p>
        )}
      </div>
    );
  }
  return null;
};

const SalesChart = ({ timelineData = [], totalSeats = 100, ticketsSold = 0 }) => {
  // If no historical timeline yet, provide sample distribution or clean placeholder
  const displayData =
    timelineData.length > 0
      ? timelineData
      : [
          { date: 'Day 1', tickets: Math.max(1, Math.round(ticketsSold * 0.2)), revenue: Math.round(ticketsSold * 0.2 * 500) },
          { date: 'Day 2', tickets: Math.max(2, Math.round(ticketsSold * 0.5)), revenue: Math.round(ticketsSold * 0.5 * 500) },
          { date: 'Today', tickets: ticketsSold, revenue: ticketsSold * 500 },
        ];

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 border border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            Ticket Sales Velocity & Volume
          </h4>
          <p className="text-xs text-gray-400 mt-0.5">
            Real-time bookings and ticket distribution over time
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-indigo-300">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
            <span>Tickets Sold ({ticketsSold})</span>
          </div>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={displayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="ticketGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#6b7280"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#374151' }}
            />
            <YAxis
              stroke="#6b7280"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#374151' }}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="tickets"
              stroke="#6366f1"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#ticketGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesChart;
