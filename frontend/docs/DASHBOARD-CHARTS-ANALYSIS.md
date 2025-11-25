# Dashboard Charts Analysis & Recommendations

**Date:** 2025-10-13  
**Purpose:** Redesign dashboard charts with better logical flow and insights  
**Status:** 🎯 Analysis Complete - Ready for Implementation

---

## 📊 Current State Analysis

### What We Have (Data Fields):
- **Core:** Staff Name, Date, Function, Branch, Territory, Region
- **Customer:** Customer Name, RIM, Amount, Currency Type
- **Time Tracking:** 
  - Inbox Date/Time
  - Start Date/Time  
  - Completion Date/Time
  - Officer Working Minutes (calculated)
  - Supervisor 1/2 Start/End Times
- **Status:** Report Facility Status (Completed, Rejected, Pending, Draft, N/A, Deleted)
- **Quality:** First Time Submission (Yes/No)

### Current KPIs (Good!):
✅ Total Applications  
✅ Completed  
✅ Rejected  
✅ Success Rate  
✅ First Pass Yield (FPY)  
✅ Currency breakdowns  

### Problems with Current Charts:
❌ **No charts exist!** Only KPI cards  
❌ No trend visualization  
❌ No performance comparison  
❌ No bottleneck identification  
❌ No time-based patterns  
❌ No staff performance insights  

---

## 🎯 Recommended Chart Strategy

### **Chart Philosophy:**
1. **Tell a Story:** Flow from "What happened?" → "Who did it?" → "Where are problems?"
2. **Actionable Insights:** Every chart should drive a decision
3. **Progressive Disclosure:** Start broad, allow drill-down
4. **Context is King:** Always show targets/benchmarks

---

## 📈 Recommended Charts (Priority Order)

### **1. VOLUME TREND - Line Chart** 🔥
**Purpose:** Answer "Are we growing or declining?"

**Chart Type:** Line Chart (Multi-series)  
**X-Axis:** Date (grouped by day/week/month based on date range)  
**Y-Axis:** Count of entries  
**Series:**
- Submitted (all entries)
- Completed (green line)
- Rejected (red line)

**Why This Works:**
- Shows volume trends over time
- Identifies seasonality/patterns
- Management's #1 question: "Are we doing more or less?"

**Data Transformation:**
```javascript
// Group entries by date
const dailyData = entries.reduce((acc, entry) => {
  const date = entry.date;
  if (!acc[date]) acc[date] = { submitted: 0, completed: 0, rejected: 0 };
  acc[date].submitted++;
  if (entry.reportFacilityStatus === 'Completed') acc[date].completed++;
  if (entry.reportFacilityStatus === 'Rejected') acc[date].rejected++;
  return acc;
}, {});
```

**Interactions:**
- Click a point → Filter dashboard to that date
- Hover → Show exact counts

---

### **2. STAFF LEADERBOARD - Horizontal Bar Chart** 🔥
**Purpose:** Answer "Who are our top performers?"

**Chart Type:** Horizontal Bar Chart (Sorted, Top 10)  
**X-Axis:** Count/Minutes  
**Y-Axis:** Staff Name  
**Metrics to Toggle:**
- Total Applications (default)
- Completed Applications
- Success Rate %
- Avg Time per Application
- FPY %

**Why This Works:**
- Immediately shows top/bottom performers
- Drives healthy competition
- Identifies training needs (low performers)
- Recognizes high performers

**Visual Enhancements:**
- Color gradient (green for high, red for low)
- Show target line (e.g., 85% success rate)
- Clickable → Filter dashboard to that staff member

**Data Transformation:**
```javascript
const staffStats = entries.reduce((acc, entry) => {
  const staff = entry.staffName;
  if (!acc[staff]) acc[staff] = { total: 0, completed: 0, rejected: 0, totalMinutes: 0 };
  acc[staff].total++;
  if (entry.reportFacilityStatus === 'Completed') acc[staff].completed++;
  if (entry.reportFacilityStatus === 'Rejected') acc[staff].rejected++;
  acc[staff].totalMinutes += entry.officerWorkingMinutes || 0;
  return acc;
}, {});

// Calculate success rate and avg time
Object.keys(staffStats).forEach(staff => {
  const s = staffStats[staff];
  s.successRate = (s.completed / (s.completed + s.rejected)) * 100;
  s.avgTime = s.totalMinutes / s.total;
});

// Sort by selected metric, take top 10
const top10 = Object.entries(staffStats)
  .sort((a, b) => b[1][selectedMetric] - a[1][selectedMetric])
  .slice(0, 10);
```

---

### **3. FUNCTION BREAKDOWN - Donut/Pie Chart** 🔥
**Purpose:** Answer "What type of work are we doing?"

**Chart Type:** Donut Chart (better than pie - center for total)  
**Segments:** By Function (Loan Funding, Trade Finance, etc.)  
**Center Text:** Total Applications  

**Why This Works:**
- Immediate visual of workload distribution
- Helps with resource allocation
- Identifies if one function is dominating

**Interactions:**
- Click segment → Filter dashboard to that function
- Hover → Show count + percentage + avg time

**Data Transformation:**
```javascript
const functionBreakdown = entries.reduce((acc, entry) => {
  const func = entry.function || 'Unknown';
  if (!acc[func]) acc[func] = 0;
  acc[func]++;
  return acc;
}, {});
```

---

### **4. TIME ANALYSIS - Box Plot Chart** 🔥
**Purpose:** Answer "How long does work really take? Where are outliers?"

**Chart Type:** Box Plot (Whisker Chart)  
**X-Axis:** Function Type OR Staff Name  
**Y-Axis:** Officer Working Minutes  
**Shows:** Min, Q1, Median, Q3, Max, Outliers  

**Why This Works:**
- Shows distribution, not just average (averages lie!)
- Identifies outliers (Max values)
- Shows consistency (tight box = consistent, wide box = variable)
- Perfect for time tracking data

**Interactions:**
- Click outlier point → Navigate to that entry
- Hover → Show ref ID and exact time

**Data Transformation:**
```javascript
// Group times by function
const timesByFunction = entries.reduce((acc, entry) => {
  const func = entry.function || 'Unknown';
  if (!acc[func]) acc[func] = [];
  if (entry.officerWorkingMinutes > 0) {
    acc[func].push(entry.officerWorkingMinutes);
  }
  return acc;
}, {});

// Calculate box plot stats for each function
const boxPlotData = Object.entries(timesByFunction).map(([func, times]) => {
  times.sort((a, b) => a - b);
  const q1 = times[Math.floor(times.length * 0.25)];
  const median = times[Math.floor(times.length * 0.5)];
  const q3 = times[Math.floor(times.length * 0.75)];
  const min = times[0];
  const max = times[times.length - 1];
  return { name: func, min, q1, median, q3, max };
});
```

---

### **5. BRANCH PERFORMANCE HEATMAP** 🔥
**Purpose:** Answer "Which branches are struggling?"

**Chart Type:** Heatmap  
**X-Axis:** Branch Name  
**Y-Axis:** Metric (Success Rate, Avg Time, Volume)  
**Color:** Green (good) → Red (bad)  

**Why This Works:**
- Quickly identifies problem areas
- Shows multiple metrics at once
- Geographic patterns become obvious

**Interactions:**
- Click cell → Filter to that branch + metric
- Hover → Show exact value

**Data Transformation:**
```javascript
const branchStats = entries.reduce((acc, entry) => {
  const branch = entry.branch || 'Unknown';
  if (!acc[branch]) acc[branch] = { total: 0, completed: 0, rejected: 0, totalMinutes: 0 };
  acc[branch].total++;
  if (entry.reportFacilityStatus === 'Completed') acc[branch].completed++;
  if (entry.reportFacilityStatus === 'Rejected') acc[branch].rejected++;
  acc[branch].totalMinutes += entry.officerWorkingMinutes || 0;
  return acc;
}, {});

// Calculate metrics and normalize for heatmap (0-100 scale)
const heatmapData = Object.entries(branchStats).map(([branch, stats]) => ({
  branch,
  successRate: (stats.completed / (stats.completed + stats.rejected)) * 100,
  avgTime: stats.totalMinutes / stats.total,
  volume: stats.total
}));
```

---

### **6. FPY TREND - Area Chart**
**Purpose:** Answer "Is our quality improving?"

**Chart Type:** Area Chart  
**X-Axis:** Date (grouped by week/month)  
**Y-Axis:** FPY % (0-100)  
**Benchmark Line:** 85% target  

**Why This Works:**
- Quality metric over time
- Shows if training/process improvements are working
- Target line makes it actionable

**Data Transformation:**
```javascript
// Group by date
const fpyByDate = entries.reduce((acc, entry) => {
  const date = entry.date;
  if (!acc[date]) acc[date] = { firstTime: 0, firstTimeCompleted: 0 };
  if (entry.firstTimeSubmissionLoan === 'Yes') {
    acc[date].firstTime++;
    if (entry.reportFacilityStatus === 'Completed') acc[date].firstTimeCompleted++;
  }
  return acc;
}, {});

// Calculate FPY for each date
const fpyTrend = Object.entries(fpyByDate).map(([date, stats]) => ({
  date,
  fpy: (stats.firstTimeCompleted / stats.firstTime) * 100
}));
```

---

### **7. QUEUE TIME ANALYSIS - Stacked Bar Chart**
**Purpose:** Answer "Where is time being wasted?"

**Chart Type:** Stacked Bar Chart  
**X-Axis:** Function Type OR Staff Name  
**Y-Axis:** Minutes  
**Stacks:**
- Queue Time (Inbox → Start) - Orange
- Working Time (Start → Completion) - Blue
- Total Time - Label on top

**Why This Works:**
- Shows where bottlenecks are (queue vs work)
- If queue time > work time = staffing problem
- If work time high = process problem

**Data Transformation:**
```javascript
const timeBreakdown = entries.map(entry => {
  const queueTime = calculateMinutes(entry.inboxTime, entry.officerStartTime);
  const workTime = entry.officerWorkingMinutes || 0;
  return {
    name: entry.function,
    queueTime,
    workTime,
    total: queueTime + workTime
  };
});

// Average by function
const avgByFunction = timeBreakdown.reduce((acc, entry) => {
  if (!acc[entry.name]) acc[entry.name] = { queueTime: [], workTime: [] };
  acc[entry.name].queueTime.push(entry.queueTime);
  acc[entry.name].workTime.push(entry.workTime);
  return acc;
}, {});
```

---

### **8. SUCCESS RATE BY BRANCH - Gauge Chart Grid**
**Purpose:** Answer "Which branches meet targets?"

**Chart Type:** Small Gauge Charts (Grid of mini-gauges)  
**Each Gauge:** One branch  
**Needle:** Success Rate %  
**Zones:**
- Red: 0-70%
- Yellow: 70-85%
- Green: 85-100%

**Why This Works:**
- At-a-glance status of all branches
- Color-coded for urgency
- Fits many gauges in small space

---

## 🎨 Layout Recommendation

### **Page Structure:**

```
┌─────────────────────────────────────────────────────┐
│  📊 Dashboard Header + Filters (existing)           │
├─────────────────────────────────────────────────────┤
│  📈 KPI Cards (existing - keep these!)              │
├─────────────────────────────────────────────────────┤
│  TIER 1: EXECUTIVE VIEW                             │
│  ┌──────────────────┬──────────────────────────┐   │
│  │ 1. Volume Trend  │ 2. Staff Leaderboard     │   │
│  │ (Line Chart)     │ (Horizontal Bar)         │   │
│  │ 50% width        │ 50% width                │   │
│  └──────────────────┴──────────────────────────┘   │
├─────────────────────────────────────────────────────┤
│  TIER 2: OPERATIONAL VIEW                           │
│  ┌──────────┬──────────────┬─────────────────┐     │
│  │ 3. Func  │ 4. Time      │ 5. Branch       │     │
│  │ Breakdown│ Analysis     │ Heatmap         │     │
│  │ (Donut)  │ (Box Plot)   │ (Heatmap)       │     │
│  │ 33%      │ 33%          │ 33%             │     │
│  └──────────┴──────────────┴─────────────────┘     │
├─────────────────────────────────────────────────────┤
│  TIER 3: DEEP DIVE                                  │
│  ┌──────────────────┬──────────────────────────┐   │
│  │ 6. FPY Trend     │ 7. Queue vs Work Time    │   │
│  │ (Area Chart)     │ (Stacked Bar)            │   │
│  │ 50% width        │ 50% width                │   │
│  └──────────────────┴──────────────────────────┘   │
│  ┌─────────────────────────────────────────────┐   │
│  │ 8. Branch Success Rate Gauges (Grid)        │   │
│  │ Full width, 4-6 gauges per row              │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## 🎯 Implementation Priority

### **Phase 1 (Must Have):**
1. Volume Trend (Line Chart)
2. Staff Leaderboard (Horizontal Bar)
3. Function Breakdown (Donut)

### **Phase 2 (High Value):**
4. Time Analysis (Box Plot)
5. Branch Performance Heatmap

### **Phase 3 (Nice to Have):**
6. FPY Trend (Area Chart)
7. Queue vs Work Time (Stacked Bar)
8. Branch Gauges (Grid)

---

## 🔧 Technical Implementation Notes

### **Chart Library:** ECharts (already available in `src/components/charts/`)

### **Data Flow:**
1. Use existing `csvEntries` from Dashboard (already filtered)
2. Create `chartDataTransformers.js` utility
3. Each chart gets its own data transformer function
4. Keep chart components pure (only render, no logic)

### **Performance:**
- All calculations in `useMemo`
- Limit box plot to top 10 functions/staff
- Lazy load charts below fold
- Virtual scrolling for large datasets

### **Interactivity:**
- Every chart click should filter the dashboard
- Use existing `setFilters` state
- Highlight active filter in chart
- "Reset Filters" button always visible

---

## 📊 Chart Component Structure

```javascript
// Example: VolumeT rendChart.jsx
import { LineChartCard } from '../components/charts';

const VolumeTrendChart = ({ data, onFilterChange }) => {
  const chartData = useMemo(() => {
    // Transform data for ECharts
    return transformVolumeTrend(data);
  }, [data]);

  const handleClick = (params) => {
    // Filter dashboard to clicked date
    onFilterChange({ startDate: params.name, endDate: params.name });
  };

  return (
    <LineChartCard
      title="Application Volume Trend"
      subtitle="Daily submissions over time"
      data={chartData}
      onClick={handleClick}
      height={400}
    />
  );
};
```

---

## ✅ Success Metrics

**A good dashboard redesign should:**
- ✅ Answer the 3 key questions: "What?", "Who?", "Where?"
- ✅ Reduce time to insight from minutes to seconds
- ✅ Drive actions (not just pretty pictures)
- ✅ Be understood by non-technical users
- ✅ Load in < 2 seconds

---

## 🚀 Next Steps

1. **Review & Approve:** User feedback on recommended charts
2. **Create Transformers:** Build `chartDataTransformers.js`
3. **Implement Phase 1:** Get 3 core charts working
4. **User Testing:** Validate insights are actionable
5. **Iterate:** Add Phase 2/3 based on feedback

---

**Questions to Consider:**
- Should staff leaderboard show all staff or just top/bottom 10?
- What should be the default date range for trends (30 days? 90 days?)?
- Should we add export functionality for charts (PNG/PDF)?
- Do we need drill-down capability (click chart → see detailed table)?

---

**End of Analysis** 🎯

