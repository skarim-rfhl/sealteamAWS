import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ChoiceFieldsEditor from './pages/ChoiceFieldsEditor';
import RelationshipsManager from './pages/RelationshipsManager';
import SchemaEditor from './pages/SchemaEditor';
import BusinessRulesEditor from './pages/BusinessRulesEditor';
import VisualBrandingEditor from './pages/VisualBrandingEditor';
import ValidationEngine from './pages/ValidationEngine';
import PreviewSystem from './pages/PreviewSystem';
import FormBuilder from './pages/FormBuilder';
import IntegrationManager from './pages/IntegrationManager';
import SchemaExporter from './pages/SchemaExporter';
import VersionControl from './pages/VersionControl';
import ExportImport from './pages/ExportImport';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="choice-fields" element={<ChoiceFieldsEditor />} />
          <Route path="relationships-manager" element={<RelationshipsManager />} />
          <Route path="schema-editor" element={<SchemaEditor />} />
          <Route path="business-rules" element={<BusinessRulesEditor />} />
          <Route path="visual-branding" element={<VisualBrandingEditor />} />
          <Route path="validation-engine" element={<ValidationEngine />} />
          <Route path="preview-system" element={<PreviewSystem />} />
          <Route path="form-builder" element={<FormBuilder />} />
          <Route path="integration-manager" element={<IntegrationManager />} />
          <Route path="schema-exporter" element={<SchemaExporter />} />
          <Route path="version-control" element={<VersionControl />} />
          <Route path="export-import" element={<ExportImport />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

