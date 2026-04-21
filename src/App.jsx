import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import JDMatcher from './pages/JDMatcher';
import Analytics from './pages/Analytics';
import Navbar from './components/Navbar';

function PrivateRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Navbar /><Dashboard /></PrivateRoute>} />
        <Route path="/upload" element={<PrivateRoute><Navbar /><Upload /></PrivateRoute>} />
        <Route path="/match" element={<PrivateRoute><Navbar /><JDMatcher /></PrivateRoute>} />
        <Route path="/analytics" element={<PrivateRoute><Navbar /><Analytics /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}