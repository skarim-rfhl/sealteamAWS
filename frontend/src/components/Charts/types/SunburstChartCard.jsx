/**
 * @file SunburstChartCard.jsx - Pre-configured sunburst chart component
 * @purpose Provide easy-to-use sunburst for multi-level hierarchies
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createSunburstChart } from '../chartHelpers.js';

const SunburstChartCard = ({
  title,
  data = [],
  height = '500px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createSunburstChart({
        title,
        data,
      }),
    [title, data]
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

export default SunburstChartCard;

