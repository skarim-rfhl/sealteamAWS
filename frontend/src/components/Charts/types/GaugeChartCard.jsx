/**
 * @file GaugeChartCard.jsx - Pre-configured Gauge Chart component
 * @purpose Easy-to-use gauge chart for KPI visualization
 * 
 * @example
 * <GaugeChartCard
 *   title="Success Rate"
 *   value={85.5}
 *   min={0}
 *   max={100}
 *   unit="%"
 *   height="350px"
 * />
 */

import React from 'react';
import BaseChart from '../BaseChart.jsx';
import { createGaugeChart } from '../chartHelpers.js';

const GaugeChartCard = ({
  title,
  value,
  min = 0,
  max = 100,
  unit = '%',
  colorStops,
  height = '350px',
  loading = false,
  ...rest
}) => {
  const option = createGaugeChart({
    title,
    value,
    min,
    max,
    unit,
    colorStops,
  });

  return (
    <BaseChart
      option={option}
      height={height}
      loading={loading}
      {...rest}
    />
  );
};

export default GaugeChartCard;

