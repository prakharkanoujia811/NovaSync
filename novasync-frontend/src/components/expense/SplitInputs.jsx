import { sumValues } from '../../utils/splits';

const SplitInputs = ({
  splitType, members, amount, percentages, values, participants,
  onPercentageChange, onValueChange, onToggleParticipant,
}) => (
  <>
    {splitType === 'equal' && (
      <div className="p-4 bg-nova-bg/30 rounded-xl border border-nova-border space-y-2">
        <label className="text-xs font-medium text-nova-text-muted uppercase tracking-wide block mb-2">Split between</label>
        {members.map((member) => (
          <label key={member} className="flex items-center gap-3 text-sm text-nova-text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={participants.includes(member)}
              onChange={() => onToggleParticipant(member)}
            />
            {member}
          </label>
        ))}
        {participants.length === 0 && (
          <p className="text-xs text-red-400 pt-1">Select at least one person.</p>
        )}
      </div>
    )}

                {splitType === 'percentage' && (
                  <div className="p-4 bg-nova-bg/30 rounded-xl border border-nova-border space-y-3">
                    <label className="text-xs font-medium text-nova-text-muted uppercase tracking-wide block mb-2">Assign Percentages</label>
                    {members.map((member) => (
                      <div key={member} className="flex items-center justify-between">
                        <span className="text-sm text-nova-text-muted">{member}</span>
                        <div className="relative w-24">
                          <input
                            type="number"
                            className="w-full bg-nova-bg border border-nova-border rounded-lg px-3 py-1.5 text-right text-nova-text-main text-sm focus:border-nova-primary outline-none"
                            placeholder="0"
                            value={percentages[member] || ''}
                            onChange={(e) => onPercentageChange(member, e.target.value)}
                          />
                          <span className="absolute right-7 top-1.5 text-nova-text-muted text-sm">%</span>
                        </div>
                      </div>
                    ))}
                    {(() => {
                      const total = sumValues(percentages);
                      const isValid = Math.abs(total - 100) < 0.01;
                      return (
                        <div className={`flex items-center justify-between pt-3 border-t border-nova-border text-sm font-medium ${isValid ? 'text-green-400' : 'text-red-400'}`}>
                          <span>Total</span>
                          <span>{total.toFixed(1)}% {isValid ? '✓' : `(need 100%)`}</span>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {splitType === 'value' && (
                  <div className="p-4 bg-nova-bg/30 rounded-xl border border-nova-border space-y-3">
                    <label className="text-xs font-medium text-nova-text-muted uppercase tracking-wide block mb-2">Assign Values</label>
                    {members.map((member) => (
                      <div key={member} className="flex items-center justify-between">
                        <span className="text-sm text-nova-text-muted">{member}</span>
                        <div className="relative w-32">
                          <span className="absolute left-3 top-1.5 text-nova-text-muted text-sm">₹</span>
                          <input
                            type="number"
                            className="w-full bg-nova-bg border border-nova-border rounded-lg pl-6 pr-3 py-1.5 text-right text-nova-text-main text-sm focus:border-nova-primary outline-none"
                            placeholder="0.00"
                            value={values[member] || ''}
                            onChange={(e) => onValueChange(member, e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                    {(() => {
                      const total = sumValues(values);
                      const target = parseFloat(amount) || 0;
                      const isValid = target > 0 && Math.abs(total - target) < 0.01;
                      return (
                        <div className={`flex items-center justify-between pt-3 border-t border-nova-border text-sm font-medium ${isValid ? 'text-green-400' : 'text-red-400'}`}>
                          <span>Total</span>
                          <span>₹{total.toFixed(2)} / ₹{target.toFixed(2)} {isValid ? '✓' : ''}</span>
                        </div>
                      );
                    })()}
                  </div>
                )}
  </>
);

export default SplitInputs;
