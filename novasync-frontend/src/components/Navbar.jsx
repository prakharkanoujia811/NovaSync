import React, { useState } from 'react';
import { Sparkles, LayoutDashboard, Users, ReceiptIndianRupee, LogOut, X, Menu, Sun, Moon } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    if (!user) return null;

    const handleLogout = () => {
        logout();
        toast.success("Logged out successfully.");
        navigate('/login');
        setMenuOpen(false);
    };

    const navLinkClass = "flex items-center gap-2 text-sm font-medium text-nova-text-muted hover:text-nova-text-main transition-colors cursor-pointer px-3 py-2 rounded-lg hover:bg-nova-text-main/5";
    const activeLinkClass = "text-nova-primary bg-nova-primary/10 hover:bg-nova-primary/20 hover:text-nova-primary";

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 h-[64px] px-6 lg:px-12 flex items-center justify-between bg-nova-bg/80 backdrop-blur-xl border-b border-nova-border transition-colors duration-300">
            <Link to='/dashboard' className='flex items-center gap-3 group'>
                <div className='p-2 rounded-xl bg-nova-primary/10 text-nova-primary group-hover:bg-nova-primary/20 transition-all duration-300 border border-nova-primary/20'>
                    <Sparkles size={18} />
                </div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-nova-text-main to-nova-text-muted bg-clip-text text-transparent">
                    NovaSync
                </h2>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-2">
                <Link to='/dashboard' className={`${navLinkClass} ${location.pathname === '/dashboard' ? activeLinkClass : ''}`}>
                    <LayoutDashboard size={18} /> Dashboard
                </Link>

                <Link to='/group' className={`${navLinkClass} ${location.pathname.startsWith('/group') ? activeLinkClass : ''}`}>
                    <Users size={18} /> Groups
                </Link>

                <Link to='/add-expense' className={`${navLinkClass} ${location.pathname === '/add-expense' ? activeLinkClass : ''}`}>
                    <ReceiptIndianRupee size={18} /> Expenses
                </Link>

                <div className="h-6 w-px bg-nova-border mx-2"></div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-lg text-nova-text-muted hover:text-nova-text-main hover:bg-nova-text-main/5 transition-colors"
                        title="Toggle Theme"
                    >
                        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    </button>

                    <span className="text-sm font-medium text-nova-text-main">
                        {user.name}
                    </span>
                    <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-sm font-medium border border-red-500/20 transition-all">
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </div>

            {/* Mobile Toggle */}
            <div className="flex items-center gap-4 md:hidden">
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-lg text-nova-text-muted hover:text-nova-text-main hover:bg-nova-text-main/5 transition-colors"
                >
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <button className="text-nova-text-muted hover:text-nova-text-main p-2 rounded-lg hover:bg-nova-text-main/5" onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="absolute top-[64px] left-0 right-0 bg-nova-bg border-b border-nova-border p-4 flex flex-col gap-2 md:hidden animate-in slide-in-from-top-2 shadow-2xl">
                    <Link to='/dashboard' className={`${navLinkClass} py-3`} onClick={() => setMenuOpen(false)}>
                        <LayoutDashboard size={18} /> Dashboard
                    </Link>

                    <Link to='/group' className={`${navLinkClass} py-3`} onClick={() => setMenuOpen(false)}>
                        <Users size={18} /> Groups
                    </Link>

                    <Link to='/add-expense' className={`${navLinkClass} py-3`} onClick={() => setMenuOpen(false)}>
                        <ReceiptIndianRupee size={18} /> Expenses
                    </Link>

                    <div className="h-px bg-nova-border my-2"></div>

                    <div className="flex items-center justify-between px-3 py-3 rounded-lg bg-nova-card">
                        <span className="text-sm font-medium text-nova-text-main">{user.name}</span>
                        <button onClick={handleLogout} className="text-xs font-medium text-red-400 hover:text-red-300">
                            Log out
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
