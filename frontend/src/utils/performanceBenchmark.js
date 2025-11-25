/**
 * @file performanceBenchmark.js - Performance measurement utilities
 * @purpose Measure real-world performance of state updates
 */

/**
 * Measure how long a state update takes (including re-renders)
 * @param {string} operationName - Name of the operation
 * @param {Function} operation - The operation to measure
 * @returns {Promise<{result: any, duration: number}>}
 */
export async function measurePerformance(operationName, operation) {
  const startTime = performance.now();
  
  try {
    const result = await operation();
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.log(`[FAST] [Performance] ${operationName}: ${duration.toFixed(2)}ms`);
    
    return { result, duration };
  } catch (error) {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.error(`[ERROR] [Performance] ${operationName} failed after ${duration.toFixed(2)}ms:`, error);
    throw error;
  }
}

/**
 * Measure React component render time
 * @param {string} componentName - Name of the component
 * @returns {Object} - Profiler callbacks
 */
export function createRenderProfiler(componentName) {
  let renderCount = 0;
  let totalTime = 0;
  
  return {
    onRender: (id, phase, actualDuration) => {
      renderCount++;
      totalTime += actualDuration;
      
      if (actualDuration > 16) {  // Longer than 1 frame (60fps)
        console.warn(`[WARNING] [Performance] ${componentName} render took ${actualDuration.toFixed(2)}ms (slow!)`);
      }
      
      console.log(`[STYLE] [Performance] ${componentName} ${phase}: ${actualDuration.toFixed(2)}ms (total: ${renderCount} renders, avg: ${(totalTime / renderCount).toFixed(2)}ms)`);
    },
    getRenderStats: () => ({
      renderCount,
      totalTime,
      averageTime: renderCount > 0 ? totalTime / renderCount : 0
    })
  };
}

/**
 * Compare performance of two approaches
 * @param {string} name1 - Name of first approach
 * @param {Function} operation1 - First operation
 * @param {string} name2 - Name of second approach
 * @param {Function} operation2 - Second operation
 * @returns {Promise<Object>} Comparison results
 */
export async function comparePerformance(name1, operation1, name2, operation2) {
  console.log(`\n🏁 [Performance] Starting comparison: ${name1} vs ${name2}\n`);
  
  const result1 = await measurePerformance(name1, operation1);
  const result2 = await measurePerformance(name2, operation2);
  
  const diff = Math.abs(result1.duration - result2.duration);
  const percentDiff = ((diff / Math.min(result1.duration, result2.duration)) * 100).toFixed(1);
  const winner = result1.duration < result2.duration ? name1 : name2;
  
  console.log(`\n[DATA] [Performance] Results:`);
  console.log(`   ${name1}: ${result1.duration.toFixed(2)}ms`);
  console.log(`   ${name2}: ${result2.duration.toFixed(2)}ms`);
  console.log(`   Difference: ${diff.toFixed(2)}ms (${percentDiff}%)`);
  console.log(`   Winner: ${winner} [TROPHY]\n`);
  
  return {
    [name1]: result1,
    [name2]: result2,
    difference: diff,
    percentDifference: parseFloat(percentDiff),
    winner
  };
}


