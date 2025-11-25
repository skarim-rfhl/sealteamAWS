# GenericBarChart Component - Complete Guide

## 🎯 Overview

**GenericBarChart** is a fully reusable, production-ready bar chart component built on ECharts. It handles all common bar chart patterns with minimal configuration.

**Location:** `src/components/charts/GenericBarChart/GenericBarChart.jsx`

**What it does:**
- ✅ Single Y-axis charts (count, sum, average)
- ✅ Dual Y-axis charts (two metrics side-by-side)
- ✅ Grouped/stacked bars (breakdown by status, category, etc.)
- ✅ Click interactions for cross-filtering
- ✅ Automatic data aggregation
- ✅ Selection states with visual feedback
- ✅ Horizontal or vertical orientation
- ✅ Smart formatting (amounts, percentages, etc.)
- ✅ Responsive design with proper spacing

---

## 📋 When to Use This Component

**Use GenericBarChart for:**
- Amount by currency, territory, staff, etc.
- Status breakdowns (Completed, Pending, Rejected)
- Performance metrics (count, sum, average)
- Comparisons across categories
- Time-based aggregations
- Any scenario where you need bars

**Don't use for:**
- Line charts (trends over time)
- Pie charts (proportions)
- Complex multi-dimensional data
- Non-aggregated raw data displays

---

## 🚀 Quick Start

### Example 1: Simple Bar Chart (Count)
```jsx
<GenericBarChart
  data={filteredData}
  xField="territory"
  yField="amount"
  aggregation="count"
  title="Entries by Territory"
  yAxisLabel="Number of Entries"
/>
```

### Example 2: Amount Chart (Sum)
```jsx
<GenericBarChart
  data={filteredData}
  xField="currencyType"
  yField="amount"
  aggregation="sum"
  title="Total Amount by Currency"
  yAxisLabel="Amount ($)"
/>
```

### Example 3: Grouped/Stacked Chart (Status Breakdown)
```jsx
<GenericBarChart
  data={filteredData}
  xField="currencyType"
  yField="amount"
  groupBy="reportFacilityStatus"
  aggregation="sum"
  title="Amount by Currency (by Status)"
  colors={{
    'Completed': config.colors.success,
    'Pending': config.colors.warning,
    'Rejected': config.colors.error
  }}
  stack={true}
  showStackToggle={true}
  onStackToggle={() => setStackMode(!stackMode)}
/>
```

### Example 4: Interactive Chart with Click Filtering
```jsx
const [selectedCurrencies, setSelectedCurrencies] = useState([]);

const handleCurrencyClick = useCallback((params) => {
  const currency = params.name;
  setSelectedCurrencies(prev => 
    prev.includes(currency)
      ? prev.filter(c => c !== currency)
      : [...prev, currency]
  );
}, []);

<GenericBarChart
  data={filteredData}
  xField="currencyType"
  yField="amount"
  aggregation="sum"
  selectedItems={selectedCurrencies}
  onItemClick={handleCurrencyClick}
  title="Total Amount by Currency"
/>
```

---

## 📖 Complete Props Reference

### Core Props (Required)

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `data` | Array | ✅ Yes | Data array to visualize |
| `xField` | String | ✅ Yes | Field name for X-axis categories (e.g., "territory") |
| `yField` | String | ✅ Yes | Field name for Y-axis values (e.g., "amount") |

### Display Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | String | "Bar Chart" | Chart title (shown in header) |
| `description` | String | - | Optional description text (removed in current implementation) |
| `yAxisLabel` | String | - | Label for Y-axis (e.g., "Amount ($)") |
| `style` | Object | `{ height: '400px' }` | Container styles |

### Aggregation Props

| Prop | Type | Default | Options | Description |
|------|------|---------|---------|-------------|
| `aggregation` | String | "count" | "count", "sum", "avg" | How to aggregate yField values |
| `sortBy` | String | "value" | "value", "label", "none" | What to sort by |
| `sortOrder` | String | "desc" | "asc", "desc" | Sort direction |

### Grouped/Stacked Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `groupBy` | String | - | Field to group bars by (e.g., "reportFacilityStatus") |
| `stack` | Boolean | `true` | Stack bars (true) or show side-by-side (false) |
| `showStackToggle` | Boolean | `false` | Show toggle button to switch modes |
| `onStackToggle` | Function | - | Callback when toggle is clicked |

### Dual Y-Axis Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `yField2` | String | - | Second Y-axis field (enables dual-axis) |
| `yAxisLabel2` | String | - | Label for second Y-axis |
| `aggregation2` | String | "avg" | Aggregation for second Y-axis |

### Interaction Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `selectedItems` | Array | `[]` | Currently selected X-axis items |
| `onItemClick` | Function | - | Click handler: `(params) => {}` |

### Visual Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `colors` | Array or Object | RBL base colors | Bar colors (see Colors section) |
| `showBorder` | Boolean | `true` | Show black borders on bars |
| `showLabels` | Boolean | `true` | Show value labels on bars |
| `horizontal` | Boolean | `false` | Horizontal bar chart |

---

## 🎨 Colors Prop

The `colors` prop accepts two formats:

### Array Format (Hash-Based)
Colors are assigned based on a hash of the item name:
```jsx
colors={[
  config.colors.primary,
  config.colors.purple,
  config.colors.magenta,
  config.colors.orange
]}
```

### Object Format (Direct Mapping)
Colors are mapped directly by name (recommended for status):
```jsx
colors={{
  'Completed': config.colors.success,   // Green
  'Pending': config.colors.warning,     // Orange
  'In Progress': config.colors.info,    // Blue
  'Rejected': config.colors.error,      // Red
  'Unknown': config.colors.neutral      // Gray
}}
```

**Available Colors:**
- `config.colors.success` - Green (#10B981)
- `config.colors.warning` - Orange (#F59E0B)
- `config.colors.error` - Red (#EF4444)
- `config.colors.info` - Blue (#3B82F6)
- `config.colors.primary` - Brand Blue (#1e99c6)
- `config.colors.purple` - Purple (#95348D)
- `config.colors.magenta` - Magenta (#C93593)
- `config.colors.orange` - Orange (#F78c2b)
- `config.colors.neutral` - Gray (#9CA3AF)

---

## 🔧 Features Explained

### 1. Data Aggregation
The component automatically aggregates data:
- **Count:** Number of entries per category
- **Sum:** Total of yField values per category
- **Avg:** Average of yField values per category

```jsx
// Count how many entries per territory
aggregation="count"

// Sum total amount per currency
aggregation="sum"

// Average processing time per staff
aggregation="avg"
```

### 2. Grouped/Stacked Bars
Use `groupBy` to split bars by a second dimension:

```jsx
// Group by status
groupBy="reportFacilityStatus"

// Group by region
groupBy="region"

// Group by any categorical field
groupBy="anyField"
```

**Stacked Mode (`stack={true}`):**
- Bars stack on top of each other
- Shows total height per category
- Good for seeing totals and proportions
- Labels inside bars (white text)

**Grouped Mode (`stack={false}`):**
- Bars sit side-by-side
- Easy to compare individual values
- Good for detailed comparisons
- Labels on top of bars (dark text)

### 3. Click Interactions
Enable cross-filtering by handling clicks:

```jsx
const [selectedItems, setSelectedItems] = useState([]);

const handleClick = useCallback((params) => {
  const itemName = params.name;
  setSelectedItems(prev => 
    prev.includes(itemName)
      ? prev.filter(i => i !== itemName)  // Deselect
      : [...prev, itemName]                // Select
  );
}, []);

<GenericBarChart
  selectedItems={selectedItems}
  onItemClick={handleClick}
  // ... other props
/>
```

**What happens:**
- Clicked bars get thicker borders
- `selectedItems` filters the data
- All charts update via `filteredData`
- Click again to deselect

### 4. Dual Y-Axis
Show two metrics side-by-side:

```jsx
<GenericBarChart
  xField="staffName"
  yField="amount"           // Left axis
  yField2="workingMinutes"  // Right axis
  aggregation="sum"
  aggregation2="avg"
  yAxisLabel="Amount ($)"
  yAxisLabel2="Avg Time (min)"
/>
```

### 5. Smart Formatting
The component auto-formats values:
- **Amounts:** Uses `formatSmartAmount()` (e.g., "$50K", "$1.2M")
- **Counts:** Integer formatting
- **Averages:** One decimal place
- **Time:** Custom formatting if field name contains "Time"

### 6. Selection States
Selected bars have visual feedback:
- Border width increases (2px → 3px)
- Emphasis on hover
- Shadow effects

---

## 📊 Chart Anatomy

```
┌─────────────────────────────────────────┐
│ Title                        [Toggle]   │ ← Header (white)
├─────────────────────────────────────────┤
│ Legend: ■ Item1 ■ Item2 ■ Item3         │ ← Legend (inside chart)
│                                         │
│  Y-axis                                 │
│  Label   ┌───┐                          │
│    ↓     │   │  ┌───┐                   │
│          │   │  │   │  ┌───┐            │
│        ──┴───┴──┴───┴──┴───┴──          │
│          Cat1  Cat2  Cat3               │
│              X-axis Labels              │
└─────────────────────────────────────────┘
```

**Components:**
1. **Header:** Title (left) + Toggle button (right)
2. **Legend:** Colored squares with labels
3. **Y-Axis:** Values with label
4. **X-Axis:** Category labels
5. **Bars:** Colored with borders
6. **Labels:** Values on/in bars
7. **Tooltip:** Hover for details

---

## 🎯 Questions to Ask When Adding a Bar Chart

### Step 1: Understand the Goal
1. **What are you trying to visualize?**
   - Example: "Total amount by currency"
   - Example: "Number of entries by territory"
   - Example: "Status breakdown per region"

2. **What categories go on the X-axis?**
   - Field name? (e.g., "territory", "currencyType", "staffName")
   - Should they be sorted? By value or label?

3. **What values go on the Y-axis?**
   - Field name? (e.g., "amount", "count", "minutes")
   - How to aggregate? (count, sum, average)
   - What's the label? (e.g., "Amount ($)", "Count")

### Step 2: Grouping/Breakdown
4. **Do you want to break down bars by another dimension?**
   - Example: "Show status breakdown for each currency"
   - GroupBy field? (e.g., "reportFacilityStatus")
   - Stacked or side-by-side?
   - Toggle button?

### Step 3: Interactivity
5. **Should clicking a bar filter other charts?**
   - If yes: Need useState + click handler
   - What should it filter on? (X-axis value)

6. **Do you need dual Y-axis?**
   - Second metric? (e.g., average time vs total amount)
   - Second aggregation type?

### Step 4: Styling
7. **What colors should be used?**
   - Status colors? (green/orange/red)
   - Brand colors? (blue/purple/magenta)
   - Custom mapping?

8. **Visual preferences:**
   - Show value labels on bars?
   - Show borders on bars?
   - Horizontal or vertical?

### Step 5: Data Source
9. **Where does the data come from?**
   - `filteredData` (recommended for cross-filtering)
   - `staffEntries` (raw data)
   - Computed/derived data

10. **What's the chart title?**
    - Clear, descriptive title
    - Example: "Total Amount by Currency (by Status)"

---

## ✅ Implementation Checklist

When adding a new bar chart:

- [ ] Decide on xField, yField, aggregation
- [ ] Choose title and yAxisLabel
- [ ] Determine if groupBy is needed
- [ ] Set up colors (array or object mapping)
- [ ] Add selectedItems state if interactive
- [ ] Add click handler if interactive
- [ ] Test with filtered data
- [ ] Verify tooltip formatting
- [ ] Check labels visibility
- [ ] Test stacked vs grouped modes (if applicable)
- [ ] Verify colors match design system
- [ ] Test responsiveness
- [ ] Build and verify in production

---

## 🐛 Common Issues & Solutions

### Issue: Bars too narrow
**Solution:** Reduce grid margins
```jsx
// In GenericBarChart.jsx, reduce left/right grid margins
grid: {
  left: '4%',   // Was '8%' or '12%'
  right: '4%',  // Was '8%'
}
```

### Issue: Labels overlap
**Solution:** Disable labels or rotate X-axis labels
```jsx
showLabels={false}
// OR adjust in chart option:
xAxis: {
  axisLabel: { rotate: 45 }
}
```

### Issue: Click not working
**Solution:** Check these:
1. Is `onItemClick` passed correctly?
2. Is click handler using `params.name` (not `params.data.name`)?
3. Is `selectedItems` an array (not null)?
4. Is `filteredData` actually filtering on `selectedItems`?

### Issue: Wrong colors in legend
**Solution:** Ensure `itemStyle.color` is at series level, not data level
```jsx
// CORRECT:
{
  name: groupName,
  type: 'bar',
  itemStyle: { color: groupColor },  // Series level
  data: [...]
}
```

### Issue: Double dollar signs in tooltip
**Solution:** Remove extra "$" - `formatSmartAmount()` includes it
```jsx
// WRONG:
value: `$${formatSmartAmount(param.value).display}`

// CORRECT:
value: formatSmartAmount(param.value).display
```

### Issue: Grouped bars too wide/narrow
**Solution:** Let ECharts auto-calculate width
```jsx
barWidth: stack ? '60%' : undefined,
barGap: stack ? undefined : '10%',
```

### Issue: Bars overlap when filtering (not stacking properly)
**Solution:** This is already fixed - chart uses `notMerge={true}`
```jsx
// In GenericBarChart.jsx, BaseChart is configured for full re-renders:
<BaseChart
  option={chartOption}
  notMerge={true}        // Forces complete re-render
  lazyUpdate={false}     // Updates immediately
/>
```
**Why this matters:** Without `notMerge={true}`, ECharts tries to merge the old chart state with the new one, causing bars to overlap instead of properly stacking when filtering from multiple categories to one.

---

## 📝 Real-World Examples

### Currency Amount Chart (Current Implementation)
```jsx
<GenericBarChart
  data={filteredData}
  xField="currencyType"
  yField="amount"
  groupBy="reportFacilityStatus"
  aggregation="sum"
  selectedItems={selectedCurrency}
  onItemClick={handleCurrencyClick}
  title="Total Amount by Currency (by Status)"
  yAxisLabel="Amount ($)"
  colors={{
    'Completed': config.colors.success,
    'Pending': config.colors.warning,
    'In Progress': config.colors.info,
    'Rejected': config.colors.error,
    'Unknown': config.colors.neutral
  }}
  showBorder={true}
  showLabels={true}
  sortBy="value"
  sortOrder="desc"
  stack={chartStackMode}
  onStackToggle={() => setChartStackMode(!chartStackMode)}
  showStackToggle={true}
  style={{ height: '400px' }}
/>
```

### Territory Performance Chart
```jsx
<GenericBarChart
  data={filteredData}
  xField="territory"
  yField="amount"
  aggregation="sum"
  selectedItems={selectedTerritories}
  onItemClick={handleTerritoryClick}
  title="Total Amount by Territory"
  yAxisLabel="Amount ($)"
  colors={[config.colors.primary, config.colors.purple]}
  showBorder={true}
  showLabels={true}
  sortBy="value"
  sortOrder="desc"
/>
```

### Staff Count Chart (Simple)
```jsx
<GenericBarChart
  data={filteredData}
  xField="staffName"
  yField="id"
  aggregation="count"
  title="Entries per Staff Member"
  yAxisLabel="Number of Entries"
  sortBy="value"
  sortOrder="desc"
/>
```

---

## 🎓 Best Practices

1. **Always use `filteredData`** for cross-filtering support
2. **Use semantic colors** for status (green/orange/red)
3. **Keep titles descriptive** - "Total Amount by Currency (by Status)"
4. **Enable click interactions** for drill-down UX
5. **Use object color mapping** for predictable status colors
6. **Show labels** unless they overlap
7. **Sort by value** descending for impact
8. **Test both stacked and grouped** modes if using groupBy
9. **Use `formatSmartAmount()`** for currency formatting
10. **Keep chart height consistent** across dashboard (400px)

---

## 🔄 Related Components

- **BaseChart:** Underlying ECharts wrapper
- **StaffPerformanceChart:** Specialized version with dual-axis
- **DashboardFilters:** Provides the filtered data
- **InteractiveCharts:** Main page using GenericBarChart

---

## 📚 Additional Resources

- **ECharts Documentation:** https://echarts.apache.org/en/index.html
- **Color System:** `configs/visual/colors.js`
- **Formatter Utils:** `src/utils/formatters.js`
- **Theme System:** `docs/reference/THEME-SYSTEM-GUIDE.md`

---

**Last Updated:** 2025-01-21  
**Version:** 1.0.0  
**Maintained By:** Development Team

