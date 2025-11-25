/**
 * @file HeatmapChartCard.jsx - Pre-configured heatmap chart component
 * @purpose Provide easy-to-use heatmap for matrix data and density visualization
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createHeatmapChart } from '../chartHelpers.js';

/**
 * HeatmapChartCard Component
 * @param {Object} props
 * @param {string} props.title - Chart title
 * @param {Array<string>} props.xData - X-axis categories
 * @param {Array<string>} props.yData - Y-axis categories
 * @param {Array<Array<number>>} props.data - 2D data [[x, y, value], ...]
 * @param {Array<string>} [props.colors] - Color gradient
 * @param {string} [props.height="400px"] - Chart height
 * @param {Function} [props.onChartClick] - Click event handler
 * @param {boolean} [props.loading] - Loading state
 * 
 * @example
 * <HeatmapChartCard
 *   title="Activity Heatmap"
 *   xData={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
 *   yData={['9am', '10am', '11am', '12pm', '1pm']}
 *   data={[[0, 0, 5], [0, 1, 10], [1, 0, 8], ...]}
 *   colors={['#50a3ba', '#eac736', '#d94e5d']}
 * />
 */
const HeatmapChartCard = ({
  title,
  xData = [],
  yData = [],
  data = [],
  colors,
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createHeatmapChart({
        title,
        xData,
        yData,
        data,
        colors,
      }),
    [title, xData, yData, data, colors]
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

export default HeatmapChartCard;

