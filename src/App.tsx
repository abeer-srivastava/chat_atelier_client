import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Home from './pages/Home/Home';
import AdminLayout from './pages/Admin/AdminLayout';
import Dashboard from './pages/Admin/Dashboard';
import FaqManager from './pages/Admin/FaqManager';
import SessionMonitor from './pages/Admin/SessionMonitor';
import AgentConsole from './pages/Admin/AgentConsole';
import ChatWidget from './components/ChatWidget/ChatWidget';

const App: React.FC = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="faqs" element={<FaqManager />} />
          <Route path="sessions" element={<SessionMonitor />} />
          <Route path="agent" element={<AgentConsole />} />
        </Route>
      </Routes>
      {!isAdmin && <ChatWidget />}
    </>
  );
};

export default App;
