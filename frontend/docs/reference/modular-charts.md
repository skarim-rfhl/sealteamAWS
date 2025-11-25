# 📊 Modular ECharts System - Complete Guide

## 🎯 Overview

The modular ECharts system makes it **incredibly easy** to add, configure, and layout charts with minimal code. No more copying 100+ lines of chart configuration!

### **What You Get:**

✅ **Pre-built Chart Types:** **18 TYPES!** Line, Bar, Pie, Gauge, Funnel, Scatter, Heatmap, Radar, Treemap, Sankey, Calendar, Candlestick, Boxplot, Parallel, Tree, Sunburst, Graph, ThemeRiver  
✅ **Responsive Layouts:** 1-4 column grids, custom row/col spans  
✅ **Consistent Styling:** Theme-aware, matches app branding  
✅ **Event Handling:** Built-in onClick, onHover support  
✅ **Loading States:** Automatic spinners  
✅ **Chart Switching:** Easily change between chart types

---

## 🎨 Demo Page (Hidden from Navigation)

**A comprehensive demo page exists at:** `src/pages/ChartsDemo.jsx`

**How to Access:**
- Navigate directly to: `#/charts-demo` in your browser
- The page shows all 18 chart types with interactive sample data
- **Not included in production navigation** (developer reference only)
- Route exists in `main.jsx` but not in sidebar navigation

**Purpose:**
- Visual reference for all available chart types
- Copy/paste example code snippets
- Test chart interactions and responsiveness
- Show stakeholders what's possible

---

## 📦 Quick Start

### **1. Import Components**

```javascript
import { 
  ChartGrid,          // Layout system
  // Basic Charts (5)
  LineChartCard,
  BarChartCard,
  PieChartCard,
  GaugeChartCard,
  FunnelChartCard,
  // Advanced Charts (13)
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
} from '../components/Charts';
```

### **2. Use Pre-Configured Charts**

```jsx
<LineChartCard
  title="Sales Trend"
  xData={['Jan', 'Feb', 'Mar', 'Apr', 'May']}
  series={[
    { 
      name: 'Revenue', 
      data: [120, 200, 150, 180, 220], 
      color: '#22c55e' 
    },
    { 
      name: 'Cost', 
      data: [80, 120, 100, 110, 130], 
      color: '#ef4444' 
    }
  ]}
  height="400px"
  onChartClick={(params) => console.log('Clicked:', params)}
/>
```

**That's it! A fully functional, interactive line chart in 15 lines of code.**

---

## 🎨 Chart Types

### **1. Line Chart**

```jsx
<LineChartCard
  title="Daily Submissions"
  xData={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
  series={[
    { name: 'Completed', data: [30, 45, 50, 60, 55], color: '#22c55e' },
    { name: 'Pending', data: [15, 20, 18, 22, 25], color: '#f59e0b' }
  ]}
  showDataZoom={true}
  yAxisName="Count"
  height="400px"
/>
```

**Props:**
- `title` (string): Chart title
- `xData` (string[]): X-axis categories
- `series` (object[]): Data series
  - `name` (string): Series name
  - `data` (number[]): Data points
  - `color` (string): Line color
  - `smooth` (boolean): Smooth line (default: true)
- `showDataZoom` (boolean): Show zoom slider (default: true)
- `yAxisName` (string): Y-axis label
- `height` (string): Chart height (default: "400px")
- `onChartClick` (function): Click handler

---

### **2. Bar Chart**

```jsx
<BarChartCard
  title="Sales by Region"
  xData={['North', 'South', 'East', 'West']}
  series={[
    { name: 'Q1', data: [120, 200, 150, 180], color: '#22c55e' },
    { name: 'Q2', data: [150, 220, 160, 190], color: '#3b82f6' }
  ]}
  horizontal={false}
  stack={false}
  yAxisName="Sales ($K)"
  height="400px"
/>
```

**Props:**
- `horizontal` (boolean): Horizontal bars (default: false)
- `stack` (boolean): Stack bars (default: false)
- `yAxisName` (string): Left Y-axis label
- `yAxisName2` (string): Right Y-axis label (for dual-axis)
- For dual-axis, set `yAxisIndex: 1` in series

**Dual-Axis Example:**
```jsx
series={[
  { name: 'Amount', data: [100, 200, 150], color: '#22c55e', yAxisIndex: 0 },
  { name: 'Time', data: [30, 45, 35], color: '#3b82f6', yAxisIndex: 1 }
]}
yAxisName="Amount ($K)"
yAxisName2="Time (hrs)"
```

---

### **3. Pie Chart**

```jsx
<PieChartCard
  title="Status Distribution"
  data={[
    { name: 'Completed', value: 335, color: '#22c55e' },
    { name: 'Pending', value: 234, color: '#f59e0b' },
    { name: 'Rejected', value: 156, color: '#ef4444' }
  ]}
  donut={true}
  height="400px"
/>
```

**Props:**
- `data` (object[]): Pie slices
  - `name` (string): Slice label
  - `value` (number): Slice value
  - `color` (string): Slice color (optional)
- `donut` (boolean): Donut style (default: true)
- `radius` (array|string): Custom radius (default: ['40%', '70%'])

---

### **4. Gauge Chart**

```jsx
<GaugeChartCard
  title="Success Rate"
  value={85.5}
  min={0}
  max={100}
  unit="%"
  height="350px"
/>
```

**Props:**
- `value` (number): Current value
- `min` (number): Minimum value (default: 0)
- `max` (number): Maximum value (default: 100)
- `unit` (string): Unit label (default: '%')
- `colorStops` (array): Custom color gradient

**Custom Colors:**
```jsx
colorStops={[
  [0.2, '#ef4444'],  // Red (0-20%)
  [0.5, '#f59e0b'],  // Orange (20-50%)
  [0.8, '#22c55e'],  // Green (50-80%)
  [1, '#10b981']     // Dark Green (80-100%)
]}
```

---

### **5. Funnel Chart**

```jsx
<FunnelChartCard
  title="Sales Funnel"
  data={[
    { name: 'Leads', value: 1000 },
    { name: 'Qualified', value: 500 },
    { name: 'Proposals', value: 200 },
    { name: 'Closed', value: 80 }
  ]}
  height="450px"
/>
```

**Props:**
- `data` (object[]): Funnel stages (sorted descending)
  - `name` (string): Stage name
  - `value` (number): Stage value
  - `color` (string): Stage color (optional)

---

### **6. Scatter Chart**

**Use For:** Correlations, distributions, outlier detection

```jsx
<ScatterChartCard
  title="Amount vs Processing Time"
  data={[
    [1000, 5],  // [x, y]
    [2000, 10],
    [3000, 7],
    [4000, 12],
    [5000, 8]
  ]}
  xAxisName="Amount ($)"
  yAxisName="Time (hours)"
  color={config.colors.primary}
  symbolSize={20}
/>
```

**Props:**
- `data` (number[][]): 2D data points [[x, y], ...]
- `xAxisName` (string): X-axis label
- `yAxisName` (string): Y-axis label
- `color` (string): Point color
- `symbolSize` (number): Point size (default: 20)

---

### **7. Heatmap Chart**

**Use For:** Matrix data, density visualization, activity patterns

```jsx
<HeatmapChartCard
  title="Activity Heatmap"
  xData={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
  yData={['9am', '12pm', '3pm', '6pm', '9pm']}
  data={[
    [0, 0, 5],  // [x-index, y-index, value]
    [0, 1, 10],
    [1, 0, 8],
    // ... more data
  ]}
  colors={['#50a3ba', '#eac736', '#d94e5d']}
/>
```

**Props:**
- `xData` (string[]): X-axis categories
- `yData` (string[]): Y-axis categories
- `data` (number[][]): Heat values [[x, y, value], ...]
- `colors` (string[]): Color gradient

---

### **8. Radar Chart (Spider)**

**Use For:** Multi-attribute comparison, performance evaluation

```jsx
<RadarChartCard
  title="Staff Performance Comparison"
  indicators={[
    { name: 'Speed', max: 100 },
    { name: 'Accuracy', max: 100 },
    { name: 'Volume', max: 100 },
    { name: 'Quality', max: 100 },
    { name: 'Efficiency', max: 100 }
  ]}
  series={[
    { 
      name: 'Staff A', 
      value: [80, 90, 70, 95, 85], 
      color: config.colors.primary 
    },
    { 
      name: 'Staff B', 
      value: [70, 85, 90, 80, 75], 
      color: config.colors.secondary 
    }
  ]}
/>
```

**Props:**
- `indicators` (object[]): Radar axes
  - `name` (string): Axis name
  - `max` (number): Max value
- `series` (object[]): Data series
  - `name` (string): Series name
  - `value` (number[]): Values for each indicator
  - `color` (string): Series color

---

### **9. Treemap Chart**

**Use For:** Hierarchical proportions, nested data visualization

```jsx
<TreemapChartCard
  title="Loan Volume by Territory"
  data={[
    {
      name: 'North Region',
      value: 1000000,
      children: [
        { name: 'Branch A', value: 500000 },
        { name: 'Branch B', value: 500000 }
      ]
    },
    {
      name: 'South Region',
      value: 800000,
      children: [
        { name: 'Branch C', value: 400000 },
        { name: 'Branch D', value: 400000 }
      ]
    }
  ]}
/>
```

**Props:**
- `data` (object[]): Hierarchical data
  - `name` (string): Node name
  - `value` (number): Node value
  - `children` (object[]): Child nodes (optional)

---

### **10. Sankey Diagram**

**Use For:** Flow data, transitions, process visualization

```jsx
<SankeyChartCard
  title="Application Flow"
  nodes={[
    { name: 'Received' },
    { name: 'Processing' },
    { name: 'Approved' },
    { name: 'Rejected' }
  ]}
  links={[
    { source: 'Received', target: 'Processing', value: 100 },
    { source: 'Processing', target: 'Approved', value: 70 },
    { source: 'Processing', target: 'Rejected', value: 30 }
  ]}
/>
```

**Props:**
- `nodes` (object[]): Flow nodes
  - `name` (string): Node name
- `links` (object[]): Flow connections
  - `source` (string): Source node name
  - `target` (string): Target node name
  - `value` (number): Flow value

---

### **11. Calendar Heatmap**

**Use For:** Time-based activity visualization (GitHub-style)

```jsx
<CalendarChartCard
  title="Daily Activity - 2024"
  year="2024"
  data={[
    ['2024-01-01', 5],
    ['2024-01-02', 10],
    ['2024-01-03', 3],
    ['2024-01-15', 15],
    // ... more dates
  ]}
  colors={['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']}
  height="300px"
/>
```

**Props:**
- `year` (string): Year to display (e.g., '2024')
- `data` (Array[]): Date-value pairs [['YYYY-MM-DD', value], ...]
- `colors` (string[]): 5-color gradient (light to dark)

---

## 📐 Layout System

### **Simple Grid (Auto-Responsive)**

```jsx
<ChartGrid cols={2} gap="24px">
  <LineChartCard {...} />
  <PieChartCard {...} />
  <BarChartCard {...} />
  <GaugeChartCard {...} />
</ChartGrid>
```

**`cols` Options:**
- `1`: Full width (single column)
- `2`: Two columns (default, responsive)
- `3`: Three columns (responsive)
- `4`: Four columns (responsive)

---

### **Advanced Layout (Custom Spans)**

```jsx
<ChartRow gap="24px">
  <ChartCol span={8}>
    <LineChartCard {...} />  {/* Takes 8/12 columns (66%) */}
  </ChartCol>
  <ChartCol span={4}>
    <PieChartCard {...} />   {/* Takes 4/12 columns (33%) */}
  </ChartCol>
</ChartRow>

<ChartRow gap="24px">
  <ChartCol span={12}>
    <BarChartCard {...} />   {/* Full width */}
  </ChartCol>
</ChartRow>
```

**Bootstrap-Style Column Spans:** 1-12 (like Bootstrap grid)

---

## 🚀 Real-World Example

```jsx
import React, { useMemo } from 'react';
import { 
  ChartGrid, 
  ChartRow, 
  ChartCol,
  LineChartCard,
  BarChartCard,
  PieChartCard,
  GaugeChartCard,
  STATUS_COLORS 
} from '../components/Charts';

const MyDashboard = ({ data }) => {
  // Process your data
  const metrics = useMemo(() => {
    // ... your data processing logic
    return {
      timeTrend: { xData: [...], series: [...] },
      statusDist: { data: [...] },
      regionSales: { xData: [...], series: [...] },
      successRate: 85.5
    };
  }, [data]);

  return (
    <>
      {/* KPI Row - Full width line chart + small gauge */}
      <ChartRow gap="24px">
        <ChartCol span={9}>
          <LineChartCard
            title="Daily Submission Trend"
            xData={metrics.timeTrend.xData}
            series={metrics.timeTrend.series}
            height="350px"
          />
        </ChartCol>
        <ChartCol span={3}>
          <GaugeChartCard
            title="Success Rate"
            value={metrics.successRate}
            height="350px"
          />
        </ChartCol>
      </ChartRow>

      {/* 2-Column Grid */}
      <ChartGrid cols={2} gap="24px">
        <PieChartCard
          title="Status Distribution"
          data={metrics.statusDist.data}
        />
        <BarChartCard
          title="Sales by Region"
          xData={metrics.regionSales.xData}
          series={metrics.regionSales.series}
        />
      </ChartGrid>
    </>
  );
};

export default MyDashboard;
```

---

## 🎭 Advanced: Custom Chart Options

If you need more control, use `BaseChart` directly with custom options:

```jsx
import { BaseChart } from '../components/Charts';

const myCustomOption = {
  title: { text: 'My Custom Chart' },
  xAxis: { type: 'category', data: ['A', 'B', 'C'] },
  yAxis: { type: 'value' },
  series: [
    { type: 'bar', data: [10, 20, 30] }
  ]
};

<BaseChart
  option={myCustomOption}
  height="400px"
  onChartClick={(params) => console.log(params)}
/>
```

---

## 🔄 Chart Type Switching

Make charts switchable with a simple state variable:

```jsx
const [chartType, setChartType] = useState('line'); // 'line', 'bar', 'pie'

const renderChart = () => {
  const commonProps = {
    title: 'Sales Data',
    height: '400px'
  };

  switch (chartType) {
    case 'line':
      return <LineChartCard xData={...} series={...} {...commonProps} />;
    case 'bar':
      return <BarChartCard xData={...} series={...} {...commonProps} />;
    case 'pie':
      return <PieChartCard data={...} {...commonProps} />;
    default:
      return null;
  }
};

return (
  <>
    <select value={chartType} onChange={(e) => setChartType(e.target.value)}>
      <option value="line">Line</option>
      <option value="bar">Bar</option>
      <option value="pie">Pie</option>
    </select>
    {renderChart()}
  </>
);
```

---

## 🎨 Default Colors

```javascript
import { DEFAULT_COLORS, STATUS_COLORS } from '../components/Charts';

// Available colors:
DEFAULT_COLORS.primary   // var(--color-primary)
DEFAULT_COLORS.success   // '#22c55e'
DEFAULT_COLORS.warning   // '#f59e0b'
DEFAULT_COLORS.danger    // '#ef4444'
DEFAULT_COLORS.info      // '#3b82f6'

// Status colors:
STATUS_COLORS.Completed  // '#22c55e'
STATUS_COLORS.Rejected   // '#ef4444'
STATUS_COLORS.Pending    // '#f59e0b'
```

---

## ✅ Benefits

| Before (Manual) | After (Modular) |
|----------------|-----------------|
| 100+ lines per chart | ~10 lines per chart |
| Copy-paste configuration | Import & use component |
| Hard to maintain | Easy to update |
| Inconsistent styling | Theme-aware, consistent |
| Manual layout | Automatic responsive grid |
| Difficult to change types | One prop/state change |

---

## 📚 Complete API Reference

### **BaseChart Props**
- `option` (object): ECharts configuration
- `height` (string): Chart height
- `width` (string): Chart width
- `onChartClick` (function): Click handler
- `onChartReady` (function): Ready callback
- `loading` (boolean): Show loading spinner
- `theme` (string): Theme name

### **ChartGrid Props**
- `cols` (number): Number of columns (1-4)
- `gap` (string): Gap size
- `minHeight` (string): Min chart height

### **ChartRow/ChartCol Props**
- `gap` (string): Gap size
- `span` (number): Column span (1-12)

---

**🎉 That's it! You now have a powerful, modular chart system that makes adding analytics incredibly easy.**

For questions or issues, see `src/components/Charts/` for source code.

