import { Wallet, CheckCircle2 } from 'lucide-react';

const BalancesCard = ({ netBalances, hasExpenses, onUpdateSettlement }) => (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-nova-text-main mb-4 flex items-center gap-2">
                <Wallet className="text-green-400" size={18} /> Current Balances
              </h3>
              {netBalances && Object.keys(netBalances).length > 0 ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.entries(netBalances).map(([name, amount]) => {
                    const value = parseFloat(amount).toFixed(2);
                    const isZero = Math.abs(amount) < 0.02;
                    if (isZero) return null;
                    return (
                      <li key={name} className={`px-4 py-3 rounded-xl border flex flex-col ${amount > 0 ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                        <span className="text-xs text-nova-text-muted uppercase font-semibold">{name}</span>
                        <span className={`text-lg font-bold ${amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {amount > 0 ? `+₹${value}` : `−₹${Math.abs(amount).toFixed(2)}`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-nova-text-muted text-sm">No balances recorded yet.</p>
              )}

              {hasExpenses && (
                <button
                  onClick={onUpdateSettlement}
                  className="mt-6 w-full py-2 bg-nova-primary/10 hover:bg-nova-primary/20 text-nova-primary border border-nova-primary/20 rounded-xl transition-all text-sm font-medium flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={16} /> Update Settlement Plan
                </button>
              )}
            </div>
);

export default BalancesCard;
