/**
 * @file charts.js - Professional ECharts theme for RFHL Portal Apps
 * @purpose Define ECharts-specific styling for charts and visualizations
 *
 * @description
 * This file contains the ECharts theme configuration optimized for banking/financial
 * applications. It provides a clean, professional design with carefully selected
 * colors, typography, and component styles for all chart types.
 *
 * **Theme Features:**
 * - Professional color palette (blue, green, red, gray, orange, purple)
 * - Inter font family for readability
 * - Consistent spacing and padding
 * - Dark tooltips with light text
 * - Subtle grid lines and borders
 * - Smooth animations
 *
 * **Chart Support:**
 * - Line charts (smooth lines, subtle area fills)
 * - Bar charts (rounded corners, subtle shadows)
 * - Pie charts (minimal borders, smooth transitions)
 * - Gauge charts (clean arcs, minimal decorations)
 * - Funnel charts (centered labels, clean design)
 *
 * @exports
 * - portalTheme: Complete ECharts theme object
 * - baseOption: Base chart configuration template
 *
 * @see src/components/charts/BaseChart.jsx - Where this theme is used
 * @see src/theme/theme.js - Main application theme
 * @see https://echarts.apache.org/en/theme-builder.html - ECharts theme builder
 */

// RFHL Portal Professional ECharts Theme - Bank-friendly, clean design
export const portalTheme = {
  color: ["#2563EB", "var(--color-success)", "#EF4444", "#6B7280", "#F59E0B", "#8B5CF6"],
  backgroundColor: "transparent",
  textStyle: {
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial",
    fontSize: 12,
  },
  title: {
    textStyle: {
      fontWeight: 600,
      color: "#111827",
      fontSize: 16,
    },
    subtextStyle: {
      color: "#6B7280",
      fontSize: 12,
    },
  },
  grid: {
    left: 24,
    right: 16,
    top: 32,
    bottom: 24,
    containLabel: true,
  },
  tooltip: {
    trigger: "axis",
    axisPointer: { type: "cross" },
    backgroundColor: "#111827",
    borderWidth: 0,
    textStyle: { color: "#F9FAFB" },
    borderRadius: 6,
    padding: [8, 12],
  },
  legend: {
    top: 8,
    textStyle: { color: "#374151" },
    itemWidth: 12,
    itemHeight: 8,
    itemGap: 16,
  },
  axisPointer: {
    lineStyle: { type: "dashed" },
  },
  xAxis: {
    axisLine: { lineStyle: { color: "#D1D5DB" } },
    axisLabel: { color: "#374151", fontSize: 11 },
    splitLine: { show: false },
    axisTick: { show: false },
  },
  yAxis: {
    axisLine: { show: false },
    axisLabel: { color: "#374151", fontSize: 11 },
    splitLine: {
      show: true,
      lineStyle: { color: "#E5E7EB" },
    },
    axisTick: { show: false },
  },
  toolbox: {
    feature: {
      saveAsImage: { show: true },
    },
  },
};

// Base option template for consistency
export const baseOption = {
  animation: true,
  animationDuration: 750,
  animationEasing: "cubicOut",
  dataset: [],
  grid: { containLabel: true },
  tooltip: { trigger: "axis" },
  legend: { top: 8 },
  xAxis: { type: "category" },
  yAxis: { type: "value" },
  dataZoom: [
    {
      type: "inside",
      throttle: 50,
    },
    {
      type: "slider",
      height: 18,
      borderColor: "#D1D5DB",
      textStyle: { color: "#6B7280" },
    },
  ],
};
