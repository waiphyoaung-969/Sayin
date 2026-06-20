import { Router } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

router.get('/', async (_req, res) => {
  const users = await prisma.user.findMany();
  const transactions = await prisma.transaction.findMany({
    include: { shares: true },
  });

  const balances = {};
  for (const user of users) {
    balances[user.id] = {};
    for (const other of users) {
      if (other.id !== user.id) balances[user.id][other.id] = 0;
    }
  }

  for (const t of transactions) {
    for (const share of t.shares) {
      if (share.debtorId === t.payerId) continue;
      balances[share.debtorId][t.payerId] =
        (balances[share.debtorId][t.payerId] || 0) + share.amount;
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

      const fromUser = users.find((u) => u.id === fromId);
      const toUser = users.find((u) => u.id === toId);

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

  res.json(result);
});

export default router;
