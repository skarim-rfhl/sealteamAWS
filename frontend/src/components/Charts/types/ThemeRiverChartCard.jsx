/**
 * @file ThemeRiverChartCard.jsx - Pre-configured theme river chart component
 * @purpose Provide easy-to-use theme river for time series visualization
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createThemeRiverChart } from '../chartHelpers.js';

const ThemeRiverChartCard = ({
  title,
  categories = [],
  data = [],
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createThemeRiverChart({
        title,
        categories,
        data,
      }),
    [title, categories, data]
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

export default ThemeRiverChartCard;

