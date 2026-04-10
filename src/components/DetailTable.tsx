import React from 'react';
import { DailyRecord } from '../types';
import { Download, Table as TableIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface DetailTableProps {
  data: DailyRecord[];
}

export default function DetailTable({ data }: DetailTableProps) {
  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["日期,盘面榨利(元/吨),到港成本,产出价值(元/吨),美豆期价(美元/蒲),CNF升贴水(美元/蒲),豆粕期价(元/吨),豆油期价(元/吨),人民币汇率(元/美元)"].join(",") + "\n"
      + data.map(row => [
          row.date,
          row.crushMargin.toFixed(2),
          row.importCost.toFixed(2),
          row.outputValue.toFixed(2),
          row.cbotPrice.toFixed(2),
          row.premium.toFixed(1),
          row.mealPrice.toFixed(0),
          row.oilPrice.toFixed(0),
          row.fxRate.toFixed(2)
        ].join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `soybean_crush_data_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-8 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-800">
          <TableIcon className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold">数据明细表</h3>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold hover:bg-emerald-100 transition-all border border-emerald-100"
        >
          <Download className="w-4 h-4" />
          导出 Excel
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="bg-slate-50/50 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
              <th className="px-8 py-4 border-b border-slate-100">日期</th>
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
          <tbody className="divide-y divide-slate-100">
            {data.map((row, index) => (
              <tr key={row.date} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-8 py-4 text-sm font-bold text-slate-600 flex items-center gap-2">
                  {row.date}
                  {index === 0 && (
                    <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 text-[10px] rounded font-black uppercase">今日结算</span>
                  )}
                </td>
                <td className="px-8 py-4">
                  <div className={cn(
                    "text-sm font-bold font-mono",
                    row.crushMargin >= 0 ? "text-rose-600" : "text-emerald-600"
                  )}>
                    {row.crushMargin.toFixed(2)}
                  </div>
                </td>
                <td className="px-8 py-4 text-sm font-mono text-slate-500">{row.importCost.toFixed(2)}</td>
                <td className="px-8 py-4 text-sm font-mono text-slate-500">{row.outputValue.toFixed(2)}</td>
                <td className="px-8 py-4 text-sm font-mono text-slate-500">{row.cbotPrice.toFixed(2)}</td>
                <td className="px-8 py-4 text-sm font-mono text-slate-500">{row.premium.toFixed(1)}</td>
                <td className="px-8 py-4 text-sm font-mono text-slate-500">{row.mealPrice.toFixed(0)}</td>
                <td className="px-8 py-4 text-sm font-mono text-slate-500">{row.oilPrice.toFixed(0)}</td>
                <td className="px-8 py-4 text-sm font-mono text-slate-500">{row.fxRate.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
