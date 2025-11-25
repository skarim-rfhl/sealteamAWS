/**
 * @file CandlestickChartCard.jsx - Pre-configured candlestick chart component
 * @purpose Provide easy-to-use candlestick chart for financial OHLC data
 */

import React, { useMemo } from 'react';
import BaseChart from '../BaseChart.jsx';
import { createCandlestickChart } from '../chartHelpers.js';

/**
 * CandlestickChartCard Component
 * @param {Object} props
 * @param {string} props.title - Chart title
 * @param {Array<string>} props.xData - Date/time labels
 * @param {Array<Array<number>>} props.data - OHLC data [[open, close, low, high], ...]
 * @param {string} [props.height="400px"] - Chart height
 * @param {Function} [props.onChartClick] - Click event handler
 * @param {boolean} [props.loading] - Loading state
 * 
 * @example
 * <CandlestickChartCard
 *   title="Loan Amount Trends"
 *   xData={['2024-01', '2024-02', '2024-03', ...]}
 *   data={[
 *     [20, 34, 10, 38],  // [open, close, low, high]
 *     [40, 35, 30, 50],
 *     ...
 *   ]}
 * />
 */
const CandlestickChartCard = ({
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
      createCandlestickChart({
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

export default CandlestickChartCard;

