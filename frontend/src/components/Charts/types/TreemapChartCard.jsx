/**
 * @file TreemapChartCard.jsx - Pre-configured treemap chart component
 * @purpose Provide easy-to-use treemap for hierarchical proportions (nested boxes)
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createTreemapChart } from '../chartHelpers.js';

/**
 * TreemapChartCard Component
 * @param {Object} props
 * @param {string} props.title - Chart title
 * @param {Array<Object>} props.data - Hierarchical data [{name, value, children: [...]}, ...]
 * @param {string} [props.height="400px"] - Chart height
 * @param {Function} [props.onChartClick] - Click event handler
 * @param {boolean} [props.loading] - Loading state
 * 
 * @example
 * <TreemapChartCard
 *   title="Loan Volume by Territory"
 *   data={[
 *     {
 *       name: 'North Region',
 *       value: 1000000,
 *       children: [
 *         { name: 'Branch A', value: 500000 },
 *         { name: 'Branch B', value: 500000 }
 *       ]
 *     },
 *     {
 *       name: 'South Region',
 *       value: 800000,
 *       children: [
 *         { name: 'Branch C', value: 800000 }
 *       ]
 *     }
 *   ]}
 * />
 */
const TreemapChartCard = ({
  title,
  data = [],
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createTreemapChart({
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

export default TreemapChartCard;

