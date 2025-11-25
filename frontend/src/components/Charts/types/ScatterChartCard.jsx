/**
 * @file ScatterChartCard.jsx - Pre-configured scatter chart component
 * @purpose Provide easy-to-use scatter chart for correlations, distributions, and outlier detection
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createScatterChart } from '../chartHelpers.js';

/**
 * ScatterChartCard Component
 * @param {Object} props
 * @param {string} props.title - Chart title
 * @param {Array<Array<number>>} props.data - 2D data points [[x1, y1], [x2, y2], ...]
 * @param {string} [props.xAxisName=''] - X-axis label
 * @param {string} [props.yAxisName=''] - Y-axis label
 * @param {string} [props.color] - Point color
 * @param {number} [props.symbolSize=20] - Point size
 * @param {string} [props.height="400px"] - Chart height
 * @param {Function} [props.onChartClick] - Click event handler
 * @param {boolean} [props.loading] - Loading state
 * 
 * @example
 * <ScatterChartCard
 *   title="Amount vs Processing Time"
 *   data={[[1000, 5], [2000, 10], [3000, 7], ...]}
 *   xAxisName="Amount ($)"
 *   yAxisName="Time (hours)"
 *   color="#1e99c6"
 * />
 */
const ScatterChartCard = ({
  title,
  data = [],
  xAxisName = '',
  yAxisName = '',
  color,
  symbolSize = 20,
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createScatterChart({
        title,
        data,
        xAxisName,
        yAxisName,
        color,
        symbolSize,
      }),
    [title, data, xAxisName, yAxisName, color, symbolSize]
  );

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

export default ScatterChartCard;

