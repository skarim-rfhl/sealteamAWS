/**
 * @file GenericBarChart.jsx - Fully generic and reusable bar chart component
 * @purpose Create any bar chart with minimal configuration
 * 
 * @description
 * This component handles common bar chart patterns:
 * - Single Y-axis (count, sum, average)
 * - Dual Y-axis (two metrics)
 * - Grouped/stacked bars
 * - Click interactions for cross-filtering
 * - Automatic data aggregation
 * - Selection states with visual feedback
 * 
 * @example Single Y-axis (Count)
 * <GenericBarChart
 *   data={filteredData}
 *   xField="territory"
 *   yField="amount"
 *   aggregation="count"
 *   selectedItems={selectedTerritories}
 *   onItemClick={handleTerritoryClick}
 *   title="Entries by Territory"
 * />
 * 
 * @example Single Y-axis (Sum)
 * <GenericBarChart
 *   data={filteredData}
 *   xField="currencyType"
 *   yField="amount"
 *   aggregation="sum"
 *   selectedItems={selectedCurrency}
 *   onItemClick={handleCurrencyClick}
 *   title="Total Amount by Currency"
 *   yAxisLabel="Amount ($)"
 *   colors={[config.colors.primary, config.colors.purple]}
 * />
 * 
 * @example Dual Y-axis
 * <GenericBarChart
 *   data={filteredData}
 *   xField="staffName"
 *   yField="amount"
 *   yField2="officerWorkingMinutes"
 *   aggregation="sum"
 *   aggregation2="avg"
 *   selectedItems={selectedStaff}
 *   onItemClick={handleStaffClick}
 *   title="Staff Performance"
 *   yAxisLabel="Amount ($)"
 *   yAxisLabel2="Avg Time (min)"
 * />
 * 
 * @package ldc-portal
 * @version 1.0.0
 */

import React, { useMemo } from 'react';
import BaseChart from '../../Charts/BaseChart.jsx';
import { formatSmartAmount } from '../../../utils/formatters.js';
import config from '../../../../configs/index.js';
import styles from './GenericBarChart.module.css';

/**
 * GenericBarChart component
 * @param {Object} props
 * @param {Array} props.data - Data array
 * @param {string} props.xField - Field name for X-axis categories
 * @param {string} props.yField - Field name for Y-axis values (primary)
 * @param {string} [props.yField2] - Field name for second Y-axis (optional, for dual-axis)
 * @param {string} [props.groupBy] - Field name to group bars by (creates stacked/grouped bars per status)
 * @param {string} [props.aggregation='count'] - Aggregation type: 'count', 'sum', 'avg'
 * @param {string} [props.aggregation2='avg'] - Aggregation for second Y-axis
 * @param {Array} [props.selectedItems=[]] - Currently selected X-axis items
 * @param {Function} [props.onItemClick] - Click handler (params) => {}
 * @param {string} [props.title] - Chart title
 * @param {string} [props.description] - Chart description
 * @param {string} [props.yAxisLabel] - Y-axis label
 * @param {string} [props.yAxisLabel2] - Second Y-axis label
 * @param {Array|Object} [props.colors] - Bar colors (array for hash-based, object for direct mapping like {'Completed': '#10B981'})
 * @param {boolean} [props.horizontal=false] - Horizontal bar chart
 * @param {boolean} [props.showBorder=true] - Show black borders on bars
 * @param {boolean} [props.showLabels=true] - Show value labels on bars
 * @param {string} [props.sortBy='value'] - Sort by 'value', 'label', or 'none'
 * @param {string} [props.sortOrder='desc'] - 'asc' or 'desc'
 * @param {boolean} [props.stack=true] - Stack bars when using groupBy
 * @param {boolean} [props.showStackToggle=false] - Show stack/grouped toggle button
 * @param {Function} [props.onStackToggle] - Callback when stack toggle is clicked
 * @param {React.Node} [props.headerActions] - Additional action buttons for header
 * @param {Object} [props.style] - Container styles
 */
export default function GenericBarChart({
  data = [],
  xField,
  yField,
  yField2,
  groupBy,
  aggregation = 'count',
  aggregation2 = 'avg',
  selectedItems = [],
  onItemClick,
  title = 'Bar Chart',
  description,
  yAxisLabel,
  yAxisLabel2,
  colors = [
    config.colors.primary,
    config.colors.purple,
    config.colors.magenta,
    config.colors.orange
  ],
  horizontal = false,
  showBorder = true,
  showLabels = true,
  sortBy = 'value',
  sortOrder = 'desc',
  stack = true,
  showStackToggle = false,
  onStackToggle,
  headerActions,
  style = { height: '400px' }
}) {
  // Validate required props
  if (!xField || !yField) {
    console.error('[GenericBarChart] xField and yField are required');
    return null;
  }

  const chartOption = useMemo(() => {
    if (!data || data.length === 0) {
      // Return proper empty chart configuration with axes
      return {
        tooltip: { trigger: 'item' },
        xAxis: {
          type: horizontal ? 'value' : 'category',
          data: horizontal ? undefined : [],
          axisLabel: { fontSize: 12, color: '#374151' },
          axisLine: { lineStyle: { color: '#E5E7EB' } },
          axisTick: { show: false }
        },
        yAxis: {
          type: horizontal ? 'category' : 'value',
          data: horizontal ? [] : undefined,
          name: yAxisLabel || '',
          nameLocation: 'middle',
          nameGap: 50,
          nameTextStyle: { color: '#6B7280', fontSize: 12 },
          axisLabel: { color: '#6B7280' },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
        },
        grid: {
          left: '4%',
          right: '4%',
          top: groupBy ? '12%' : '8%',
          bottom: '10%',
          containLabel: true
        },
        series: [{ 
          type: 'bar', 
          data: [],
          barWidth: '60%'
        }]
      };
    }

    // ===========================================================================
    // GROUPED/STACKED MODE (groupBy is provided)
    // ===========================================================================
    if (groupBy) {
      // Step 1: Aggregate data by xField AND groupBy
      const groupedData = {};
      const allGroups = new Set();
      
      data.forEach(entry => {
        const xValue = String(entry[xField] || 'Unknown');
        const groupValue = String(entry[groupBy] || 'Unknown');
        allGroups.add(groupValue);
        
        if (!groupedData[xValue]) {
          groupedData[xValue] = {};
        }
        
        if (!groupedData[xValue][groupValue]) {
          groupedData[xValue][groupValue] = {
            count: 0,
            sum: 0,
            values: []
          };
        }
        
        groupedData[xValue][groupValue].count++;
        const yValue = parseFloat(entry[yField]) || 0;
        groupedData[xValue][groupValue].sum += yValue;
        groupedData[xValue][groupValue].values.push(yValue);
      });

      // Step 2: Calculate aggregated values for each x-category and group
      const xCategories = Object.keys(groupedData);
      const groupNames = Array.from(allGroups).sort();

      // Calculate total value for each xCategory (for sorting)
      const xTotals = xCategories.map(xCat => {
        let total = 0;
        groupNames.forEach(group => {
          const groupData = groupedData[xCat][group];
          if (groupData) {
            switch (aggregation) {
              case 'sum':
                total += groupData.sum;
                break;
              case 'avg':
                total += groupData.count > 0 ? groupData.sum / groupData.count : 0;
                break;
              case 'count':
              default:
                total += groupData.count;
                break;
            }
          }
        });
        return { xCat, total };
      });

      // Sort x-categories
      if (sortBy !== 'none') {
        xTotals.sort((a, b) => {
          let comparison = 0;
          if (sortBy === 'value') {
            comparison = a.total - b.total;
          } else if (sortBy === 'label') {
            comparison = a.xCat.localeCompare(b.xCat);
          }
          return sortOrder === 'desc' ? -comparison : comparison;
        });
      }

      const sortedXCategories = xTotals.map(item => item.xCat);

      // Calculate responsive bar width based on number of categories
      const categoryCount = sortedXCategories.length;
      const getBarWidth = () => {
        if (!stack) return undefined; // Let ECharts auto-calculate in grouped mode
        
        // Responsive width for stacked mode
        if (categoryCount === 1) return '40%';       // Single bar: 40%
        if (categoryCount === 2) return '50%';       // Two bars: 50%
        if (categoryCount <= 4) return '60%';        // 3-4 bars: 60%
        if (categoryCount <= 8) return '70%';        // 5-8 bars: 70%
        return '80%';                                 // Many bars: 80%
      };

      // Step 3: Create stable color mapping for groups
      const getColorForGroup = (groupName) => {
        // If colors is an object (status mapping), use direct mapping
        if (typeof colors === 'object' && !Array.isArray(colors)) {
          return colors[groupName] || colors['Unknown'] || '#9CA3AF'; // Fallback to gray
        }
        
        // Otherwise use hash-based color selection from array
        let hash = 0;
        for (let i = 0; i < groupName.length; i++) {
          hash = groupName.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
      };

      // Step 4: Build series (one series per group)
      const series = groupNames.map(groupName => {
        const groupColor = getColorForGroup(groupName);
        
        return {
          name: groupName,
          type: 'bar',
          stack: stack ? 'total' : undefined,
          itemStyle: {
            color: groupColor  // Set color at series level for legend
          },
          data: sortedXCategories.map(xCat => {
            const groupData = groupedData[xCat][groupName];
            const isSelected = selectedItems.includes(xCat);
            
            let value = 0;
            if (groupData) {
              switch (aggregation) {
                case 'sum':
                  value = groupData.sum;
                  break;
                case 'avg':
                  value = groupData.count > 0 ? groupData.sum / groupData.count : 0;
                  break;
                case 'count':
                default:
                  value = groupData.count;
                  break;
              }
            }

            return {
              name: xCat,
              value: value,
              itemStyle: {
                borderColor: showBorder ? '#000000' : 'transparent',
                borderWidth: isSelected ? 3 : (showBorder ? 1 : 0),
                borderRadius: horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]
              },
              emphasis: {
                itemStyle: {
                  borderColor: showBorder ? '#000000' : 'transparent',
                  borderWidth: showBorder ? 2 : 0,
                  shadowBlur: 10,
                  shadowColor: 'rgba(0, 0, 0, 0.3)'
                }
              }
            };
          }),
          barWidth: getBarWidth(), // Responsive width based on category count
          barGap: stack ? undefined : '10%',   // Add gap between bars in grouped mode
          label: showLabels ? {
            show: true,
            position: stack ? 'inside' : (horizontal ? 'right' : 'top'),
            formatter: function(params) {
              if (params.value === 0) return '';
              if (aggregation === 'sum' && yField === 'amount') {
                return formatSmartAmount(params.value).display;
              }
              return params.value.toFixed(aggregation === 'avg' ? 1 : 0);
            },
            fontSize: 11,
            fontWeight: 'bold',
            color: stack ? '#ffffff' : '#374151'
          } : undefined
        };
      });

      // Step 5: Build chart option for grouped data
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: function(params) {
            if (!params?.length) return '';
            let tooltip = `<strong>${params[0].name}</strong><br/>`;
            let total = 0;
            params.forEach(param => {
              if (param.value > 0) {
                const value = aggregation === 'sum' && yField === 'amount'
                  ? formatSmartAmount(param.value).display
                  : param.value.toFixed(aggregation === 'avg' ? 1 : 0);
                tooltip += `${param.marker} ${param.seriesName}: ${value}<br/>`;
                total += param.value;
              }
            });
            if (stack) {
              const totalValue = aggregation === 'sum' && yField === 'amount'
                ? formatSmartAmount(total).display
                : total.toFixed(aggregation === 'avg' ? 1 : 0);
              tooltip += `<strong>Total: ${totalValue}</strong>`;
            }
            return tooltip;
          }
        },
        legend: {
          data: groupNames,
          top: '0%',
          left: 'center',
          padding: [5, 0]
        },
        grid: {
          left: '4%',
          right: '4%',
          top: '12%',
          bottom: '10%',
          containLabel: true
        },
        series,
        animationDuration: 800,
        animationEasing: 'elasticOut'
      };

      // Configure axes based on orientation
      if (horizontal) {
        option.yAxis = {
          type: 'category',
          data: sortedXCategories,
          axisLabel: { fontSize: 12, color: '#374151' },
          axisLine: { lineStyle: { color: '#E5E7EB' } },
          axisTick: { show: false }
        };
        option.xAxis = {
          type: 'value',
          name: yAxisLabel,
          axisLabel: { color: '#6B7280' },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
        };
      } else {
        option.xAxis = {
          type: 'category',
          data: sortedXCategories,
          axisLabel: { fontSize: 12, color: '#374151' },
          axisLine: { lineStyle: { color: '#E5E7EB' } },
          axisTick: { show: false }
        };
        option.yAxis = {
          type: 'value',
          name: yAxisLabel,
          nameLocation: 'middle',
          nameGap: 50,
          nameTextStyle: { color: '#6B7280', fontSize: 12 },
          axisLabel: {
            color: '#6B7280',
            formatter: function(value) {
              if (aggregation === 'sum' && yField === 'amount') {
                return formatSmartAmount(value).display;
              }
              return value;
            }
          },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
        };
      }

      return option;
    }

    // ===========================================================================
    // SINGLE/DUAL-AXIS MODE (no groupBy)
    // ===========================================================================
    
    // Aggregate data by xField
    const aggregatedData = {};
    
    data.forEach(entry => {
      const xValue = String(entry[xField] || 'Unknown');
      
      if (!aggregatedData[xValue]) {
        aggregatedData[xValue] = {
          count: 0,
          sum: 0,
          sum2: 0,
          values: [],
          values2: []
        };
      }
      
      aggregatedData[xValue].count++;
      
      const yValue = parseFloat(entry[yField]) || 0;
      aggregatedData[xValue].sum += yValue;
      aggregatedData[xValue].values.push(yValue);
      
      if (yField2) {
        const yValue2 = parseFloat(entry[yField2]) || 0;
        aggregatedData[xValue].sum2 += yValue2;
        aggregatedData[xValue].values2.push(yValue2);
      }
    });

    // Calculate final values based on aggregation type
    const processedData = Object.entries(aggregatedData).map(([label, data]) => {
      let value1, value2;
      
      // Primary Y-axis
      switch (aggregation) {
        case 'sum':
          value1 = data.sum;
          break;
        case 'avg':
          value1 = data.count > 0 ? data.sum / data.count : 0;
          break;
        case 'count':
        default:
          value1 = data.count;
          break;
      }
      
      // Secondary Y-axis (if dual-axis)
      if (yField2) {
        switch (aggregation2) {
          case 'sum':
            value2 = data.sum2;
            break;
          case 'avg':
            value2 = data.count > 0 ? data.sum2 / data.count : 0;
            break;
          case 'count':
            value2 = data.count;
            break;
          default:
            value2 = data.sum2;
            break;
        }
      }
      
      return {
        label,
        value1,
        value2,
        count: data.count
      };
    });

    // Sort data
    if (sortBy !== 'none') {
      processedData.sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'value') {
          comparison = a.value1 - b.value1;
        } else if (sortBy === 'label') {
          comparison = a.label.localeCompare(b.label);
        }
        return sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    const labels = processedData.map(item => item.label);
    const isDualAxis = !!yField2;

    // Create stable color mapping based on label (so colors persist across filtering)
    // Generate a consistent hash for each label to always get the same color
    const getColorForLabel = (label) => {
      // Simple string hash function
      let hash = 0;
      for (let i = 0; i < label.length; i++) {
        hash = label.charCodeAt(i) + ((hash << 5) - hash);
      }
      // Use absolute value and modulo to get consistent index
      return colors[Math.abs(hash) % colors.length];
    };

    // Build series
    const series = [];
    
    // Primary series
    series.push({
      name: yAxisLabel || yField,
      type: 'bar',
      data: processedData.map((item, index) => {
        const isSelected = selectedItems.includes(item.label);
        const itemColor = getColorForLabel(item.label);
        return {
          name: item.label,
          value: item.value1,
          itemStyle: {
            color: itemColor,
            borderColor: showBorder ? '#000000' : 'transparent',
            borderWidth: isSelected ? 3 : (showBorder ? 2 : 0),
            borderRadius: horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]
          },
          emphasis: {
            itemStyle: {
              color: itemColor,
              borderColor: showBorder ? '#000000' : 'transparent',
              borderWidth: showBorder ? 3 : 0,
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)'
            }
          }
        };
      }),
      barWidth: isDualAxis ? '30%' : '60%',
      label: showLabels ? {
        show: true,
        position: horizontal ? 'right' : 'top',
        formatter: function(params) {
          if (aggregation === 'sum' && yField === 'amount') {
            return formatSmartAmount(params.value).display;
          }
          return params.value.toFixed(aggregation === 'avg' ? 1 : 0);
        },
        fontSize: 11,
        fontWeight: 'bold',
        color: '#374151'
      } : undefined,
      ...(isDualAxis ? { yAxisIndex: 0 } : {})
    });

    // Secondary series (dual-axis)
    if (isDualAxis) {
      series.push({
        name: yAxisLabel2 || yField2,
        type: 'bar',
        yAxisIndex: 1,
        data: processedData.map((item, index) => {
          const isSelected = selectedItems.includes(item.label);
          // For dual-axis, use a slightly different color variation
          // Hash the label + a modifier to get a different but consistent color
          const hash = item.label.split('').reduce((acc, char) => char.charCodeAt(0) + ((acc << 5) - acc), 1);
          const itemColor = colors[Math.abs(hash) % colors.length];
          return {
            name: item.label,
            value: item.value2,
            itemStyle: {
              color: itemColor,
              borderColor: showBorder ? '#000000' : 'transparent',
              borderWidth: isSelected ? 3 : (showBorder ? 2 : 0),
              borderRadius: horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]
            },
            emphasis: {
              itemStyle: {
                color: itemColor,
                borderColor: showBorder ? '#000000' : 'transparent',
                borderWidth: showBorder ? 3 : 0,
                shadowBlur: 10,
                shadowColor: 'rgba(0, 0, 0, 0.3)'
              }
            }
          };
        }),
        barWidth: '30%',
        label: showLabels ? {
          show: true,
          position: horizontal ? 'right' : 'top',
          formatter: function(params) {
            return params.value.toFixed(aggregation2 === 'avg' ? 1 : 0);
          },
          fontSize: 11,
          fontWeight: 'bold',
          color: '#374151'
        } : undefined
      });
    }

    // Build chart option
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: function(params) {
          if (!params?.length) return '';
          let tooltip = `<strong>${params[0].name}</strong><br/>`;
          params.forEach(param => {
            const value = aggregation === 'sum' && yField === 'amount'
              ? formatSmartAmount(param.value).display
              : param.value.toFixed(param.seriesName.includes('Time') || aggregation === 'avg' ? 1 : 0);
            tooltip += `${param.marker} ${param.seriesName}: ${value}<br/>`;
          });
          return tooltip;
        }
      },
      legend: isDualAxis ? {
        data: [yAxisLabel || yField, yAxisLabel2 || yField2],
        top: '0%',
        left: 'center',
        padding: [5, 0]
      } : { show: false },
      grid: {
        left: '4%',
        right: isDualAxis ? '10%' : '4%',
        top: isDualAxis ? '12%' : '5%',
        bottom: '10%',
        containLabel: true
      },
      series,
      animationDuration: 800,
      animationEasing: 'elasticOut'
    };

    // Configure axes based on orientation
    if (horizontal) {
      option.yAxis = {
        type: 'category',
        data: labels,
        axisLabel: { fontSize: 12, color: '#374151' },
        axisLine: { lineStyle: { color: '#E5E7EB' } },
        axisTick: { show: false }
      };
      option.xAxis = isDualAxis ? [
        {
          type: 'value',
          name: yAxisLabel,
          position: 'bottom',
          axisLabel: { color: '#6B7280' },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
        },
        {
          type: 'value',
          name: yAxisLabel2,
          position: 'top',
          axisLabel: { color: '#6B7280' },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { show: false }
        }
      ] : {
        type: 'value',
        name: yAxisLabel,
        axisLabel: { color: '#6B7280' },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
      };
    } else {
      option.xAxis = {
        type: 'category',
        data: labels,
        axisLabel: { fontSize: 12, color: '#374151' },
        axisLine: { lineStyle: { color: '#E5E7EB' } },
        axisTick: { show: false }
      };
      option.yAxis = isDualAxis ? [
        {
          type: 'value',
          name: yAxisLabel,
          position: 'left',
          nameLocation: 'middle',
          nameGap: 50,
          nameTextStyle: { color: '#6B7280', fontSize: 12 },
          axisLabel: {
            color: '#6B7280',
            formatter: function(value) {
              if (aggregation === 'sum' && yField === 'amount') {
                return formatSmartAmount(value).display;
              }
              return value;
            }
          },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
        },
        {
          type: 'value',
          name: yAxisLabel2,
          position: 'right',
          nameLocation: 'middle',
          nameGap: 50,
          nameTextStyle: { color: '#6B7280', fontSize: 12 },
          axisLabel: { color: '#6B7280' },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { show: false }
        }
      ] : {
        type: 'value',
        name: yAxisLabel,
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: { color: '#6B7280', fontSize: 12 },
        axisLabel: {
          color: '#6B7280',
          formatter: function(value) {
            if (aggregation === 'sum' && yField === 'amount') {
              return formatSmartAmount(value).display;
            }
            return value;
          }
        },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
      };
    }

    return option;
  }, [data, xField, yField, yField2, groupBy, aggregation, aggregation2, selectedItems, title, yAxisLabel, yAxisLabel2, colors, horizontal, showBorder, showLabels, sortBy, sortOrder, stack]);

  return (
    <div className={styles.container}>
      {/* Header Bar: Title (left) + Actions (right) */}
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {headerActions}
          {showStackToggle && onStackToggle && (
            <button
              onClick={onStackToggle}
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md border transition-colors"
              style={{
                backgroundColor: stack ? '#1e40af' : '#ffffff',
                color: stack ? '#ffffff' : '#374151',
                borderColor: '#e5e7eb',
                cursor: 'pointer'
              }}
            >
              <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              {stack ? 'Stacked' : 'Grouped'}
            </button>
          )}
        </div>
      </div>
      
      {/* Chart Container */}
      <div className={styles.chartWrapper}>
        <BaseChart
          option={chartOption}
          style={style}
          notMerge={true}
          lazyUpdate={false}
          onEvents={onItemClick ? {
            'click': onItemClick
          } : {}}
        />
      </div>
    </div>
  );
}

