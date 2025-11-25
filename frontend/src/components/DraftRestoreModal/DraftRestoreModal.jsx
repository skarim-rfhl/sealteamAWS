/**
 * @file DraftRestoreModal.jsx - Modern draft restoration modal
 * @purpose Beautiful, sleek modal for restoring auto-saved drafts
 */

import React from 'react';
import styles from './DraftRestoreModal.module.css';

export default function DraftRestoreModal({ 
  isOpen, 
  tabCount, 
  savedTime, 
  onRestore, 
  onDiscard 
}) {
  if (!isOpen) return null;

  const timeAgo = (() => {
    const now = new Date();
    const saved = new Date(savedTime);
    const minutes = Math.floor((now - saved) / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'just now';
  })();

  return (
    <div className={styles.overlay} onClick={onDiscard}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Icon */}
        <div className={styles.iconContainer}>
          <svg 
            className={styles.icon} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" 
            />
          </svg>
        </div>

        {/* Title */}
        <h2 className={styles.title}>Draft Found</h2>

        {/* Description */}
        <p className={styles.description}>
          We found an auto-saved draft from <strong>{timeAgo}</strong> with{' '}
          <strong>{tabCount} {tabCount === 1 ? 'entry' : 'entries'}</strong>.
        </p>

        {/* Timestamp */}
        <div className={styles.timestamp}>
          <svg className={styles.timestampIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{new Date(savedTime).toLocaleString()}</span>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <button
            onClick={onDiscard}
            className={styles.discardButton}
          >
            Start Fresh
          </button>
          <button
            onClick={onRestore}
            className={styles.restoreButton}
          >
            <svg className={styles.buttonIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Restore Draft
          </button>
        </div>
      </div>
    </div>
  );
}

