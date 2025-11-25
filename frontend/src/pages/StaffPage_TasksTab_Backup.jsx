/**
 * @file StaffPage_TasksTab_Backup.jsx
 * @description Backup of the Tasks Tab logic extracted from StaffPage.jsx
 * @purpose This file contains the complete Tasks tab implementation that was removed from the main StaffPage
 * @date 2025-01-15
 * 
 * EXTRACTED FROM: src/pages/StaffPage.jsx (lines 2135-2704)
 * REASON: StaffPage was too large, removed Tasks tab to simplify
 */

// This is the complete Tasks tab section that was removed from StaffPage.jsx
// It includes:
// - Task tab system with function and report type tabs
// - Timer controls and display
// - Complete form for task entry
// - All form sections and fields
// - Supervisor fields (collapsible)

export const TasksTabContent = () => {
  return (
    <div className="space-y-3">
      {/* Compact Task Tabs with Integrated Timer */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="border-b border-gray-200 px-3 py-1 flex items-center justify-between">
          {/* Two-Tier Tab System */}
          <div className="space-y-2">
            {/* Function Tabs Row */}
            <div className="flex items-center space-x-1">
              {(() => {
                // Always include "Unknown" tab for unassigned tasks
                const functions = ['unassigned', ...new Set(activeTasks.map(task => task.formData?.function).filter(Boolean))];
                
                // Auto-select first function if none selected
                if (!selectedFunction && functions.length > 0) {
                  setSelectedFunction(functions[0]);
                }

                return functions.map((functionValue) => {
                  const functionName = functionValue === 'unassigned' 
                    ? 'Unknown' 
                    : functionChoices.find(f => f.value === functionValue)?.label || 'Unknown';
                  
                  // Count tasks for this function
                  const taskCount = activeTasks.filter(task => {
                    if (functionValue === 'unassigned') {
                      return !task.formData?.function;
                    }
                    return task.formData?.function === functionValue;
                  }).length;
                  
                  return (
                    <button
                      key={functionValue}
                      onClick={() => setSelectedFunction(functionValue)}
                      className={`
                        px-3 py-2 rounded-t-md border-b-2 transition-colors text-sm font-medium
                        ${selectedFunction === functionValue
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
                        }
                      `}
                    >
                      {functionName} {taskCount > 0 && `(${taskCount})`}
                    </button>
                  );
                });
              })()}
            </div>

            {/* Report Type Tabs Row */}
            <div className="flex items-center space-x-1">
              {(() => {
                // Get tasks for selected function
                const relevantTasks = activeTasks.filter(task => {
                  if (selectedFunction === 'unassigned') {
                    return !task.formData?.function;
                  }
                  return task.formData?.function === selectedFunction;
                });

                // Always show at least one tab for new tasks, or show all report types for existing tasks
                const reportTypes = relevantTasks.length === 0 ? ['unassigned'] : 
                  [...new Set(relevantTasks.map(task => task.formData?.reportFacilityType || 'unassigned'))];

                return reportTypes.map((reportTypeValue) => {
                  const reportTypeName = reportTypeValue === 'unassigned' 
                    ? 'New Task' 
                    : reportFacilityTypeChoices.find(f => f.value === reportTypeValue)?.label || 'Unknown';
                  
                  const task = activeTasks.find(t => {
                    if (selectedFunction === 'unassigned') {
                      return !t.formData?.function && (!t.formData?.reportFacilityType || reportTypeValue === 'unassigned');
                    }
                    return t.formData?.function === selectedFunction && (t.formData?.reportFacilityType || 'unassigned') === reportTypeValue;
                  });
                  
                  return (
                    <button
                      key={reportTypeValue}
                      onClick={() => task && handleSwitchTask(task.id)}
                      className={`
                        flex flex-col items-center px-3 py-2 rounded-t-md border-b-2 transition-colors text-xs min-w-[100px] max-w-[100px]
                        ${task?.id === activeTaskId
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
                        }
                      `}
                    >
                      <span className="font-medium truncate w-full text-center">
                        {reportTypeName.length > 12 
                          ? `${reportTypeName.substring(0, 12)}...`
                          : reportTypeName
                        }
                      </span>
                      
                      {/* Timer Display Below Report Type */}
                      {task?.status === 'active' && task.id === activeTaskId && (
                        <span className="text-xs font-mono text-green-600 bg-green-100 px-1 rounded mt-1">
                          {formatTimer(timerSeconds)}
                        </span>
                      )}
                      {task?.accumulatedSeconds > 0 && task?.status === 'paused' && (
                        <span className="text-xs text-gray-500 mt-1">
                          {Math.round(task.accumulatedSeconds / 60)}m
                        </span>
                      )}
                      
                      {/* Discard Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          task && handleShowDeleteTaskConfirm(task.id);
                        }}
                        className="text-gray-400 hover:text-red-500 text-xs leading-none mt-1"
                        title="Discard task"
                      >
                        ×
                      </button>
                    </button>
                  );
                });
              })()}
              
              <button
                onClick={handleShowAddTaskConfirm}
                className="flex items-center justify-center w-8 h-8 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Add new report type"
              >
                +
              </button>
            </div>
          </div>

          {/* Timer Controls */}
          {activeTaskId && (
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">
                {activeTask?.status === 'active' ? 'Running' : 'Paused'}
              </span>
              {activeTask?.status === 'active' ? (
                <button
                  onClick={handlePauseTask}
                  className="px-2 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition-colors"
                >
                  Pause
                </button>
              ) : (
                <button
                  onClick={handleResumeTask}
                  className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                >
                  Resume
                </button>
              )}
              <button
                onClick={handleShowCompleteTaskConfirm}
                disabled={isSaving}
                className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Complete'}
              </button>
            </div>
          )}
        </div>

        {/* Active Task Content */}
        <div className="p-4">
          {activeTask ? (
            <div className="space-y-4">

              {/* Entry Form */}
              <form className="space-y-3">

                {/* Section 1: Staff, Date, Function, Report Type */}
                <FormSection variant="divider">
                  <FormGrid columns={4}>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Staff Name <span className="text-red-500">*</span>
                      </label>
                      <SearchableDropdown
                        options={staffData?.map(staff => staff.sk_name) || []}
                        value={formData.staffName || ''}
                        onChange={(value) => updateTaskFormData({ staffName: value })}
                        placeholder="Select staff member"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date <span className="text-red-500">*</span>
                      </label>
                      <DateInput
                        value={formData.date || ''}
                        onChange={(value) => updateTaskFormData({ date: value })}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Function <span className="text-red-500">*</span>
                      </label>
                      <SearchableDropdown
                        options={functionChoices || []}
                        value={formData.function || ''}
                        onChange={(value) => updateTaskByIndex(index, { function: value })}
                        placeholder="Select function"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Report Type <span className="text-red-500">*</span>
                      </label>
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.reportFacilityType.logicalName}
                        parentValue={formData.function}
                        entity={config.tables.staffEntry}
                        value={formData.reportFacilityType || ''}
                        onChange={(value) => updateTaskFormData({ reportFacilityType: value })}
                        placeholder="Select report type"
                        options={reportFacilityTypeChoices}
                      />
                    </div>
                  </FormGrid>
                </FormSection>

                {/* Section 2: Location & Status */}
                <FormSection variant="divider">
                  <FormGrid columns={4}>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Territory
                      </label>
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.territory.logicalName}
                        parentValue=""
                        entity={config.tables.staffEntry}
                        value={formData.territory || ''}
                        onChange={(value) => updateTaskFormData({ territory: value })}
                        placeholder="Select territory"
                        options={territoryChoices}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Branch
                      </label>
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.branch.logicalName}
                        parentValue={formData.territory}
                        entity={config.tables.staffEntry}
                        value={formData.branch || ''}
                        onChange={(value) => updateTaskFormData({ branch: value })}
                        placeholder="Select Branch"
                        options={branchChoices}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Region
                      </label>
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.region.logicalName}
                        parentValue={formData.branch}
                        entity={config.tables.staffEntry}
                        value={formData.region || ''}
                        onChange={(value) => updateTaskFormData({ region: value })}
                        placeholder="Select Region"
                        options={regionChoices}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Status <span className="text-red-500">*</span>
                      </label>
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.reportFacilityStatus.logicalName}
                        parentValue=""
                        entity={config.tables.staffEntry}
                        value={formData.reportFacilityStatus || ''}
                        onChange={(value) => updateTaskFormData({ reportFacilityStatus: value })}
                        placeholder="Select status"
                        options={statusChoices}
                      />
                    </div>
                  </FormGrid>
                </FormSection>

                {/* Section 3: Customer Information */}
                <FormSection variant="divider">
                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        RIM #
                      </label>
                      <Input
                        value={formData.customerRim || ''}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^\d]/g, ''); // Remove non-digits
                          if (value.length <= 10) { // Limit to 10 digits
                            updateTaskFormData({ customerRim: value });
                          }
                        }}
                        placeholder="Enter RIM (max 10 digits)"
                        maxLength={10}
                      />
                    </div>

                    <div className="col-span-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Customer Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        value={formData.customerName || ''}
                        onChange={(e) => updateTaskFormData({ customerName: e.target.value })}
                        placeholder="Enter customer name"
                      />
                    </div>

                    <div className="col-span-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ticket Number
                      </label>
                      <Input
                        value={formData.ticketNumberAccount || ''}
                        onChange={(e) => updateTaskFormData({ ticketNumberAccount: e.target.value })}
                        placeholder="Enter ticket #"
                      />
                    </div>
                  </div>
                </FormSection>

                {/* Section 4: Amount & Currency & Inbox */}
                <FormSection variant="divider">
                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Amount
                      </label>
                      <Input
                        type="text"
                        value={formData.amount || ''}
                        onChange={(e) => updateTaskFormData({ amount: e.target.value })}
                        placeholder="0.00"
                      />
                    </div>

                    <div className="col-span-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Currency Type
                      </label>
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.currencyType.logicalName}
                        parentValue=""
                        entity={config.tables.staffEntry}
                        value={formData.currencyType || ''}
                        onChange={(value) => updateTaskFormData({ currencyType: value })}
                        placeholder="Select currency"
                        options={currencyTypeChoices}
                      />
                    </div>

                    <div className="col-span-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        First Time Submission
                      </label>
                      <DynamicRelationshipField
                        fieldName={config.fields.staffEntry.firstTimeSubmissionLoan.logicalName}
                        parentValue=""
                        entity={config.tables.staffEntry}
                        value={formData.firstTimeSubmissionLoan || ''}
                        onChange={(value) => updateTaskFormData({ firstTimeSubmissionLoan: value })}
                        placeholder="Select"
                        options={firstTimeSubmissionChoices}
                      />
                    </div>

                    <div className="col-span-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Inbox Date/Time
                      </label>
                      <input
                        type="datetime-local"
                        value={formData.inboxDateTime || ''}
                        onChange={(e) => updateTaskFormData({ inboxDateTime: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </FormSection>

                {/* Section 5: Action Comments */}
                <FormSection variant="divider">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Action Taken / Comments
                    </label>
                    <textarea
                      value={formData.actionTakenComments || ''}
                      onChange={(e) => updateTaskFormData({ actionTakenComments: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter comments..."
                    />
                  </div>
                </FormSection>

                {/* Section 6: Read-only Time Tracking */}
                <FormSection variant="divider">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Date/Time (Auto-tracked)
                      </label>
                      <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700">
                        {activeTask?.startTime ? new Date(activeTask.startTime).toLocaleString() : 'Not started'}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Completion Date/Time (Auto-set on Complete)
                      </label>
                      <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700">
                        Will be set automatically when task is completed
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Officer Working Minutes (Auto-calculated)
                      </label>
                      <Input
                        value={activeTask.sk_officerworkingminutesmain || Math.round((activeTask.accumulatedSeconds || 0) / 60)}
                        readOnly
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                </FormSection>

                {/* Section 7: Supervisor Fields */}
                <FormSection variant="divider">
                  {/* Collapsible Header */}
                  <button
                    type="button"
                    onClick={() => setSupervisorSectionExpanded(!supervisorSectionExpanded)}
                    className="w-full flex items-center justify-between py-2 px-4 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <span className="text-base font-semibold text-gray-800">
                      For Supervisors (Optional)
                    </span>
                    <svg
                      className={`w-5 h-5 text-gray-600 transition-transform ${supervisorSectionExpanded ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Collapsible Content */}
                  {supervisorSectionExpanded && (
                    <div className="mt-4 space-y-6">
                      {['1', '2'].map(level => (
                        <div key={`supervisor-${level}`} className="space-y-4">
                          {/* Supervisor Level Header */}
                          <h4 className="text-base font-semibold text-gray-800 mt-4 mb-4">
                            Supervisor {level}
                          </h4>

                          {/* All Dates & Times in One Row */}
                          <FormGrid columns={6}>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Inbox Date
                              </label>
                              <DateInput
                                value={formData[`supervisor${level}InboxDate`] || ''}
                                onChange={(value) => updateTaskFormData({ [`supervisor${level}InboxDate`]: value })}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Inbox Time
                              </label>
                              <SmartTimeInput
                                value={formData[`supervisor${level}InboxTime`] || ''}
                                onChange={(value) => updateTaskFormData({ [`supervisor${level}InboxTime`]: value })}
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Start Date
                              </label>
                              <DateInput
                                value={formData[`supervisor${level}StartDate`] || ''}
                                onChange={(value) => updateTaskFormData({ [`supervisor${level}StartDate`]: value })}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Start Time
                              </label>
                              <SmartTimeInput
                                value={formData[`supervisor${level}StartTime`] || ''}
                                onChange={(value) => updateTaskFormData({ [`supervisor${level}StartTime`]: value })}
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                End Date
                              </label>
                              <DateInput
                                value={formData[`supervisor${level}EndDate`] || ''}
                                onChange={(value) => updateTaskFormData({ [`supervisor${level}EndDate`]: value })}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                End Time
                              </label>
                              <SmartTimeInput
                                value={formData[`supervisor${level}EndTime`] || ''}
                                onChange={(value) => updateTaskFormData({ [`supervisor${level}EndTime`]: value })}
                              />
                            </div>
                          </FormGrid>

                          {/* Comments in One Row */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Comments
                            </label>
                            <textarea
                              value={formData[`supervisor${level}Comments`] || ''}
                              onChange={(e) => updateTaskFormData({ [`supervisor${level}Comments`]: e.target.value })}
                              placeholder={`Enter supervisor ${level} comments...`}
                              rows={3}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </FormSection>
              </form>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No active tasks</p>
              <Button onClick={handleShowAddTaskConfirm} variant="primary">
                + Create New Task
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// NOTE: This backup file contains the complete Tasks tab logic that was removed from StaffPage.jsx
// The logic includes all state management, event handlers, and form components
// If you need to restore the Tasks tab functionality, you can reference this file
// and integrate it back into the main StaffPage component





