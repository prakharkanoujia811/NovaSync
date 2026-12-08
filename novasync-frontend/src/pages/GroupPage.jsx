import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import useGroups from '../hooks/useGroups';
import API from '../services/api.js';
import toast from 'react-hot-toast';
import { User, Users, Plus, Trash2, ArrowRight, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useConfirmation } from '../hooks/useConfirmation';

const GroupPage = () => {
  const { user } = useAuth();
  const { groups, fetchGroups, loading, createGroup } = useGroups();
  const confirm = useConfirmation();
  const [groupName, setGroupName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]); // [{ _id, name }]
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Search registered users by name as the user types (2+ characters, debounced).
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await API.get('/auth/users', { params: { q } });
        setSearchResults(data.filter(u => u._id !== user._id));
      } catch (error) {
        console.error("Failed to search users", error);
        toast.error("Could not search users.");
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, user._id]);

  const isSelected = (userId) => selectedMembers.some(m => m._id === userId);

  const toggleMemberSelection = (u) => {
    setSelectedMembers(prev =>
      prev.some(m => m._id === u._id) ? prev.filter(m => m._id !== u._id) : [...prev, { _id: u._id, name: u.name }]
    );
  };

  const handleAddGroup = async (e) => {
    e.preventDefault();
    if (!groupName) {
      toast.error("Group name is required");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createGroup(groupName, selectedMembers.map(m => m._id));

      if (result && result._id) {
        // Success
        setGroupName('');
        setSelectedMembers([]);
        setSearchQuery('');
        setIsDropdownOpen(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: "Delete Group",
      message: "Are you sure you want to delete this group? All shared expenses and data will be permanently removed."
    });

    if (!isConfirmed) return;

    try {
      await API.delete(`/groups/${id}`);
      toast.success("Group Deleted Successfully");
      fetchGroups();
    } catch {
      toast.error("Failed to delete group");
    }
  };

  const getSelectedUserNames = () => selectedMembers.map(m => m.name).join(', ');

  return (
    <div className="page-container animate-in fade-in zoom-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="section-title mb-1">Your Groups</h1>
          <p className="text-nova-text-muted mt-1">Manage your shared expenses and settlements.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Group Card */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 sticky top-24">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-nova-primary/20 text-nova-primary">
                <Plus size={24} />
              </div>
              <h2 className="text-xl font-semibold text-nova-text-main">Create New Group</h2>
            </div>

            <form onSubmit={handleAddGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-nova-text-muted mb-1.5">Group Name</label>
                <input
                  type="text"
                  className="glass-input w-full px-4 py-3 placeholder-nova-text-muted/50 focus:ring-2 focus:ring-nova-primary/50"
                  placeholder="e.g. Summer Trip, roommates..."
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-nova-text-muted mb-1.5">Add Members</label>
                <button
                  type="button"
                  className="glass-input w-full px-4 py-3 text-left flex justify-between items-center focus:ring-2 focus:ring-nova-primary/50"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <span className="truncate block pr-4 text-nova-text-main">
                    {selectedMembers.length > 0 ? getSelectedUserNames() : <span className="text-nova-text-muted/70">Select members...</span>}
                  </span>
                  <ArrowRight size={16} className={`transform transition-transform ${isDropdownOpen ? 'rotate-90' : 'rotate-0'} text-nova-text-muted`} />
                </button>

                {isDropdownOpen && (
                  <div className="absolute z-10 mt-1 w-full bg-nova-card border border-nova-border rounded-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar backdrop-blur-xl">
                    <div className="p-2 border-b border-nova-border">
                      <input
                        type="text"
                        autoFocus
                        className="glass-input w-full px-3 py-2 text-sm"
                        placeholder="Search users by name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    {searchResults.length > 0 ? (
                      searchResults.map(u => (
                        <div
                          key={u._id}
                          className="flex items-center justify-between px-4 py-3 hover:bg-nova-bg/50 cursor-pointer transition-colors border-b border-nova-border last:border-0"
                          onClick={() => toggleMemberSelection(u)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-nova-primary/20 flex items-center justify-center text-nova-primary text-xs font-bold">
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-nova-text-main">{u.name}</p>
                            </div>
                          </div>
                          {isSelected(u._id) && <Check size={16} className="text-nova-primary" />}
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-nova-text-muted text-sm">
                        {searchQuery.trim().length < 2 ? 'Type at least 2 letters to find people.' : 'No other users found.'}
                      </div>
                    )}
                  </div>
                )}
                {isDropdownOpen && (
                  <div className="fixed inset-0 z-0" onClick={() => setIsDropdownOpen(false)}></div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn btn-primary py-3.5 mt-2 flex items-center justify-center gap-2 group/btn disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus size={18} className="group-hover/btn:scale-110 transition-transform" />
                    Create Group
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Groups List */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-40 bg-nova-bg/50 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 bg-nova-bg/20 rounded-3xl border border-dashed border-nova-border text-center p-6">
              <div className="w-16 h-16 bg-nova-card rounded-full flex items-center justify-center mb-4">
                <Users size={32} className="text-nova-text-muted" />
              </div>
              <h3 className="text-xl font-semibold text-nova-text-main mb-2">No Groups Yet</h3>
              <p className="text-nova-text-muted max-w-sm">Create a group to start tracking shared expenses with your friends.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map((group) => (
                <div key={group._id} className="group relative glass-card p-5 hover:bg-nova-bg/60 transition-all duration-300">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-nova-accent/10 text-nova-accent flex items-center justify-center group-hover:bg-nova-accent/20 transition-colors">
                        <Users size={20} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-nova-text-main text-lg leading-tight">{group.name}</h3>
                        <p className="text-xs text-nova-text-muted mt-1">{group.members?.length || 0} members</p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleDelete(group._id);
                      }}
                      className="p-2 text-nova-text-muted hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete Group"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <Link
                    to={`/group/${group._id}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-nova-primary hover:text-nova-secondary transition-colors mt-2 group/link"
                  >
                    View Details <ArrowRight size={16} className="group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupPage;