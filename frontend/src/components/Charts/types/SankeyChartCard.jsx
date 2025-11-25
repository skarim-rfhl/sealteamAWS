/**
 * @file SankeyChartCard.jsx - Pre-configured Sankey diagram component
 * @purpose Provide easy-to-use Sankey for flow data and transitions
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createSankeyChart } from '../chartHelpers.js';

/**
 * SankeyChartCard Component
 * @param {Object} props
 * @param {string} props.title - Chart title
 * @param {Array<Object>} props.nodes - Node list [{name}, ...]
 * @param {Array<Object>} props.links - Link list [{source, target, value}, ...]
 * @param {string} [props.height="400px"] - Chart height
 * @param {Function} [props.onChartClick] - Click event handler
 * @param {boolean} [props.loading] - Loading state
 * 
 * @example
 * <SankeyChartCard
 *   title="Application Flow"
 *   nodes={[
 *     { name: 'Received' },
 *     { name: 'Processing' },
 *     { name: 'Approved' },
 *     { name: 'Rejected' }
 *   ]}
 *   links={[
 *     { source: 'Received', target: 'Processing', value: 100 },
 *     { source: 'Processing', target: 'Approved', value: 70 },
 *     { source: 'Processing', target: 'Rejected', value: 30 }
 *   ]}
 * />
 */
const SankeyChartCard = ({
  title,
  nodes = [],
  links = [],
  height = '400px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createSankeyChart({
        title,
        nodes,
        links,
      }),
    [title, nodes, links]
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

export default SankeyChartCard;

