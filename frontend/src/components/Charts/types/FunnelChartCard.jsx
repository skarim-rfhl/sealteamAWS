/**
 * @file FunnelChartCard.jsx - Pre-configured Funnel Chart component
 * @purpose Easy-to-use funnel chart for conversion tracking
 * 
 * @example
 * <FunnelChartCard
 *   title="Sales Funnel"
 *   data={[
 *     { name: 'Leads', value: 1000 },
 *     { name: 'Qualified', value: 500 },
 *     { name: 'Proposals', value: 200 },
 *     { name: 'Closed', value: 80 }
 *   ]}
 *   height="450px"
 * />
 */

import React from 'react';
import BaseChart from '../BaseChart.jsx';
import { createFunnelChart } from '../chartHelpers.js';

const FunnelChartCard = ({
  title,
  data,
  height = '450px',
  onChartClick,
  loading = false,
  ...rest
}) => {
  const option = createFunnelChart({
    title,
    data,
  });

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

export default FunnelChartCard;

