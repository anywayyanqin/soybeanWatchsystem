import React, { useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import { generateMockData, generateSeasonalData } from '../lib/mockData';
import { ORIGINS } from '../constants';
import StatCards from './StatCards';
import DetailTable from './DetailTable';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, TrendingUp, BarChart as BarChartIcon, Download } from 'lucide-react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
  Brush
} from 'recharts';
import { cn } from '../lib/utils';

export default function HistoryDashboard() {
  const { selectedMonth, selectedOrigin, setSelectedMonth, setSelectedOrigin, params } = useStore();
  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});

  const handleLegendClick = (dataKey: string) => {
    setHiddenSeries(prev => ({ ...prev, [dataKey]: !prev[dataKey] }));
  };

  const renderCustomLegend = (props: any) => {
    const { payload } = props;
    return (
      <div className="flex items-center justify-end gap-6 pb-5 text-sm">
        {payload.map((entry: any, index: number) => {
          const isHidden = hiddenSeries[entry.dataKey];
          return (
            <div 
              key={`item-${index}`} 
              className={cn("flex items-center gap-2 cursor-pointer transition-opacity select-none", isHidden ? "opacity-40" : "opacity-100 hover:opacity-80")}
              onClick={() => handleLegendClick(entry.dataKey)}
            >
              <div 
                className={cn("w-3 h-3", entry.dataKey === 'crushMargin' ? "rounded-sm" : "rounded-full")} 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-slate-600 font-medium">{entry.value}</span>
            </div>
          );
        })}
      </div>
    );
  };

  const data = useMemo(() => {
    return generateMockData(selectedOrigin, selectedMonth, params, 90); // More data for history
  }, [selectedOrigin, selectedMonth, params]);

  const { data: seasonalData, years: seasonalYears } = useMemo(() => {
    return generateSeasonalData(selectedOrigin, params);
  }, [selectedOrigin, params]);

  const latest = data[0];
  const previous = data[1];

  const hasData = useMemo(() => {
    if (selectedOrigin === '阿根廷') return selectedMonth >= 5 && selectedMonth <= 11;
    if (selectedOrigin === '巴西') return selectedMonth >= 2 && selectedMonth <= 9;
    return true;
  }, [selectedOrigin, selectedMonth]);

  return (
    <div className="space-y-8 pb-20">
      {/* Month Tabs */}
      <div className="bg-white p-1 rounded-2xl shadow-sm border border-slate-200 flex overflow-x-auto no-scrollbar">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
          <button
            key={month}
            onClick={() => setSelectedMonth(month)}
            className={`flex-1 min-w-[80px] py-3 px-4 rounded-xl text-sm font-bold transition-all duration-200 ${
              selectedMonth === month 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            {month}月船期
          </button>
        ))}
      </div>

      {/* Origin Tabs */}
      <div className="flex items-center gap-3">
        {ORIGINS.map((origin) => (
          <button
            key={origin}
            onClick={() => setSelectedOrigin(origin)}
            className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all border-2 ${
              selectedOrigin === origin 
                ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm' 
                : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600'
            }`}
          >
            {origin}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {hasData ? (
          <motion.div
            key={`${selectedMonth}-${selectedOrigin}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <StatCards latest={latest} previous={previous} isSettled={true} />
            
            <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-slate-800">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <div className="flex flex-col">
                    <h3 className="font-bold">盘后复盘：历史榨利趋势分析 (近90天)</h3>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                      <AlertCircle className="w-3 h-3" />
                      <span>计算逻辑：内盘 15:00 收盘价 vs 外盘前一交易日美盘收盘价</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-[450px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={[...data].reverse()}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 10, fill: '#94a3b8' }} 
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => val.split('-').slice(1).join('/')}
                    />
                    <YAxis 
                      yAxisId="left"
                      tick={{ fontSize: 10, fill: '#94a3b8' }} 
                      axisLine={false}
                      tickLine={false}
                      label={{ value: '元/吨', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#94a3b8', dx: -5 }}
                    />
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      tick={{ fontSize: 10, fill: '#94a3b8' }} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: number) => value.toFixed(2)}
                    />
                    <Legend content={renderCustomLegend} verticalAlign="top" />
                    <Bar 
                      yAxisId="right"
                      dataKey="crushMargin" 
                      name="结算榨利"
                      fill="#94a3b8"
                      radius={[4, 4, 0, 0]}
                      hide={hiddenSeries['crushMargin']}
                    >
                      {[...data].reverse().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.crushMargin >= 0 ? '#f43f5e' : '#10b981'} fillOpacity={0.6} />
                      ))}
                    </Bar>
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="importCost" 
                      name="到港成本"
                      stroke="#f59e0b" 
                      strokeWidth={2}
                      dot={false}
                      hide={hiddenSeries['importCost']}
                    />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="outputValue" 
                      name="产出价值"
                      stroke="#10b981" 
                      strokeWidth={2}
                      dot={false}
                      hide={hiddenSeries['outputValue']}
                    />
                    <Brush 
                      dataKey="date" 
                      height={30} 
                      stroke="#94a3b8" 
                      fill="#f8fafc"
                      tickFormatter={(val) => val.split('-').slice(1).join('/')}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* 季节性同比分析 (近5年) */}
            <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-100 p-2 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">近5年历史榨利季节性对比 (1-12月)</h3>
                    <p className="text-sm text-slate-500 mt-1">对比 {seasonalYears.join(', ')} 各月份平均结算榨利走势。</p>
                  </div>
                </div>
              </div>

              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={seasonalData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fontSize: 12, fill: '#64748b', fontWeight: 500 }} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 10, fill: '#94a3b8' }} 
                      axisLine={false}
                      tickLine={false}
                      label={{ value: '元/吨', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#94a3b8', dx: -5 }}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: number) => value.toFixed(2)}
                    />
                    <Legend content={renderCustomLegend} verticalAlign="top" />
                    
                    {seasonalYears.map((year, idx) => {
                      // Distribute colors for 5 years
                      const colors = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa'];
                      return (
                        <Line 
                          key={year}
                          type="monotone" 
                          dataKey={year} 
                          name={`${year}年`}
                          stroke={colors[idx % colors.length]} 
                          strokeWidth={year === seasonalYears[seasonalYears.length - 1] ? 3 : 2}
                          dot={{ r: 4, strokeWidth: 0, fill: colors[idx % colors.length] }}
                          activeDot={{ r: 6, strokeWidth: 0, fill: colors[idx % colors.length] }}
                          hide={hiddenSeries[year]}
                        />
                      );
                    })}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            <DetailTable data={data} />
          </motion.div>
        ) : (
          <motion.div
            key="no-data"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-amber-50 border border-amber-200 p-12 rounded-3xl flex flex-col items-center justify-center text-center space-y-4"
          >
            <div className="p-4 bg-amber-100 rounded-full text-amber-600">
              <AlertCircle className="w-12 h-12" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xl font-bold text-amber-900">暂无该产区当月报价数据</h4>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
