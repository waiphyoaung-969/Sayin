import { v4 as uuidv4 } from 'uuid';

const users = [
  { id: 'u1', name: 'Wai Phyo Aung', role: 'admin', created_at: new Date().toISOString() },
  { id: 'u2', name: 'Nyi Lynn Htwe', role: 'user', created_at: new Date().toISOString() },
  { id: 'u3', name: 'Arkar Min Thant Kyaw', role: 'user', created_at: new Date().toISOString() },
  { id: 'u4', name: 'Htet Oo Wai Yan', role: 'user', created_at: new Date().toISOString() },
];

const transactions = [];
const transactionShares = [];
const rentPrepayments = [];

function genId() {
  return uuidv4();
}

export function getUsers() {
  return users;
}

export function getUserById(id) {
  return users.find((u) => u.id === id) || null;
}

export function getUserByName(name) {
  return users.find((u) => u.name === name) || null;
}

export function getTransactions() {
  return transactions
    .map((t) => {
      const payer = getUserById(t.payer_id);
      const shares = transactionShares
        .filter((s) => s.transaction_id === t.id)
        .map((s) => {
          const debtor = getUserById(s.debtor_id);
          return { ...s, debtor_name: debtor ? debtor.name : 'Unknown' };
        });
      return {
        ...t,
        payer_name: payer ? payer.name : 'Unknown',
        shares,
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function createTransaction({ payer_id, description, shares }) {
  const id = genId();
  const now = new Date().toISOString();
  transactions.push({ id, payer_id, description, amount: 0, created_at: now });

  let total = 0;
  for (const share of shares) {
    const shareId = genId();
    transactionShares.push({
      id: shareId,
      transaction_id: id,
      debtor_id: share.debtor_id,
      amount: parseFloat(share.amount),
    });
    total += parseFloat(share.amount);
  }

  const txn = transactions.find((t) => t.id === id);
  if (txn) txn.amount = total;

  return getTransactionById(id);
}

export function getTransactionById(id) {
  const t = transactions.find((tx) => tx.id === id);
  if (!t) return null;
  const payer = getUserById(t.payer_id);
  const shares = transactionShares
    .filter((s) => s.transaction_id === t.id)
    .map((s) => {
      const debtor = getUserById(s.debtor_id);
      return { ...s, debtor_name: debtor ? debtor.name : 'Unknown' };
    });
  return { ...t, payer_name: payer ? payer.name : 'Unknown', shares };
}

export function deleteTransaction(id) {
  const idx = transactions.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  transactions.splice(idx, 1);
  for (let i = transactionShares.length - 1; i >= 0; i--) {
    if (transactionShares[i].transaction_id === id) {
      transactionShares.splice(i, 1);
    }
  }
  return true;
}

export function getDebts() {
  const balances = {};

  for (const user of users) {
    balances[user.id] = {};
    for (const other of users) {
      if (other.id !== user.id) {
        balances[user.id][other.id] = 0;
      }
    }
  }

  for (const t of transactions) {
    const payerId = t.payer_id;
    for (const share of transactionShares.filter((s) => s.transaction_id === t.id)) {
      const debtorId = share.debtor_id;
      if (debtorId === payerId) continue;
      balances[debtorId][payerId] = (balances[debtorId][payerId] || 0) + share.amount;
    }
  }

  const net = {};

  for (const fromId of Object.keys(balances)) {
    net[fromId] = {};
    for (const toId of Object.keys(balances[fromId])) {
      const aToB = balances[fromId][toId] || 0;
      const bToA = balances[toId]?.[fromId] || 0;
      net[fromId][toId] = aToB - bToA;
    }
  }

  const result = [];
  const seen = new Set();

  for (const fromId of Object.keys(net)) {
    for (const toId of Object.keys(net[fromId])) {
      const pairKey = [fromId, toId].sort().join('-');
      if (seen.has(pairKey)) continue;
      seen.add(pairKey);

      const amount = net[fromId][toId];
      if (Math.abs(amount) < 0.01) continue;

      const fromUser = getUserById(fromId);
      const toUser = getUserById(toId);

      if (amount > 0) {
        result.push({
          from: fromId,
          from_name: fromUser.name,
          to: toId,
          to_name: toUser.name,
          amount: parseFloat(amount.toFixed(2)),
        });
      } else {
        result.push({
          from: toId,
          from_name: toUser.name,
          to: fromId,
          to_name: fromUser.name,
          amount: parseFloat(Math.abs(amount).toFixed(2)),
        });
      }
    }
  }

  return result;
}

export function getRentPrepayments() {
  return rentPrepayments
    .map((r) => {
      const payer = getUserById(r.payer_id);
      const start = new Date(r.start_month);
      const end = new Date(start);
      end.setMonth(end.getMonth() + r.months - 1);
      const monthNames = [];
      for (let i = 0; i < r.months; i++) {
        const d = new Date(start);
        d.setMonth(d.getMonth() + i);
        monthNames.push(
          d.toLocaleString('en-US', { month: 'long', year: 'numeric' })
        );
      }
      return {
        ...r,
        payer_name: payer ? payer.name : 'Unknown',
        end_month: end.toISOString().slice(0, 7),
        covered_months: monthNames,
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function createRentPrepayment({ payer_id, months, start_month }) {
  const id = genId();
  const now = new Date().toISOString();
  const startDate = new Date(start_month);
  const startStr = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-01`;

  rentPrepayments.push({
    id,
    payer_id,
    months,
    start_month: startStr,
    created_at: now,
  });

  return getRentPrepayments().find((r) => r.id === id);
}
