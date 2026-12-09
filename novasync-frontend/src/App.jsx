import { Toaster } from 'react-hot-toast';
import { Routes, Route, Navigate } from "react-router-dom";
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import GroupPage from './pages/GroupPage.jsx';
import AddExpense from './pages/AddExpense.jsx';
import GroupDetail from './pages/GroupDetail.jsx';
import Navbar from "./components/Navbar.jsx";
import ProtectedRoutes from "./hooks/ProtectedRoutes.jsx";
import { useAuth } from './hooks/useAuth';

const RootRedirect = () => {
  const { user } = useAuth();
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Navigate to="/login" replace />;
};

const App = () => {
  return (
    <div className="min-h-screen bg-nova-bg text-nova-text-main font-sans antialiased selection:bg-nova-primary/30 selection:text-nova-primary transition-colors duration-300">
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#1e293b',
          color: '#fff',
          border: '1px solid #334155'
        }
      }} />
      <Navbar />
      <div className="pt-[64px]">
        <Routes>
          <Route path='/' element={<RootRedirect />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/dashboard' element={<ProtectedRoutes><Dashboard /></ProtectedRoutes>} />
          <Route path='/group' element={<ProtectedRoutes><GroupPage /></ProtectedRoutes>} />
          <Route path='/group/:id' element={<ProtectedRoutes><GroupDetail /></ProtectedRoutes>} />
          <Route path='/add-expense' element={<ProtectedRoutes><AddExpense /></ProtectedRoutes>} />
          <Route path='/add-expense/:id' element={<ProtectedRoutes><AddExpense></AddExpense></ProtectedRoutes>} />
        </Routes>
      </div>
    </div>
  );
}
export default App;