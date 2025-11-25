# 📊 Dynamic Chart Registration System

> **Smart ECharts registration that only loads what you actually use**

---

## 🎯 Problem

ECharts is a powerful but **heavy** library. If you import and register all chart types, your bundle grows significantly even if you only use a few chart types.

**Example:**
- Registering **18 chart types**: 1,618kb (469kb gzipped)
- Registering **3 chart types**: 1,393kb (398kb gzipped)
- **Savings: 225kb raw / 71kb gzipped (-15%)**

---

## ✅ Solution: Dynamic Registration

`src/components/Charts/BaseChart.jsx` now **only registers chart types you actually use**.

### **Currently Registered (Production):**

```javascript
// Only 3 chart types currently used in InteractiveCharts.jsx
import { LineChart, BarChart, PieChart } from 'echarts/charts';

// Only essential components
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

echarts.use([
  LineChart, BarChart, PieChart,
  GridComponent, TooltipComponent, LegendComponent, DataZoomComponent,
  TitleComponent, ToolboxComponent, MarkLineComponent, MarkPointComponent,
  CanvasRenderer,
]);
```

### **How to Add More Chart Types:**

When you need to use a new chart type in production, uncomment the relevant imports in `src/components/Charts/BaseChart.jsx`:

```javascript
// Uncomment the chart types you need:
// import { GaugeChart, FunnelChart } from 'echarts/charts';
// import { ScatterChart, HeatmapChart, TreemapChart } from 'echarts/charts';
// import { RadarChart, SankeyChart, CandlestickChart } from 'echarts/charts';
// import { BoxplotChart, ParallelChart, TreeChart, SunburstChart } from 'echarts/charts';
// import { GraphChart, ThemeRiverChart } from 'echarts/charts';

// Uncomment advanced components if needed:
// import { VisualMapComponent, RadarComponent, CalendarComponent } from 'echarts/components';
// import { ParallelComponent, SingleAxisComponent } from 'echarts/components';
```

Then add them to the `echarts.use()` array:

```javascript
echarts.use([
  // Chart types
  LineChart, BarChart, PieChart,
  GaugeChart, // ← Add your new chart type here
  
  // Components
  GridComponent, TooltipComponent, LegendComponent, DataZoomComponent,
  TitleComponent, ToolboxComponent, MarkLineComponent, MarkPointComponent,
  RadarComponent, // ← Add component if needed
  
  CanvasRenderer,
]);
```

---

## 📊 All 18 Chart Types Available

Even though only 3 are registered by default, **all 18 chart card components exist** and are ready to use:

### **Basic (5):**
- `LineChartCard`, `BarChartCard`, `PieChartCard`, `GaugeChartCard`, `FunnelChartCard`

### **Advanced (6):**
- `ScatterChartCard`, `HeatmapChartCard`, `RadarChartCard`, `TreemapChartCard`, `SankeyChartCard`, `CalendarChartCard`

### **Expert (7):**
- `CandlestickChartCard`, `BoxplotChartCard`, `ParallelChartCard`, `TreeChartCard`, `SunburstChartCard`, `GraphChartCard`, `ThemeRiverChartCard`

**To use them:** Just uncomment the relevant chart type in `BaseChart.jsx`.

---

## 🎨 Charts Demo Page

The `ChartsDemo.jsx` page showcases all 18 chart types, but it's **commented out by default** to avoid bloating the production bundle.

**To enable for development:**
1. Uncomment `import ChartsDemo` in `src/main.jsx` (line 71)
2. Uncomment `<Route path="/charts-demo"...` in `src/main.jsx` (line 120)
3. Uncomment ALL chart imports in `src/components/Charts/BaseChart.jsx`
4. Rebuild: `pnpm run build`
5. Navigate to: `#/charts-demo`

**See:** `docs/DEV-REFERENCE.md` for full instructions

---

## 📈 Bundle Impact by Chart Type

Approximate impact of adding chart types (measured):

| Chart Type | Size Impact (raw) | Size Impact (gzipped) |
|------------|-------------------|----------------------|
| **Line** | ~15kb | ~5kb |
| **Bar** | ~15kb | ~5kb |
| **Pie** | ~15kb | ~5kb |
| **All 18 types** | ~225kb | ~71kb |

**Rule of thumb:** Each additional chart type adds ~12-15kb to your bundle.

---

## 🚀 Best Practices

### ✅ **DO:**
- Only register chart types you **actually use**
- Check `InteractiveCharts.jsx` and other pages for what's needed
- Uncomment types as you add new charts to production
- Keep demo page commented out in production

### ❌ **DON'T:**
- Don't register all 18 types "just in case"
- Don't enable the demo page in production
- Don't import unused `ChartCard` components

---

## 🔍 How to Audit What's Used

**Search for chart usage:**
```bash
# Find all chart type usages in production code
grep -r "type: 'line'" src/pages/
grep -r "type: 'bar'" src/pages/
grep -r "type: 'pie'" src/pages/
grep -r "BaseChart" src/pages/
```

**Check imports:**
```bash
# See what chart components are imported
grep -r "ChartCard" src/pages/
```

---

## 📝 Maintenance Checklist

When adding a new production chart:

1. ✅ Check if chart type is already registered in `BaseChart.jsx`
2. ✅ If not, uncomment the import and add to `echarts.use()`
3. ✅ Test the chart works
4. ✅ Measure bundle size impact
5. ✅ Update this document if needed

---

**Last Updated:** v1.0.98  
**Bundle Size:** 1,393kb (398kb gzipped)  
**Registered Types:** Line, Bar, Pie (3 of 18)  
**Maintainer:** AI Assistant

