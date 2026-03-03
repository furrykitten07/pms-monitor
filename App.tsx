
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MonitoringVesselSelector from './pages/MonitoringVesselSelector';
import FleetMonitoringDeck from './pages/FleetMonitoringDeck';
import Permits from './pages/Permits';
import PermitDetail from './pages/PermitDetail';
import ActivityLog from './pages/ActivityLog';
import Crew from './pages/Crew';
import CrewDetail from './pages/CrewDetail';
import Settings from './pages/Settings';
import Resources from './pages/Resources';

const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useApp();
  
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col print:ml-0">
        <div className="print:hidden">
          <Topbar />
        </div>
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
      
      {/* Direct Fleet Monitoring Workflow */}
      <Route path="/monitoring" element={<ProtectedLayout><MonitoringVesselSelector /></ProtectedLayout>} />
      <Route path="/monitoring/:id" element={<ProtectedLayout><FleetMonitoringDeck /></ProtectedLayout>} />
      
      <Route path="/permits" element={<ProtectedLayout><Permits /></ProtectedLayout>} />
      <Route path="/permits/:id" element={<ProtectedLayout><PermitDetail /></ProtectedLayout>} />
      <Route path="/crew" element={<ProtectedLayout><Crew /></ProtectedLayout>} />
      <Route path="/crew/:id" element={<ProtectedLayout><CrewDetail /></ProtectedLayout>} />
      <Route path="/logs" element={<ProtectedLayout><ActivityLog /></ProtectedLayout>} />
      <Route path="/resources" element={<ProtectedLayout><Resources /></ProtectedLayout>} />
      <Route path="/settings" element={<ProtectedLayout><Settings /></ProtectedLayout>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AppProvider>
  );
};

export default App;
