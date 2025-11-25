/**
 * @file EntryRow.jsx - Table row component for displaying entry data
 * @purpose Display individual entry row in entries table with all fields
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - react-router-dom (for navigation)
 * - Button component (for actions)
 * 
 * @example
 * import EntryRow from './components/EntryRow';
 * 
 * <EntryRow
 *   entry={entry}
 *   index={0}
 *   cachedData={renderingCache.get(entry.id)}
 *   statusChoiceMap={statusChoiceMap}
 *   onEdit={handleEdit}
 *   onDelete={handleDelete}
 *   onNavigate={navigate}
 *   location={location}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React, { useState, useEffect } from 'react';
import { Button, Badge } from '../index';
import styles from './EntryRow.module.css';

/**
 * EntryRow - Display entry data in table row format
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.entry - Entry data object
 * @param {number} props.index - Row index for alternating colors
 * @param {Object} props.cachedData - Pre-cached formatted data
 * @param {Map} props.statusChoiceMap - Map of status choices
 * @param {Function} props.onEdit - Callback when edit button clicked
 * @param {Function} props.onDelete - Callback when delete button clicked
 * @param {Function} props.onNavigate - Navigation function
 * @param {Object} props.location - Current location object
 * @returns {JSX.Element} Rendered table row
 * 
 * @example
 * <EntryRow
 *   entry={entry}
 *   index={0}
 *   cachedData={cachedData}
 *   statusChoiceMap={statusMap}
 *   onEdit={(entry) => setEditingEntry(entry)}
 *   onDelete={(id) => handleDelete(id)}
 *   onNavigate={navigate}
 *   location={location}
 * />
 */
export default function EntryRow({
  entry,
  index,
  cachedData,
  statusChoiceMap,
  onEdit,
  onDelete,
  onNavigate,
  location,
  onToggleFavorite
}) {
  if (!cachedData) return null;

  // Local state for immediate UI feedback on favorite toggle
  const [optimisticFavorite, setOptimisticFavorite] = useState(null);
  
  // Sync with entry data when it changes (from Dataverse)
  useEffect(() => {
    setOptimisticFavorite(null); // Reset optimistic state when entry updates
  }, [entry.sk_favorite, entry.isFavorite]);

  const handleViewDetails = () => {
    if (onNavigate) {
      onNavigate(`/entry-details/${entry.id}`, { state: { from: location } });
    }
  };
  
  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    if (onToggleFavorite) {
      // Get current favorite value
      const currentFavorite = entry.sk_favorite || entry.isFavorite || "NO";
      const newFavorite = currentFavorite === "YES" ? "NO" : "YES";
      
      // Immediately update local state for instant UI feedback
      setOptimisticFavorite(newFavorite);
      
      // Pass to parent for actual Dataverse update
      onToggleFavorite(entry.sk_name, currentFavorite);
    }
  };
  
  // Use optimistic state if available, otherwise use entry data
  const actualFavorite = entry.sk_favorite || entry.isFavorite || "NO";
  const displayFavorite = optimisticFavorite !== null ? optimisticFavorite : actualFavorite;
  const isFavorited = displayFavorite === "YES" || displayFavorite === true;
  
  // Check if entry is pending (needs attention)
  // Status can be either the numeric value (126480004) or the label ("Pending")
  const isPending = cachedData.reportFacilityStatus === "Pending" || 
                    cachedData.reportFacilityStatus === 126480004 ||
                    entry.reportFacilityStatus === "Pending" ||
                    entry.reportFacilityStatus === 126480004;

  return (
    <tr
      className={`${styles.row} ${
        index % 2 === 0 ? styles.rowEven : styles.rowOdd
      } ${entry.isOptimistic ? styles.rowOptimistic : ''}`.trim()}
    >
      {/* ENTRY ID & REFERENCE */}
      <td className={styles.cell} style={{width: '16%'}}>
        <div className={styles.cellLabel}>
          REFERENCE ID
          <button
            onClick={handleToggleFavorite}
            className={styles.favoriteButton}
            title={isFavorited ? "Remove from favorites" : "Add to favorites"}
            style={{ marginLeft: '0.5rem' }}
          >
            <svg 
              className="w-4 h-4" 
              fill={isFavorited ? "currentColor" : "none"} 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              style={{ color: isFavorited ? '#fbbf24' : '#9ca3af' }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </button>
          {isPending && (
            <span
              className={styles.pendingIndicator}
              title="Pending - Needs Attention"
              style={{ marginLeft: '0.5rem' }}
            >
              <svg 
                className="w-4 h-4" 
                fill="currentColor" 
                viewBox="0 0 24 24"
                style={{ color: '#ef4444' }}
              >
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </span>
          )}
        </div>
        <div className={styles.cellValue}>
          <button
            onClick={handleViewDetails}
            className={styles.linkButton}
            title="View details"
          >
            {entry.sk_name || "N/A"}
          </button>
          {entry.isOptimistic && (
            <div className={styles.spinner}></div>
          )}
        </div>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>TICKET #</div>
        {entry.ticketNumberAccount && (
          <div className={styles.cellValueBold}>#{entry.ticketNumberAccount}</div>
        )}
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>AMOUNT</div>
        <div className={styles.cellAmount}>
          {cachedData.smartAmount.display} {entry.currencyType && entry.currencyType !== '--' ? entry.currencyType : ''}
        </div>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>CREATED BY</div>
        <div className={styles.cellValue}>
          {entry.staffName || "N/A"}
        </div>
      </td>

      {/* STAFF & ASSIGNMENT */}
      <td className={styles.cell} style={{width: '18%'}}>
        <div className={styles.cellLabel}>STAFF NAME</div>
        <div className={styles.cellValueBold}>
          {entry.staffName || "N/A"}
        </div>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>FUNCTION</div>
        <Badge 
          variant={entry.function === 'Not Set' || !entry.function ? 'warning' : 'secondary'}
          size="sm"
        >
          {entry.function || "Not Set"}
        </Badge>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>TYPE</div>
        <div className={styles.cellValue}>
          {entry.reportFacilityType || "N/A"}
        </div>
      </td>

      {/* LOCATION & CUSTOMER */}
      <td className={styles.cell} style={{width: '18%'}}>
        <div className={styles.cellLabel}>BRANCH</div>
        <div className={styles.cellValueBold}>
          {entry.branch || "Not Set"}
        </div>
        <div className={styles.cellLabelSecondary} style={{marginTop: '0.25rem'}}>{entry.region || "Not Set"}</div>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>TERRITORY</div>
        <Badge 
          variant={entry.territory === 'Not Set' || !entry.territory ? 'warning' : 'secondary'}
          size="sm"
        >
          {entry.territory || "Not Set"}
        </Badge>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>CUSTOMER</div>
        <div className={styles.cellValueBold}>
          {cachedData.customerDisplay}
        </div>
        <div className={styles.cellLabelSecondary} style={{marginTop: '0.25rem'}}>RIM: {cachedData.customerRimDisplay || "N/A"}</div>
      </td>

      {/* STATUS & PROGRESS */}
      <td className={styles.cell} style={{width: '12%'}}>
        <div className={styles.cellLabel}>STATUS</div>
        <Badge 
          variant={
            entry.reportFacilityStatus === 'Completed' ? 'success' :
            entry.reportFacilityStatus === 'Rejected' ? 'danger' :
            entry.reportFacilityStatus === 'In Progress' ? 'primary' :
            entry.reportFacilityStatus === 'On Hold' ? 'secondary' :
            'warning'
          }
          size="sm"
        >
          {statusChoiceMap.get(entry.reportFacilityStatus) ? entry.reportFacilityStatus : "Pending"}
        </Badge>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>FIRST TIME</div>
        <Badge variant="info" size="sm">
          1st
        </Badge>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>WORKING TIME</div>
        <div className={styles.cellValueBold}>
          {cachedData.workingMinutesFormatted}
        </div>
        <div className={styles.cellLabelSecondary} style={{marginTop: '0.25rem'}}>
          {cachedData.workingHoursFormatted}
        </div>
      </td>

      {/* TIMELINE */}
      <td className={styles.cell} style={{width: '15%'}}>
        <div className={styles.cellLabel}>INBOX TIME</div>
        <div className={styles.cellValue}>
          {cachedData.formattedInboxTime || "N/A"}
        </div>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>START TIME</div>
        <div className={styles.cellValue}>
          {cachedData.formattedOfficerStartTime || "N/A"}
        </div>
        <div className={styles.cellLabel} style={{marginTop: '0.5rem'}}>COMPLETED</div>
        <div className={styles.cellValue}>
          {cachedData.formattedTimeCompletedSubmitted || "N/A"}
        </div>
      </td>

      {/* ACTIONS */}
      <td className={styles.cell} style={{width: '21%'}}>
        <div className={styles.cellLabel}>ACTION TAKEN</div>
        <div className={styles.cellValue} style={{marginBottom: '0.5rem'}}>
          {entry.actionTakenComments && entry.actionTakenComments !== 'N/A' 
            ? (entry.actionTakenComments.length > 50 
                ? `${entry.actionTakenComments.substring(0, 50)}...` 
                : entry.actionTakenComments)
            : "N/A"}
        </div>
        <div className={styles.cellLabel}>LAST MODIFIED</div>
        <div className={styles.cellValue}>
          {cachedData.formattedModifiedDate || "N/A"}
        </div>
        <div className={styles.cellLabelSecondary} style={{marginTop: '0.25rem'}}>by {entry.modifiedBy || "N/A"}</div>
        <div className={styles.actions}>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onEdit(entry)}
          >
            Edit
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onDelete(entry.id)}
          >
            Delete
          </Button>
        </div>
      </td>
    </tr>
  );
}













