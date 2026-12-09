import { Receipt, Trash2, SquareArrowOutUpRight } from 'lucide-react';

const ExpenseLedger = ({ expenses, filter, onFilterChange, onApplyFilter, onDelete, onShowBreakdown }) => (
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-nova-text-main flex items-center gap-2">
                  <Receipt className="text-blue-400" size={18} /> Recent Expenses
                  <span className="bg-nova-bg text-nova-text-main text-xs px-2 py-0.5 rounded-full border border-nova-border">{expenses.length}</span>
                </h3>

                {/* Mini Filters */}
                <div className="flex gap-2">
                  <input
                    type="date"
                    className="bg-nova-bg/50 border border-nova-border rounded-lg px-2 py-1 text-xs text-nova-text-muted outline-none focus:border-nova-primary"
                    placeholder="From"
                    value={filter.dateFrom}
                    onChange={(e) => onFilterChange({ ...filter, dateFrom: e.target.value })}
                  />
                  <button type="button" className="text-xs bg-nova-primary/10 text-nova-primary border border-nova-primary/20 hover:bg-nova-primary/20 px-3 py-1 rounded-lg transition-colors" onClick={onApplyFilter}>
                    Apply
                  </button>
                </div>
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
                {expenses.length === 0 ? (
                  <p className="text-nova-text-muted text-center py-8 bg-nova-bg/20 rounded-xl border border-nova-border border-dashed">No expenses added yet.</p>
                ) : (
                  expenses.map((exp) => (
                    <div key={exp._id} className="group p-4 rounded-xl bg-nova-bg/30 border border-nova-border hover:bg-nova-bg/50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-nova-text-main font-medium block">{exp.description}</span>
                          <div className="flex items-center gap-2 text-xs text-nova-text-muted mt-1">
                            <span>Paid by <span className="text-nova-primary/80">{exp.paidBy}</span></span>
                            <span>•</span>
                            <span>{new Date(exp.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-nova-primary font-bold">₹{parseFloat(exp.amount).toFixed(2)}</span>
                          <button
                            className="text-nova-text-muted hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                            onClick={() => onDelete(exp._id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <div className="flex gap-2">
                          {exp.tags && exp.tags.map((tag, i) => <span key={i} className="bg-nova-bg/80 text-nova-text-muted px-2 py-0.5 rounded-full border border-nova-border">{tag}</span>)}
                        </div>
                        <button onClick={() => onShowBreakdown(exp)} className="flex items-center gap-1 text-nova-text-muted hover:text-nova-primary transition-colors">
                          <span className="uppercase">{exp.splitType}</span>
                          <SquareArrowOutUpRight size={12} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
);

export default ExpenseLedger;
