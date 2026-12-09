import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import useGroups from '../hooks/useGroups';
import { X, Receipt, DollarSign, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../services/api.js';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useConfirmation } from '../hooks/useConfirmation';
import { splitShares, sumValues } from '../utils/splits';
import GroupPicker from '../components/expense/GroupPicker';
import SplitInputs from '../components/expense/SplitInputs';
import BalancesCard from '../components/expense/BalancesCard';
import SettlementPlan from '../components/expense/SettlementPlan';
import ExpenseLedger from '../components/expense/ExpenseLedger';
import ExpenseBreakdownModal from '../components/expense/ExpenseBreakdownModal';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY_FILTER = { member: '', dateFrom: '', dateTo: '' };

const splitChartOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    title: { display: true, text: 'Split Preview', color: '#94a3b8' }
  },
  scales: {
    y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#94a3b8' } },
    x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
  }
};

const AddExpense = () => {
  const { groups } = useGroups();
  const confirm = useConfirmation();
  const location = useLocation();
  const { id } = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [submittedExpenses, setSubmittedExpenses] = useState([]);
  const [settlementInstructions, setSettlementInstructions] = useState([]);
  const [netBalances, setNetBalances] = useState(null);
  const [expenseBalance, setExpenseBalance] = useState(null);
  const [ledgerFilter, setLedgerFilter] = useState(EMPTY_FILTER);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [expenseData, setExpenseData] = useState({
    description: '',
    amount: '',
    paidBy: '',
    splitType: 'equal',
    date: today(),
    tags: '',
    percentages: {},
    values: {},
    participants: []
  });

  const resetSplitInputs = (group) => ({
    paidBy: group.members[0],
    date: today(),
    tags: '',
    percentages: Object.fromEntries(group.members.map(m => [m, 0])),
    values: Object.fromEntries(group.members.map(m => [m, 0])),
    participants: [...group.members]
  });

  const handleBalances = (exp) => {
    setExpenseBalance({
      description: exp.description,
      amount: exp.amount,
      breakdown: splitShares(exp, selectedGroup.members)
    });
  };

  const fetchExpenses = async (groupId, filter = null) => {
    try {
      const f = filter ?? ledgerFilter;
      const params = {};
      if (f.member) params.member = f.member;
      if (f.dateFrom) params.dateFrom = f.dateFrom;
      if (f.dateTo) params.dateTo = f.dateTo;
      const response = await API.get(`/expense/${groupId}`, { params });
      setSubmittedExpenses(response.data);
    } catch (err) {
      console.error("Error fetching expenses:", err);
    }
  };

  const fetchBalances = async (groupId) => {
    try {
      const response = await API.get(`/expense/${groupId}/balances`);
      setNetBalances(response.data.netBalances || null);
    } catch (err) {
      console.error("Error fetching balances:", err);
      setNetBalances(null);
    }
  };

  const handleSelectGroup = (group) => {
    setSelectedGroup(group);
    setSearchTerm('');
    setLedgerFilter(EMPTY_FILTER);
    fetchExpenses(group._id, EMPTY_FILTER);
    fetchBalances(group._id);
    setExpenseData(prev => ({ ...prev, ...resetSplitInputs(group) }));
  };

  useEffect(() => {
    const groupId = id || location.state?.groupId;
    if (!groupId || !groups.length) return;
    const g = groups.find((gr) => gr._id === groupId);
    /* Only select if we haven't already selected or if we're switching groups due to URL change */
    if (g && (!selectedGroup || selectedGroup._id !== groupId)) {
      handleSelectGroup(g);
    }
  // Deliberately limited to these deps: re-running on every selection change would reset the form.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups, location.state?.groupId, id]);

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().startsWith(searchTerm.toLowerCase())
  );

  const handleSettleAll = async () => {
    if (!selectedGroup) return;
    try {
      const response = await API.get(`/expense/${selectedGroup._id}/settle`);
      setSettlementInstructions(response.data.instructions || []);
      if (response.data.netBalances) setNetBalances(response.data.netBalances);
      toast.success("Settlement plan ready.");
    } catch (err) {
      console.error("Settlement calculation failed:", err);
      toast.error("Failed to calculate settlement.");
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    const isConfirmed = await confirm({
      title: "Delete Expense",
      message: "Are you sure you want to remove this expense?"
    });
    if (!isConfirmed) return;

    try {
      await API.delete(`/expense/${expenseId}`);
      setSubmittedExpenses(prev => prev.filter(exp => exp._id !== expenseId));
      setSettlementInstructions([]);
      if (selectedGroup) fetchBalances(selectedGroup._id);
      toast.success("Expense removed.");
    } catch (err) {
      console.error("Delete failed:", err);
      toast.error(err.response?.data?.message || "Failed to delete expense.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!expenseData.amount || isNaN(expenseData.amount)) {
      toast.error("Please enter a valid amount.");
      return;
    }

    const totalAmount = parseFloat(expenseData.amount);

    if (expenseData.splitType === 'equal' && expenseData.participants.length === 0) {
      toast.error("Select at least one person to split between.");
      return;
    }

    if (expenseData.splitType === 'percentage') {
      const totalPercent = sumValues(expenseData.percentages);
      if (Math.abs(totalPercent - 100) > 0.01) {
        toast.error(`Percentages must add up to 100%. Current total: ${totalPercent.toFixed(1)}%`);
        return;
      }
    }

    if (expenseData.splitType === 'value') {
      const totalValues = sumValues(expenseData.values);
      if (Math.abs(totalValues - totalAmount) > 0.01) {
        toast.error(`Values must add up to ₹${totalAmount.toFixed(2)}. Current total: ₹${totalValues.toFixed(2)}`);
        return;
      }
    }

    setIsSubmitting(true);

    const tagsArray = expenseData.tags
      ? expenseData.tags.split(',').map(t => t.trim()).filter(Boolean)
      : [];
    const payload = {
      description: expenseData.description,
      amount: totalAmount,
      paidBy: expenseData.paidBy,
      groupId: selectedGroup._id,
      splitType: expenseData.splitType,
      date: expenseData.date || undefined,
      tags: tagsArray.length ? tagsArray : undefined
    };
    if (expenseData.splitType === 'equal') payload.participants = expenseData.participants;
    else payload.splitDetails = expenseData.splitType === 'percentage' ? expenseData.percentages : expenseData.values;

    try {
      await API.post('/expense', payload);
      fetchExpenses(selectedGroup._id);
      fetchBalances(selectedGroup._id);
      setExpenseData({ ...expenseData, description: '', amount: '', ...resetSplitInputs(selectedGroup) });
      toast.success("Expense added.");
    } catch (err) {
      console.error("Failed to save expense:", err);
      toast.error(err.response?.data?.message || "Failed to add expense.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const applyLedgerFilters = () => {
    if (selectedGroup) fetchExpenses(selectedGroup._id, ledgerFilter);
  };

  const handlePercentageChange = (member, value) => {
    setExpenseData({
      ...expenseData,
      percentages: { ...expenseData.percentages, [member]: parseFloat(value) || 0 }
    });
  };

  const handleValueChange = (member, value) => {
    setExpenseData({
      ...expenseData,
      values: { ...expenseData.values, [member]: parseFloat(value) || 0 }
    });
  };

  const toggleParticipant = (member) => {
    const has = expenseData.participants.includes(member);
    setExpenseData({
      ...expenseData,
      participants: has
        ? expenseData.participants.filter(p => p !== member)
        : [...expenseData.participants, member]
    });
  };

  // Split preview chart
  const getSplitData = () => {
    if (!selectedGroup || !expenseData.amount) return null;
    const amount = parseFloat(expenseData.amount) || 0;
    const labels = selectedGroup.members;
    const data = splitShares({
      amount,
      paidBy: expenseData.paidBy,
      splitType: expenseData.splitType,
      participants: expenseData.participants,
      splitDetails: expenseData.splitType === 'percentage' ? expenseData.percentages : expenseData.values
    }, labels).map(s => s.share);

    return {
      labels,
      datasets: [{
        label: 'Share Amount (₹)',
        data,
        backgroundColor: 'rgba(99, 102, 241, 0.5)',
        borderColor: 'rgb(99, 102, 241)',
        borderWidth: 1
      }]
    };
  };

  return (
    <div className="page-container animate-in fade-in zoom-in duration-500 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="section-title">Add Expense</h2>
          <p className="text-nova-text-muted">Record payments and split costs</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: Selection & Form */}
        <div className="w-full lg:w-[450px] flex-shrink-0 space-y-6">
          {!selectedGroup ? (
            <GroupPicker
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              groups={filteredGroups}
              onSelect={handleSelectGroup}
            />
          ) : (
            <div className="glass-card p-6 animate-in fade-in slide-in-from-left-4 duration-500">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <p className="text-xs text-nova-text-muted uppercase tracking-wider">Adding to</p>
                  <h3 className="text-lg font-bold text-nova-text-main">{selectedGroup.name}</h3>
                </div>
                <button
                  className="text-xs text-red-400 hover:text-red-300 border border-red-500/30 hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition-all"
                  onClick={() => setSelectedGroup(null)}
                >
                  <X size={14} className="text-red-400" />
                </button>
              </div>


              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-nova-text-muted mb-1">Description</label>
                  <input
                    type="text"
                    className="glass-input w-full px-4 py-3 placeholder-nova-text-muted focus:ring-2 focus:ring-nova-primary/50"
                    value={expenseData.description}
                    placeholder="What did you pay for?"
                    onChange={(e) => setExpenseData({ ...expenseData, description: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-nova-text-muted mb-1">Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3 text-nova-text-muted">₹</span>
                    <input
                      type="number"
                      className="glass-input w-full pl-8 pr-4 py-3 placeholder-nova-text-muted focus:ring-2 focus:ring-nova-primary/50"
                      value={expenseData.amount}
                      placeholder="0.00"
                      onChange={(e) => setExpenseData({ ...expenseData, amount: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-nova-text-muted mb-1">Date</label>
                    <input
                      type="date"
                      className="glass-input w-full px-4 py-3 text-sm focus:ring-2 focus:ring-nova-primary/50"
                      value={expenseData.date || today()}
                      onChange={(e) => setExpenseData({ ...expenseData, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-nova-text-muted mb-1">Paid By</label>
                    <select
                      className="glass-select w-full"
                      value={expenseData.paidBy}
                      onChange={(e) => setExpenseData({ ...expenseData, paidBy: e.target.value })}
                    >
                      {selectedGroup.members.map(m => <option key={m} value={m} className="bg-nova-card text-nova-text-main">{m}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-nova-text-muted mb-1">Tags (optional)</label>
                  <input
                    type="text"
                    className="glass-input w-full px-4 py-3 placeholder-nova-text-muted focus:ring-2 focus:ring-nova-primary/50"
                    value={expenseData.tags}
                    placeholder="food, travel, etc."
                    onChange={(e) => setExpenseData({ ...expenseData, tags: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-nova-text-muted mb-1">Split Type</label>
                  <div className="flex p-1 bg-nova-bg/50 rounded-xl border border-nova-border mb-4">
                    {['equal', 'value', 'percentage'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setExpenseData({ ...expenseData, splitType: type })}
                        className={`flex-1 py-2 text-xs font-medium rounded-lg capitalize transition-all ${expenseData.splitType === type ? 'bg-nova-primary text-white shadow-lg' : 'text-nova-text-muted hover:text-nova-text-main'}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <SplitInputs
                  splitType={expenseData.splitType}
                  members={selectedGroup.members}
                  amount={expenseData.amount}
                  percentages={expenseData.percentages}
                  values={expenseData.values}
                  participants={expenseData.participants}
                  onPercentageChange={handlePercentageChange}
                  onValueChange={handleValueChange}
                  onToggleParticipant={toggleParticipant}
                />

                {/* Split Preview Chart */}
                {expenseData.amount > 0 && (
                  <div className="mt-4 p-4 bg-nova-bg/30 rounded-xl border border-nova-border">
                    <Bar data={getSplitData()} options={splitChartOptions} />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full btn btn-primary py-3.5 mt-4 flex items-center justify-center gap-2 group/btn disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Adding...' : 'Add Expense'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Column: Summary & History */}
        {selectedGroup && (
          <div className="flex-1 space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 delay-100">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-card p-4">
                <div className="flex items-center gap-2 text-nova-text-muted text-xs uppercase font-bold mb-2">
                  <DollarSign size={14} className="text-green-400" /> Total Spend
                </div>
                <p className="text-2xl font-bold text-nova-text-main">
                  ₹{submittedExpenses.reduce((sum, exp) => sum + exp.amount, 0).toFixed(2)}
                </p>
              </div>
              <div className="glass-card p-4">
                <div className="flex items-center gap-2 text-nova-text-muted text-xs uppercase font-bold mb-2">
                  <Receipt size={14} className="text-blue-400" /> Total Expenses
                </div>
                <p className="text-2xl font-bold text-nova-text-main">
                  {submittedExpenses.length}
                </p>
              </div>
              <div className="glass-card p-4">
                <div className="flex items-center gap-2 text-nova-text-muted text-xs uppercase font-bold mb-2">
                  <Users size={14} className="text-purple-400" /> Members
                </div>
                <p className="text-2xl font-bold text-nova-text-main">
                  {selectedGroup.members.length}
                </p>
              </div>
            </div>

            <BalancesCard
              netBalances={netBalances}
              hasExpenses={submittedExpenses.length > 0}
              onUpdateSettlement={handleSettleAll}
            />

            {settlementInstructions.length > 0 && (
              <SettlementPlan instructions={settlementInstructions} onClose={() => setSettlementInstructions([])} />
            )}

            <ExpenseLedger
              expenses={submittedExpenses}
              filter={ledgerFilter}
              onFilterChange={setLedgerFilter}
              onApplyFilter={applyLedgerFilters}
              onDelete={handleDeleteExpense}
              onShowBreakdown={handleBalances}
            />
          </div>
        )}
      </div>

      {expenseBalance && (
        <ExpenseBreakdownModal breakdown={expenseBalance} onClose={() => setExpenseBalance(null)} />
      )}
    </div>
  );
};

export default AddExpense;
