/**
 * @file TreeChartCard.jsx - Pre-configured tree chart component
 * @purpose Provide easy-to-use tree chart for organizational hierarchies
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createTreeChart } from '../chartHelpers.js';

const TreeChartCard = ({
  title,
  data = {},
  layout = 'orthogonal',
  height = '500px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createTreeChart({
        title,
        data,
        layout,
      }),
    [title, data, layout]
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

export default TreeChartCard;

