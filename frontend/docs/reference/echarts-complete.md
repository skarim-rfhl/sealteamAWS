# 📊 Apache ECharts - Complete Reference Guide

## 🎯 Overview

Apache ECharts is a powerful, enterprise-grade JavaScript charting library originally developed by Baidu and now maintained by Apache. It supports **20+ chart types**, advanced interactions, and massive datasets (100K+ points).

---

## 📋 ALL CHART TYPES (Complete List)

### **1. Basic Charts**

| Chart Type | Use Case | Complexity |
|------------|----------|------------|
| **Line** | Time series, trends, comparisons | ⭐ Easy |
| **Bar** | Categories, rankings, comparisons | ⭐ Easy |
| **Pie** | Proportions, distributions | ⭐ Easy |
| **Scatter** | Correlations, distributions, outliers | ⭐⭐ Medium |
| **Candlestick** | Stock prices, OHLC data | ⭐⭐ Medium |

### **2. Statistical Charts**

| Chart Type | Use Case | Complexity |
|------------|----------|------------|
| **Boxplot** | Statistical distributions, quartiles | ⭐⭐ Medium |
| **Heatmap** | Matrix data, correlations, density | ⭐⭐ Medium |
| **Parallel** | Multi-dimensional data analysis | ⭐⭐⭐ Advanced |
| **Sankey** | Flow data, energy flows, transitions | ⭐⭐⭐ Advanced |

### **3. Hierarchical Charts**

| Chart Type | Use Case | Complexity |
|------------|----------|------------|
| **Tree** | Organizational charts, hierarchies | ⭐⭐ Medium |
| **Treemap** | Hierarchical proportions, disk usage | ⭐⭐ Medium |
| **Sunburst** | Multi-level hierarchies, drill-down | ⭐⭐⭐ Advanced |

### **4. Graph & Network**

| Chart Type | Use Case | Complexity |
|------------|----------|------------|
| **Graph** | Relationships, networks, social graphs | ⭐⭐⭐ Advanced |
| **Force-directed Graph** | Dynamic network visualization | ⭐⭐⭐ Advanced |

### **5. Geographic**

| Chart Type | Use Case | Complexity |
|------------|----------|------------|
| **Map** | Geographic data, regions, heatmaps | ⭐⭐⭐ Advanced |
| **Geo (3D)** | Globe visualization, flight paths | ⭐⭐⭐ Advanced |

### **6. Specialized**

| Chart Type | Use Case | Complexity |
|------------|----------|------------|
| **Gauge** | KPIs, speedometers, progress | ⭐ Easy |
| **Funnel** | Conversion rates, pipelines | ⭐ Easy |
| **Radar** | Multi-attribute comparison | ⭐⭐ Medium |
| **ThemeRiver** | Time series with multiple themes | ⭐⭐⭐ Advanced |
| **Calendar** | Time-based heatmaps (GitHub style) | ⭐⭐ Medium |
| **Custom** | Anything you can draw on canvas | ⭐⭐⭐⭐ Expert |

### **7. 3D Charts** (with GL extension)

| Chart Type | Use Case | Complexity |
|------------|----------|------------|
| **3D Bar** | 3D visualizations | ⭐⭐⭐ Advanced |
| **3D Scatter** | 3D point clouds | ⭐⭐⭐ Advanced |
| **3D Surface** | Mathematical functions, terrain | ⭐⭐⭐ Advanced |
| **3D Line** | 3D trajectories | ⭐⭐⭐ Advanced |

---

## 🎨 COLOR HANDLING (Your Question!)

### **Q: How does ECharts handle colors when you have MANY categories?**

**Answer:** ECharts has several strategies:

### **1. Built-in Color Palette (Auto-Cycles)**

ECharts provides a default 10-color palette that automatically cycles:

```javascript
// Default ECharts colors (auto-applied)
const defaultColors = [
  '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de',
  '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc', '#d14a61'
];
```

**If you have 15 categories:** Colors 1-10 use palette, colors 11-15 repeat (11=1, 12=2, etc.)

### **2. Custom Theme Colors (Your Current Setup)**

In your `theme.ldc.js`:

```javascript
color: ["#2563EB", "#22c55e", "#EF4444", "#6B7280", "#F59E0B", "#8B5CF6"]
```

**Problem:** Only 6 colors! If you have 10+ functions, colors repeat.

### **3. Dynamic Color Generation (SOLUTION)**

I'll add this to your chart helpers:

```javascript
// Generate N distinct colors automatically
function generateColorPalette(count) {
  // Uses HSL color space for visually distinct colors
  return Array.from({ length: count }, (_, i) => {
    const hue = (i * 360 / count) % 360;
    return `hsl(${hue}, 70%, 60%)`;
  });
}
```

### **4. Smart Color Assignment (BEST PRACTICE)**

```javascript
// Assign colors based on status/category
const statusColors = {
  'Completed': '#22c55e',
  'Pending': '#f59e0b',
  'Rejected': '#ef4444',
  // ... explicit mappings
};

// For unmapped items, use auto-generated colors
const defaultPalette = generateColorPalette(20);
```

---

## 🔗 DRILL-DOWN & INTERACTIONS

### **1. Click to Navigate (Your Current Need)**

```javascript
<LineChartCard
  onChartClick={(params) => {
    // params.name = clicked category
    // params.value = clicked value
    // params.seriesName = which series was clicked
    
    // Navigate to detail page
    navigate(`/entries?filter=${params.name}`);
    
    // Or drill down to another chart
    setSelectedCategory(params.name);
  }}
/>
```

### **2. Drill-Down Pattern (Multi-Level)**

**Example: Territory → Branch → Staff**

```javascript
const [drillPath, setDrillPath] = useState(['root']);

const handleDrillDown = (params) => {
  setDrillPath(prev => [...prev, params.name]);
};

const handleDrillUp = () => {
  setDrillPath(prev => prev.slice(0, -1));
};

// Breadcrumb: Home > Territory > Branch
```

### **3. Cross-Chart Filtering (Your InteractiveCharts.jsx Pattern)**

```javascript
// Click on one chart, all others filter
const [globalFilter, setGlobalFilter] = useState(null);

<LineChartCard
  onChartClick={(params) => setGlobalFilter(params.name)}
  data={data.filter(d => !globalFilter || d.category === globalFilter)}
/>

<PieChartCard
  data={pieData.filter(d => !globalFilter || d.name === globalFilter)}
/>
```

### **4. Tooltip on Hover**

```javascript
// Built-in, no code needed!
// ECharts shows tooltip automatically
```

### **5. Legend Click (Show/Hide Series)**

```javascript
// Built-in, no code needed!
// Click legend items to toggle series visibility
```

### **6. DataZoom (Zoom & Pan)**

```javascript
<LineChartCard
  showDataZoom={true}  // Adds zoom slider
/>

// Users can zoom into specific time ranges
```

---

## 🏗️ ADVANCED FEATURES

### **1. Massive Datasets**

ECharts can handle **100K+ data points**:

```javascript
// Optimization for large datasets
{
  animation: false,  // Disable for performance
  progressive: 1000, // Render 1000 points at a time
  progressiveThreshold: 3000,
}
```

### **2. Real-Time Updates**

```javascript
// Live data streaming
useEffect(() => {
  const interval = setInterval(() => {
    setChartData(prev => [...prev.slice(-50), newDataPoint]);
  }, 1000);
  return () => clearInterval(interval);
}, []);
```

### **3. Multiple Y-Axes (Dual-Axis)**

```javascript
<BarChartCard
  series={[
    { name: 'Amount', data: [...], yAxisIndex: 0 },  // Left axis
    { name: 'Time', data: [...], yAxisIndex: 1 }     // Right axis
  ]}
  yAxisName="Amount ($)"
  yAxisName2="Time (hrs)"
/>
```

### **4. Dynamic Series (Add/Remove)**

```javascript
const [visibleSeries, setVisibleSeries] = useState(['Revenue', 'Cost']);

<LineChartCard
  series={allSeries.filter(s => visibleSeries.includes(s.name))}
/>

<button onClick={() => setVisibleSeries(prev => [...prev, 'Profit'])}>
  Add Profit Series
</button>
```

### **5. Custom Tooltips**

```javascript
const option = {
  tooltip: {
    formatter: (params) => {
      return `
        <strong>${params.name}</strong><br/>
        Revenue: $${params.value[0].toLocaleString()}<br/>
        Growth: ${params.value[1]}%<br/>
        <small>Click for details</small>
      `;
    }
  }
};
```

### **6. Mark Lines & Areas**

```javascript
// Add average line, max/min markers
{
  markLine: {
    data: [
      { type: 'average', name: 'Avg' },
      { xAxis: 'Q4', name: 'Target' }
    ]
  },
  markPoint: {
    data: [
      { type: 'max', name: 'Max' },
      { type: 'min', name: 'Min' }
    ]
  },
  markArea: {
    data: [[
      { xAxis: 'Mon' },
      { xAxis: 'Fri', itemStyle: { color: 'rgba(255,0,0,0.1)' } }
    ]]
  }
}
```

---

## 🎯 COMMON PATTERNS

### **Pattern 1: Dashboard with Filters**

```javascript
const [dateRange, setDateRange] = useState({ start: null, end: null });
const [selectedStatus, setSelectedStatus] = useState([]);

const filteredData = useMemo(() => 
  rawData
    .filter(d => !dateRange.start || d.date >= dateRange.start)
    .filter(d => selectedStatus.length === 0 || selectedStatus.includes(d.status))
, [rawData, dateRange, selectedStatus]);

<ChartGrid cols={2}>
  <LineChartCard data={filteredData} />
  <PieChartCard data={filteredData} />
</ChartGrid>
```

### **Pattern 2: Master-Detail (Click Chart → Show Table)**

```javascript
const [selectedCategory, setSelectedCategory] = useState(null);

<PieChartCard
  onChartClick={(params) => setSelectedCategory(params.name)}
/>

{selectedCategory && (
  <DataTable
    data={rawData.filter(d => d.category === selectedCategory)}
    title={`Details for ${selectedCategory}`}
  />
)}
```

### **Pattern 3: Time Series with Period Selector**

```javascript
const [period, setPeriod] = useState('month'); // 'day', 'week', 'month', 'year'

const aggregatedData = useMemo(() => {
  // Group data by selected period
  return groupByPeriod(rawData, period);
}, [rawData, period]);

<select value={period} onChange={(e) => setPeriod(e.target.value)}>
  <option value="day">Daily</option>
  <option value="week">Weekly</option>
  <option value="month">Monthly</option>
</select>

<LineChartCard data={aggregatedData} />
```

---

## 🚀 PERFORMANCE TIPS

### **1. Use `useMemo` for Chart Options**

```javascript
// GOOD: Only recalculates when data changes
const chartOption = useMemo(() => createLineChart({...}), [data]);

// BAD: Recalculates every render
const chartOption = createLineChart({...});
```

### **2. Limit Data Points**

```javascript
// If you have 10,000 points, sample them
const sampledData = data.length > 1000 
  ? sampleEveryNth(data, Math.ceil(data.length / 1000))
  : data;
```

### **3. Disable Animations for Large Datasets**

```javascript
{
  animation: data.length > 5000 ? false : true
}
```

---

## 📚 RESOURCES

### **Official Documentation:**
- **Website:** https://echarts.apache.org/
- **Examples:** https://echarts.apache.org/examples/en/index.html (400+ examples!)
- **Handbook:** https://echarts.apache.org/handbook/en/get-started/
- **API Reference:** https://echarts.apache.org/en/api.html

### **Your Modular System:**
- **Guide:** `docs/MODULAR-CHARTS-GUIDE.md`
- **Examples:** `docs/CHARTS-QUICK-EXAMPLE.md`
- **Source:** `src/components/Charts/`

---

## 🎯 NEXT STEPS FOR YOUR APP

### **1. Update Color Helpers (I'll do this next)**
Add dynamic color generation for many categories

### **2. Add More Chart Types**
We have 5 types now. I can add:
- Scatter
- Heatmap
- Radar
- Treemap
- Sankey
- Calendar

### **3. Add Drill-Down Examples**
Create a demo page showing drill-down patterns

### **4. Document Your Specific Use Cases**
- Territory → Branch drill-down
- Time period aggregation
- Status filtering

---

**Want me to:**
- Add dynamic color generation now?
- Create more chart type components?
- Build a drill-down example page?
- Something else?

