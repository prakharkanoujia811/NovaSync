// Each member's share (in rupees) of an expense, for display only.
// The server is the source of truth for balances.
export const splitShares = (exp, members) => {
  const details = exp.splitDetails || {};
  const included = exp.participants?.length ? exp.participants : members;
  return members.map((name) => {
    let share = 0;
    if (exp.splitType === 'percentage') share = exp.amount * ((details[name] || 0) / 100);
    else if (exp.splitType === 'value') share = details[name] || 0;
    else share = included.includes(name) ? exp.amount / included.length : 0;
    return { name, share, isPayer: name === exp.paidBy };
  });
};

export const sumValues = (obj) => Object.values(obj).reduce((s, v) => s + (parseFloat(v) || 0), 0);
