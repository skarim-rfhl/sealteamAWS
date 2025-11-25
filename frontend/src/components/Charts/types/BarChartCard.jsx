/**
 * @file BarChartCard.jsx - Pre-configured Bar Chart component
 * @purpose Easy-to-use bar chart with sensible defaults
 * 
 * @example
 * <BarChartCard
 *   title="Sales by Region"
 *   xData={['North', 'South', 'East', 'West']}
 *   series={[
 *     { name: 'Q1', data: [120, 200, 150, 180], color: '#22c55e' },
 *     { name: 'Q2', data: [150, 220, 160, 190], color: '#3b82f6' }
 *   ]}
 *   horizontal={false}
 *   stack={false}
 *   height="400px"
 * />
 */

import React from 'react';
import BaseChart from '../BaseChart.jsx';
import { createBarChart } from '../chartHelpers.js';

const BarChartCard = ({
  title,
  xData,
  series,
  horizontal = false,
  stack = false,
  yAxisName = '',
  yAxisName2 = '',
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = createBarChart({
    title,
    xData,
    series,
    horizontal,
    stack,
    yAxisName,
    yAxisName2,
  });

  return (
    <BaseChart
      option={option}
      height={height}
      onChartClick={onChartClick}
      loading={loading}
      {...rest}
    />
  );
};

export default BarChartCard;

