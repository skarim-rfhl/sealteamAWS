/**
 * @file chartHelpers.js - Reusable helpers for building ECharts configurations
 * @purpose Provide utility functions to quickly build common chart option patterns
 * 
 * @description
 * This module contains helper functions that generate ECharts option objects
 * for common chart types. Instead of writing repetitive config code, use these
 * helpers to create consistent, theme-aware charts with less boilerplate.
 *
 * **Color System:** All colors imported from config for single source of truth.
 * 
 * @example
 * import { createLineChart, createPieChart } from './chartHelpers';
 * 
 * const myChart = createLineChart({
 *   title: 'Sales Trend',
 *   xData: ['Jan', 'Feb', 'Mar'],
 *   series: [{ name: 'Sales', data: [120, 200, 150] }]
 * });
 *
 * @see configs/app.config.js - Color definitions
 */

import config from '../../../../configs/index.js';

/**
 * Create a line chart configuration
 * @param {Object} config
 * @param {string} config.title - Chart title
 * @param {string[]} config.xData - X-axis data (categories)
 * @param {Object[]} config.series - Series data array
 * @param {string} config.series[].name - Series name
 * @param {number[]} config.series[].data - Series data points
 * @param {string} [config.series[].color] - Line color
 * @param {boolean} [config.series[].smooth=true] - Smooth line
 * @param {boolean} [config.showDataZoom=true] - Show zoom slider
 * @param {string} [config.yAxisName=''] - Y-axis label
 * @returns {Object} ECharts option object
 */
export function createLineChart({
  title,
  xData,
  series,
  showDataZoom = true,
  yAxisName = '',
}) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 16, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'axis',
      formatter: function(params) {
        let result = params[0].name + '<br/>';
        params.forEach(param => {
          result += `${param.marker} ${param.seriesName}: ${param.value}<br/>`;
        });
        return result;
      }
    },
    legend: {
      data: series.map(s => s.name),
      top: 30
    },
    xAxis: {
      type: 'category',
      data: xData,
      axisLabel: { rotate: 45 }
    },
    yAxis: {
      type: 'value',
      name: yAxisName
    },
    series: series.map(s => ({
      name: s.name,
      type: 'line',
      data: s.data,
      smooth: s.smooth !== undefined ? s.smooth : true,
      lineStyle: { width: 3, color: s.color },
      itemStyle: { color: s.color }
    })),
    dataZoom: showDataZoom ? [{ type: 'slider', start: 0, end: 100 }] : [],
    animation: true,
    animationDuration: 800,
    animationEasing: 'elasticOut'
  };
}

/**
 * Create a bar chart configuration
 * @param {Object} config
 * @param {string} config.title - Chart title
 * @param {string[]} config.xData - X-axis data (categories)
 * @param {Object[]} config.series - Series data array
 * @param {string} config.series[].name - Series name
 * @param {number[]} config.series[].data - Series data points
 * @param {string} [config.series[].color] - Bar color
 * @param {string} [config.series[].yAxisIndex=0] - Y-axis index (for dual-axis)
 * @param {boolean} [config.horizontal=false] - Horizontal bar chart
 * @param {boolean} [config.stack=false] - Stack bars
 * @param {string} [config.yAxisName=''] - Left Y-axis label
 * @param {string} [config.yAxisName2=''] - Right Y-axis label (dual-axis)
 * @returns {Object} ECharts option object
 */
export function createBarChart({
  title,
  xData,
  series,
  horizontal = false,
  stack = false,
  yAxisName = '',
  yAxisName2 = '',
}) {
  const hasDualAxis = series.some(s => s.yAxisIndex === 1);
  
  const baseConfig = {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 16, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: series.map(s => s.name),
      top: 30
    },
    grid: {
      left: '3%',
      right: hasDualAxis ? '10%' : '4%',
      bottom: '10%',
      containLabel: true
    },
    series: series.map(s => ({
      name: s.name,
      type: 'bar',
      data: s.data,
      itemStyle: { color: s.color },
      yAxisIndex: s.yAxisIndex || 0,
      stack: stack ? 'total' : undefined
    })),
    animation: true,
    animationDuration: 800,
    animationEasing: 'elasticOut'
  };

  if (horizontal) {
    baseConfig.xAxis = { 
      type: 'value', 
      name: yAxisName,
      axisLabel: { fontSize: 12, color: '#374151' }
    };
    baseConfig.yAxis = { 
      type: 'category', 
      data: xData,
      axisLabel: { fontSize: 12, color: '#374151' }
    };
  } else {
    baseConfig.xAxis = { 
      type: 'category', 
      data: xData, 
      axisLabel: { rotate: 45, fontSize: 12, color: '#374151' }
    };
    baseConfig.yAxis = [
      { 
        type: 'value', 
        name: yAxisName,
        axisLabel: { fontSize: 12, color: '#374151' }
      },
      ...(hasDualAxis ? [{ 
        type: 'value', 
        name: yAxisName2,
        axisLabel: { fontSize: 12, color: '#374151' }
      }] : [])
    ];
  }

  return baseConfig;
}

/**
 * Create a pie chart configuration
 * @param {Object} config
 * @param {string} config.title - Chart title
 * @param {Object[]} config.data - Pie data array
 * @param {string} config.data[].name - Item name
 * @param {number} config.data[].value - Item value
 * @param {string} [config.data[].color] - Item color
 * @param {boolean} [config.donut=true] - Show as donut chart
 * @param {string} [config.radius=['40%', '70%']] - Pie radius [inner, outer]
 * @returns {Object} ECharts option object
 */
export function createPieChart({
  title,
  data,
  donut = true,
  radius = undefined,
}) {
  const finalRadius = radius || (donut ? ['40%', '70%'] : '70%');
  
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 16, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: 10
    },
    series: [
      {
        type: 'pie',
        radius: finalRadius,
        center: ['50%', '50%'],
        data: data.map(d => ({
          name: d.name,
          value: d.value,
          itemStyle: d.color ? { color: d.color } : undefined
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{b}\n{d}%',
          fontSize: 14,
          color: '#000000'
        },
        itemStyle: {
          borderColor: '#ffffff',
          borderWidth: 2
        }
      }
    ],
    animation: true,
    animationDuration: 800,
    animationEasing: 'elasticOut'
  };
}

/**
 * Create a gauge chart configuration
 * @param {Object} config
 * @param {string} config.title - Chart title
 * @param {number} config.value - Gauge value
 * @param {number} [config.min=0] - Minimum value
 * @param {number} [config.max=100] - Maximum value
 * @param {string} [config.unit='%'] - Value unit
 * @param {Object[]} [config.colorStops] - Color gradient stops
 * @returns {Object} ECharts option object
 */
export function createGaugeChart({
  title,
  value,
  min = 0,
  max = 100,
  unit = '%',
  colorStops = [
    [0.2, '#ef4444'],
    [0.5, '#f59e0b'],
    [0.8, '#22c55e'],
    [1, '#10b981']
  ],
}) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 16, fontWeight: 'bold' }
    },
    series: [
      {
        type: 'gauge',
        min,
        max,
        axisLine: {
          lineStyle: {
            width: 30,
            color: colorStops
          }
        },
        pointer: {
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          distance: -30,
          length: 8,
          lineStyle: {
            color: '#fff',
            width: 2
          }
        },
        splitLine: {
          distance: -30,
          length: 30,
          lineStyle: {
            color: '#fff',
            width: 4
          }
        },
        axisLabel: {
          color: 'auto',
          distance: 40,
          fontSize: 12
        },
        detail: {
          valueAnimation: true,
          formatter: `{value}${unit}`,
          color: 'auto',
          fontSize: 20
        },
        data: [{ value }]
      }
    ],
    animation: true,
    animationDuration: 800,
    animationEasing: 'elasticOut'
  };
}

/**
 * Create a funnel chart configuration
 * @param {Object} config
 * @param {string} config.title - Chart title
 * @param {Object[]} config.data - Funnel data array (sorted by value descending)
 * @param {string} config.data[].name - Stage name
 * @param {number} config.data[].value - Stage value
 * @param {string} [config.data[].color] - Stage color
 * @returns {Object} ECharts option object
 */
export function createFunnelChart({
  title,
  data,
}) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 16, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 50
    },
    series: [
      {
        type: 'funnel',
        left: '15%',
        top: 60,
        bottom: 60,
        width: '70%',
        min: 0,
        max: 100,
        minSize: '0%',
        maxSize: '100%',
        sort: 'descending',
        gap: 2,
        label: {
          show: true,
          position: 'inside',
          formatter: '{b}: {c}'
        },
        labelLine: {
          length: 10,
          lineStyle: {
            width: 1,
            type: 'solid'
          }
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1
        },
        emphasis: {
          label: {
            fontSize: 14
          }
        },
        data: data.map(d => ({
          name: d.name,
          value: d.value,
          itemStyle: d.color ? { color: d.color } : undefined
        }))
      }
    ],
    animation: true,
    animationDuration: 800,
    animationEasing: 'elasticOut'
  };
}

/**
 * Create a scatter chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<Array<number>>} config.data - 2D data points [[x1, y1], [x2, y2], ...]
 * @param {string} [config.xAxisName=''] - X-axis name
 * @param {string} [config.yAxisName=''] - Y-axis name
 * @param {string} [config.color] - Scatter point color
 * @param {number} [config.symbolSize=20] - Point size
 * @returns {Object} ECharts option object
 */
export function createScatterChart({ title, data = [], xAxisName = '', yAxisName = '', color, symbolSize = 20 }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item',
      axisPointer: { type: 'cross' },
      formatter: (params) => `${params.marker} (${params.value[0]}, ${params.value[1]})`
    },
    xAxis: {
      name: xAxisName,
      nameLocation: 'middle',
      nameGap: 30,
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed' } }
    },
    yAxis: {
      name: yAxisName,
      nameLocation: 'middle',
      nameGap: 40,
      type: 'value',
      splitLine: { lineStyle: { type: 'dashed' } }
    },
    series: [
      {
        type: 'scatter',
        data: data,
        symbolSize: symbolSize,
        itemStyle: color ? { color } : undefined,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ],
    animation: true
  };
}

/**
 * Create a heatmap chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<string>} config.xData - X-axis categories
 * @param {Array<string>} config.yData - Y-axis categories
 * @param {Array<Array<number>>} config.data - 2D data [[x, y, value], ...]
 * @param {Array<string>} [config.colors] - Color gradient [min, max]
 * @returns {Object} ECharts option object
 */
export function createHeatmapChart({ title, xData = [], yData = [], data = [], colors = ['#50a3ba', '#eac736', '#d94e5d'] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      position: 'top',
      formatter: (params) => `${yData[params.value[1]]}, ${xData[params.value[0]]}: ${params.value[2]}`
    },
    grid: {
      height: '60%',
      top: '15%',
      left: '15%',
      right: '10%'
    },
    xAxis: {
      type: 'category',
      data: xData,
      splitArea: { show: true }
    },
    yAxis: {
      type: 'category',
      data: yData,
      splitArea: { show: true }
    },
    visualMap: {
      min: 0,
      max: Math.max(...data.map(d => d[2])),
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '5%',
      inRange: {
        color: colors
      }
    },
    series: [
      {
        type: 'heatmap',
        data: data,
        label: {
          show: true
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ],
    animation: true
  };
}

/**
 * Create a radar chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<Object>} config.indicators - Radar indicators [{name, max}, ...]
 * @param {Array<Object>} config.series - Series data [{name, value: [...], color}, ...]
 * @returns {Object} ECharts option object
 */
export function createRadarChart({ title, indicators = [], series = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: series.map(s => s.name),
      bottom: 10
    },
    radar: {
      indicator: indicators,
      shape: 'polygon',
      splitNumber: 5,
      splitArea: {
        areaStyle: {
          color: ['rgba(114, 172, 209, 0.05)', 'rgba(114, 172, 209, 0.1)', 
                  'rgba(114, 172, 209, 0.15)', 'rgba(114, 172, 209, 0.2)', 
                  'rgba(114, 172, 209, 0.25)'],
          shadowColor: 'rgba(0, 0, 0, 0.2)',
          shadowBlur: 10
        }
      }
    },
    series: [
      {
        type: 'radar',
        data: series.map(s => ({
          name: s.name,
          value: s.value,
          itemStyle: s.color ? { color: s.color } : undefined
        }))
      }
    ],
    animation: true
  };
}

/**
 * Create a treemap chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<Object>} config.data - Hierarchical data [{name, value, children}, ...]
 * @returns {Object} ECharts option object
 */
export function createTreemapChart({ title, data = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      formatter: (info) => `${info.name}: ${info.value}`
    },
    series: [
      {
        type: 'treemap',
        data: data,
        leafDepth: 2,
        label: {
          show: true,
          formatter: '{b}\n{c}'
        },
        upperLabel: {
          show: true,
          height: 30
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 2
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        breadcrumb: {
          show: true,
          height: 30,
          bottom: 10
        }
      }
    ],
    animation: true
  };
}

/**
 * Create a sankey diagram configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<Object>} config.nodes - Node list [{name}, ...]
 * @param {Array<Object>} config.links - Link list [{source, target, value}, ...]
 * @returns {Object} ECharts option object
 */
export function createSankeyChart({ title, nodes = [], links = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        if (params.dataType === 'edge') {
          return `${params.data.source} → ${params.data.target}<br/>${params.data.value}`;
        }
        return `${params.name}<br/>${params.value}`;
      }
    },
    series: [
      {
        type: 'sankey',
        data: nodes,
        links: links,
        emphasis: {
          focus: 'adjacency'
        },
        lineStyle: {
          color: 'gradient',
          curveness: 0.5
        },
        label: {
          fontSize: 12
        }
      }
    ],
    animation: true
  };
}

/**
 * Create a calendar heatmap chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {string} config.year - Year to display
 * @param {Array<Array>} config.data - Data points [[date, value], ...]
 * @param {Array<string>} [config.colors] - Color gradient
 * @returns {Object} ECharts option object
 */
export function createCalendarChart({ title, year, data = [], colors = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'] }) {
  const maxValue = Math.max(...data.map(d => d[1]));
  
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      formatter: (params) => {
        return `${params.value[0]}<br/>${params.value[1]} entries`;
      }
    },
    visualMap: {
      min: 0,
      max: maxValue,
      type: 'piecewise',
      orient: 'horizontal',
      left: 'center',
      top: 65,
      pieces: [
        { min: 0, max: 0, color: colors[0] },
        { min: 1, max: Math.ceil(maxValue * 0.25), color: colors[1] },
        { min: Math.ceil(maxValue * 0.25) + 1, max: Math.ceil(maxValue * 0.5), color: colors[2] },
        { min: Math.ceil(maxValue * 0.5) + 1, max: Math.ceil(maxValue * 0.75), color: colors[3] },
        { min: Math.ceil(maxValue * 0.75) + 1, color: colors[4] }
      ]
    },
    calendar: {
      top: 120,
      left: 30,
      right: 30,
      cellSize: ['auto', 13],
      range: year,
      itemStyle: {
        borderWidth: 0.5,
        borderColor: '#fff'
      },
      yearLabel: { show: false }
    },
    series: [
      {
        type: 'heatmap',
        coordinateSystem: 'calendar',
        data: data
      }
    ],
    animation: true
  };
}

/**
 * Create a candlestick chart configuration (OHLC - Open, High, Low, Close)
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<string>} config.xData - Date/time labels
 * @param {Array<Array<number>>} config.data - OHLC data [[open, close, low, high], ...]
 * @returns {Object} ECharts option object
 */
export function createCandlestickChart({ title, xData = [], data = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      formatter: (params) => {
        const data = params[0].data;
        return `${params[0].name}<br/>
                Open: ${data[1]}<br/>
                Close: ${data[2]}<br/>
                Low: ${data[3]}<br/>
                High: ${data[4]}`;
      }
    },
    xAxis: {
      type: 'category',
      data: xData,
      scale: true,
      boundaryGap: false,
      axisLine: { onZero: false },
      splitLine: { show: false }
    },
    yAxis: {
      scale: true,
      splitArea: { show: true }
    },
    dataZoom: [
      { type: 'inside', start: 0, end: 100 },
      { show: true, type: 'slider', top: '90%', start: 0, end: 100 }
    ],
    series: [
      {
        type: 'candlestick',
        data: data,
        itemStyle: {
          color: '#22c55e',
          color0: '#ef4444',
          borderColor: '#10b981',
          borderColor0: '#dc2626'
        }
      }
    ],
    animation: true
  };
}

/**
 * Create a boxplot chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<string>} config.xData - Category names
 * @param {Array<Array<number>>} config.data - Boxplot data [[min, Q1, median, Q3, max], ...]
 * @returns {Object} ECharts option object
 */
export function createBoxplotChart({ title, xData = [], data = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item',
      axisPointer: { type: 'shadow' },
      formatter: (param) => {
        return `${param.name}<br/>
                Max: ${param.data[5]}<br/>
                Q3: ${param.data[4]}<br/>
                Median: ${param.data[3]}<br/>
                Q1: ${param.data[2]}<br/>
                Min: ${param.data[1]}`;
      }
    },
    xAxis: {
      type: 'category',
      data: xData,
      boundaryGap: true
    },
    yAxis: {
      type: 'value',
      name: 'Value'
    },
    series: [
      {
        type: 'boxplot',
        data: data,
        itemStyle: {
          color: 'rgba(30, 153, 198, 0.3)',
          borderColor: '#1e99c6'
        }
      }
    ],
    animation: true
  };
}

/**
 * Create a parallel coordinates chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<Object>} config.dimensions - Dimension definitions [{name, type, min, max}, ...]
 * @param {Array<Array>} config.data - Multi-dimensional data [[val1, val2, val3, ...], ...]
 * @returns {Object} ECharts option object
 */
export function createParallelChart({ title, dimensions = [], data = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item'
    },
    parallelAxis: dimensions.map((dim, index) => ({
      dim: index,
      name: dim.name,
      type: dim.type || 'value',
      min: dim.min,
      max: dim.max
    })),
    parallel: {
      left: '10%',
      right: '13%',
      bottom: 100,
      parallelAxisDefault: {
        type: 'value',
        nameLocation: 'end',
        nameGap: 20
      }
    },
    series: [
      {
        type: 'parallel',
        lineStyle: {
          width: 2
        },
        data: data
      }
    ],
    animation: true
  };
}

/**
 * Create a tree chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Object} config.data - Hierarchical tree data {name, children: [...]}
 * @param {string} [config.layout='orthogonal'] - Tree layout ('orthogonal' or 'radial')
 * @returns {Object} ECharts option object
 */
export function createTreeChart({ title, data = {}, layout = 'orthogonal' }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove'
    },
    series: [
      {
        type: 'tree',
        data: [data],
        top: '10%',
        bottom: '10%',
        layout: layout,
        orient: layout === 'orthogonal' ? 'LR' : 'radial',
        symbol: 'circle',
        symbolSize: 10,
        label: {
          position: layout === 'orthogonal' ? 'right' : 'radial',
          verticalAlign: 'middle',
          align: layout === 'orthogonal' ? 'left' : 'center',
          fontSize: 12
        },
        leaves: {
          label: {
            position: layout === 'orthogonal' ? 'right' : 'radial',
            verticalAlign: 'middle',
            align: layout === 'orthogonal' ? 'left' : 'center'
          }
        },
        expandAndCollapse: true,
        animationDuration: 550,
        animationDurationUpdate: 750
      }
    ],
    animation: true
  };
}

/**
 * Create a sunburst chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<Object>} config.data - Hierarchical data [{name, value, children}, ...]
 * @returns {Object} ECharts option object
 */
export function createSunburstChart({ title, data = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        return `${params.name}<br/>Value: ${params.value}`;
      }
    },
    series: [
      {
        type: 'sunburst',
        data: data,
        radius: [0, '90%'],
        label: {
          rotate: 'radial'
        },
        itemStyle: {
          borderWidth: 2,
          borderColor: '#fff'
        },
        emphasis: {
          focus: 'ancestor'
        }
      }
    ],
    animation: true
  };
}

/**
 * Create a graph (network) chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<Object>} config.nodes - Node list [{id, name, value, category}, ...]
 * @param {Array<Object>} config.links - Link list [{source, target, value}, ...]
 * @param {Array<string>} [config.categories] - Category names for legend
 * @returns {Object} ECharts option object
 */
export function createGraphChart({ title, nodes = [], links = [], categories = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        if (params.dataType === 'edge') {
          return `${params.data.source} → ${params.data.target}`;
        }
        return `${params.name}<br/>Value: ${params.value}`;
      }
    },
    legend: categories.length > 0 ? {
      data: categories,
      bottom: 10
    } : undefined,
    series: [
      {
        type: 'graph',
        layout: 'force',
        data: nodes,
        links: links,
        categories: categories.map(name => ({ name })),
        roam: true,
        label: {
          show: true,
          position: 'right',
          formatter: '{b}'
        },
        labelLayout: {
          hideOverlap: true
        },
        scaleLimit: {
          min: 0.4,
          max: 2
        },
        lineStyle: {
          color: 'source',
          curveness: 0.3
        },
        emphasis: {
          focus: 'adjacency',
          lineStyle: {
            width: 10
          }
        },
        force: {
          repulsion: 500,
          edgeLength: 100
        }
      }
    ],
    animation: true
  };
}

/**
 * Create a theme river chart configuration
 * @param {Object} config - Chart configuration
 * @param {string} config.title - Chart title
 * @param {Array<string>} config.categories - Theme categories
 * @param {Array<Array>} config.data - Time series data [[date, value, category], ...]
 * @returns {Object} ECharts option object
 */
export function createThemeRiverChart({ title, categories = [], data = [] }) {
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 18, fontWeight: 'bold' }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: 'rgba(0,0,0,0.2)',
          width: 1,
          type: 'solid'
        }
      }
    },
    legend: {
      data: categories,
      bottom: 10
    },
    singleAxis: {
      top: 80,
      bottom: 80,
      type: 'time',
      axisPointer: {
        animation: true,
        label: {
          show: true
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          opacity: 0.2
        }
      }
    },
    series: [
      {
        type: 'themeRiver',
        emphasis: {
          itemStyle: {
            shadowBlur: 20,
            shadowColor: 'rgba(0, 0, 0, 0.8)'
          }
        },
        data: data
      }
    ],
    animation: true
  };
}

/**
 * Default color palette for charts (from config)
 */
export const DEFAULT_COLORS = {
  primary: config.colors.primary,
  success: config.colors.success,
  warning: config.colors.warning,
  danger: config.colors.error,
  error: config.colors.error,
  info: config.colors.info,
  purple: config.colors.purple,
  pink: config.colors.magenta,
  cyan: config.colors.cyan,
  gray: config.colors.gray,
};

/**
 * Status-specific colors (from config)
 */
export const STATUS_COLORS = {
  'Completed': config.colors.success,
  'Rejected': config.colors.error,
  'Pending': config.colors.warning,
  'In Progress': config.colors.info,
  'Unknown': config.colors.gray,
};

/**
 * Generate N visually distinct colors using HSL color space
 * @param {number} count - Number of colors to generate
 * @param {number} [saturation=70] - Color saturation (0-100)
 * @param {number} [lightness=60] - Color lightness (0-100)
 * @returns {string[]} Array of HSL color strings
 * 
 * @example
 * const colors = generateColorPalette(15); // For 15 different functions
 * series.forEach((s, i) => s.color = colors[i]);
 */
export function generateColorPalette(count, saturation = 70, lightness = 60) {
  return Array.from({ length: count }, (_, i) => {
    const hue = (i * 360 / count) % 360;
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  });
}

/**
 * Get color for item with auto-fallback
 * Uses explicit mapping first, then generates colors for unmapped items
 * 
 * @param {string} name - Item name
 * @param {Object} [colorMap={}] - Explicit color mappings
 * @param {string[]} [allNames=[]] - All possible names (for consistent color generation)
 * @returns {string} Color string
 * 
 * @example
 * // Explicit colors for known statuses, auto-generated for functions
 * const color = getSmartColor('Completed', STATUS_COLORS);
 * const functionColor = getSmartColor('Underwriting', {}, allFunctions);
 */
export function getSmartColor(name, colorMap = {}, allNames = []) {
  // Use explicit mapping if available
  if (colorMap[name]) {
    return colorMap[name];
  }
  
  // Generate consistent color based on position in list
  if (allNames.length > 0) {
    const index = allNames.indexOf(name);
    if (index >= 0) {
      const palette = generateColorPalette(allNames.length);
      return palette[index];
    }
  }
  
  // Fallback: generate color based on hash of name
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 70%, 60%)`;
}

/**
 * Extended color palette (20 colors) - from config
 * Useful when you have many categories (10+)
 */
export const EXTENDED_COLORS = config.colors.extendedPalette;

/**
 * Apply colors to series data with smart fallback
 * @param {Array} series - Series array
 * @param {Object} [explicitColors={}] - Explicit color mappings
 * @returns {Array} Series with colors applied
 * 
 * @example
 * const coloredSeries = applySmartColors(series, { 'Completed': '#22c55e' });
 */
export function applySmartColors(series, explicitColors = {}) {
  const allNames = series.map(s => s.name);
  const autoColors = allNames.length <= 20 
    ? EXTENDED_COLORS 
    : generateColorPalette(allNames.length);
  
  return series.map((s, i) => ({
    ...s,
    color: explicitColors[s.name] || s.color || autoColors[i]
  }));
}

