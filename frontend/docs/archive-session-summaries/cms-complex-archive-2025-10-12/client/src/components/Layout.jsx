import React, { useState, useEffect } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { 
  HomeIcon,
  Squares2X2Icon,
  LinkIcon,
  DocumentArrowDownIcon,
  Cog6ToothIcon,
  EyeIcon,
  ClipboardDocumentListIcon,
  ServerIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CodeBracketIcon
} from '@heroicons/react/24/outline';

export default function Layout() {
  const [serverStatus, setServerStatus] = useState('checking');
  const [expandedGroups, setExpandedGroups] = useState({
    data: true,
    business: true,
    visual: true,
    integration: true
  });

  // Check server health
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/health');
        if (response.ok) {
          setServerStatus('healthy');
        } else {
          setServerStatus('error');
        }
      } catch (error) {
        setServerStatus('error');
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const toggleGroup = (groupName) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  const getStatusColor = () => {
    switch (serverStatus) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusText = () => {
    switch (serverStatus) {
      case 'healthy': return 'Server Healthy';
      case 'error': return 'Server Error';
      default: return 'Checking...';
    }
  };

  const getStatusIcon = () => {
    switch (serverStatus) {
      case 'healthy': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-yellow-500';
    }
  };

  const navigationGroups = [
    {
      id: 'data',
      name: 'Data Configuration',
      icon: <Squares2X2Icon className="w-4 h-4" />,
      items: [
        { to: '/choice-fields', label: 'Choice Fields', icon: <Squares2X2Icon className="w-4 h-4" /> },
        { to: '/relationships-manager', label: 'Relationships', icon: <LinkIcon className="w-4 h-4" /> },
        { to: '/schema-editor', label: 'Schema Editor', icon: <DocumentArrowDownIcon className="w-4 h-4" /> }
      ]
    },
    {
      id: 'business',
      name: 'Business Logic',
      icon: <Cog6ToothIcon className="w-4 h-4" />,
      items: [
        { to: '/business-rules', label: 'Business Rules', icon: <CheckCircleIcon className="w-4 h-4" /> },
        { to: '/form-builder', label: 'Form Builder', icon: <ClipboardDocumentListIcon className="w-4 h-4" /> }
      ]
    },
    {
      id: 'visual',
      name: 'Visual & Branding',
      icon: <EyeIcon className="w-4 h-4" />,
      items: [
        { to: '/visual-branding', label: 'Visual Branding', icon: <Squares2X2Icon className="w-4 h-4" /> },
        { to: '/preview-system', label: 'Preview System', icon: <EyeIcon className="w-4 h-4" /> }
      ]
    },
    {
      id: 'integration',
      name: 'Integration & Deployment',
      icon: <ServerIcon className="w-4 h-4" />,
      items: [
        { to: '/integration-manager', label: 'Integration Manager', icon: <LinkIcon className="w-4 h-4" /> },
        { to: '/validation-engine', label: 'Validation Engine', icon: <CheckCircleIcon className="w-4 h-4" /> },
        { to: '/schema-exporter', label: 'Schema Exporter', icon: <DocumentArrowDownIcon className="w-4 h-4" /> }
      ]
    },
    {
      id: 'version-control',
      name: 'Version Control',
      icon: <CodeBracketIcon className="w-4 h-4" />,
      items: [
        { to: '/version-control', label: 'Git Integration', icon: <CodeBracketIcon className="w-4 h-4" /> },
        { to: '/export-import', label: 'Export & Import', icon: <DocumentArrowDownIcon className="w-4 h-4" /> }
      ]
    }
  ];

  return (
    <div className="cms-layout flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="cms-sidebar w-64 bg-white shadow-lg flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)' }}>
              <img 
                src="/rfhl_logo.svg" 
                alt="RFHL Logo" 
                className="w-6 h-6"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'block';
                }}
              />
              <svg className="w-5 h-5 text-white hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>
                RFHL Portal CMS
              </h1>
              <p className="text-xs text-gray-500">Configuration Management</p>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="px-6 py-3 border-b border-gray-200">
          <div className={`cms-status-indicator ${getStatusColor()}`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${getStatusIcon()}`}></div>
            {getStatusText()}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          {/* Dashboard */}
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `cms-nav-item ${isActive ? 'active' : ''} mb-4`
            }
          >
            <HomeIcon className="w-5 h-5 mr-3" />
            Dashboard
          </NavLink>

          {/* Navigation Groups */}
          <div className="space-y-2">
            {navigationGroups.map(group => (
              <div key={group.id} className="space-y-1">
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  {expandedGroups[group.id] ? (
                    <ChevronDownIcon className="w-4 h-4 mr-2" />
                  ) : (
                    <ChevronRightIcon className="w-4 h-4 mr-2" />
                  )}
                  {group.icon}
                  <span className="ml-2">{group.name}</span>
                </button>
                
                {expandedGroups[group.id] && (
                  <div className="ml-6 space-y-1">
                    {group.items.map(item => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `cms-nav-item ${isActive ? 'active' : ''}`
                        }
                      >
                        {item.icon}
                        <span className="ml-3">{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          <div className="text-xs text-gray-500 space-y-1">
            <p>RFHL Portal CMS v1.0.0</p>
            <p className="text-red-500 font-medium">⚠️ Never expose to internet</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Page Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Configuration Management System
                </h2>
                <p className="text-sm text-gray-600">
                  Visual configuration editor for your portal settings
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-500">
                  Local Development
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}