/**
 * @file BaseChart.jsx - Base chart component wrapper for all ECharts
 * @purpose Provide a consistent, reusable wrapper around ReactEChartsCore with common configuration
 * 
 * @description
 * BaseChart is the foundation for all chart components. It handles:
 * - ECharts initialization and registration
 * - Common configuration (theme, renderer, animation)
 * - Responsive sizing and container management
 * - Loading states and error boundaries
 * - Event handling (onClick, onHover, etc.)
 * 
 * @component BaseChart
 * @example
 * <BaseChart
 *   option={myChartOption}
 *   height="400px"
 *   onChartClick={(params) => console.log(params)}
 *   loading={false}
 * />
 */

import React from 'react';
import ReactEChartsCore from 'echarts-for-react/lib/core';
import * as echarts from 'echarts/core';

// ============================================================================
// PRODUCTION CHART TYPE REGISTRATION  
// ============================================================================
// Only import and register chart types that are ACTUALLY used in production
// to keep bundle size lean. ChartsDemo page is disabled, so we only include
// the chart types used by InteractiveCharts.jsx and other production pages.
//
// Currently used in InteractiveCharts.jsx: 
// - Line (3), Pie (3), Bar (6), Sunburst (1), Gauge (1), Scatter (1), Heatmap (1), Boxplot (1)
// ============================================================================

import { LineChart, BarChart, PieChart, SunburstChart } from 'echarts/charts';
import { GaugeChart, ScatterChart, HeatmapChart, BoxplotChart } from 'echarts/charts';

import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  TitleComponent,
  ToolboxComponent,
  MarkLineComponent,
  MarkPointComponent,
} from 'echarts/components';

// Additional components for production chart types only
import { VisualMapComponent, CalendarComponent } from 'echarts/components';

import { CanvasRenderer } from 'echarts/renderers';
import { portalTheme } from '../../theme';

// ============================================================================
// Register production chart types and components only
// ============================================================================
echarts.use([
  // Production chart types only (8 total - used by InteractiveCharts.jsx)
  LineChart,
  BarChart,
  PieChart,
  SunburstChart,
  GaugeChart,
  ScatterChart,
  HeatmapChart,
  BoxplotChart,
  
  // Essential components (used by all charts)
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  TitleComponent,
  ToolboxComponent,
  MarkLineComponent,
  MarkPointComponent,
  
  // Additional components for production chart types
  VisualMapComponent,
  CalendarComponent,
  
  // Renderer
  CanvasRenderer,
]);

// Register custom theme
echarts.registerTheme('portal', portalTheme);

/**
 * BaseChart Component
 * @param {Object} props
 * @param {Object} props.option - ECharts option configuration object
 * @param {string} [props.height="400px"] - Chart height (CSS value)
 * @param {string} [props.width="100%"] - Chart width (CSS value)
 * @param {Function} [props.onChartClick] - Chart click event handler
 * @param {Function} [props.onChartReady] - Chart ready callback
 * @param {boolean} [props.loading=false] - Show loading spinner
 * @param {string} [props.loadingText="Loading..."] - Loading text
 * @param {boolean} [props.notMerge=false] - Prevents merging with previous option
 * @param {string[]} [props.replaceMerge] - Array of components to replace instead of merge
 * @param {string} [props.theme="portal"] - ECharts theme name
 * @param {Object} [props.style] - Additional container styles
 * @param {string} [props.className] - Additional CSS classes
 */
const BaseChart = ({
  option,
  height = '400px',
  width = '100%',
  onChartClick,
  onChartReady,
  loading = false,
  loadingText = 'Loading...',
  notMerge = false,
  replaceMerge = ['series'],
  theme = 'portal',
  style = {},
  className = '',
  ...rest
}) => {
  const onEvents = {};

  if (onChartClick) {
    onEvents.click = onChartClick;
  }

  return (
    <div 
      className={`chart-container ${className}`}
      style={{ 
        width, 
        height,
        position: 'relative',
        ...style 
      }}
    >
      <ReactEChartsCore
        echarts={echarts}
        option={option}
        notMerge={notMerge}
        lazyUpdate={true}
        theme={theme}
        onChartReady={onChartReady}
        onEvents={onEvents}
        opts={{
          renderer: 'canvas',
          height: 'auto',
          width: 'auto',
        }}
        style={{ height: '100%', width: '100%' }}
        showLoading={loading}
        loadingOption={{
          text: loadingText,
          color: 'var(--color-primary)',
          textColor: '#6B7280',
          maskColor: 'rgba(255, 255, 255, 0.8)',
        }}
        {...rest}
      />
    </div>
  );
};

export default BaseChart;

