/**
 * @file CalendarChartCard.jsx - Pre-configured calendar heatmap component
 * @purpose Provide easy-to-use calendar heatmap (GitHub-style activity visualization)
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createCalendarChart } from '../chartHelpers.js';

/**
 * CalendarChartCard Component
 * @param {Object} props
 * @param {string} props.title - Chart title
 * @param {string} props.year - Year to display (e.g., '2024')
 * @param {Array<Array>} props.data - Data points [[date, value], ...] (dates in 'YYYY-MM-DD' format)
 * @param {Array<string>} [props.colors] - Color gradient (5 colors from light to dark)
 * @param {string} [props.height="300px"] - Chart height
 * @param {Function} [props.onChartClick] - Click event handler
 * @param {boolean} [props.loading] - Loading state
 * 
 * @example
 * <CalendarChartCard
 *   title="Daily Activity - 2024"
 *   year="2024"
 *   data={[
 *     ['2024-01-01', 5],
 *     ['2024-01-02', 10],
 *     ['2024-01-03', 3],
 *     // ... more dates
 *   ]}
 *   colors={['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']}
 * />
 */
const CalendarChartCard = ({
  title,
  year,
  data = [],
  colors,
  height = '300px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createCalendarChart({
        title,
        year,
        data,
        colors,
      }),
    [title, year, data, colors]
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

export default CalendarChartCard;

