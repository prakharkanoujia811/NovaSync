import { Copy, X } from 'lucide-react';
import toast from 'react-hot-toast';

const SettlementPlan = ({ instructions, onClose }) => (
              <div className="glass-card p-6">
                <div className='flex justify-between items-center mb-4'>
                  <h3 className="text-lg font-bold text-nova-text-main">Settlement Plan</h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="px-3 py-1.5 text-xs bg-nova-bg hover:bg-nova-bg/80 text-nova-text-muted rounded-lg flex items-center gap-1 transition-colors border border-nova-border"
                      onClick={() => {
                        const text = instructions.join('\n');
                        navigator.clipboard.writeText(text).then(() => toast.success('Settlement copied to clipboard'));
                      }}
                    >
                      <Copy size={12} /> Copy
                    </button>
                    <button className="text-nova-text-muted hover:text-nova-text-main transition-colors" onClick={() => onClose()}>
                      <X size={16} />
                    </button>
                  </div>
                </div>
                <ul className="space-y-2">
                  {instructions.map((text, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-nova-text-main bg-nova-bg/30 p-2 rounded-lg border border-nova-border">
                      <span className="text-green-400 mt-0.5">→</span> {text}
                    </li>
                  ))}
                </ul>
              </div>
);

export default SettlementPlan;
