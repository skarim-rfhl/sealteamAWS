/**
 * @file chartDefaults.js - Chart configuration defaults
 * @purpose Centralize all chart behavior and appearance defaults
 * 
 * Used by: src/components/charts/chartHelpers.js and chart components
 * 
 * Benefits:
 * - Consistent chart behavior across all charts
 * - Single place to adjust chart settings
 * - Easy to customize for different brands
 */

export default {
  /**
   * Default chart features
   */
  features: {
    /**
     * Show data zoom slider by default?
     * @type {boolean}
     */
    showDataZoom: true,
    
    /**
     * Enable smooth lines for line charts?
     * @type {boolean}
     */
    smoothLines: true,
    
    /**
     * Show legend by default?
     * @type {boolean}
     */
    showLegend: true,
    
    /**
     * Show tooltip on hover?
     * @type {boolean}
     */
    showTooltip: true,
    
    /**
     * Enable chart animation?
     * @type {boolean}
     */
    enableAnimation: true,
  },
  
  /**
   * Title styling
   */
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    position: 'center',
    textColor: '#111827',
  },
  
  /**
   * Legend configuration
   */
  legend: {
    position: { top: 30 },
    orient: 'horizontal',
    align: 'center',
  },
  
  /**
   * Tooltip configuration
   */
  tooltip: {
    trigger: 'axis',
    confine: true,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    textStyle: {
      color: '#374151',
    },
  },
  
  /**
   * Axis configuration
   */
  axis: {
    label: {
      fontSize: 12,
      color: '#6b7280',
      rotate: 0,
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: '#e5e7eb',
        type: 'dashed',
      },
    },
  },
  
  /**
   * Line chart defaults
   */
  lineChart: {
    lineWidth: 3,
    symbolSize: 6,
    smooth: true,
  },
  
  /**
   * Bar chart defaults
   */
  barChart: {
    barWidth: '60%',
    barGap: '30%',
  },
  
  /**
   * Pie chart defaults
   */
  pieChart: {
    radius: ['40%', '70%'],
    labelPosition: 'outside',
    showLabel: true,
  },
  
  /**
   * Data zoom configuration
   */
  dataZoom: {
    type: 'slider',
    start: 0,
    end: 100,
    height: 25,
    bottom: 20,
  },
  
  /**
   * Grid (chart area) configuration
   */
  grid: {
    top: 80,
    left: 60,
    right: 40,
    bottom: 60,
    containLabel: true,
  },
  
  /**
   * Animation configuration
   */
  animation: {
    duration: 750,
    easing: 'cubicOut',
  },
};

