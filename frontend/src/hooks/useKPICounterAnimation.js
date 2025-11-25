/**
 * @file useKPICounterAnimation.js - Custom hook for animating KPI counters
 * @purpose Provide smooth count-up animations for dashboard metrics
 * 
 * @description
 * This hook animates numerical values from 0 to their target values with a smooth
 * easing animation. It handles complex nested metrics objects and prevents animation
 * flickering by implementing a no-retrigger period.
 * 
 * **Features:**
 * - Smooth counting animation (0 → target value)
 * - EaseOut curve for professional feel
 * - Prevents retriggering during initial load (default: 5 seconds)
 * - Waits for data to load before animating
 * - Handles complex nested metric objects
 * - Debug logging for troubleshooting
 * - Supports arrays of objects (leaderboards, breakdowns)
 * 
 * **Two Hooks Provided:**
 * 1. `useKPICounterAnimation` - For complex metrics objects (Dashboard)
 * 2. `useCounterAnimation` - For single values
 * 
 * @hook useKPICounterAnimation
 * @param {Object} metrics - The metrics object containing all values to animate
 * @param {number} duration - Animation duration in milliseconds (default: 2000)
 * @param {number} noRetriggerPeriod - Period in ms to prevent retriggering (default: 5000)
 * @returns {Object} animatedCounts - Object with animated values
 * 
 * @hook useCounterAnimation
 * @param {number} targetValue - The target value to animate to
 * @param {number} duration - Animation duration in milliseconds (default: 2000)
 * @returns {number} animatedValue - The current animated value
 * 
 * @example
 * // In Dashboard.jsx:
 * const metrics = calculateMetrics(entries); // { applicationsReceived: 150, ... }
 * const animatedCounts = useKPICounterAnimation(metrics);
 * 
 * <div>{animatedCounts.applicationsReceived}</div> // Animates 0 → 150
 * 
 * @see src/pages/Dashboard.jsx - Primary usage
 */
import { useState, useEffect, useRef } from 'react';

// ============================================================================
// HOOK: useKPICounterAnimation
// ============================================================================
export const useKPICounterAnimation = (metrics, duration = 2000, noRetriggerPeriod = 5000) => {
  const [animatedCounts, setAnimatedCounts] = useState({});
  
  // Track initial load time and animation state
  const initialLoadTime = useRef(null);
  const hasAnimated = useRef(false);
  
  // Set initial load time only once
  if (initialLoadTime.current === null) {
    initialLoadTime.current = Date.now();
  }

  useEffect(() => {
    if (!metrics) {
      console.log('⏳ KPI Animation: No metrics yet, waiting...');
      return;
    }

    // Check if we're still in the no-retrigger period
    const currentTime = Date.now();
    const timeSinceLoad = initialLoadTime.current ? currentTime - initialLoadTime.current : 0;
    const isInNoRetriggerPeriod = timeSinceLoad < noRetriggerPeriod;

    // Animated counters for professional feel
    const animateCounters = () => {
      // Debug: Log the current state
      console.log('[DEBUG] KPI Animation Debug:', {
        hasAnimated: hasAnimated.current,
        isInNoRetriggerPeriod,
        timeSinceLoad,
        metrics: {
          applicationsReceived: metrics.applicationsReceived,
          casesCompleted: metrics.casesCompleted,
          totalEntries: metrics.totalEntries
        }
      });

      // If we've already animated and we're still in the no-retrigger period, don't animate again
      if (hasAnimated.current && isInNoRetriggerPeriod) {
        console.log('⏳ In no-retrigger period - skipping animation to prevent glitching');
        return;
      }

      // If metrics are all zero, check if this is legitimate (filtered) or loading
      if (metrics.applicationsReceived === 0 && metrics.casesCompleted === 0 && metrics.totalEntries === 0) {
        // If we've already animated before, this is likely a legitimate zero (filtered result)
        if (hasAnimated.current) {
          console.log('[SUCCESS] Metrics are zero - this is likely a filtered result, proceeding with animation');
        } else {
          // For initial load, check if we have any data at all
          const hasAnyData = metrics.totalApplications > 0 || metrics.activeStaff > 0 || metrics.letterRequests > 0;
          if (!hasAnyData) {
            console.log('⏳ Metrics are zero - waiting for data to load before animating');
            return;
          } else {
            console.log('[SUCCESS] Metrics are zero but we have other data - this is likely a filtered result, proceeding');
          }
        }
      }

      // Normal animation
      console.log('[ACTION] Starting smooth KPI animation with metrics:', {
        applicationsReceived: metrics.applicationsReceived,
        casesCompleted: metrics.casesCompleted,
        totalEntries: metrics.totalEntries
      });
      
      const steps = 60;
      const stepDuration = duration / steps;
      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        const progress = currentStep / steps;
        const easeOut = 1 - Math.pow(1 - progress, 3);

        setAnimatedCounts({
          // === TIER 1 KPI METRICS ===
          applicationsReceived: Math.floor(metrics.applicationsReceived * easeOut),
          casesCompleted: Math.floor(metrics.casesCompleted * easeOut),
          casesRejected: Math.floor(metrics.casesRejected * easeOut),
          backlog: Math.floor(metrics.backlog * easeOut),
          totalAmount: (metrics.totalAmount * easeOut).toFixed(2),
          successRate: (metrics.successRate * easeOut).toFixed(1),
          fpyRate: (metrics.fpyRate * easeOut).toFixed(1),
          reworkRate: (metrics.reworkRate * easeOut).toFixed(1),

          // === TIER 2 EFFICIENCY METRICS ===
          ahtMedian: (metrics.ahtMedian * easeOut).toFixed(1),
          ahtMax: (metrics.ahtMax * easeOut).toFixed(1),
          ahtMaxRefId: metrics.ahtMaxRefId,
          queueMedian: (metrics.queueMedian * easeOut).toFixed(1),
          queueMax: (metrics.queueMax * easeOut).toFixed(1),
          queueMaxRefId: metrics.queueMaxRefId,
          utilization: (metrics.utilization * easeOut).toFixed(1),
          topFunctions: metrics.topFunctions?.map((func) => ({
            ...func,
            percentage: (func.percentage * easeOut).toFixed(0),
          })) || [],

          // === TIER 3 STAFF PERFORMANCE ===
          topPerformer: {
            name: metrics.topPerformer?.name || "N/A",
            completed: Math.floor((metrics.topPerformer?.completed || 0) * easeOut),
          },
          avgCompletions: (metrics.avgCompletions * easeOut).toFixed(1),
          activeStaffCount: Math.floor(metrics.activeStaffCount * easeOut),
          highPerformance: Math.floor(metrics.highPerformance * easeOut),
          lowPerformance: Math.floor(metrics.lowPerformance * easeOut),
          staffLeaderboard: metrics.staffLeaderboard?.map((staff) => ({
            ...staff,
            completed: Math.floor(staff.completed * easeOut),
          })) || [],
          errorReasons: metrics.errorReasons?.map((error) => ({
            ...error,
            count: Math.floor(error.count * easeOut),
          })) || [],
          downtimeAnalysis: metrics.downtimeAnalysis || [],
          functionalSLA: metrics.functionalSLA?.map((func) => ({
            ...func,
            cases: Math.floor(func.cases * easeOut),
          })) || [],

          // === TIER 5 FUNCTIONAL ALLOCATION METRICS ===
          departmentBreakdown: metrics.departmentBreakdown?.map((dept) => ({
            ...dept,
            totalCases: Math.floor(dept.totalCases * easeOut),
            completedCases: Math.floor(dept.completedCases * easeOut),
          })) || [],
          staffWorkload: metrics.staffWorkload?.map((staff) => ({
            ...staff,
            totalCases: Math.floor(staff.totalCases * easeOut),
            highPriority: Math.floor(staff.highPriority * easeOut),
            normalPriority: Math.floor(staff.normalPriority * easeOut),
            lowPriority: Math.floor(staff.lowPriority * easeOut),
          })) || [],
          capacityBreakdown: metrics.capacityBreakdown?.map((capacity) => ({
            ...capacity,
            totalCapacity: Math.floor(capacity.totalCapacity * easeOut),
            usedCapacity: Math.floor(capacity.usedCapacity * easeOut),
          })) || [],

          // === LEGACY METRICS ===
          totalApplications: Math.floor(metrics.totalApplications * easeOut),
          totalEntries: Math.floor(metrics.totalEntries * easeOut),
          avgProcessingTime: (metrics.avgProcessingTime * easeOut).toFixed(1),
          creditChecks: Math.floor(metrics.creditChecks * easeOut),
          letterRequests: Math.floor(metrics.letterRequests * easeOut),
          filing: Math.floor(metrics.filing * easeOut),
          miscellaneous: Math.floor(metrics.miscellaneous * easeOut),
          efficiency: (metrics.efficiency * easeOut).toFixed(1),
          activeStaff: Math.floor(metrics.activeStaff * easeOut),
          staffMeetings: Math.floor(metrics.staffMeetings * easeOut),
          rejectionRate: (metrics.rejectionRate * easeOut).toFixed(1),
          rejected: Math.floor(metrics.rejected * easeOut),
          completed: Math.floor(metrics.completed * easeOut),
        });

        if (currentStep >= steps) {
          clearInterval(interval);
          // Mark as animated only after animation completes
          hasAnimated.current = true;
          console.log('[SUCCESS] KPI Animation completed - marked as animated');
        }
      }, stepDuration);
    };

    animateCounters();
  }, [metrics, duration, noRetriggerPeriod]);

  return animatedCounts;
};

/**
 * Simple counter animation hook for individual values
 * 
 * @param {number} targetValue - The target value to animate to
 * @param {number} duration - Animation duration in milliseconds
 * @returns {number} animatedValue - The current animated value
 */
export const useCounterAnimation = (targetValue, duration = 2000) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (targetValue === 0 || hasAnimated.current) return;

    const steps = 60;
    const stepDuration = duration / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const easeOut = 1 - Math.pow(1 - progress, 3);

      setAnimatedValue(Math.floor(targetValue * easeOut));

      if (currentStep >= steps) {
        clearInterval(interval);
        hasAnimated.current = true;
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [targetValue, duration]);

  return animatedValue;
};
