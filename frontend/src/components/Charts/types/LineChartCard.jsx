/**
 * @file LineChartCard.jsx - Pre-configured Line Chart component
 * @purpose Easy-to-use line chart with sensible defaults
 * 
 * @example
 * <LineChartCard
 *   title="Sales Trend"
 *   xData={['Jan', 'Feb', 'Mar', 'Apr']}
 *   series={[
 *     { name: 'Revenue', data: [120, 200, 150, 180], color: '#22c55e' },
 *     { name: 'Cost', data: [80, 120, 100, 110], color: '#ef4444' }
 *   ]}
 *   height="400px"
 *   onChartClick={(params) => console.log(params)}
 * />
 */

import React from 'react';
import BaseChart from '../BaseChart.jsx';
import { createLineChart } from '../chartHelpers.js';

const LineChartCard = ({
  title,
  xData,
  series,
  showDataZoom = true,
  yAxisName = '',
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = createLineChart({
    title,
    xData,
    series,
    showDataZoom,
    yAxisName,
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

export default LineChartCard;

