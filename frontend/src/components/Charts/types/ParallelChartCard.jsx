/**
 * @file ParallelChartCard.jsx - Pre-configured parallel coordinates chart
 * @purpose Provide easy-to-use parallel chart for multi-dimensional data
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createParallelChart } from '../chartHelpers.js';

const ParallelChartCard = ({
  title,
  dimensions = [],
  data = [],
  height = '500px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createParallelChart({
        title,
        dimensions,
        data,
      }),
    [title, dimensions, data]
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

export default ParallelChartCard;

