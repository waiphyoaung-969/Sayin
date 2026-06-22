import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { adminOnly } from '../middleware/adminOnly.js';

const router = Router();

router.get('/', async (_req, res) => {
  const txns = await prisma.transaction.findMany({
    include: {
      payer: { select: { id: true, name: true } },
      shares: {
        include: {
          debtor: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const result = txns.map((t) => ({
    id: t.id,
    payer_id: t.payerId,
    payer_name: t.payer.name,
    description: t.description,
    category: t.category,
    amount: t.amount,
    created_at: t.createdAt.toISOString(),
    shares: t.shares.map((s) => ({
      id: s.id,
      transaction_id: s.transactionId,
      debtor_id: s.debtorId,
      debtor_name: s.debtor.name,
      amount: s.amount,
    })),
  }));

  res.json(result);
});

router.post('/', async (req, res) => {
  const { payer_id, description, category, shares } = req.body;

  if (!payer_id || !description || !shares || !shares.length) {
    return res.status(400).json({ error: 'Missing required fields: payer_id, description, shares' });
  }

  const total = shares.reduce((s, a) => s + parseFloat(a.amount), 0);

  const txn = await prisma.transaction.create({
    data: {
      payerId: payer_id,
      description,
      category: category || 'electricity',
      amount: total,
      shares: {
        create: shares.map((s) => ({
          debtorId: s.debtor_id,
          amount: parseFloat(s.amount),
        })),
      },
    },
    include: {
      payer: { select: { id: true, name: true } },
      shares: {
        include: {
          debtor: { select: { id: true, name: true } },
        },
      },
    },
  });

  res.status(201).json({
    id: txn.id,
    payer_id: txn.payerId,
    payer_name: txn.payer.name,
    description: txn.description,
    category: txn.category,
    amount: txn.amount,
    created_at: txn.createdAt.toISOString(),
    shares: txn.shares.map((s) => ({
      id: s.id,
      transaction_id: s.transactionId,
      debtor_id: s.debtorId,
      debtor_name: s.debtor.name,
      amount: s.amount,
    })),
  });
});

router.delete('/:id', adminOnly, async (req, res) => {
  try {
    await prisma.transaction.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch {
    res.status(404).json({ error: 'Transaction not found' });
  }
});

export default router;
