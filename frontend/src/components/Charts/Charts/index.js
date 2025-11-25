/**
 * @file index.js - Chart components barrel export
 * @purpose Export all chart components and helpers from a single entry point
 * 
 * @usage
 * import { BaseChart, ChartGrid, createLineChart, LineChartCard, PieChartCard } from '../components/Charts';
 */

export { default as BaseChart } from '../BaseChart.jsx';
// export { default as ChartGrid, ChartRow, ChartCol } from './ChartGrid.jsx'; // TODO: Re-add if needed
export {
  createLineChart,
  createBarChart,
  createPieChart,
  createGaugeChart,
  createFunnelChart,
  createScatterChart,
  createHeatmapChart,
  createRadarChart,
  createTreemapChart,
  createSankeyChart,
  createCalendarChart,
  createCandlestickChart,
  createBoxplotChart,
  createParallelChart,
  createTreeChart,
  createSunburstChart,
  createGraphChart,
  createThemeRiverChart,
  DEFAULT_COLORS,
  STATUS_COLORS,
  EXTENDED_COLORS,
  generateColorPalette,
  getSmartColor,
  applySmartColors,
} from '../chartHelpers.js';

// Pre-configured chart components
export { default as LineChartCard } from './types/LineChartCard.jsx';
export { default as BarChartCard } from './types/BarChartCard.jsx';
export { default as PieChartCard } from './types/PieChartCard.jsx';
export { default as GaugeChartCard } from './types/GaugeChartCard.jsx';
export { default as FunnelChartCard } from './types/FunnelChartCard.jsx';
export { default as ScatterChartCard } from './types/ScatterChartCard.jsx';
export { default as HeatmapChartCard } from './types/HeatmapChartCard.jsx';
export { default as RadarChartCard } from './types/RadarChartCard.jsx';
export { default as TreemapChartCard } from './types/TreemapChartCard.jsx';
export { default as SankeyChartCard } from './types/SankeyChartCard.jsx';
export { default as CalendarChartCard } from './types/CalendarChartCard.jsx';
export { default as CandlestickChartCard } from './types/CandlestickChartCard.jsx';
export { default as BoxplotChartCard } from './types/BoxplotChartCard.jsx';
export { default as ParallelChartCard } from './types/ParallelChartCard.jsx';
export { default as TreeChartCard } from './types/TreeChartCard.jsx';
export { default as SunburstChartCard } from './types/SunburstChartCard.jsx';
export { default as GraphChartCard } from './types/GraphChartCard.jsx';
export { default as ThemeRiverChartCard } from './types/ThemeRiverChartCard.jsx';
