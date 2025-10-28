import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import ReaderDashboard from './components/ReaderDashboard';
import PostEditor from './components/PostEditor';
import PostView from './components/PostView';
import ProtectedRoute from './components/ProtectedRoute';
import 'bootstrap/dist/css/bootstrap.min.css';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Header />
          <main className="py-4">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/post/:id" element={<PostView />} />

              {/* Protected Routes */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/reader" 
                element={
                  <ProtectedRoute requiredRoles={['READER']}>
                    <ReaderDashboard />
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/create-post" 
                element={
                  <ProtectedRoute requiredRoles={['BLOGGER', 'PREMIUM_BLOGGER', 'ADMIN']}>
                    <PostEditor />
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/edit-post/:id" 
                element={
                  <ProtectedRoute requiredRoles={['BLOGGER', 'PREMIUM_BLOGGER', 'ADMIN']}>
                    <PostEditor />
                  </ProtectedRoute>
                } 
              />

              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <div className="container">
                      <h1>Profile Page</h1>
                      <p>Profile management coming soon...</p>
                    </div>
                  </ProtectedRoute>
                } 
              />

              {/* 404 Route */}
              <Route 
                path="*" 
                element={
                  <Container className="text-center mt-5">
                    <h1>404 - Page Not Found</h1>
                    <p>The page you're looking for doesn't exist.</p>
                  </Container>
                } 
              />
            </Routes>
          </main>

          <footer className="bg-dark text-light text-center py-3 mt-5">
            <Container>
              <p className="mb-0">&copy; 2024 BlogHub. All rights reserved.</p>
            </Container>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;