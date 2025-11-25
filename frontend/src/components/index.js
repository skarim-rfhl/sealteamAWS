/**
 * @file index.js - Barrel export for all modular components
 * @purpose Simplify imports: import { Button, Input, StatCard } from './components'
 * 
 * @example
 * // Instead of:
 * import Button from './components/Button';
 * import Input from './components/Input';
 * import StatCard from './components/StatCard';
 * 
 * // Use:
 * import { Button, Input, StatCard } from './components';
 * 
 * @see docs/guides/technical/modular-components.md
 */

// Base UI Components
export { default as Button } from './Button';
export { default as Input } from './Input';
export { default as Select } from './Select';
export { default as SearchBar } from './SearchBar';
export { default as FilterPanel } from './FilterPanel';
export { default as DashboardFilters } from './DashboardFilters';
export { default as DraftRestoreModal } from './DraftRestoreModal';

// Form Components
export { default as FormField } from './FormField';
export { default as FormSection } from './FormSection';
export { default as FormGrid } from './FormGrid';
export { default as TimeInput } from './TimeInput';
export { default as DateInput } from './DateInput';
export { default as CurrencyInput } from './CurrencyInput';

// Config Form Components (CMS)
export {
  ConfigForm,
  TextFieldEditor,
  NumberFieldEditor,
  ColorFieldEditor,
  BooleanFieldEditor,
  ObjectFieldEditor,
  ArrayFieldEditor
} from './ConfigForm';

// Display Components
export { default as StatCard } from './StatCard';
export { default as EmptyState } from './EmptyState';
export { default as EntryRow } from './EntryRow';
export { default as Card } from './Card';
export { default as Badge } from './Badge';
export { default as Tooltip } from './Tooltip';
export { default as InfoBox } from './InfoBox';

// Table Components
export { Table, TableHeader, TableRow } from './Table';
export { default as DataTable } from './DataTable';
export { default as AdvancedDataGrid } from './AdvancedDataGrid';
export { default as GridCell, GridProvider, useGridContext } from './GridCell';
export { default as StaffGrid } from './StaffGrid';

// Layout Components
export { default as PageHeader } from './PageHeader';
export { default as PageWrapper } from './PageWrapper';
export { default as PageLayout } from './PageLayout';
export { default as Section } from './Section';
export { default as Grid } from './Grid';
export { default as Flex } from './Flex';
export { default as Spacer } from './Spacer';
export { default as Pagination } from './Pagination';
export { default as Layout } from './Layout';
export { default as MobileHeader } from './MobileHeader';

// Modal Components
export { default as Modal } from './Modal';
export { default as ConfirmModal } from './ConfirmModal';
export { default as FormModal } from './FormModal';
export { default as DetailModal } from './DetailModal';

// Existing Components (for completeness)
export { default as LoadingScreen } from './LoadingScreen';
export { default as NotificationBar } from './NotificationBar';
export { default as Sidebar } from './Sidebar';
export { default as SearchableDropdown } from './SearchableDropdown';
export { default as MultiSelectDropdown } from './MultiSelectDropdown';
export { default as SmartTimeInput } from './SmartTimeInput';

// Charts System (Modular ECharts)
export {
  BaseChart,
  ChartGrid,
  ChartRow,
  ChartCol,
  LineChartCard,
  BarChartCard,
  PieChartCard,
  GaugeChartCard,
  FunnelChartCard,
  ScatterChartCard,
  HeatmapChartCard,
  RadarChartCard,
  TreemapChartCard,
  SankeyChartCard,
  CalendarChartCard,
  CandlestickChartCard,
  BoxplotChartCard,
  ParallelChartCard,
  TreeChartCard,
  SunburstChartCard,
  GraphChartCard,
  ThemeRiverChartCard,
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
} from './Charts';

// Specialized Chart Components
export { default as StaffPerformanceChart } from './StaffPerformanceChart';
export { default as CurrencyAmountChart } from './CurrencyAmountChart';
export { default as GenericBarChart } from './charts/GenericBarChart';

// Load Testing Components
export { default as LoadGenerator } from './LoadGenerator/LoadGenerator';

// Future components to add:
// export { default as Card } from './Card';
// export { default as Badge } from './Badge';
// export { default as Table } from './Table';

