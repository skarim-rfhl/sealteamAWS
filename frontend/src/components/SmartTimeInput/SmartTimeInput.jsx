/**
 * SmartTimeInput Component
 * Intelligent time input that auto-formats as user types
 * Supports formats: 930, 9:30, 0930, 14:30, 230p, 2:30pm, etc.
 */

import React, { useState, useEffect, useRef } from 'react';
import styles from '../FormField/FormField.module.css';

const SmartTimeInput = ({ 
  value = '', 
  onChange, 
  name,
  className = '',
  showNowButton = true,
  ...props 
}) => {
  const [displayValue, setDisplayValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  // Convert 24-hour time (HH:MM) to display format (h:MM AM/PM)
  const formatTimeForDisplay = (time24) => {
    if (!time24 || !time24.includes(':')) return '';
    
    const [hours24, minutes] = time24.split(':');
    const hour24 = parseInt(hours24);
    
    if (isNaN(hour24)) return '';
    
    const period = hour24 >= 12 ? 'PM' : 'AM';
    const hours12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    
    return `${hours12}:${minutes} ${period}`;
  };

  // Parse user input and convert to 24-hour format
  const parseTimeInput = (input) => {
    if (!input) return '';
    
    // Remove all spaces and convert to lowercase
    let clean = input.replace(/\s/g, '').toLowerCase();
    
    // Extract AM/PM if present
    let period = '';
    if (clean.includes('p') || clean.includes('pm')) {
      period = 'PM';
      clean = clean.replace(/p|pm/g, '');
    } else if (clean.includes('a') || clean.includes('am')) {
      period = 'AM';
      clean = clean.replace(/a|am/g, '');
    }
    
    // Remove any remaining non-digit characters except colon
    clean = clean.replace(/[^\d:]/g, '');
    
    let hours, minutes;
    
    if (clean.includes(':')) {
      // Format: "9:30" or "09:30"
      [hours, minutes] = clean.split(':');
      hours = parseInt(hours);
      minutes = parseInt(minutes) || 0;
    } else {
      // Format: "930" or "0930" or "1430"
      if (clean.length <= 2) {
        // Just hours: "9" or "14"
        hours = parseInt(clean);
        minutes = 0;
      } else if (clean.length === 3) {
        // "930" = 9:30
        hours = parseInt(clean[0]);
        minutes = parseInt(clean.slice(1));
      } else {
        // "0930" or "1430" = 09:30 or 14:30
        hours = parseInt(clean.slice(0, 2));
        minutes = parseInt(clean.slice(2));
      }
    }
    
    // Validate
    if (isNaN(hours) || isNaN(minutes) || minutes > 59) {
      return null;
    }
    
    // Handle 12-hour format
    if (hours >= 1 && hours <= 12 && period) {
      if (period === 'PM' && hours !== 12) {
        hours += 12;
      } else if (period === 'AM' && hours === 12) {
        hours = 0;
      }
    } else if (hours > 12 && !period) {
      // Already in 24-hour format (14, 15, etc.)
      // Keep as is
    } else if (hours >= 1 && hours <= 12 && !period) {
      // Ambiguous: default to current period or AM if before noon
      const now = new Date();
      const currentHour = now.getHours();
      if (currentHour >= 12) {
        hours += 12;
      }
    }
    
    // Final validation
    if (hours > 23 || minutes > 59) {
      return null;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  // Initialize display from value
  useEffect(() => {
    if (!isFocused && value) {
      setDisplayValue(formatTimeForDisplay(value));
    }
  }, [value, isFocused]);

  const handleFocus = () => {
    setIsFocused(true);
    setDisplayValue(''); // Clear on focus for easy typing
  };

  const handleBlur = () => {
    setIsFocused(false);
    
    if (displayValue) {
      const parsed = parseTimeInput(displayValue);
      if (parsed) {
        onChange({ target: { name, value: parsed } });
        setDisplayValue(formatTimeForDisplay(parsed));
      } else {
        // Invalid input, revert to original
        setDisplayValue(value ? formatTimeForDisplay(value) : '');
      }
    } else if (value) {
      // Empty input but had value, show formatted value
      setDisplayValue(formatTimeForDisplay(value));
    }
  };

  const handleChange = (e) => {
    setDisplayValue(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      inputRef.current?.blur();
    }
  };

  const handleNowClick = () => {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const currentTime = `${hours}:${minutes}`;
    
    onChange({ target: { name, value: currentTime } });
    setDisplayValue(formatTimeForDisplay(currentTime));
    console.log('🕐 Set to current time:', currentTime);
  };

  return (
    <div className="flex items-center gap-2">
      {/* Smart Time Input */}
      <div className="relative flex-1">
        <input
          ref={inputRef}
          type="text"
          value={displayValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder="e.g. 930, 2:30pm, 1430"
          className={`${styles.input} ${className}`}
          {...props}
        />
        {!isFocused && displayValue && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <svg 
              className="h-5 w-5 text-green-500" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
          </div>
        )}
      </div>

      {/* Now Button */}
      {showNowButton && (
        <button
          type="button"
          onClick={handleNowClick}
          className="px-3 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-md transition-colors whitespace-nowrap"
          title="Set to current time"
        >
          Now
        </button>
      )}
    </div>
  );
};

export default SmartTimeInput;
