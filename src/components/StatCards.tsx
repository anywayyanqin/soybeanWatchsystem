import React from 'react';
import { DailyRecord } from '../types';
import { TrendingUp, TrendingDown, Ship, DollarSign, PieChart } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface StatCardsProps {
  latest: DailyRecord;
  previous: DailyRecord;
  isSettled?: boolean;
}

export default function StatCards({ latest, previous, isSettled }: StatCardsProps) {
  const marginChange = latest.crushMargin - previous.crushMargin;
  const isPositive = marginChange >= 0;

  const stats = [
    {
      label: isSettled ? '今日结算榨利 (元/吨)' : '盘面实时榨利 (元/吨)',
      value: latest.crushMargin,
      change: `${isPositive ? '+' : ''}${marginChange.toFixed(2)}`,
      isPositive,
      icon: PieChart,
      color: 'blue',
      isMargin: true,
    },
    {
      label: '到港综合成本 (元/吨)',
      value: latest.importCost,
      change: `${(latest.importCost - previous.importCost).toFixed(2)}`,
      isPositive: latest.importCost <= previous.importCost,
      icon: Ship,
      color: 'amber',
    },
    {
      label: '产出总价值 (元/吨)',
      value: latest.outputValue,
      change: `${(latest.outputValue - previous.outputValue).toFixed(2)}`,
      isPositive: latest.outputValue >= previous.outputValue,
      icon: DollarSign,
      color: 'emerald',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="space-y-3 relative z-10">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
            <div className="flex items-baseline gap-2">
              <h4 className={cn(
                "text-3xl font-black font-mono",
                stat.isMargin ? (stat.value >= 0 ? "text-rose-600" : "text-emerald-600") : "text-slate-900"
              )}>
                {stat.value >= 0 && stat.isMargin ? '+' : ''}{stat.value.toFixed(2)}
                {stat.isMargin && <span className="ml-1 text-xl">{stat.value >= 0 ? '▲' : '▼'}</span>}
              </h4>
            </div>
            <div className={cn(
              "flex items-center gap-1 text-[10px] font-bold",
              stat.isPositive ? 'text-rose-500' : 'text-emerald-500'
            )}>
              {stat.isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>较昨日: {stat.change} ({stat.isPositive ? '↑' : '↓'})</span>
            </div>
          </div>
          <div className={cn(
            "absolute top-6 right-6 p-3 rounded-2xl transition-all duration-300 group-hover:scale-110",
            stat.color === 'blue' ? "bg-blue-50 text-blue-600" :
            stat.color === 'amber' ? "bg-amber-50 text-amber-600" :
            "bg-emerald-50 text-emerald-600"
          )}>
            <stat.icon className="w-6 h-6" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
