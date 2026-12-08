import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import useGroups from '../hooks/useGroups';
import API from '../services/api.js';
import toast from 'react-hot-toast';
import { ArrowLeft, Users, Receipt, Copy, MessageCircle, Send, Wallet, ArrowRightLeft, CheckCircle2, X } from 'lucide-react';

const GroupDetail = () => {
  const { id } = useParams();
  const { groups } = useGroups();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [netBalances, setNetBalances] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState({ member: '', dateFrom: '', dateTo: '' });
  const [loading, setLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const g = groups.find((gr) => gr._id === id);
    setGroup(g || null);
  }, [id, groups]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const fetchAll = async () => {
      try {
        const [expRes, balRes, comRes] = await Promise.all([
          API.get(`/expense/${id}`),
          API.get(`/expense/${id}/balances`),
          API.get(`/comments/${id}`),
        ]);
        setExpenses(expRes.data || []);
        setNetBalances(balRes.data?.netBalances || null);
        setComments(comRes.data || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load group data.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  const fetchExpenses = async () => {
    try {
      const params = {};
      if (ledgerFilter.member) params.member = ledgerFilter.member;
      if (ledgerFilter.dateFrom) params.dateFrom = ledgerFilter.dateFrom;
      if (ledgerFilter.dateTo) params.dateTo = ledgerFilter.dateTo;
      const res = await API.get(`/expense/${id}`, { params });
      setExpenses(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      await API.post(`/comments/${id}`, { text: newComment.trim() });
      setNewComment('');
      const res = await API.get(`/comments/${id}`);
      setComments(res.data || []);
      toast.success('Message sent.');
    } catch {
      toast.error('Failed to send message.');
    }
  };

  const applyFilters = () => fetchExpenses();

  if (!group && groups.length > 0) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="text-center p-8 border border-slate-700 rounded-2xl bg-slate-800/50">
          <p className="text-slate-400 mb-4">Group not found.</p>
          <Link to="/group" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500">Back to Groups</Link>
        </div>
      </div>
    );
  }

  if (loading && !group) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!group) return null;

  return (
    <div className="page-container animate-in fade-in zoom-in duration-500">

      {/* Header */}
      <div className="mb-8">
        <Link to="/group" className="inline-flex items-center gap-2 text-nova-primary hover:text-nova-primary/80 transition-colors mb-4 text-sm font-medium">
          <ArrowLeft size={16} /> Back to Groups
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="section-title mb-2">{group.name}</h1>
            <div className="flex items-center gap-2 text-nova-text-muted text-sm">
              <Users size={16} />
              <span>{group.members?.length || 0} members</span>
              <span className="hidden md:inline text-nova-border">•</span>
              <span className="hidden md:inline max-w-lg truncate">{group.members?.join(', ')}</span>
            </div>
          </div>
          {/* Mobile-only invite code or standard actions could go here */}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Left Column: Ledger */}
        <div className="lg:col-span-8 space-y-8">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-nova-text-main flex items-center gap-2">
                <Receipt className="text-blue-400" size={20} /> Ledger
              </h2>
              <Link to="/add-expense" state={{ groupId: id }} className="btn btn-primary inline-flex items-center gap-2 py-2 px-4 shadow-lg shadow-indigo-900/20">
                <Plus size={16} /> Add Expense
              </Link>
            </div>

            {/* Filters */}
            <div className="bg-nova-bg/50 rounded-xl p-4 mb-6 flex flex-wrap gap-3 items-center border border-nova-border">
              <select
                className="glass-select min-w-[150px]"
                value={ledgerFilter.member}
                onChange={(e) => setLedgerFilter((f) => ({ ...f, member: e.target.value }))}
              >
                <option value="">All Payers</option>
                {(group.members || []).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input
                type="date"
                className="glass-input px-3 py-2 text-sm outline-none"
                value={ledgerFilter.dateFrom}
                onChange={(e) => setLedgerFilter((f) => ({ ...f, dateFrom: e.target.value }))}
              />
              <span className="text-nova-text-muted text-sm">to</span>
              <input
                type="date"
                className="glass-input px-3 py-2 text-sm outline-none"
                value={ledgerFilter.dateTo}
                onChange={(e) => setLedgerFilter((f) => ({ ...f, dateTo: e.target.value }))}
              />
              <button type="button" className="px-4 py-2 bg-nova-bg hover:bg-nova-bg/80 text-nova-text-main border border-nova-border text-sm rounded-lg transition-colors ml-auto" onClick={applyFilters}>
                Filter
              </button>
            </div>

            {/* Ledger List */}
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {expenses.length === 0 ? (
                <div className="text-center py-12 text-nova-text-muted">
                  <p>No expenses recorded yet.</p>
                </div>
              ) : (
                expenses.map((exp) => (
                  <div key={exp._id} className="p-4 rounded-xl bg-nova-bg/30 border border-nova-border hover:bg-nova-bg/50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-medium text-nova-text-main">{exp.description}</h4>
                      <span className="font-bold text-nova-primary">₹{Number(exp.amount).toFixed(2)}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-nova-text-muted">
                      <div className="flex items-center gap-2">
                        <span className="bg-nova-bg/50 px-2 py-1 rounded">Paid by <span className="text-nova-primary/80 font-medium">{exp.paidBy}</span></span>
                        {exp.date && <span>{new Date(exp.date).toLocaleDateString()}</span>}
                      </div>
                      <span className="capitalize bg-nova-bg/50 px-2 py-0.5 rounded border border-nova-border">{exp.splitType}</span>
                    </div>
                    {exp.tags?.length > 0 && (
                      <div className="flex gap-2 mt-3">
                        {exp.tags.map((t, i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-nova-accent/10 text-nova-accent border border-nova-accent/10 uppercase tracking-wide">{t}</span>)}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Balances & Chat */}
        <div className="lg:col-span-4 space-y-6">

          {/* Balances Card */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold text-nova-text-main mb-2 flex items-center gap-2">
              <Wallet className="text-green-400" size={20} /> Net Balances
            </h2>
            <p className="text-nova-text-muted text-xs mb-6">Positive = to receive, Negative = to pay</p>

            {netBalances && Object.keys(netBalances).length > 0 ? (
              <ul className="space-y-3 mb-6">
                {Object.entries(netBalances).map(([name, amount]) => {
                  const n = Number(amount);
                  if (Math.abs(n) < 0.02) return null;
                  return (
                    <li key={name} className={`flex justify-between items-center p-3 rounded-lg border ${n > 0 ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                      <span className="font-medium text-nova-text-main">{name}</span>
                      <span className={`font-bold ${n > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {n > 0 ? `+₹${n.toFixed(2)}` : `−₹${Math.abs(n).toFixed(2)}`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="text-center py-8 text-nova-text-muted text-sm bg-nova-bg/20 rounded-xl mb-6 border border-nova-border border-dashed">
                All settled up!
              </div>
            )}

            <Link
              to="/add-expense"
              state={{ groupId: id }}
              className="w-full py-2.5 bg-nova-primary/10 hover:bg-nova-primary/20 text-nova-primary font-medium rounded-xl transition-colors flex items-center justify-center gap-2 text-sm border border-nova-primary/20"
            >
              <ArrowRightLeft size={16} /> View Settlement Plan
            </Link>
          </div>


        </div>
      </div>

      {/* Floating Chat FAB */}
      <button
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-nova-primary to-nova-secondary text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform"
        title="Open Chat"
      >
        <MessageCircle size={24} />
      </button>

      {/* Chat Overlay */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => { if (e.target === e.currentTarget) setIsChatOpen(false); }}
        >
          <div className="glass-card w-full max-w-lg flex flex-col h-[70vh] bg-nova-card shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Chat Header */}
            <div className="flex items-center justify-between p-5 border-b border-nova-border">
              <h2 className="text-lg font-bold text-nova-text-main flex items-center gap-2">
                <MessageCircle className="text-purple-400" size={18} /> Group Chat
              </h2>
              <button onClick={() => setIsChatOpen(false)} className="text-nova-text-muted hover:text-nova-text-main transition-colors p-1">
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-3 p-5 custom-scrollbar">
              {comments.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-nova-text-muted text-sm">
                  <MessageCircle size={24} className="mb-2 opacity-50" />
                  <p>No messages yet</p>
                </div>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className="bg-nova-bg/40 p-3 rounded-xl rounded-tl-none border border-nova-border/50">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-nova-primary text-xs font-bold">{c.author}</span>
                      <span className="text-[10px] text-nova-text-muted">{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-nova-text-main text-sm break-words">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleAddComment} className="p-4 border-t border-nova-border flex gap-2">
              <input
                type="text"
                className="flex-1 glass-input rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-nova-primary/50"
                placeholder="Type a message..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <button type="submit" className="btn btn-primary px-4 py-2.5 flex items-center gap-2 text-sm">
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper for Lucide icon that wasn't imported
function Plus({ size, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}

export default GroupDetail;
