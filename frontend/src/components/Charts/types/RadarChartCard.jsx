/**
 * @file RadarChartCard.jsx - Pre-configured radar/spider chart component
 * @purpose Provide easy-to-use radar chart for multi-attribute comparison
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createRadarChart } from '../chartHelpers.js';

/**
 * RadarChartCard Component
 * @param {Object} props
 * @param {string} props.title - Chart title
 * @param {Array<Object>} props.indicators - Radar indicators [{name, max}, ...]
 * @param {Array<Object>} props.series - Series data [{name, value: [...], color}, ...]
 * @param {string} [props.height="400px"] - Chart height
 * @param {Function} [props.onChartClick] - Click event handler
 * @param {boolean} [props.loading] - Loading state
 * 
 * @example
 * <RadarChartCard
 *   title="Staff Performance Comparison"
 *   indicators={[
 *     { name: 'Speed', max: 100 },
 *     { name: 'Accuracy', max: 100 },
 *     { name: 'Volume', max: 100 },
 *     { name: 'Quality', max: 100 },
 *   ]}
 *   series={[
 *     { name: 'Staff A', value: [80, 90, 70, 95], color: '#1e99c6' },
 *     { name: 'Staff B', value: [70, 85, 90, 80], color: '#C93593' }
 *   ]}
 * />
 */
const RadarChartCard = ({
  title,
  indicators = [],
  series = [],
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createRadarChart({
        title,
        indicators,
        series,
      }),
    [title, indicators, series]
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

export default RadarChartCard;

