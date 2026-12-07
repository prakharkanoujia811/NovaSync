export const calculateMinTransactions = (balances) => {
  // 1. Consolidate: merge any duplicate or near-zero entries
  const consolidated = {};
  for (const [name, amount] of Object.entries(balances)) {
    const val = parseFloat(Number(amount).toFixed(2));
    consolidated[name] = (consolidated[name] || 0) + val;
  }

  let members = Object.keys(consolidated)
    .map(name => ({ name, amount: parseFloat(consolidated[name].toFixed(2)) }))
    .filter(m => Math.abs(m.amount) > 0.01);

  // 2. Greedy min-transactions algorithm
  const rawInstructions = [];
  let iterations = 0;
  const maxIterations = 500; // Safety limit

  while (members.length > 1 && iterations < maxIterations) {
    iterations++;
    members.sort((a, b) => a.amount - b.amount);

    const debtor = members[0];      // most negative (owes money)
    const creditor = members[members.length - 1]; // most positive (owed money)

    if (Math.abs(debtor.amount) < 0.01 || Math.abs(creditor.amount) < 0.01) break;

    const settledAmount = parseFloat(Math.min(Math.abs(debtor.amount), creditor.amount).toFixed(2));

    if (settledAmount <= 0) break; // Should not happen but safety first

    if (settledAmount > 0.01) {
      rawInstructions.push({ from: debtor.name, to: creditor.name, amount: settledAmount });
    }

    debtor.amount = parseFloat((debtor.amount + settledAmount).toFixed(2));
    creditor.amount = parseFloat((creditor.amount - settledAmount).toFixed(2));

    members = members.filter(m => Math.abs(m.amount) > 0.01);
  }

  if (iterations >= maxIterations) {
    console.error('calculateMinTransactions: Max iterations reached, potentially stuck at:', members);
  }

  // 3. Consolidate: merge transactions between the same pair & net opposing ones
  const pairMap = {};
  for (const txn of rawInstructions) {
    const key = [txn.from, txn.to].sort().join('|||');
    if (!pairMap[key]) {
      pairMap[key] = { a: [txn.from, txn.to].sort()[0], b: [txn.from, txn.to].sort()[1], net: 0 };
    }
    // Positive means a pays b, negative means b pays a
    if (txn.from === pairMap[key].a) {
      pairMap[key].net += txn.amount;
    } else {
      pairMap[key].net -= txn.amount;
    }
  }

  const instructions = [];
  for (const pair of Object.values(pairMap)) {
    const amt = parseFloat(Math.abs(pair.net).toFixed(2));
    if (amt < 0.01) continue;
    const from = pair.net > 0 ? pair.a : pair.b;
    const to = pair.net > 0 ? pair.b : pair.a;
    instructions.push(`${from} pays ${to} ₹${amt.toFixed(2)}`);
  }

  return instructions.length > 0 ? instructions : ["Everything is settled!"];
};
