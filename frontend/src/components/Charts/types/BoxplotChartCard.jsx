/**
 * @file BoxplotChartCard.jsx - Pre-configured boxplot chart component
 * @purpose Provide easy-to-use boxplot for statistical distributions
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createBoxplotChart } from '../chartHelpers.js';

const BoxplotChartCard = ({
  title,
  xData = [],
  data = [],
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createBoxplotChart({
        title,
        xData,
        data,
      }),
    [title, xData, data]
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

export default BoxplotChartCard;

