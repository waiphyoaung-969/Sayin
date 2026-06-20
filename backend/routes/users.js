import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { adminOnly } from '../middleware/adminOnly.js';

const router = Router();

router.get('/', async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, role: true, qrImage: true, createdAt: true },
    orderBy: { name: 'asc' },
  });
  res.json(users);
});

router.put('/:id/role', adminOnly, async (req, res) => {
  const { role } = req.body;
  if (!role || !['admin', 'user'].includes(role)) {
    return res.status(400).json({ error: 'Role must be "admin" or "user"' });
  }

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { role },
    select: { id: true, name: true, role: true, createdAt: true },
  });

  res.json(user);
});

router.put('/:id/password', adminOnly, async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 3) {
    return res.status(400).json({ error: 'Password must be at least 3 characters' });
  }

  await prisma.user.update({
    where: { id: req.params.id },
    data: { password },
  });

  res.json({ success: true });
});

router.put('/:id/qr', adminOnly, async (req, res) => {
  const { qrImage } = req.body;
  if (!qrImage) {
    return res.status(400).json({ error: 'qrImage (base64 data URL) required' });
  }
  if (!qrImage.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Must be a data:image/... base64 string' });
  }

  await prisma.user.update({
    where: { id: req.params.id },
    data: { qrImage },
  });

  res.json({ success: true });
});

export default router;
