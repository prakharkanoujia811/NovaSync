import { Users, Search, SquareArrowOutUpRight } from 'lucide-react';

const GroupPicker = ({ searchTerm, onSearchChange, groups, onSelect }) => (
            <div className="glass-card flex flex-col items-center justify-center p-8 text-center min-h-[500px] animate-in fade-in zoom-in-95 duration-500">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-nova-primary/20 to-nova-secondary/20 flex items-center justify-center mb-6 text-nova-primary shadow-lg shadow-nova-primary/10 border border-nova-primary/20">
                <Users size={40} />
              </div>
              <h3 className="text-2xl font-bold text-nova-text-main mb-3">Select a Group</h3>
              <p className="text-nova-text-muted max-w-xs mb-8">
                Choose a group to start adding expenses, settling up, or viewing history.
              </p>

              <div className="relative w-full max-w-sm mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-nova-text-muted" size={18} />
                <input
                  type="text"
                  className="glass-input w-full pl-11 pr-4 py-3 placeholder-nova-text-muted/70 focus:ring-2 focus:ring-nova-primary/50 text-sm"
                  placeholder="Search group name..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
              </div>

              <div className="w-full max-w-sm space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                {groups.length > 0 ? (
                  groups.slice(0, 5).map(group => (
                    <button
                      key={group._id}
                      onClick={() => onSelect(group)}
                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-nova-bg/50 transition-colors border border-transparent hover:border-nova-border group text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-nova-bg flex items-center justify-center text-nova-text-muted group-hover:text-nova-primary group-hover:bg-nova-primary/10 transition-colors">
                          <Users size={16} />
                        </div>
                        <span className="font-medium text-nova-text-main group-hover:text-nova-primary transition-colors">{group.name}</span>
                      </div>
                      <SquareArrowOutUpRight size={14} className="text-nova-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-sm text-nova-text-muted bg-nova-bg/20 rounded-xl border border-dashed border-nova-border">
                    No groups found matching "{searchTerm}"
                  </div>
                )}
              </div>
            </div>
);

export default GroupPicker;
