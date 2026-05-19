import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useStore } from '../store/useStore';
import { calculateCrushMargin } from '../lib/calculations';
import { ORIGINS } from '../constants';
import { generateMockData } from '../lib/mockData';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Ship, 
  DollarSign, 
  Scale, 
  ArrowRight, 
  AlertCircle,
  Download,
  BarChart as BarChartIcon
} from 'lucide-react';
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

export default function RealtimeDashboard() {
  const { params, selectedMonth, setSelectedMonth, selectedOrigin, setSelectedOrigin } = useStore();
  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});

  const handleLegendClick = (dataKey: string) => {
    setHiddenSeries(prev => ({ ...prev, [dataKey]: !prev[dataKey] }));
  };
  
  // Initialize market prices lazily
  const [marketPrices, setMarketPrices] = useState<Record<string, any>>(() => {
    const initial: Record<string, any> = {};
    ORIGINS.forEach(origin => {
      initial[origin] = {
        cbot: 1180 + Math.random() * 40,
        meal: 3300 + Math.random() * 100,
        oil: 7800 + Math.random() * 200,
        premium: params.premium[origin],
        fx: params.fxRate,
      };
    });
    return initial;
  });

  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [flashing, setFlashing] = useState<Record<string, 'up' | 'down' | null>>({});

  // Helper to determine if US is in DST (Simplified: March to Nov)
  const isUSDST = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();
    const dayOfWeek = now.getDay();
    
    // DST starts 2nd Sunday in March, ends 1st Sunday in Nov
    if (month > 2 && month < 10) return true;
    if (month === 2) {
      const secondSunday = 14 - ((new Date(now.getFullYear(), 2, 1).getDay() + 6) % 7 || 7) + 1;
      return day >= secondSunday;
    }
    if (month === 10) {
      const firstSunday = 7 - ((new Date(now.getFullYear(), 10, 1).getDay() + 6) % 7 || 7) + 1;
      return day < firstSunday;
    }
    return false;
  }, []);

  const marketStatus = useMemo(() => {
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();
    const timeVal = hour * 100 + minute;

    // DCE Status (Beijing Time)
    let dceStatus = '已收盘';
    let dceActive = false;
    if ((timeVal >= 900 && timeVal <= 1130) || (timeVal >= 1330 && timeVal <= 1500) || (timeVal >= 2100 && timeVal <= 2300)) {
      dceStatus = '交易中';
      dceActive = true;
    }

    // CBOT Status (Beijing Time)
    // Summer: Open 21:30 - 02:20, Electronic 08:00 - 20:45
    // Winter: Open 22:30 - 03:20, Electronic 09:00 - 21:45
    let cbotStatus = '已收盘';
    let cbotActive = false;
    const openStart = isUSDST ? 2130 : 2230;
    const openEnd = isUSDST ? 220 : 320;
    const electronicStart = isUSDST ? 800 : 900;
    const electronicEnd = isUSDST ? 2045 : 2145;

    if (timeVal >= openStart || timeVal <= openEnd) {
      cbotStatus = '美盘开盘';
      cbotActive = true;
    } else if (timeVal >= electronicStart && timeVal <= electronicEnd) {
      cbotStatus = '电子盘运行';
      cbotActive = true;
    }

    return { dceStatus, dceActive, cbotStatus, cbotActive, isUSDST };
  }, [isUSDST]);

  // Use a ref to keep track of the latest market prices for the interval
  const marketPricesRef = useRef(marketPrices);
  useEffect(() => {
    marketPricesRef.current = marketPrices;
  }, [marketPrices]);

  // Historical data for charts
  const historyData = useMemo(() => {
    return generateMockData(selectedOrigin, selectedMonth, params, 30);
  }, [selectedOrigin, selectedMonth, params]);

  // Real-time tick data for comparison chart
  const [tickChartData, setTickChartData] = useState<any[]>([]);
  // Real-time data for table
  const [tableData, setTableData] = useState<any[]>([]);

  // Initialize table data and chart data
  useEffect(() => {
    const data = [];
    const chartData = [];
    const now = new Date();
    // Generate last 3 days of data for chart (4320 minutes), but only last 30 for table
    const totalMinutes = 3 * 24 * 60;
    for (let i = 0; i < totalMinutes; i++) {
      const time = new Date(now.getTime() - (totalMinutes - 1 - i) * 60 * 1000); // 1-minute intervals
      const timeStr = time.toTimeString().split(':').slice(0, 2).join(':');
      const chartTimeStr = `${(time.getMonth() + 1).toString().padStart(2, '0')}-${time.getDate().toString().padStart(2, '0')} ${timeStr}`;
      
      // Table data (current origin) - only keep last 30
      if (i >= totalMinutes - 30) {
        const cbot = 1180 + Math.sin(i * 0.2) * 5 + (Math.random() - 0.5) * 10;
        const meal = 3350 + Math.cos(i * 0.2) * 20 + (Math.random() - 0.5) * 30;
        const oil = 7650 + Math.sin(i * 0.1) * 50 + (Math.random() - 0.5) * 100;
        const premium = params.premium[selectedOrigin];
        const fx = params.fxRate;
        
        const calcs = calculateCrushMargin(cbot, meal, oil, premium, fx, params);
        data.unshift({
          id: Date.now() - (totalMinutes - 1 - i) * 60000,
          time: timeStr,
          cbot,
          meal,
          oil,
          premium,
          fx,
          ...calcs
        });
      }

      // Chart data (all origins)
      const tickPoint: any = { time: chartTimeStr };
      ORIGINS.forEach(origin => {
        const oCbot = 1180 + Math.sin(i * 0.05) * 10 + Math.random() * 20;
        const oMeal = 3300 + Math.cos(i * 0.05) * 20 + Math.random() * 50;
        const oOil = 7700 + Math.sin(i * 0.02) * 40 + Math.random() * 100;
        const oPremium = params.premium[origin];
        const oCalcs = calculateCrushMargin(oCbot, oMeal, oOil, oPremium, params.fxRate, params);
        tickPoint[origin] = oCalcs.crushMargin;
      });
      chartData.push(tickPoint);
    }
    setTableData(data);
    setTickChartData(chartData);
  }, [params]);

  // Initialize and simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(':').slice(0, 2).join(':');
      const chartTimeStr = `${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${timeStr}`;

      // 1. Calculate next market prices
      const nextMarketPrices = { ...marketPricesRef.current };
      const newFlashing: Record<string, 'up' | 'down' | null> = {};
      
      ORIGINS.forEach(origin => {
        const change = (Math.random() - 0.5) * 2;
        const priceType = Math.random() > 0.5 ? 'cbot' : 'meal';
        const oldVal = nextMarketPrices[origin][priceType];
        nextMarketPrices[origin] = {
          ...nextMarketPrices[origin],
          [priceType]: oldVal + change,
          fx: params.fxRate,
        };
        if (origin === selectedOrigin) {
          newFlashing[`${origin}-${priceType}`] = change > 0 ? 'up' : 'down';
        }
      });
      
      // 2. Update all states
      setMarketPrices(nextMarketPrices);
      setFlashing(newFlashing);
      setTimeout(() => setFlashing({}), 1000);

      setTableData(prev => {
        const prices = nextMarketPrices[selectedOrigin] || { cbot: 1180, meal: 3300, oil: 7800, premium: params.premium[selectedOrigin], fx: params.fxRate };
        const calcs = calculateCrushMargin(prices.cbot, prices.meal, prices.oil, prices.premium, prices.fx, params);
        
        if (prev.length > 0 && prev[0].time === timeStr) {
          const newData = [...prev];
          newData[0] = { ...newData[0], ...prices, ...calcs };
          return newData;
        } else {
          const newRow = {
            id: Date.now(),
            time: timeStr,
            ...prices,
            ...calcs
          };
          return [newRow, ...prev.slice(0, 29)];
        }
      });

      setTickChartData(prev => {
        const tickPoint: any = { time: chartTimeStr };
        ORIGINS.forEach(origin => {
          const prices = nextMarketPrices[origin] || { cbot: 1180, meal: 3300, oil: 7800, premium: params.premium[origin], fx: params.fxRate };
          const calcs = calculateCrushMargin(prices.cbot, prices.meal, prices.oil, prices.premium, prices.fx, params);
          tickPoint[origin] = calcs.crushMargin;
        });

        if (prev.length > 0 && prev[prev.length - 1].time === chartTimeStr) {
          const newData = [...prev];
          newData[newData.length - 1] = tickPoint;
          return newData;
        } else {
          return [...prev.slice(1), tickPoint];
        }
      });

      setLastUpdate(now);
    }, 60000); // Updated to 1-minute refresh as per user request

    return () => clearInterval(interval);
  }, [selectedOrigin, params]); // Removed marketPrices from dependencies

  const currentOriginData = useMemo(() => {
    const prices = marketPrices[selectedOrigin];
    if (!prices) return null;
    const calcs = calculateCrushMargin(
      prices.cbot,
      prices.meal,
      prices.oil,
      prices.premium,
      prices.fx,
      params
    );
    return {
      ...prices,
      ...calcs
    };
  }, [marketPrices, selectedOrigin, params]);

  const crossOriginComparison = useMemo(() => {
    return ORIGINS.map(origin => {
      const prices = marketPrices[origin];
      if (!prices) return { origin, margin: 0 };
      const calcs = calculateCrushMargin(
        prices.cbot,
        prices.meal,
        prices.oil,
        prices.premium,
        prices.fx,
        params
      );
      return { origin, margin: calcs.crushMargin };
    }).sort((a, b) => b.margin - a.margin);
  }, [marketPrices, params]);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["时间,盘面榨利(元/吨),到港成本,产出价值(元/吨),美豆期价(美元/蒲),CNF升贴水(美元/蒲),豆粕期价(元/吨),豆油期价(元/吨),人民币汇率(元/美元)"].join(",") + "\n"
      + tableData.map(row => [
          row.time,
          row.crushMargin.toFixed(2),
          row.importCost.toFixed(2),
          row.outputValue.toFixed(2),
          row.cbot.toFixed(2),
          row.premium.toFixed(1),
          row.meal.toFixed(0),
          row.oil.toFixed(0),
          row.fx.toFixed(2)
        ].join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `realtime_crush_data_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!currentOriginData) return null;

  return (
    <div className="space-y-8 pb-20">
      {/* 2.2 维度筛选区 */}
      <div className="space-y-4">
        {/* 市场状态指示器 */}
        <div className="flex items-center gap-4 bg-slate-900/5 p-3 rounded-2xl border border-slate-200/50">
          <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-lg shadow-sm border border-slate-100">
            <div className={cn("w-2 h-2 rounded-full", marketStatus.dceActive ? "bg-emerald-500 animate-pulse" : "bg-slate-300")} />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DCE (内盘):</span>
            <span className={cn("text-[10px] font-black", marketStatus.dceActive ? "text-emerald-600" : "text-slate-400")}>
              {marketStatus.dceStatus}
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-lg shadow-sm border border-slate-100">
            <div className={cn("w-2 h-2 rounded-full", marketStatus.cbotActive ? "bg-amber-500 animate-pulse" : "bg-slate-300")} />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CBOT (外盘):</span>
            <span className={cn("text-[10px] font-black", marketStatus.cbotActive ? "text-amber-600" : "text-slate-400")}>
              {marketStatus.cbotStatus}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-50 rounded-lg border border-blue-100">
              <span className="text-[9px] font-black text-blue-600 uppercase tracking-tighter">
                {marketStatus.isUSDST ? "夏令时 (DST)" : "冬令时 (Standard)"}
              </span>
              <span className="text-[9px] font-bold text-blue-400">
                时差: {marketStatus.isUSDST ? "13h" : "14h"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400 italic">
              <AlertCircle className="w-3 h-3" />
              <span>注：内外盘非同步交易时段，榨利计算采用“最后有效成交价”</span>
            </div>
          </div>
        </div>

        {/* 一级导航（船期） */}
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

        {/* 二级导航（产区） */}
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
      </div>

      {/* 2.3 实时核心指标看板 */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-slate-800">
          <Activity className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold">实时核心指标 ({selectedMonth}月船期 - {selectedOrigin})</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* 盘面实时榨利 */}
          <KPICard 
            label="盘面实时榨利 (元/吨)"
            value={currentOriginData.crushMargin}
            subLabel="较昨日: +15.20 (↑)"
            isMargin
            flash={flashing[`${selectedOrigin}-cbot`] || flashing[`${selectedOrigin}-meal`]}
          />
          <KPICard 
            label="到港综合成本 (元/吨)"
            value={currentOriginData.importCost}
            subLabel="较昨日: -10.50 (↓)"
          />
          <KPICard 
            label="产出总价值 (元/吨)"
            value={currentOriginData.outputValue}
            subLabel="较昨日: +4.70 (↑)"
          />
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-center gap-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">核心变量</p>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">汇率:</span>
                <span className="font-bold text-slate-700">{currentOriginData.fx.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">贴水:</span>
                <span className="font-bold text-slate-700">{currentOriginData.premium.toFixed(1)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">美豆:</span>
                <span className="font-bold text-slate-700">{currentOriginData.cbot.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2.4 同船期跨产区横向对比 */}
      <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-800">
            <BarChartIcon className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold">同船期跨产区横向对比 (快速寻找利润洼地)</h3>
          </div>
        </div>

        <div className="space-y-4">
          {crossOriginComparison.map((item, i) => (
            <div key={item.origin} className="flex items-center gap-4">
              <div className="w-24 text-sm font-bold text-slate-600">{item.origin}</div>
              <div className="flex-1 h-8 bg-slate-50 rounded-full overflow-hidden relative">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(10, (item.margin / crossOriginComparison[0].margin) * 100)}%` }}
                  className={cn(
                    "h-full rounded-full transition-all duration-1000",
                    i === 0 ? "bg-blue-600" : "bg-slate-300"
                  )}
                />
              </div>
              <div className="w-32 text-right">
                <span className={cn("font-mono font-bold", item.margin >= 0 ? "text-rose-600" : "text-emerald-600")}>
                  {item.margin >= 0 ? '+' : ''}{item.margin.toFixed(1)} 元/吨
                </span>
                {i === 0 && <span className="ml-2 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">最优</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2.5 实时跨产区榨利对比图 */}
      <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-800">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold">实时跨产区榨利对比 (逐分钟)</h3>
          </div>
          <div className="flex items-center gap-4">
            {ORIGINS.map((origin, idx) => {
              const isHidden = hiddenSeries[origin];
              return (
                <div 
                  key={origin} 
                  className={cn("flex items-center gap-2 cursor-pointer transition-opacity select-none", isHidden ? "opacity-30" : "opacity-100 hover:opacity-80")}
                  onClick={() => handleLegendClick(origin)}
                >
                  <div className={cn("w-3 h-3 rounded-full", 
                    idx === 0 ? "bg-blue-500" : 
                    idx === 1 ? "bg-emerald-500" : 
                    idx === 2 ? "bg-amber-500" : "bg-rose-500"
                  )} />
                  <span className="text-xs font-bold text-slate-500">{origin}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={tickChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                axisLine={false}
                tickLine={false}
                minTickGap={30}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                axisLine={false}
                tickLine={false}
                domain={['auto', 'auto']}
                label={{ value: '元/吨', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#94a3b8' }}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => value.toFixed(2)}
              />
              {ORIGINS.map((origin, idx) => (
                <Line 
                  key={origin}
                  type="monotone" 
                  dataKey={origin} 
                  name={`${origin}豆`}
                  stroke={
                    idx === 0 ? "#3b82f6" : 
                    idx === 1 ? "#10b981" : 
                    idx === 2 ? "#f59e0b" : "#f43f5e"
                  } 
                  strokeWidth={3}
                  dot={false}
                  isAnimationActive={false}
                  hide={hiddenSeries[origin]}
                />
              ))}
              <Brush 
                dataKey="time" 
                height={30} 
                stroke="#94a3b8" 
                fill="#f8fafc"
                tickFormatter={() => ''}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 2.6 实时数据明细表 (逐分钟) */}
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">实时数据明细表 (逐分钟)</h3>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold hover:bg-emerald-100 transition-all"
          >
            <Download className="w-4 h-4" />
            导出 Excel
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-8 py-4 border-b border-slate-100">时间(逐分钟)</th>
                <th className="px-8 py-4 border-b border-slate-100">盘面榨利<br/>(元/吨)</th>
                <th className="px-8 py-4 border-b border-slate-100">到港成本</th>
                <th className="px-8 py-4 border-b border-slate-100">产出价值<br/>(元/吨)</th>
                <th className="px-8 py-4 border-b border-slate-100">美豆期价<br/>(美元/蒲)</th>
                <th className="px-8 py-4 border-b border-slate-100">CNF升贴水<br/>(美元/蒲)</th>
                <th className="px-8 py-4 border-b border-slate-100">豆粕期价<br/>(元/吨)</th>
                <th className="px-8 py-4 border-b border-slate-100">豆油期价<br/>(元/吨)</th>
                <th className="px-8 py-4 border-b border-slate-100">人民币汇率<br/>(元/美元)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence initial={false}>
                {tableData.map((row, i) => (
                  <motion.tr 
                    key={row.id}
                    layout
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-8 py-4 text-sm font-medium text-slate-700">{row.time}</td>
                    <td className="px-8 py-4">
                      <motion.div 
                        key={row.crushMargin}
                        initial={{ scale: 1.1, color: row.crushMargin >= 0 ? '#f43f5e' : '#10b981' }}
                        animate={{ scale: 1, color: row.crushMargin >= 0 ? '#e11d48' : '#059669' }}
                        className="text-sm font-bold font-mono"
                      >
                        {row.crushMargin.toFixed(2)}
                      </motion.div>
                    </td>
                    <TableCell value={row.importCost} />
                    <TableCell value={row.outputValue} />
                    <TableCell value={row.cbot} />
                    <TableCell value={row.premium} precision={1} />
                    <TableCell value={row.meal} precision={0} />
                    <TableCell value={row.oil} precision={0} />
                    <TableCell value={row.fx} />
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function TableCell({ value, precision = 2 }: { value: number, precision?: number }) {
  return (
    <td className="px-8 py-4">
      <motion.span
        key={value}
        initial={{ opacity: 0.5, backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
        animate={{ opacity: 1, backgroundColor: 'transparent' }}
        className="text-sm text-slate-600 font-mono px-1 rounded transition-colors"
      >
        {value.toFixed(precision)}
      </motion.span>
    </td>
  );
}

function KPICard({ label, value, subLabel, isMargin, flash }: { label: string, value: number, subLabel: string, isMargin?: boolean, flash?: 'up' | 'down' | null }) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 relative overflow-hidden group">
      {isMargin && (
        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-600 rounded-full text-[9px] font-black uppercase tracking-tighter border border-amber-100 opacity-0 group-hover:opacity-100 transition-opacity">
          <AlertCircle className="w-2.5 h-2.5" />
          理论值
        </div>
      )}
      <AnimatePresence>
        {flash && (
          <motion.div
            initial={{ opacity: 0.5, x: '-100%' }}
            animate={{ opacity: 0, x: '100%' }}
            exit={{ opacity: 0 }}
            className={`absolute inset-0 z-0 ${flash === 'up' ? 'bg-rose-400' : 'bg-emerald-400'}`}
          />
        )}
      </AnimatePresence>
      <div className="relative z-10 space-y-3">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
        <div className="flex items-baseline gap-2">
          <motion.h4 
            key={value}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            className={cn(
              "text-3xl font-black font-mono",
              isMargin ? (value >= 0 ? "text-rose-600" : "text-emerald-600") : "text-slate-900"
            )}
          >
            {value >= 0 && isMargin ? '+' : ''}{value.toFixed(2)}
            {isMargin && <span className="ml-1 text-xl">{value >= 0 ? '▲' : '▼'}</span>}
          </motion.h4>
        </div>
        <p className={cn("text-[10px] font-bold", subLabel.includes('↑') ? "text-rose-500" : "text-emerald-500")}>
          {subLabel}
        </p>
      </div>
    </div>
  );
}
