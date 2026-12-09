import { X } from 'lucide-react';

const ExpenseBreakdownModal = ({ breakdown, onClose }) => (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-card w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200 bg-nova-card">
            <div className="flex justify-between items-center mb-6 border-b border-nova-border pb-4">
              <h3 className="text-xl font-bold text-nova-text-main">{breakdown.description}</h3>
              <button onClick={() => onClose()} className="text-nova-text-muted hover:text-nova-text-main transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="text-center mb-6 bg-nova-bg/50 rounded-xl p-4 border border-nova-border">
              <p className="text-nova-text-muted text-sm mb-1">Total Amount</p>
              <p className="text-3xl font-bold text-nova-primary">₹{parseFloat(breakdown.amount).toFixed(2)}</p>
            </div>

            <ul className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
              {breakdown.breakdown.map((item, index) => (
                <li key={index} className="flex justify-between items-center p-3 rounded-lg bg-nova-bg/30 border border-nova-border">
                  <span className="text-nova-text-main flex items-center gap-2">
                    {item.name}
                    {item.isPayer && <span className="bg-nova-primary/20 text-nova-primary text-[10px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wide">Payer</span>}
                  </span>
                  <span className={`font-mono font-medium ${item.isPayer ? 'text-green-400' : 'text-red-400'}`}>
                    {item.isPayer
                      ? `+₹${(breakdown.amount - item.share).toFixed(2)}`
                      : `-₹${item.share.toFixed(2)}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

);

export default ExpenseBreakdownModal;
