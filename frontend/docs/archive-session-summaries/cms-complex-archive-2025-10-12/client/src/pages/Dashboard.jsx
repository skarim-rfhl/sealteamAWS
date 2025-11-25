import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({
    choiceFields: 0,
    totalOptions: 0,
    relationships: 0,
    lastUpdated: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch choice fields data
        const choiceResponse = await fetch('http://localhost:3001/api/choice-fields');
        const choiceResult = await choiceResponse.json();
        const choiceData = choiceResult.data || choiceResult;
        
        // Fetch relationships data
        const relResponse = await fetch('http://localhost:3001/api/relationships');
        const relResult = await relResponse.json();
        const relData = relResult.data || relResult;

        // Calculate stats
        const choiceFields = Object.keys(choiceData).length;
        const totalOptions = Object.values(choiceData).reduce((sum, field) => {
          return sum + (field.options?.length || 0);
        }, 0);
        const relationships = Object.keys(relData).length;

        setStats({
          choiceFields,
          totalOptions,
          relationships,
          lastUpdated: new Date().toLocaleTimeString()
        });
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ title, value, icon, description, link }) => (
    <Link to={link} className="cms-stat-card group">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg group-hover:opacity-80 transition-colors duration-200" style={{ backgroundColor: 'var(--color-primary-bg)' }}>
            {icon}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{loading ? '...' : value}</p>
          </div>
        </div>
        <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
      {description && (
        <p className="text-xs text-gray-500 mt-2">{description}</p>
      )}
    </Link>
  );

  const QuickActionCard = ({ title, description, icon, link, color = "blue" }) => (
    <Link to={link} className={`cms-card p-6 group hover:shadow-md transition-all duration-200 border-l-4 border-${color}-500`}>
      <div className="flex items-start space-x-4">
        <div className={`p-2 bg-${color}-50 rounded-lg group-hover:bg-${color}-100 transition-colors duration-200`}>
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
            {title}
          </h3>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
        <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="cms-card p-8">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)' }}>
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--color-primary)' }}>Welcome to RFHL Portal CMS</h1>
            <p className="text-gray-600 mt-1">Visual configuration editor for your portal settings</p>
          </div>
        </div>
        
        {stats.lastUpdated && (
          <div className="mt-4 flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-500">Last updated: {stats.lastUpdated}</span>
          </div>
        )}
      </div>

      {/* Statistics Grid */}
      <div>
        <h2 className="cms-section-header">Configuration Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Choice Fields"
            value={stats.choiceFields}
            icon={
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            }
            description="Total choice field definitions"
            link="/choice-fields"
          />
          <StatCard
            title="Total Options"
            value={stats.totalOptions}
            icon={
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
            description="All choice field options combined"
            link="/choice-fields"
          />
          <StatCard
            title="Relationships"
            value={stats.relationships}
            icon={
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            }
            description="Field relationship mappings"
            link="/relationships"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="cms-section-header">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <QuickActionCard
            title="Edit Choice Fields"
            description="Manage choice field options, add new choices, or update existing ones"
            icon={
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            }
            link="/choice-fields"
            color="blue"
          />
          <QuickActionCard
            title="Manage Relationships"
            description="Configure field relationships and mapping rules between choice fields"
            icon={
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            }
            link="/relationships"
            color="green"
          />
          <QuickActionCard
            title="Export Schema"
            description="Generate Dataverse schema JSON for Phase 3 deployment and automation"
            icon={
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
            link="/schema-exporter"
            color="purple"
          />
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="cms-section-header">System Status</h2>
        <div className="cms-card p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Local Database</p>
                <p className="text-xs text-gray-500">All configuration files accessible</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">File Helper Server</p>
                <p className="text-xs text-gray-500">Running on localhost:3001</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">CMS Frontend</p>
                <p className="text-xs text-gray-500">React app running on localhost:3002</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Configuration Files</p>
                <p className="text-xs text-gray-500">All JSON files synchronized</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}