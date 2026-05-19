import { format, subDays } from 'date-fns';
import { DailyRecord, Origin, CrushParams } from '../types';
import { calculateCrushMargin } from './calculations';

export function generateMockData(
  origin: Origin,
  month: number,
  params: CrushParams,
  days: number = 30
): DailyRecord[] {
  const data: DailyRecord[] = [];
  const today = new Date();

  // Base prices for simulation
  let baseCbot = 1150 + Math.random() * 100; // 1150-1250 cents/bushel
  let baseMeal = 3200 + Math.random() * 300; // 3200-3500 yuan/ton
  let baseOil = 7500 + Math.random() * 500;  // 7500-8000 yuan/ton
  let baseFx = params.fxRate;                // Use configured rate as base
  
  // Premium varies by origin and month
  let basePremium = params.premium[origin];

  for (let i = 0; i < days; i++) {
    const date = format(subDays(today, i), 'yyyy-MM-dd');
    
    // Add some random walk
    const cbotPrice = baseCbot + (Math.random() - 0.5) * 20;
    const mealPrice = baseMeal + (Math.random() - 0.5) * 50;
    const oilPrice = baseOil + (Math.random() - 0.5) * 100;
    const premium = basePremium + (Math.random() - 0.5) * 10;
    const fxRate = baseFx + (Math.random() - 0.5) * 0.02;

    const calcs = calculateCrushMargin(cbotPrice, mealPrice, oilPrice, premium, fxRate, params);

    data.push({
      date,
      cbotPrice,
      mealPrice,
      oilPrice,
      premium,
      fxRate,
      ...calcs,
    });

    // Update base for next day (backward in time)
    baseCbot = cbotPrice;
    baseMeal = mealPrice;
    baseOil = oilPrice;
    basePremium = premium;
    baseFx = fxRate;
  }

  return data;
}

export function generateSeasonalData(origin: Origin, params: CrushParams) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 4 + i);
  const data: any[] = [];
  const monthLabels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

  monthLabels.forEach((monthStr, index) => {
    const point: any = { month: monthStr };
    const monthNum = index + 1;
    
    years.forEach((year) => {
      // Simulate seasonal curve: lower margins typically in Q2 due to South American harvest, higher in Q4
      const seasonality = Math.sin((monthNum - 3) * Math.PI / 6) * 150; 
      // Different base market level for different years
      const yearOffset = (year - currentYear) * 80 + (Math.random() - 0.5) * 50; 
      // Add origin-specific offset
      const originOffset = origin === '巴西' ? -50 : origin === '美湾' ? 50 : 0;
      
      const margin = -100 + seasonality + yearOffset + originOffset + (Math.random() - 0.5) * 80;
      point[year.toString()] = margin;
    });
    
    data.push(point);
  });

  return { data, years: years.map(String) };
}
