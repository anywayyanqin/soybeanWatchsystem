import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { ALL_CONTRACTS } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { Save, RefreshCw, Search, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

function ContractSearchInput({ value, onChange, placeholder }: { value: string, onChange: (val: string) => void, placeholder: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = ALL_CONTRACTS.filter(c => 
    c.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 8);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm(value);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [value]);

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <input
          type="text"
          value={isOpen ? searchTerm : value}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-500 pr-8"
        />
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>

      <AnimatePresence>
        {isOpen && filtered.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
          >
            {filtered.map((contract) => (
              <button
                key={contract}
                onClick={() => {
                  onChange(contract);
                  setSearchTerm(contract);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full px-4 py-2 text-left text-sm hover:bg-blue-50 transition-colors",
                  value === contract ? "bg-blue-50 text-blue-600 font-bold" : "text-slate-600"
                )}
              >
                {contract}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ConfigPanel() {
  const { params, mappings, setParams, setMapping } = useStore();

  const handleParamChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParams({ [name]: parseFloat(value) || 0 });
  };

  return (
    <div className="space-y-8">
      {/* Parameters Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-800">榨利计算参数库</h3>
          <button className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium">
            <RefreshCw className="w-4 h-4" />
            重置默认
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">出粕率 (%)</label>
            <input
              type="number"
              step="0.0001"
              name="mealYield"
              value={params.mealYield}
              onChange={handleParamChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">出油率 (%)</label>
            <input
              type="number"
              step="0.0001"
              name="oilYield"
              value={params.oilYield}
              onChange={handleParamChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">蒲式耳转吨系数</label>
            <input
              type="number"
              step="0.000001"
              name="bushelToTon"
              value={params.bushelToTon}
              onChange={handleParamChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">进口关税 (%)</label>
            <input
              type="number"
              step="0.01"
              name="tariff"
              value={params.tariff}
              onChange={handleParamChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">增值税率 (%)</label>
            <input
              type="number"
              step="0.01"
              name="vat"
              value={params.vat}
              onChange={handleParamChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">港杂费 (元/吨)</label>
            <input
              type="number"
              step="1"
              name="portFee"
              value={params.portFee}
              onChange={handleParamChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">美元/人民币汇率</label>
            <input
              type="number"
              step="0.0001"
              name="fxRate"
              value={params.fxRate}
              onChange={handleParamChange}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <h4 className="text-sm font-bold text-slate-700 mb-4">各产区基准升贴水 (美分/蒲式耳)</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {(['巴西', '阿根廷', '美湾', '美西'] as const).map(origin => (
              <div key={origin} className="space-y-2">
                <label className="text-sm font-medium text-slate-600">{origin}</label>
                <input
                  type="number"
                  step="1"
                  value={params.premium[origin]}
                  onChange={(e) => setParams({ premium: { ...params.premium, [origin]: parseFloat(e.target.value) || 0 } })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Contract Mapping Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
      >
        <div className="p-8 border-b border-slate-200">
          <h3 className="text-xl font-bold text-slate-800">船期合约映射表</h3>
          <p className="text-sm text-slate-500 mt-1">配置各船期对应的基准合约，支持模糊搜索输入合约编号。</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-8 py-4 border-b border-slate-200">船期月份</th>
                <th className="px-8 py-4 border-b border-slate-200">美豆基准合约 (CBOT)</th>
                <th className="px-8 py-4 border-b border-slate-200">内盘豆粕合约 (DCE)</th>
                <th className="px-8 py-4 border-b border-slate-200">内盘豆油合约 (DCE)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mappings.map((mapping) => (
                <tr key={mapping.month} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-4 font-medium text-slate-700">{mapping.month}月船期</td>
                  <td className="px-8 py-4">
                    <ContractSearchInput
                      value={mapping.cbot}
                      onChange={(val) => setMapping(mapping.month, { cbot: val })}
                      placeholder="搜索CBOT合约..."
                    />
                  </td>
                  <td className="px-8 py-4">
                    <ContractSearchInput
                      value={mapping.meal}
                      onChange={(val) => setMapping(mapping.month, { meal: val })}
                      placeholder="搜索豆粕合约..."
                    />
                  </td>
                  <td className="px-8 py-4">
                    <ContractSearchInput
                      value={mapping.oil}
                      onChange={(val) => setMapping(mapping.month, { oil: val })}
                      placeholder="搜索豆油合约..."
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all shadow-md shadow-blue-200">
            <Save className="w-4 h-4" />
            保存配置
          </button>
        </div>
      </motion.section>
    </div>
  );
}
