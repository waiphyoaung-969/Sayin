import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { adminOnly } from '../middleware/adminOnly.js';

const router = Router();

router.get('/', async (_req, res) => {
  const records = await prisma.rentPrepayment.findMany({
    include: {
      payer: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const result = records.map((r) => {
    const [yearStr, monthStr] = r.startMonth.split('-');
    const start = new Date(parseInt(yearStr), parseInt(monthStr) - 1);
    const end = new Date(start);
    end.setMonth(end.getMonth() + r.months - 1);

    const monthNames = [];
    for (let i = 0; i < r.months; i++) {
      const d = new Date(start);
      d.setMonth(d.getMonth() + i);
      monthNames.push(d.toLocaleString('en-US', { month: 'long', year: 'numeric' }));
    }

    return {
      id: r.id,
      payer_id: r.payerId,
      payer_name: r.payer.name,
      months: r.months,
      start_month: r.startMonth,
      end_month: `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}`,
      covered_months: monthNames,
      created_at: r.createdAt.toISOString(),
    };
  });

  res.json(result);
});

router.post('/', adminOnly, async (req, res) => {
  const { payer_id, months, start_month } = req.body;

  if (!payer_id || !months || !start_month) {
    return res.status(400).json({ error: 'Missing required fields: payer_id, months, start_month' });
  }

  const [yearStr, monthStr] = start_month.split('-');
  const startDate = new Date(parseInt(yearStr), parseInt(monthStr) - 1);
  const formattedStart = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-01`;

  const record = await prisma.rentPrepayment.create({
    data: {
      payerId: payer_id,
      months: parseInt(months),
      startMonth: formattedStart,
    },
    include: {
      payer: { select: { id: true, name: true } },
    },
  });

  const end = new Date(startDate);
  end.setMonth(end.getMonth() + record.months - 1);

  const monthNames = [];
  for (let i = 0; i < record.months; i++) {
    const d = new Date(startDate);
    d.setMonth(d.getMonth() + i);
    monthNames.push(d.toLocaleString('en-US', { month: 'long', year: 'numeric' }));
  }

  res.status(201).json({
    id: record.id,
    payer_id: record.payerId,
    payer_name: record.payer.name,
    months: record.months,
    start_month: record.startMonth,
    end_month: `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}`,
    covered_months: monthNames,
    created_at: record.createdAt.toISOString(),
  });
});

router.delete('/:id', adminOnly, async (req, res) => {
  try {
    await prisma.rentPrepayment.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch {
    res.status(404).json({ error: 'Rent record not found' });
  }
});

export default router;
