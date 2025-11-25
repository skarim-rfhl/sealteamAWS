# 🛠️ Developer Reference

> **Hidden pages, developer tools, and internal resources for the RFHL Portals Baseline**

---

## 📄 Hidden Demo Pages

These pages exist in the codebase but are **not visible in the navigation**. They're accessible via direct URL for developer reference and stakeholder demos.

### **Charts Demo Page**

**URL:** `#/charts-demo` (when enabled)  
**File:** `src/pages/ChartsDemo.jsx`  
**Purpose:** Comprehensive showcase of all 18 available chart types  
**Status:** ⚠️ **Commented out in production** (saves ~26kb raw / ~7kb gzipped)

**What's Included:**
- **Basic Charts (5):** Line, Bar, Pie, Gauge, Funnel
- **Advanced Charts (6):** Scatter, Heatmap, Radar, Treemap, Sankey, Calendar
- **Expert Charts (7):** Candlestick, Boxplot, Parallel, Tree, Sunburst, Graph, ThemeRiver

**How to Enable for Development:**
1. In `src/main.jsx`, uncomment line 71: `import ChartsDemo from "./pages/ChartsDemo.jsx";`
2. In `src/main.jsx`, uncomment line 120: `<Route path="/charts-demo" element={<ChartsDemo />} />`
3. Rebuild: `pnpm run build`
4. Navigate to: `#/charts-demo`

**Bundle Impact:**
- **With demo:** 1,643kb (475kb gzipped) - 760 modules
- **Without demo:** 1,618kb (469kb gzipped) - 759 modules
- **Savings:** 26kb raw / 7kb gzipped

**Use Cases:**
- Visual reference when deciding which chart type to use
- Copy/paste sample code for implementing charts
- Show stakeholders the visualization capabilities
- Test chart interactions and responsiveness

**Sample Data:**
- All charts include realistic sample data
- Interactive hover, click, and zoom functionality
- Config-driven colors (uses `configs/app.config.js`)

---

## 🔧 Developer Routes

These routes can be enabled for development but are commented out in production:

| Route | File | Status | Description |
|-------|------|--------|-------------|
| `#/charts-demo` | `src/pages/ChartsDemo.jsx` | ⚠️ Commented out | All 18 chart types with samples (uncomment in main.jsx to enable) |

---

## 📚 Related Documentation

- **Chart System:** See `docs/MODULAR-CHARTS-GUIDE.md` for full chart documentation
- **ECharts Reference:** See `docs/ECHARTS-COMPLETE-REFERENCE.md` for chart types and patterns
- **Color System:** See `docs/CHARTS-COLOR-EXAMPLES.md` for dynamic color handling
- **Configuration:** See `configs/app.config.js` for theme colors and settings

---

## 🚀 How to Add More Hidden Routes

1. **Create the page component** in `src/pages/`
2. **Add route in `src/main.jsx`:**
   ```javascript
   <Route path="/your-demo" element={<YourDemoPage />} />
   ```
3. **Do NOT add to navigation** in `src/components/Layout/Layout.jsx`
4. **Document here** in this file for future reference

---

## 💡 Tips

- Hidden routes are great for **developer tools**, **testing pages**, and **client demos**
- They don't clutter the production UI but remain accessible
- Always document hidden routes so they're not lost or forgotten
- Consider adding a **dev mode toggle** if you have many hidden routes

---

**Last Updated:** v1.0.91  
**Maintainer:** AI Assistant

