/**
 * @file StaffPerformanceChart.jsx - Reusable staff performance chart component
 * @purpose Display staff performance with dual Y-axis (applications vs time)
 * 
 * @description
 * This component displays a dual Y-axis bar chart showing staff performance metrics.
 * Left Y-axis shows applications completed, right Y-axis shows average completion time.
 * Red bars indicate performance above the target threshold.
 * 
 * @example
 * <StaffPerformanceChart 
 *   data={staffPerformanceData}
 *   targetMinutes={27}
 *   onStaffClick={handleStaffClick}
 *   selectedStaff={selectedStaff}
 * />
 * 
 * @see src/pages/StaffManagement.jsx
 * @see src/pages/InteractiveCharts.jsx
 * 
 * @package ldc-portal
 * @version 1.0.0
 */

import React, { useMemo } from 'react';
import { BaseChart } from '../Charts';
import config from '../../../configs/index.js';
import styles from './StaffPerformanceChart.module.css';

/**
 * StaffPerformanceChart component
 * @param {Object} props
 * @param {Array} props.data - Staff performance data
 * @param {number} props.targetMinutes - Target completion time in minutes
 * @param {Function} props.onStaffClick - Click handler for staff selection
 * @param {Array} props.selectedStaff - Currently selected staff members
 * @param {string} props.title - Chart title
 * @param {string} props.description - Chart description
 * @param {Object} props.style - Additional styles
 */
export default function StaffPerformanceChart({
  data = [],
  targetMinutes = 27,
  onStaffClick,
  selectedStaff = [],
  title = "Staff Performance Overview",
  description = "Performance tracking with completion target. Red indicates over-target performance.",
  style = { height: '400px' }
}) {
  // Process staff performance data
  const chartOption = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        title: { text: title, left: 'center' },
        tooltip: { trigger: 'item' },
        xAxis: { type: 'category', data: [] },
        yAxis: { type: 'value' },
        series: [{ type: 'bar', data: [] }]
      };
    }

    // Sort data by average completion time (descending)
    const sortedData = [...data].sort((a, b) => {
      const aTime = a.avgWorkingTime || a.avgCompletionTime || 0;
      const bTime = b.avgWorkingTime || b.avgCompletionTime || 0;
      return bTime - aTime;
    });
    
    const staffNames = sortedData.map(staff => staff.name);
    
    // Create series data with selection states
    const applicationsData = sortedData.map((staff) => {
      const isSelected = selectedStaff.includes(staff.name);
      return {
        name: staff.name,
        value: staff.totalEntries || staff.totalApplications || 0,
        itemStyle: {
          color: config.colors.primary,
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

    const timeData = sortedData.map((staff) => {
      const avgTime = staff.avgWorkingTime || staff.avgCompletionTime || 0;
      const isOverTarget = avgTime > targetMinutes;
      const isSelected = selectedStaff.includes(staff.name);
      return {
        name: staff.name,
        value: avgTime,
        itemStyle: {
          color: isOverTarget ? config.colors.error : config.colors.success,
          borderColor: isSelected ? config.colors.primary : config.colors.grayDark,
          borderWidth: isSelected ? 3 : 1,
          borderRadius: [4, 0, 0, 4]
        },
        emphasis: {
          itemStyle: {
            color: isOverTarget ? config.colors.error : config.colors.success,
            borderColor: config.colors.primary,
            borderWidth: isSelected ? 5 : 3,
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          }
        }
      };
    });

    return {
      title: {
        text: `${title} (${targetMinutes}-Minute Target)`,
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#374151'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: function(params) {
          if (!params?.length) return '';
          const staff = sortedData[params[0].dataIndex];
          const totalEntries = staff.totalEntries || staff.totalApplications || 0;
          const avgTime = staff.avgWorkingTime || staff.avgCompletionTime || 0;
          return `<strong>${staff.name}</strong><br/>
                  Applications: ${totalEntries}<br/>
                  Avg Time: ${avgTime}min<br/>
                  Target: ${targetMinutes}min<br/>
                  ${avgTime > targetMinutes ? '[WARNING] Over Target' : '[SUCCESS] On Target'}`;
        }
      },
      legend: {
        show: false
      },
      grid: {
        left: '12%',
        right: '8%',
        top: '15%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: staffNames,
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
          name: 'Applications',
          nameLocation: 'middle',
          nameGap: 50,
          nameTextStyle: { color: config.colors.primary, fontSize: 12 },
          axisLabel: {
            color: '#6B7280',
            formatter: '{value}'
          },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
        },
        {
          type: 'value',
          name: 'Avg Time (min)',
          nameLocation: 'middle',
          nameGap: 50,
          nameTextStyle: { color: config.colors.error, fontSize: 12 },
          axisLabel: {
            color: '#6B7280',
            formatter: '{value}min'
          },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          id: 'applications-series',
          name: 'Applications Completed',
          type: 'bar',
          yAxisIndex: 0,
          data: applicationsData,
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
            seriesKey: 'applications-series'
          },
          animation: true,
          animationDuration: 800,
          animationEasing: 'elasticOut'
        },
        {
          id: 'time-series',
          name: 'Avg Completion Time (min)',
          type: 'bar',
          yAxisIndex: 1,
          data: timeData,
          barHeight: '60%',
          label: {
            show: true,
            position: 'top',
            formatter: function(params) {
              return Math.round(params.value) + 'min';
            },
            fontSize: 11,
            fontWeight: 'bold',
            color: '#374151'
          },
          universalTransition: {
            enabled: true,
            seriesKey: 'time-series'
          },
          animation: true,
          animationDuration: 800,
          animationEasing: 'elasticOut'
        }
      ]
    };
  }, [data, targetMinutes, selectedStaff, title]);

  return (
    <div className={styles.container}>
      <div className={styles.description}>
        {description}
      </div>
      <div className={styles.chartWrapper}>
        <BaseChart
          option={chartOption}
          style={style}
          onEvents={onStaffClick ? {
            'click': onStaffClick
          } : {}}
        />
      </div>
    </div>
  );
}
