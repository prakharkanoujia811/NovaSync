import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import useGroups from "../hooks/useGroups";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { User, Mail, Phone, Calendar, Users, Plus, LayoutGrid, PieChart as PieChartIcon, BarChart3, Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react";
import API from "../services/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const { user } = useAuth();
  const { groups, fetchGroups } = useGroups();
  const [balances, setBalances] = useState({});

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  useEffect(() => {
    if (groups.length === 0) return;
    let cancelled = false;
    const fetchAllBalances = async () => {
      try {
        const results = await Promise.all(groups.map(g => API.get(`/expense/${g._id}/balances`)));
        const balanceMap = {};
        results.forEach((res, index) => {
          const netBalances = res.data.netBalances || {};
          // The server tells us which entry in this group is the logged-in user
          const myLabel = groups[index].myLabel;
          balanceMap[groups[index]._id] = myLabel && netBalances[myLabel] !== undefined ? netBalances[myLabel] : 0;
        });
        if (!cancelled) setBalances(balanceMap);
      } catch (err) {
        console.error("Error fetching dashboard balances:", err);
      }
    };
    fetchAllBalances();
    return () => { cancelled = true; };
  }, [groups]);

  const myGroups = groups;
  const totalMembers = myGroups.reduce((sum, g) => sum + (g.members?.length || 0), 0);

  // Calculate global totals
  const totalOwed = Object.values(balances).reduce((sum, b) => b > 0 ? sum + b : sum, 0);
  const totalOwe = Object.values(balances).reduce((sum, b) => b < 0 ? sum + Math.abs(b) : sum, 0);

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    : "—";

  const barData = {
    labels: myGroups.length ? myGroups.map((g) => g.name) : ["No groups yet"],
    datasets: [
      {
        label: "Members",
        data: myGroups.length ? myGroups.map((g) => g.members?.length || 0) : [0],
        backgroundColor: "rgba(59, 130, 246, 0.8)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: 'rgba(30, 41, 59, 0.9)',
        padding: 12,
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: "#94a3b8", font: { family: "'Inter', sans-serif" } },
        grid: { color: "rgba(255,255,255,0.06)" },
        border: { display: false },
      },
      x: {
        ticks: { color: "#94a3b8", font: { family: "'Inter', sans-serif" } },
        grid: { display: false },
        border: { display: false },
      },
    },
  };

  const doughnutData = {
    labels: myGroups.length ? myGroups.map((g) => g.name) : ["No groups"],
    datasets: [
      {
        data: myGroups.length ? myGroups.map((g) => g.members?.length || 0) : [1],
        backgroundColor: [
          "rgba(59, 130, 246, 0.8)",  // blue-500
          "rgba(99, 102, 241, 0.8)",  // indigo-500
          "rgba(139, 92, 246, 0.8)",  // violet-500
          "rgba(168, 85, 247, 0.8)",  // purple-500
        ],
        borderColor: "rgba(30, 41, 59, 0.5)",
        borderWidth: 2,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#94a3b8",
          padding: 20,
          usePointStyle: true,
          font: { family: "'Inter', sans-serif", size: 12 }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(30, 41, 59, 0.9)',
        padding: 12,
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
      }
    },
  };

  return (
    <div className="page-container animate-in fade-in zoom-in duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="section-title">Dashboard</h2>
          <p className="text-nova-text-muted">Overview of your activity and groups</p>
        </div>
      </div>

      {/* Summary Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-4 border-l-4 border-l-indigo-500">
          <div className="flex items-center gap-2 text-nova-text-muted text-xs uppercase font-bold mb-1">
            <LayoutGrid size={14} className="text-indigo-400" /> Total Groups
          </div>
          <p className="text-2xl font-bold text-nova-text-main">{myGroups.length}</p>
        </div>
        <div className="glass-card p-4 border-l-4 border-l-blue-500">
          <div className="flex items-center gap-2 text-nova-text-muted text-xs uppercase font-bold mb-1">
            <Users size={14} className="text-blue-400" /> Total Members
          </div>
          <p className="text-2xl font-bold text-nova-text-main">{totalMembers}</p>
        </div>
        <div className="glass-card p-4 border-l-4 border-l-green-500">
          <div className="flex items-center gap-2 text-nova-text-muted text-xs uppercase font-bold mb-1">
            <ArrowUpRight size={14} className="text-green-400" /> You are Owed
          </div>
          <p className="text-2xl font-bold text-green-400">₹{totalOwed.toFixed(2)}</p>
        </div>
        <div className="glass-card p-4 border-l-4 border-l-red-500">
          <div className="flex items-center gap-2 text-nova-text-muted text-xs uppercase font-bold mb-1">
            <ArrowDownRight size={14} className="text-red-400" /> You Owe
          </div>
          <p className="text-2xl font-bold text-red-400">₹{totalOwe.toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Profile Card */}
        <div className="lg:col-span-4">
          <div className="glass-card p-6 h-full">
            <div className="flex items-center gap-2 mb-6 text-nova-primary text-sm font-semibold uppercase tracking-wider">
              <User size={16} /> Profile
            </div>

            <div className="flex flex-col items-center mb-8">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-nova-primary/20 to-nova-secondary/20 text-nova-primary flex items-center justify-center mb-4 border border-nova-primary/30 shadow-inner">
                <User size={40} />
              </div>
              <h3 className="text-2xl font-bold text-nova-text-main">{user?.name || "—"}</h3>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-nova-primary/10 text-nova-primary mt-2 border border-nova-primary/20">
                Pro Member
              </span>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-4 p-3 rounded-xl bg-nova-bg/50 border border-nova-border">
                <div className="p-2 rounded-lg bg-nova-card text-nova-text-muted">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs text-nova-text-muted uppercase tracking-wide font-medium">Email</p>
                  <p className="text-sm text-nova-text-main truncate max-w-[200px]">{user?.email || "—"}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 rounded-xl bg-nova-bg/50 border border-nova-border">
                <div className="p-2 rounded-lg bg-nova-card text-nova-text-muted">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-xs text-nova-text-muted uppercase tracking-wide font-medium">Phone</p>
                  <p className="text-sm text-nova-text-main">{user?.phone || "Not set"}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 rounded-xl bg-nova-bg/50 border border-nova-border">
                <div className="p-2 rounded-lg bg-nova-card text-nova-text-muted">
                  <Calendar size={18} />
                </div>
                <div>
                  <p className="text-xs text-nova-text-muted uppercase tracking-wide font-medium">Member Since</p>
                  <p className="text-sm text-nova-text-main">{memberSince}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-nova-border">
              <div className="text-center p-4 rounded-xl bg-nova-bg/30">
                <span className="block text-2xl font-bold text-nova-text-main mb-1">{myGroups.length}</span>
                <span className="text-xs text-nova-text-muted uppercase tracking-wide">Groups</span>
              </div>
              <div className="text-center p-4 rounded-xl bg-nova-bg/30">
                <span className="block text-2xl font-bold text-nova-text-main mb-1">{totalMembers}</span>
                <span className="text-xs text-nova-text-muted uppercase tracking-wide">Members</span>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
            <div className="glass-card p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6 text-nova-primary text-sm font-semibold uppercase tracking-wider">
                <BarChart3 size={16} /> Members per group
              </div>
              <div className="flex-1 min-h-[250px] relative">
                {myGroups.length > 0 ? (
                  <Bar data={barData} options={barOptions} />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-nova-text-muted">
                    <BarChart3 size={48} className="mb-2 opacity-50" />
                    <p>No data available</p>
                  </div>
                )}
              </div>
            </div>

            <div className="glass-card p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6 text-nova-primary text-sm font-semibold uppercase tracking-wider">
                <PieChartIcon size={16} /> Groups Overview
              </div>
              <div className="flex-1 min-h-[250px] relative flex items-center justify-center">
                {myGroups.length > 0 ? (
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-nova-text-muted">
                    <PieChartIcon size={48} className="mb-2 opacity-50" />
                    <p>No groups available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-nova-card border border-nova-border rounded-3xl p-8 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-2xl font-bold text-nova-text-main mb-1">Your Groups</h3>
            <p className="text-nova-text-muted">Manage your expense groups and view your status</p>
          </div>
        </div>

        {myGroups.length === 0 ? (
          <div className="py-16 text-center border-2 border-dashed border-nova-border rounded-2xl bg-nova-bg/20">
            <div className="w-16 h-16 rounded-full bg-nova-card text-nova-text-muted flex items-center justify-center mx-auto mb-4">
              <Users size={32} />
            </div>
            <h4 className="text-lg font-medium text-nova-text-main mb-2">No groups yet</h4>
            <p className="text-nova-text-muted mb-6 max-w-sm mx-auto">Create a group to start adding expenses and splitting costs with friends.</p>
            <Link to="/group" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-nova-primary/30 text-nova-primary hover:bg-nova-primary/10 transition-colors">
              <Plus size={18} /> Create Group
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Managed Groups */}
            {myGroups.some(g => (g.user?._id || g.user) === user?._id) && (
              <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                <h4 className="text-sm font-bold text-nova-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                  <LayoutGrid size={16} /> Groups You Manage
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myGroups
                    .filter(g => (g.user?._id || g.user) === user?._id)
                    .map((g) => {
                      const balance = balances[g._id] || 0;
                      return (
                        <Link key={g._id} to={`/group/${g._id}`} className="group p-6 rounded-2xl bg-nova-bg/40 border border-nova-border hover:bg-nova-card hover:border-nova-primary/30 transition-all duration-300 shadow-sm hover:shadow-lg flex flex-col justify-between animate-in fade-in zoom-in-95 duration-500">
                          <div>
                            <div className="flex items-center justify-between mb-4">
                              <div className="w-10 h-10 rounded-lg bg-nova-primary/20 text-nova-primary flex items-center justify-center">
                                <Users size={20} />
                              </div>
                              <span className="text-xs font-semibold text-nova-text-muted uppercase tracking-wider bg-nova-bg/50 px-2 py-1 rounded">Admin</span>
                            </div>
                            <h4 className="text-lg font-bold text-nova-text-main mb-1 group-hover:text-nova-primary transition-colors">{g.name}</h4>
                            <p className="text-nova-text-muted text-sm mb-4">{g.members?.length || 0} members</p>
                          </div>
                          <div className={`mt-2 p-3 rounded-xl border flex items-center justify-between ${balance > 0 ? 'bg-green-500/10 border-green-500/20' : balance < 0 ? 'bg-red-500/10 border-red-500/20' : 'bg-nova-bg/50 border-nova-border'}`}>
                            <div className="flex items-center gap-2">
                              <Wallet size={14} className={balance > 0 ? 'text-green-400' : balance < 0 ? 'text-red-400' : 'text-nova-text-muted'} />
                              <span className="text-[10px] uppercase font-bold text-nova-text-muted tracking-wider">Your Balance</span>
                            </div>
                            <span className={`text-sm font-bold ${balance > 0 ? 'text-green-400' : balance < 0 ? 'text-red-400' : 'text-nova-text-muted'}`}>
                              {balance > 0 ? `+₹${balance.toFixed(2)}` : balance < 0 ? `-₹${Math.abs(balance).toFixed(2)}` : 'Settle'}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Joined Groups */}
            {myGroups.some(g => (g.user?._id || g.user) !== user?._id) && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <h4 className="text-sm font-bold text-nova-accent uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Users size={16} /> Groups You've Joined
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myGroups
                    .filter(g => (g.user?._id || g.user) !== user?._id)
                    .map((g) => {
                      const balance = balances[g._id] || 0;
                      return (
                        <Link key={g._id} to={`/group/${g._id}`} className="group p-6 rounded-2xl bg-nova-bg/40 border border-nova-border hover:bg-nova-card hover:border-nova-accent/30 transition-all duration-300 shadow-sm hover:shadow-lg flex flex-col justify-between animate-in fade-in zoom-in-95 duration-500">
                          <div>
                            <div className="flex items-center justify-between mb-4">
                              <div className="w-10 h-10 rounded-lg bg-nova-accent/20 text-nova-accent flex items-center justify-center">
                                <Users size={20} />
                              </div>
                              <span className="text-xs font-semibold text-nova-text-muted uppercase tracking-wider bg-nova-bg/50 px-2 py-1 rounded">Member</span>
                            </div>
                            <h4 className="text-lg font-bold text-nova-text-main mb-1 group-hover:text-nova-accent transition-colors">{g.name}</h4>
                            <p className="text-nova-text-muted text-sm mb-4">{g.members?.length || 0} members</p>
                          </div>
                          <div className={`mt-2 p-3 rounded-xl border flex items-center justify-between ${balance > 0 ? 'bg-green-500/10 border-green-500/20' : balance < 0 ? 'bg-red-500/10 border-red-500/20' : 'bg-nova-bg/50 border-nova-border'}`}>
                            <div className="flex items-center gap-2">
                              <Wallet size={14} className={balance > 0 ? 'text-green-400' : balance < 0 ? 'text-red-400' : 'text-nova-text-muted'} />
                              <span className="text-[10px] uppercase font-bold text-nova-text-muted tracking-wider">Your Balance</span>
                            </div>
                            <span className={`text-sm font-bold ${balance > 0 ? 'text-green-400' : balance < 0 ? 'text-red-400' : 'text-nova-text-muted'}`}>
                              {balance > 0 ? `+₹${balance.toFixed(2)}` : balance < 0 ? `-₹${Math.abs(balance).toFixed(2)}` : 'Settle'}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
