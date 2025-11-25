/**
 * @file PieChartCard.jsx - Pre-configured Pie Chart component
 * @purpose Easy-to-use pie/donut chart with sensible defaults
 * 
 * @example
 * <PieChartCard
 *   title="Market Share"
 *   data={[
 *     { name: 'Product A', value: 335, color: '#22c55e' },
 *     { name: 'Product B', value: 234, color: '#3b82f6' },
 *     { name: 'Product C', value: 156, color: '#f59e0b' }
 *   ]}
 *   donut={true}
 *   height="400px"
 * />
 */

import React from 'react';
import BaseChart from '../BaseChart.jsx';
import { createPieChart } from '../chartHelpers.js';

const PieChartCard = ({
  title,
  data,
  donut = true,
  radius,
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = createPieChart({
    title,
    data,
    donut,
    radius,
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

export default PieChartCard;

