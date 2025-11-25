# InteractiveCharts.jsx Development Guide

> **Purpose:** Essential documentation for working with the InteractiveCharts page  
> **When to Use:** BEFORE editing `src/pages/InteractiveCharts.jsx`  
> **Key Rule:** Read this guide first, then implement

---

## 🎯 Overview

The InteractiveCharts page is a **complex, working system** with established patterns. **DO NOT** reinvent or modify the architecture without understanding the existing implementation.

---

## 📋 Architecture

### **Data Flow**
1. `useAppContext()` → `staffEntries` (raw data)
2. `filteredData` (useMemo) → Applies all filters
3. Chart options (useMemo) → Process filtered data
4. `BaseChart` components → Render charts

### **Key Patterns**
- **All charts use `BaseChart`** with `option` prop
- **All chart options are `useMemo`** with `[filteredData, selected*]` dependencies
- **All click handlers use `useCallback`** for cross-filtering
- **All data processing follows the same pattern** (see examples below)

---

## 🔧 Working Chart Implementation Pattern

### **1. Data Processing Pattern (EXACT COPY FROM WORKING CHARTS)**
```javascript
const chartOption = useMemo(() => {
  // STEP 1: Build data aggregation object (EXACT PATTERN)
  const data = {};
  filteredData.forEach(entry => {
    const key = entry.someField || 'Not Set';
    if (!data[key]) {
      data[key] = { 
        totalAmount: 0, 
        totalTime: 0, 
        count: 0, 
        times: [],
        amounts: []
      };
    }
    
    data[key].count++;
    
    // Sum amounts (if applicable)
    const amount = parseFloat(entry.amount) || 0;
    if (amount > 0) {
      data[key].totalAmount += amount;
      data[key].amounts.push(amount);
    }
    
    // Sum working minutes (if applicable)
    const minutes = parseFloat(entry.officerWorkingMinutes) || 0;
    if (minutes > 0) {
      data[key].totalTime += minutes;
      data[key].times.push(minutes);
    }
  });

  // STEP 2: Convert to sorted array (EXACT PATTERN)
  const sortedData = Object.entries(data)
    .map(([name, data]) => ({
      name,
      totalAmount: data.totalAmount,
      totalTime: data.totalTime,
      count: data.count,
      avgAmount: data.amounts.length > 0 ? data.totalAmount / data.amounts.length : 0,
      avgTime: data.times.length > 0 ? data.totalTime / data.times.length : 0
    }))
    .sort((a, b) => {
      // Put Not Set at the end
      if (a.name === 'Not Set') return 1;
      if (b.name === 'Not Set') return -1;
      return b.totalAmount - a.totalAmount; // Sort by primary metric
    });

  const names = sortedData.map(r => r.name);
  
  // STEP 3: Create complex data objects with selection states (EXACT PATTERN)
  const seriesData = sortedData.map((item) => {
    const isSelected = selectedItems.includes(item.name);
    return {
      name: item.name,
      value: item.totalAmount, // or whatever metric
      itemStyle: {
        color: config.colors.primary, // Use config colors
        borderColor: isSelected ? config.colors.primary : config.colors.grayDark,
        borderWidth: isSelected ? 3 : 1,
        borderRadius: [0, 4, 4, 0]
      },
      emphasis: {
        itemStyle: {
          color: config.colors.primary,
          borderColor: config.colors.primary,
          borderWidth: isSelected ? 5 : 3,
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.3)'
        }
      }
    };
  });

  // STEP 4: Return complete ECharts option object
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function(params) {
        if (!params?.length) return '';
        const item = sortedData[params[0].dataIndex];
        return `<strong>${item.name}</strong><br/>
                Total: ${item.totalAmount}<br/>
                Count: ${item.count}<br/>`;
      }
    },
    grid: {
      left: '12%',
      right: '8%',
      top: '15%',
      bottom: '20%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: names,
      axisLabel: {
        rotate: 45,
        fontSize: 12,
        color: '#374151'
      },
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisTick: { show: false }
    },
    yAxis: [
      {
        type: 'value',
        name: 'Primary Metric',
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: { color: config.colors.primary, fontSize: 12 },
        axisLabel: {
          color: '#6B7280',
          formatter: function(value) {
            return value;
          }
        },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
      }
    ],
    series: [
      {
        id: 'chart-series',
        type: 'bar',
        name: 'Primary Metric',
        yAxisIndex: 0,
        data: seriesData,
        barHeight: '60%',
        label: {
          show: true,
          position: 'top',
          formatter: function(params) {
            return params.value;
          },
          fontSize: 11,
          fontWeight: 'bold',
          color: '#374151'
        },
        universalTransition: {
          enabled: true,
          seriesKey: 'chart-series'
        },
        animation: true,
        animationDuration: 800,
        animationEasing: 'elasticOut'
      }
    ]
  };
}, [filteredData, selectedItems]);
```

### **2. Click Handler Pattern**
```javascript
const handleChartClick = useCallback((params) => {
  if (params.componentType === 'series' && params.data) {
    const clickedItem = params.data.name;
    setSelectedItems(prev => {
      if (prev.includes(clickedItem)) {
        return prev.filter(item => item !== clickedItem);
      } else {
        return [...prev, clickedItem];
      }
    });
  }
}, []);
```

### **3. Chart Rendering Pattern**
```javascript
<BaseChart
  option={chartOption}
  style={{ height: '400px' }}
  onEvents={{
    'click': handleChartClick
  }}
/>
```

---

## 🚨 Critical Rules

### **DO NOT:**
- ❌ Use `BarChartCard` or other chart components
- ❌ Create simple data arrays
- ❌ Skip the complex `itemStyle` and `emphasis` objects
- ❌ Forget selection state integration
- ❌ Use different animation or transition patterns
- ❌ Create different tooltip structures

### **ALWAYS:**
- ✅ Use `BaseChart` with `option` prop
- ✅ Follow the exact data processing pattern
- ✅ Include selection state in data objects
- ✅ Use `useMemo` with proper dependencies
- ✅ Use `useCallback` for click handlers
- ✅ Include `universalTransition` and animation properties

---

## ✅ **What Made the Staff Chart Work (Analysis)**

### **Key Success Factors:**
1. **Exact Pattern Copy** - Copied `reportTypesOption` structure line-by-line
2. **Complex Data Objects** - Used full `itemStyle` and `emphasis` objects with selection states
3. **Proper Dependencies** - Added `selectedStaff` to useMemo dependencies `[filteredData, selectedStaff]`
4. **Existing Click Handler** - Used already-working `handleStaffClick` function
5. **BaseChart Usage** - Used `BaseChart` with `option` prop, not component wrappers

### **Critical Differences from Failed Attempts:**
- **Failed**: Simple data arrays like `[1, 2, 3]`
- **Success**: Complex objects with `{name, value, itemStyle, emphasis}`

- **Failed**: Missing selection state integration
- **Success**: `const isSelected = selectedStaff.includes(staff.name)`

- **Failed**: Wrong dependencies `[filteredData]`
- **Success**: `[filteredData, selectedStaff]` (includes all used state)

- **Failed**: Using `BarChartCard` component
- **Success**: Using `BaseChart` with complete ECharts option object

### **The Winning Formula:**
```javascript
// 1. Copy working chart structure exactly
// 2. Replace field names (reportFacilityType → staffName)
// 3. Replace metrics (totalAmount/totalTime → totalEntries/avgTime)
// 4. Keep all styling, selection, animation, tooltip logic
// 5. Use existing click handler
// 6. Add proper dependencies
```

---

## 📚 Reference Examples

### **Working Charts to Copy From:**
1. **`reportTypesOption`** (lines 686-894) - Dual axis bar chart
2. **`functionPerformanceOption`** (lines 897-1071) - Dual axis bar chart  
3. **`statusDistributionOption`** (lines 508-590) - Pie chart
4. **`timeTrendOption`** (lines 412-505) - Line chart

### **Key Files to Reference:**
- `docs/MODULAR-CHARTS-GUIDE.md` - Chart component usage
- `docs/ECHARTS-COMPLETE-REFERENCE.md` - ECharts documentation
- `docs/INTERACTIVE-CHARTS-REFACTOR-COMPLETE.md` - Implementation history

---

## 🔍 Debugging

### **If Chart Doesn't Work:**
1. Check console for data structure logs
2. Verify `filteredData` has expected fields
3. Ensure `useMemo` dependencies include all used state
4. Compare with working chart implementations
5. Check if `BaseChart` is properly imported

### **Common Issues:**
- **No data**: Check `filteredData` and field names
- **No interactions**: Check click handler and event binding
- **Wrong styling**: Compare `itemStyle` objects with working charts
- **Performance**: Ensure proper `useMemo` dependencies

---

## 📝 Implementation Checklist

Before adding a new chart:
- [ ] Read this guide completely
- [ ] Study a working chart implementation
- [ ] Copy the exact data processing pattern
- [ ] Include selection state integration
- [ ] Use proper `useMemo` dependencies
- [ ] Add click handler with `useCallback`
- [ ] Test with real data
- [ ] Verify cross-filtering works

---

## 🔒 **How to Guarantee Success Every Time**

### **The Foolproof Method:**
1. **Find a working chart** that's similar to what you want
2. **Copy the entire `useMemo` function** (lines 686-894 for `reportTypesOption`)
3. **Replace only these specific parts:**
   - Field name: `entry.reportFacilityType` → `entry.yourField`
   - Metrics: `totalAmount/totalTime` → `yourMetrics`
   - Variable names: `reportTypeData` → `yourData`
   - Selection state: `selectedReportTypes` → `selectedYourItems`
4. **Keep everything else identical** (styling, animation, tooltip, grid, etc.)
5. **Update dependencies:** `[filteredData, selectedYourItems]`
6. **Use existing click handler** or copy the pattern exactly

### **Why This Always Works:**
- ✅ **Proven structure** - Already working in production
- ✅ **All edge cases handled** - Selection, animation, tooltips, styling
- ✅ **Consistent behavior** - Matches other charts exactly
- ✅ **No reinvention** - Zero risk of breaking existing functionality

### **Red Flags (Stop and Copy Instead):**
- ❌ "I'll create a simpler version"
- ❌ "I'll use a different component"
- ❌ "I'll optimize the data structure"
- ❌ "I'll make it more modular"

**The working charts are already optimized and modular. Don't fix what isn't broken.**

---

**Remember: The InteractiveCharts page is a working system. Don't break it by trying to "improve" it without understanding the existing patterns first.**

---

## 🎨 Chart Rendering Quality

### **Text Sharpness & Resolution**

To improve text sharpness in charts without increasing font size, use `devicePixelRatio` in `BaseChart`:

**Configuration (in `src/components/charts/BaseChart.jsx`):**
```javascript
opts={{
  renderer: 'canvas',
  devicePixelRatio: 2,  // ← Improves text sharpness on high-DPI displays
  height: 'auto',
  width: 'auto',
}}
```

**What it does:**
- Renders charts at 2x resolution for sharper text
- Improves readability on high-DPI displays
- **Trade-off**: Uses more GPU/memory

**When to use:**
- ✅ Text appears blurry on charts
- ✅ Working with rotated or small labels
- ✅ High-DPI displays (Retina, 4K monitors)

**Performance notes:**
- If performance is an issue, reduce to `devicePixelRatio: 1.5`
- Or use SVG renderer: `renderer: 'svg'` (slower but better text quality)

---

**See also:** Chart configuration is handled by `BaseChart.jsx` component for all chart types.
