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

import React from 'react';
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
  location
}) {
  if (!cachedData) return null;

  const handleViewDetails = () => {
    if (onNavigate) {
      onNavigate(`/entry-details/${entry.id}`, { state: { from: location } });
    }
  };

  return (
    <tr
      className={`${styles.row} ${
        index % 2 === 0 ? styles.rowEven : styles.rowOdd
      } ${entry.isOptimistic ? styles.rowOptimistic : ''}`.trim()}
    >
      {/* ENTRY ID & REFERENCE */}
      <td className={styles.cell} style={{width: '16%'}}>
        <div className={styles.cellLabel}>REFERENCE ID</div>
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
        <div className={styles.cellLabelSecondary} style={{marginTop: '0.25rem'}}>N/A</div>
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













