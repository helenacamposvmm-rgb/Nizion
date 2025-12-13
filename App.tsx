import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CreateSite from './pages/CreateSite';
import Settings from './pages/Settings';
import MyProjects from './pages/MyProjects';
import CreateContacts from './pages/CreateContacts';
import CreateContracts from './pages/CreateContracts';
import FindClients from './pages/FindClients';
import GenerateApproach from './pages/GenerateApproach';
import Academy from './pages/Academy';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute } from './components/ProtectedRoute';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />
            <Route path="/esqueci-senha" element={<ForgotPassword />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-site"
              element={
                <ProtectedRoute>
                  <Layout>
                    <CreateSite />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-contacts"
              element={
                <ProtectedRoute>
                  <Layout>
                    <CreateContacts />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/find-clients"
              element={
                <ProtectedRoute>
                  <Layout>
                    <FindClients />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-contracts"
              element={
                <ProtectedRoute>
                  <Layout>
                    <CreateContracts />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/generate-approach"
              element={
                <ProtectedRoute>
                  <Layout>
                    <GenerateApproach />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/academy"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Academy />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-projects"
              element={
                <ProtectedRoute>
                  <Layout>
                    <MyProjects />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default App;