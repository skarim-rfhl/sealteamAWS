/**
 * @file CurrencyAmountChart.jsx - Reusable currency amount chart component
 * @purpose Display total amount by currency type
 * 
 * @description
 * This component displays a single Y-axis bar chart showing total amounts by currency.
 * Uses RBL base colors (blue, purple, magenta, orange) and black borders.
 * Supports click interactions for filtering.
 * 
 * @example
 * <CurrencyAmountChart 
 *   data={filteredData}
 *   onCurrencyClick={handleCurrencyClick}
 *   selectedCurrency={selectedCurrency}
 * />
 * 
 * @see src/pages/InteractiveCharts.jsx
 * 
 * @package ldc-portal
 * @version 1.0.0
 */

import React, { useMemo } from 'react';
import { BaseChart } from '../Charts';
import { formatSmartAmount } from '../../utils/formatters.js';
import config from '../../../configs/index.js';
import styles from './CurrencyAmountChart.module.css';

/**
 * CurrencyAmountChart component
 * @param {Object} props
 * @param {Array} props.data - Filtered data entries
 * @param {Function} props.onCurrencyClick - Click handler for currency selection
 * @param {Array} props.selectedCurrency - Currently selected currencies
 * @param {string} props.title - Chart title
 * @param {string} props.description - Chart description
 * @param {Object} props.style - Additional styles
 */
export default function CurrencyAmountChart({
  data = [],
  onCurrencyClick,
  selectedCurrency = [],
  title = "Total Amount by Currency",
  description = "Total amount by currency type",
  style = { height: '400px' }
}) {
  // Process currency data
  const chartOption = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        title: { text: title, left: 'center' },
        tooltip: { trigger: 'item' },
        series: [{ type: 'bar', data: [] }]
      };
    }

    const currencyData = {};
    data.forEach(entry => {
      const currency = entry.currencyType || 'Unknown';
      if (!currencyData[currency]) {
        currencyData[currency] = 0;
      }
      currencyData[currency] += parseFloat(entry.amount) || 0;
    });

    const sortedCurrencies = Object.entries(currencyData)
      .map(([currency, totalAmount]) => ({ currency, totalAmount }))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    const currencyNames = sortedCurrencies.map(item => item.currency);

    // Use RBL base colors in priority order
    const barColors = [
      config.colors.primary,   // Blue
      config.colors.purple,    // Purple
      config.colors.magenta,   // Magenta
      config.colors.orange     // Orange
    ];

    // Create series data with selection states
    const currencyChartData = sortedCurrencies.map((item, index) => {
      const isSelected = selectedCurrency.includes(item.currency);
      return {
        name: item.currency,
        value: item.totalAmount,
        itemStyle: {
          color: barColors[index % barColors.length],
          borderColor: '#000000',
          borderWidth: isSelected ? 3 : 2,
          borderRadius: [4, 4, 0, 0]
        },
        emphasis: {
          itemStyle: {
            color: barColors[index % barColors.length],
            borderColor: '#000000',
            borderWidth: 3,
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          }
        }
      };
    });

    return {
      title: {
        text: title,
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
          const currency = sortedCurrencies[params[0].dataIndex];
          return `<strong>${currency.currency}</strong><br/>
                  Amount: $${formatSmartAmount(currency.totalAmount).display}`;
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
        data: currencyNames,
        axisLabel: {
          fontSize: 12,
          color: '#374151'
        },
        axisLine: { lineStyle: { color: '#E5E7EB' } },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        name: 'Amount ($)',
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: { color: '#6B7280', fontSize: 12 },
        axisLabel: {
          color: '#6B7280',
          formatter: function(value) {
            return formatSmartAmount(value).display;
          }
        },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } }
      },
      series: [
        {
          id: 'currency-amount-series',
          name: 'Amount',
          type: 'bar',
          data: currencyChartData,
          barWidth: '60%',
          label: {
            show: true,
            position: 'top',
            formatter: function(params) {
              return formatSmartAmount(params.value).display;
            },
            fontSize: 11,
            fontWeight: 'bold',
            color: '#374151'
          },
          universalTransition: {
            enabled: true,
            seriesKey: 'currency-amount-series'
          },
          animation: true,
          animationDuration: 800,
          animationEasing: 'elasticOut'
        }
      ]
    };
  }, [data, selectedCurrency, title]);

  return (
    <div className={styles.container}>
      <div className={styles.description}>
        {description}
      </div>
      <div className={styles.chartWrapper}>
        <BaseChart
          option={chartOption}
          style={style}
          notMerge={false}
          replaceMerge={['series']}
          onEvents={onCurrencyClick ? {
            'click': onCurrencyClick
          } : {}}
        />
      </div>
    </div>
  );
}
