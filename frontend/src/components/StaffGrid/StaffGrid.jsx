/**
 * @file StaffGrid.jsx - Excel-style editable grid for staff task management
 * @purpose Reusable grid component with GridProvider integration
 * 
 * @description
 * This component encapsulates the entire staff task grid with:
 * - GridProvider for centralized state management
 * - 15 editable columns (dropdowns, text inputs, textarea)
 * - Real-time updates
 * - Column resizing
 * - Row height adjustment
 * - Excel-like keyboard navigation
 * 
 * @example
 * <StaffGrid
 *   activeTasks={activeTasks}
 *   activeTaskId={activeTaskId}
 *   timerSeconds={timerSeconds}
 *   columnConfig={DEFAULT_COLUMN_CONFIG}
 *   onTaskUpdate={handleTaskUpdate}
 *   onSwitchTask={handleSwitchTask}
 * />
 */

import React, { useRef } from 'react';
import { GridProvider, GridCell } from '../index';
import SearchableDropdown from '../SearchableDropdown';
import DynamicRelationshipField from '../DynamicRelationshipField';
import config from '../../../configs/index.js';

const StaffGrid = ({
  // Data
  activeTasks = [],
  activeTaskId = null,
  timerSeconds = 0,
  
  // Column configuration
  columnConfig = {},
  columnRatios = {},
  getColumnWidth,
  getRowHeight,
  
  // Choice options
  functionChoices = [],
  reportFacilityTypeChoices = [],
  territoryChoices = [],
  branchChoices = [],
  regionChoices = [],
  statusChoices = [],
  currencyTypeChoices = [],
  firstTimeSubmissionChoices = [],
  
  // Dropdown state
  openDropdown = null,
  handleDropdownOpen,
  handleDropdownClose,
  
  // Focus state
  focusedCell = { rowIndex: 0, colIndex: 0 },
  
  // Text input refs
  textInputRefs,
  
  // Cell interaction handlers
  selectCell,
  getCellClassName,
  handleCellMouseDown,
  handleCellMouseEnter,
  handleCellMouseUp,
  
  // Row resizing
  handleRowMouseDown,
  renderResizeHandle,
  
  // Header rendering
  renderResizableHeader,
  
  // Selection state
  isSelecting = false,
  
  // Table container ref
  tableContainerRef,
  
  // Task update handlers
  updateTaskByIndex,
  updateTaskFormData,
  
  // Task switching
  onSwitchTask,
}) => {
  
  // Format timer for table cells (MM:SS)
  const formatTableTimer = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <GridProvider
      rows={activeTasks}
      columnConfig={columnConfig}
      onCellChange={(rowIndex, colIndex, newValue) => {
        console.log('[GridProvider] Cell changed:', { rowIndex, colIndex, newValue });
        // Cell changes are handled by individual field onChange handlers
      }}
      onCellFocus={(rowIndex, colIndex) => {
        console.log('[GridProvider] Cell focused:', { rowIndex, colIndex });
      }}
      defaultFocusedCell={{ rowIndex: 0, colIndex: 0 }}
    >
      <div 
        ref={tableContainerRef}
        className={`bg-white border border-gray-300 overflow-visible ${isSelecting ? 'selecting' : ''}`}
      >
        <div className="overflow-x-auto overflow-y-visible">
          <table 
            className="border-collapse w-full" 
            style={{ 
              tableLayout: 'fixed',
              width: '100%'
            }}
          >
            <thead className="bg-gray-100">
              <tr>
                {renderResizableHeader(0, "text-center")}
                {renderResizableHeader(1)}
                {renderResizableHeader(2)}
                {renderResizableHeader(3)}
                {renderResizableHeader(4)}
                {renderResizableHeader(5)}
                {renderResizableHeader(6)}
                {renderResizableHeader(7, "text-center")}
                {renderResizableHeader(8)}
                {renderResizableHeader(9, "text-center")}
                {renderResizableHeader(10, "text-right")}
                {renderResizableHeader(11)}
                {renderResizableHeader(12)}
                {renderResizableHeader(13)}
                {renderResizableHeader(14, "text-center")}
              </tr>
            </thead>
            <tbody>
              {activeTasks.map((task, index) => {
                const isActive = task.id === activeTaskId;

                return (
                  <tr 
                    key={task.id} 
                    className={`
                      ${isActive 
                        ? 'bg-blue-100 border-l-4 border-l-blue-500 shadow-sm' 
                        : index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      }
                      hover:bg-blue-100 cursor-pointer transition-all duration-200 relative
                    `}
                    style={{ height: `${getRowHeight(index)}px` }}
                    onClick={() => onSwitchTask(task.id)}
                  >
                    {/* Timer */}
                    <GridCell
                      rowIndex={index}
                      colIndex={0}
                      variant="timer"
                      isActive={isActive}
                      resizeHandle={true}
                      onResizeMouseDown={handleRowMouseDown}
                    >
                      <div className={`w-full h-full px-2 py-1 text-sm text-center font-mono flex items-center justify-center ${
                        task.status === 'active' && isActive 
                          ? 'bg-green-100 text-green-800 font-bold' 
                          : task.status === 'paused' && isActive
                          ? 'bg-orange-100 text-orange-800 font-medium'
                          : task.accumulatedSeconds > 0
                          ? 'bg-gray-100 text-gray-700 font-medium'
                          : 'bg-gray-50 text-gray-500'
                      }`}>
                        {task.status === 'active' && isActive ? (
                          <span className="text-green-800 font-bold">
                            {formatTableTimer(timerSeconds)}
                          </span>
                        ) : task.status === 'paused' && isActive ? (
                          <span className="text-orange-800 font-medium">
                            {formatTableTimer(timerSeconds)}
                          </span>
                        ) : task.accumulatedSeconds > 0 ? (
                          `${Math.round(task.accumulatedSeconds / 60)}m`
                        ) : (
                          '0m'
                        )}
                      </div>
                    </GridCell>
                    
                    {/* Function */}
                    <GridCell
                      rowIndex={index}
                      colIndex={1}
                      variant="dropdown"
                      isActive={isActive}
                    >
                      <SearchableDropdown
                        options={functionChoices}
                        value={task.formData?.function || ''}
                        onChange={(value) => updateTaskByIndex(index, { function: value })}
                        placeholder="Select function"
                        fieldName="function"
                        variant="excel"
                        forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 1}
                        forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 1)}
                        onOpen={() => handleDropdownOpen(index, 1)}
                        onClose={handleDropdownClose}
                      />
                    </GridCell>
                    
                    {/* Report Type */}
                    <GridCell
                      rowIndex={index}
                      colIndex={2}
                      variant="dropdown"
                      isActive={isActive}
                    >
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.reportFacilityType.logicalName}
                        parentValue={task.formData?.function}
                        entity={config.tables.staffEntry}
                        value={task.formData?.reportFacilityType || ''}
                        onChange={(value) => updateTaskByIndex(index, { reportFacilityType: value })}
                        placeholder="Select report type"
                        options={reportFacilityTypeChoices}
                        variant="excel"
                        forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 2}
                        forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 2)}
                        onOpen={() => handleDropdownOpen(index, 2)}
                        onClose={handleDropdownClose}
                      />
                    </GridCell>
                    
                    {/* Territory */}
                    <GridCell
                      rowIndex={index}
                      colIndex={3}
                      variant="dropdown"
                      isActive={isActive}
                    >
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.territory.logicalName}
                        parentValue=""
                        entity={config.tables.staffEntry}
                        value={task.formData?.territory || ''}
                        onChange={(value) => updateTaskByIndex(index, { territory: value })}
                        placeholder="Select territory"
                        options={territoryChoices}
                        variant="excel"
                        forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 3}
                        forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 3)}
                        onOpen={() => handleDropdownOpen(index, 3)}
                        onClose={handleDropdownClose}
                      />
                      {renderResizeHandle(3)}
                    </GridCell>
                    
                    {/* Branch */}
                    <GridCell
                      rowIndex={index}
                      colIndex={4}
                      variant="dropdown"
                      isActive={isActive}
                    >
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.branch.logicalName}
                        parentValue={task.formData?.territory}
                        entity={config.tables.staffEntry}
                        value={task.formData?.branch || ''}
                        onChange={(value) => updateTaskByIndex(index, { branch: value })}
                        placeholder="Select Branch"
                        options={branchChoices}
                        variant="excel"
                        forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 4}
                        forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 4)}
                        onOpen={() => handleDropdownOpen(index, 4)}
                        onClose={handleDropdownClose}
                      />
                    </GridCell>
                    
                    {/* Region */}
                    <GridCell
                      rowIndex={index}
                      colIndex={5}
                      variant="dropdown"
                      isActive={isActive}
                    >
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.region.logicalName}
                        parentValue={task.formData?.branch}
                        entity={config.tables.staffEntry}
                        value={task.formData?.region || ''}
                        onChange={(value) => updateTaskByIndex(index, { region: value })}
                        placeholder="Select Region"
                        options={regionChoices}
                        variant="excel"
                        forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 5}
                        forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 5)}
                        onOpen={() => handleDropdownOpen(index, 5)}
                        onClose={handleDropdownClose}
                      />
                    </GridCell>
                    
                    {/* Status */}
                    <GridCell
                      rowIndex={index}
                      colIndex={6}
                      variant="dropdown"
                      isActive={isActive}
                    >
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.reportFacilityStatus.logicalName}
                        parentValue=""
                        entity={config.tables.staffEntry}
                        value={task.formData?.reportFacilityStatus || ''}
                        onChange={(value) => updateTaskByIndex(index, { reportFacilityStatus: value })}
                        placeholder="Select status"
                        options={statusChoices}
                        variant="excel"
                        forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 6}
                        forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 6)}
                        onOpen={() => handleDropdownOpen(index, 6)}
                        onClose={handleDropdownClose}
                      />
                    </GridCell>
                    
                    {/* RIM # */}
                    <GridCell
                      rowIndex={index}
                      colIndex={7}
                      variant="text"
                      isActive={isActive}
                    >
                      <input
                        ref={(el) => textInputRefs.current[`${index}-7`] = el}
                        type="text"
                        value={task.formData?.customerRim || ''}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^\d]/g, '');
                          if (value.length <= 10) {
                            updateTaskByIndex(index, { customerRim: value });
                          }
                        }}
                        onMouseDown={(e) => e.preventDefault()}
                        onFocus={(e) => {
                          if (openDropdown) {
                            handleDropdownClose();
                          }
                          if (focusedCell.rowIndex !== index || focusedCell.colIndex !== 7) {
                            e.target.blur();
                          }
                        }}
                        placeholder="RIM #"
                        maxLength={10}
                        className="excel-cell-input text-center"
                      />
                    </GridCell>
                    
                    {/* Customer Name */}
                    <GridCell
                      rowIndex={index}
                      colIndex={8}
                      variant="text"
                      isActive={isActive}
                    >
                      <input
                        ref={(el) => textInputRefs.current[`${index}-8`] = el}
                        type="text"
                        value={task.formData?.customerName || ''}
                        onChange={(e) => updateTaskByIndex(index, { customerName: e.target.value })}
                        onMouseDown={(e) => e.preventDefault()}
                        onFocus={(e) => {
                          if (openDropdown) {
                            handleDropdownClose();
                          }
                          if (focusedCell.rowIndex !== index || focusedCell.colIndex !== 8) {
                            e.target.blur();
                          }
                        }}
                        placeholder="Enter customer name"
                        className="excel-cell-input text-center"
                      />
                    </GridCell>
                    
                    {/* Ticket Number */}
                    <GridCell
                      rowIndex={index}
                      colIndex={9}
                      variant="text"
                      isActive={isActive}
                    >
                      <input
                        ref={(el) => textInputRefs.current[`${index}-9`] = el}
                        type="text"
                        value={task.formData?.ticketNumberAccount || ''}
                        onChange={(e) => updateTaskByIndex(index, { ticketNumberAccount: e.target.value })}
                        onMouseDown={(e) => e.preventDefault()}
                        onFocus={(e) => {
                          if (openDropdown) {
                            handleDropdownClose();
                          }
                          if (focusedCell.rowIndex !== index || focusedCell.colIndex !== 9) {
                            e.target.blur();
                          }
                        }}
                        placeholder="Enter ticket #"
                        className="excel-cell-input text-center"
                      />
                    </GridCell>
                    
                    {/* Amount */}
                    <GridCell
                      rowIndex={index}
                      colIndex={10}
                      variant="text"
                      isActive={isActive}
                    >
                      <input
                        ref={(el) => textInputRefs.current[`${index}-10`] = el}
                        type="text"
                        value={task.formData?.amount || ''}
                        onChange={(e) => updateTaskByIndex(index, { amount: e.target.value })}
                        onMouseDown={(e) => e.preventDefault()}
                        onFocus={(e) => {
                          if (openDropdown) {
                            handleDropdownClose();
                          }
                          if (focusedCell.rowIndex !== index || focusedCell.colIndex !== 10) {
                            e.target.blur();
                          }
                        }}
                        placeholder="0.00"
                        className="excel-cell-input text-right"
                      />
                    </GridCell>
                    
                    {/* Currency Type */}
                    <GridCell
                      rowIndex={index}
                      colIndex={11}
                      variant="dropdown"
                      isActive={isActive}
                    >
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.currencyType.logicalName}
                        parentValue=""
                        entity={config.tables.staffEntry}
                        value={task.formData?.currencyType || ''}
                        onChange={(value) => updateTaskByIndex(index, { currencyType: value })}
                        placeholder="Select currency"
                        options={currencyTypeChoices}
                        variant="excel"
                        forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 11}
                        forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 11)}
                        onOpen={() => handleDropdownOpen(index, 11)}
                        onClose={handleDropdownClose}
                      />
                    </GridCell>
                    
                    {/* First Time Submission */}
                    <GridCell
                      rowIndex={index}
                      colIndex={12}
                      variant="dropdown"
                      isActive={isActive}
                    >
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.firstTimeSubmissionLoan.logicalName}
                        parentValue=""
                        entity={config.tables.staffEntry}
                        value={task.formData?.firstTimeSubmissionLoan || ''}
                        onChange={(value) => updateTaskByIndex(index, { firstTimeSubmissionLoan: value })}
                        placeholder="Select"
                        options={firstTimeSubmissionChoices}
                        variant="excel"
                        forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 12}
                        forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 12)}
                        onOpen={() => handleDropdownOpen(index, 12)}
                        onClose={handleDropdownClose}
                      />
                    </GridCell>
                    
                    {/* Inbox Date/Time */}
                    <GridCell
                      rowIndex={index}
                      colIndex={13}
                      variant="text"
                      isActive={isActive}
                    >
                      <input
                        type="datetime-local"
                        value={task.formData?.inboxDateTime || ''}
                        onChange={(e) => updateTaskFormData({ inboxDateTime: e.target.value })}
                        onMouseDown={(e) => e.preventDefault()}
                        onFocus={(e) => {
                          if (openDropdown) {
                            handleDropdownClose();
                          }
                          if (focusedCell.rowIndex !== index || focusedCell.colIndex !== 13) {
                            e.target.blur();
                          }
                        }}
                        className="excel-cell-input text-center"
                      />
                    </GridCell>
                    
                    {/* Action Comments */}
                    <GridCell
                      rowIndex={index}
                      colIndex={14}
                      variant="textarea"
                      isActive={isActive}
                    >
                      <textarea
                        ref={(el) => textInputRefs.current[`${index}-14`] = el}
                        value={task.formData?.actionTakenComments || ''}
                        onChange={(e) => updateTaskByIndex(index, { actionTakenComments: e.target.value })}
                        onMouseDown={(e) => e.preventDefault()}
                        onFocus={(e) => {
                          if (openDropdown) {
                            handleDropdownClose();
                          }
                          if (focusedCell.rowIndex !== index || focusedCell.colIndex !== 14) {
                            e.target.blur();
                          }
                        }}
                        rows={1}
                        className="excel-cell-textarea text-center"
                        placeholder="Enter comments..."
                        onInput={(e) => {
                          e.target.style.height = 'auto';
                          e.target.style.height = '32px';
                        }}
                      />
                    </GridCell>
                    
                  </tr>
                );
              })}
              
              {/* Empty state */}
              {activeTasks.length === 0 && (
                <tr>
                  <td colSpan="15" className="px-2 py-4 text-center text-gray-500 border-b border-gray-300">
                    No active tasks. Click "+ New Task" above to create a new task.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </GridProvider>
  );
};

export default StaffGrid;

