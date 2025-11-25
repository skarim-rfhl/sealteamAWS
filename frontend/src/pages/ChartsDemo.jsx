/**
 * @file ChartsDemo.jsx - Demo page showcasing all 18 chart types
 * @purpose Visual demonstration of the complete modular ECharts system
 * 
 * @description
 * This page displays all 18 available chart types with sample data to help developers:
 * - See what each chart type looks like
 * - Understand when to use each chart type
 * - Copy/paste example code for their own implementations
 * - Test chart interactions and responsiveness
 * 
 * @chartTypes
 * Basic: Line, Bar, Pie, Gauge, Funnel
 * Advanced: Scatter, Heatmap, Radar, Treemap, Sankey, Calendar
 * Expert: Candlestick, Boxplot, Parallel, Tree, Sunburst, Graph, ThemeRiver
 */

import React, { useMemo } from 'react';
import {
  PageWrapper,
  ChartGrid,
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
} from '../components/index.js';
import config from '../../configs/index.js';

const ChartsDemo = () => {
  // Sample data for each chart type
  const lineData = useMemo(() => ({
    xData: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [
      { name: 'Completed', data: [30, 45, 50, 60, 55, 70, 65], color: config.colors.success },
      { name: 'Pending', data: [15, 20, 18, 22, 25, 30, 28], color: config.colors.warning },
      { name: 'Rejected', data: [5, 8, 7, 10, 12, 15, 10], color: config.colors.error }
    ]
  }), []);

  const barData = useMemo(() => ({
    xData: ['North', 'South', 'East', 'West', 'Central'],
    series: [
      { name: 'Q1', data: [120, 200, 150, 180, 160], color: config.colors.primary },
      { name: 'Q2', data: [150, 220, 180, 200, 190], color: config.colors.secondary }
    ]
  }), []);

  const pieData = useMemo(() => ([
    { name: 'Completed', value: 335, color: config.colors.success },
    { name: 'Rejected', value: 135, color: config.colors.error },
    { name: 'Pending', value: 230, color: config.colors.warning },
    { name: 'In Progress', value: 180, color: config.colors.primary }
  ]), []);

  const gaugeData = useMemo(() => ({
    value: 78.5,
    title: 'Success Rate (%)',
    colors: [
      [0.2, config.colors.error],
      [0.5, config.colors.warning],
      [0.8, config.colors.success],
      [1, '#10b981']
    ]
  }), []);

  const funnelData = useMemo(() => ([
    { name: 'Leads', value: 1000 },
    { name: 'Qualified', value: 500 },
    { name: 'Proposals', value: 200 },
    { name: 'Negotiations', value: 100 },
    { name: 'Closed', value: 80 }
  ]), []);

  const scatterData = useMemo(() => {
    // Generate random scatter points (Amount vs Processing Time)
    return Array.from({ length: 50 }, () => [
      Math.random() * 10000, // Amount
      Math.random() * 24      // Time (hours)
    ]);
  }, []);

  const heatmapData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const times = ['9am', '12pm', '3pm', '6pm', '9pm'];
    const data = [];
    
    for (let i = 0; i < days.length; i++) {
      for (let j = 0; j < times.length; j++) {
        data.push([i, j, Math.floor(Math.random() * 20)]);
      }
    }
    
    return { xData: days, yData: times, data };
  }, []);

  const radarData = useMemo(() => ({
    indicators: [
      { name: 'Speed', max: 100 },
      { name: 'Accuracy', max: 100 },
      { name: 'Volume', max: 100 },
      { name: 'Quality', max: 100 },
      { name: 'Efficiency', max: 100 }
    ],
    series: [
      { name: 'Staff A', value: [80, 90, 70, 95, 85], color: config.colors.primary },
      { name: 'Staff B', value: [70, 85, 90, 80, 75], color: config.colors.secondary }
    ]
  }), []);

  const treemapData = useMemo(() => ([
    {
      name: 'North Region',
      value: 1000000,
      children: [
        { name: 'Branch A', value: 500000 },
        { name: 'Branch B', value: 300000 },
        { name: 'Branch C', value: 200000 }
      ]
    },
    {
      name: 'South Region',
      value: 800000,
      children: [
        { name: 'Branch D', value: 400000 },
        { name: 'Branch E', value: 400000 }
      ]
    },
    {
      name: 'East Region',
      value: 600000,
      children: [
        { name: 'Branch F', value: 350000 },
        { name: 'Branch G', value: 250000 }
      ]
    }
  ]), []);

  const sankeyData = useMemo(() => ({
    nodes: [
      { name: 'Received' },
      { name: 'Processing' },
      { name: 'Review' },
      { name: 'Approved' },
      { name: 'Rejected' }
    ],
    links: [
      { source: 'Received', target: 'Processing', value: 100 },
      { source: 'Processing', target: 'Review', value: 85 },
      { source: 'Processing', target: 'Rejected', value: 15 },
      { source: 'Review', target: 'Approved', value: 70 },
      { source: 'Review', target: 'Rejected', value: 15 }
    ]
  }), []);

  const calendarData = useMemo(() => {
    const data = [];
    const startDate = new Date('2024-01-01');
    
    // Generate sample data for the year
    for (let i = 0; i < 365; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const value = Math.floor(Math.random() * 20);
      const dateStr = date.toISOString().split('T')[0];
      data.push([dateStr, value]);
    }
    
    return data;
  }, []);

  // Expert chart data
  const candlestickData = useMemo(() => ({
    xData: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    data: [
      [100, 120, 80, 110, 90],   // [open, close, low, high]
      [90, 110, 70, 100, 85],
      [85, 105, 75, 95, 80],
      [80, 100, 70, 90, 75],
      [75, 95, 65, 85, 70]
    ]
  }), []);

  const boxplotData = useMemo(() => ({
    xData: ['Branch A', 'Branch B', 'Branch C', 'Branch D'],
    data: [
      [10, 20, 30, 40, 50],  // [min, Q1, median, Q3, max]
      [15, 25, 35, 45, 55],
      [12, 22, 32, 42, 52],
      [18, 28, 38, 48, 58]
    ]
  }), []);

  const parallelData = useMemo(() => ({
    dimensions: [
      { name: 'Amount', min: 0, max: 1000000 },
      { name: 'Time (days)', min: 0, max: 30 },
      { name: 'Score', min: 0, max: 100 },
      { name: 'Volume', min: 0, max: 1000 }
    ],
    data: [
      [500000, 15, 85, 800],
      [750000, 20, 90, 650],
      [300000, 10, 70, 900],
      [900000, 25, 95, 450],
      [600000, 18, 80, 750]
    ]
  }), []);

  const treeData = useMemo(() => ({
    layout: 'orthogonal',
    data: {
      name: 'CEO',
      children: [
        {
          name: 'VP Operations',
          children: [
            { name: 'Manager A', children: [{ name: 'Staff 1' }, { name: 'Staff 2' }] },
            { name: 'Manager B', children: [{ name: 'Staff 3' }, { name: 'Staff 4' }] }
          ]
        },
        {
          name: 'VP Finance',
          children: [
            { name: 'Manager C', children: [{ name: 'Staff 5' }] },
            { name: 'Manager D', children: [{ name: 'Staff 6' }, { name: 'Staff 7' }] }
          ]
        }
      ]
    }
  }), []);

  const sunburstData = useMemo(() => ([
    {
      name: 'North Region',
      children: [
        { name: 'Branch A', value: 100, children: [{ name: 'Commercial', value: 60 }, { name: 'Residential', value: 40 }] },
        { name: 'Branch B', value: 80, children: [{ name: 'Commercial', value: 45 }, { name: 'Residential', value: 35 }] }
      ]
    },
    {
      name: 'South Region',
      children: [
        { name: 'Branch C', value: 90, children: [{ name: 'Commercial', value: 55 }, { name: 'Residential', value: 35 }] },
        { name: 'Branch D', value: 70, children: [{ name: 'Commercial', value: 40 }, { name: 'Residential', value: 30 }] }
      ]
    }
  ]), []);

  const graphData = useMemo(() => ({
    nodes: [
      { id: '1', name: 'CEO', category: 0 },
      { id: '2', name: 'VP Operations', category: 1 },
      { id: '3', name: 'VP Finance', category: 1 },
      { id: '4', name: 'Manager A', category: 2 },
      { id: '5', name: 'Manager B', category: 2 },
      { id: '6', name: 'Manager C', category: 2 },
      { id: '7', name: 'Staff 1', category: 3 },
      { id: '8', name: 'Staff 2', category: 3 },
      { id: '9', name: 'Staff 3', category: 3 }
    ],
    links: [
      { source: '1', target: '2' },
      { source: '1', target: '3' },
      { source: '2', target: '4' },
      { source: '2', target: '5' },
      { source: '3', target: '6' },
      { source: '4', target: '7' },
      { source: '4', target: '8' },
      { source: '5', target: '9' }
    ],
    categories: ['Executive', 'VP', 'Manager', 'Staff']
  }), []);

  const themeRiverData = useMemo(() => ({
    categories: ['Commercial', 'Residential', 'Equipment'],
    data: [
      ['2024-01-01', 10, 'Commercial'],
      ['2024-01-01', 15, 'Residential'],
      ['2024-01-01', 5, 'Equipment'],
      ['2024-01-02', 12, 'Commercial'],
      ['2024-01-02', 18, 'Residential'],
      ['2024-01-02', 8, 'Equipment'],
      ['2024-01-03', 8, 'Commercial'],
      ['2024-01-03', 12, 'Residential'],
      ['2024-01-03', 3, 'Equipment'],
      ['2024-01-04', 15, 'Commercial'],
      ['2024-01-04', 20, 'Residential'],
      ['2024-01-04', 10, 'Equipment'],
      ['2024-01-05', 18, 'Commercial'],
      ['2024-01-05', 25, 'Residential'],
      ['2024-01-05', 12, 'Equipment']
    ]
  }), []);

  return (
    <PageWrapper>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: config.colors.primary }}>
          Charts Demo - All 18 Types
        </h1>
        <p className="text-gray-600">
          Complete showcase of the modular ECharts system with sample data
        </p>
      </div>

      {/* Section 1: Basic Charts */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4" style={{ color: config.colors.primary }}>
          Basic Charts (5 types)
        </h2>
        
        <ChartGrid cols={2} gap="24px">
          <LineChartCard
            title="1. Line Chart - Daily Trends"
            xData={lineData.xData}
            series={lineData.series}
            showDataZoom={true}
            yAxisName="Count"
          />
          
          <BarChartCard
            title="2. Bar Chart - Regional Sales"
            xData={barData.xData}
            series={barData.series}
            yAxisName="Amount ($k)"
          />
          
          <PieChartCard
            title="3. Pie Chart - Status Distribution"
            data={pieData}
          />
          
          <GaugeChartCard
            title="4. Gauge Chart - Success Rate"
            value={gaugeData.value}
            name={gaugeData.title}
            colors={gaugeData.colors}
          />
        </ChartGrid>
        
        <div className="mt-6">
          <FunnelChartCard
            title="5. Funnel Chart - Sales Pipeline"
            data={funnelData}
            height="450px"
          />
        </div>
      </div>

      {/* Section 2: Advanced Charts */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4" style={{ color: config.colors.secondary }}>
          Advanced Charts (6 types)
        </h2>
        
        <ChartGrid cols={2} gap="24px">
          <ScatterChartCard
            title="6. Scatter Chart - Amount vs Time"
            data={scatterData}
            xAxisName="Amount ($)"
            yAxisName="Processing Time (hrs)"
            color={config.colors.primary}
            symbolSize={12}
          />
          
          <HeatmapChartCard
            title="7. Heatmap - Activity by Day & Time"
            xData={heatmapData.xData}
            yData={heatmapData.yData}
            data={heatmapData.data}
          />
          
          <RadarChartCard
            title="8. Radar Chart - Staff Comparison"
            indicators={radarData.indicators}
            series={radarData.series}
          />
          
          <TreemapChartCard
            title="9. Treemap - Volume by Territory"
            data={treemapData}
          />
        </ChartGrid>
        
        <div className="mt-6">
          <SankeyChartCard
            title="10. Sankey Diagram - Application Flow"
            nodes={sankeyData.nodes}
            links={sankeyData.links}
            height="400px"
          />
        </div>
        
        <div className="mt-6">
          <CalendarChartCard
            title="11. Calendar Heatmap - 2024 Activity"
            year="2024"
            data={calendarData}
            height="250px"
          />
        </div>
      </div>

      {/* Section 3: Expert Charts */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4" style={{ color: config.colors.accent }}>
          Expert Charts (7 types)
        </h2>
        
        <ChartGrid cols={2} gap="24px">
          <CandlestickChartCard
            title="12. Candlestick - Financial Data"
            xData={candlestickData.xData}
            data={candlestickData.data}
            yAxisName="Price ($)"
          />
          
          <BoxplotChartCard
            title="13. Boxplot - Statistical Distribution"
            xData={boxplotData.xData}
            data={boxplotData.data}
            yAxisName="Processing Time (hrs)"
          />
          
          <ParallelChartCard
            title="14. Parallel - Multi-Dimensional Analysis"
            dimensions={parallelData.dimensions}
            data={parallelData.data}
          />
          
          <TreeChartCard
            title="15. Tree - Organizational Structure"
            layout={treeData.layout}
            data={treeData.data}
            height="400px"
          />
        </ChartGrid>
        
        <div className="mt-6">
          <SunburstChartCard
            title="16. Sunburst - Hierarchical Drill-Down"
            data={sunburstData}
            height="450px"
          />
        </div>
        
        <div className="mt-6">
          <GraphChartCard
            title="17. Graph - Network Visualization"
            nodes={graphData.nodes}
            links={graphData.links}
            categories={graphData.categories}
            height="400px"
          />
        </div>
        
        <div className="mt-6">
          <ThemeRiverChartCard
            title="18. ThemeRiver - Time Series Themes"
            categories={themeRiverData.categories}
            data={themeRiverData.data}
            height="350px"
          />
        </div>
      </div>

      {/* Info Footer */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
        <p className="text-lg font-semibold text-blue-900 mb-2">
          [SPARKLE] All 18 charts are interactive! [SPARKLE]
        </p>
        <p className="text-blue-700">
          Try hovering, clicking, and zooming on the charts above
        </p>
        <p className="text-sm text-blue-600 mt-2">
          See <code>docs/MODULAR-CHARTS-GUIDE.md</code> for full documentation
        </p>
        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="font-semibold text-blue-800">Basic (5)</div>
            <div className="text-blue-600">Line, Bar, Pie, Gauge, Funnel</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-blue-800">Advanced (6)</div>
            <div className="text-blue-600">Scatter, Heatmap, Radar, Treemap, Sankey, Calendar</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-blue-800">Expert (7)</div>
            <div className="text-blue-600">Candlestick, Boxplot, Parallel, Tree, Sunburst, Graph, ThemeRiver</div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default ChartsDemo;

