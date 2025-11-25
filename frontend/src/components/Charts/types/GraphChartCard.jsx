/**
 * @file GraphChartCard.jsx - Pre-configured graph/network chart component
 * @purpose Provide easy-to-use graph chart for network visualization
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createGraphChart } from '../chartHelpers.js';

const GraphChartCard = ({
  title,
  nodes = [],
  links = [],
  categories = [],
  height = '600px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = useMemo(
    () =>
      createGraphChart({
        title,
        nodes,
        links,
        categories,
      }),
    [title, nodes, links, categories]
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

export default GraphChartCard;

