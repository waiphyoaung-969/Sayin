import { Router } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { name, password: pwd } = req.body;

  if (!name || !pwd) {
    return res.status(400).json({ error: 'Name and password required' });
  }

  const user = await prisma.user.findFirst({
    where: { name, password: pwd },
    select: { id: true, name: true, role: true, createdAt: true },
  });

  if (!user) {
    return res.status(401).json({ error: 'Invalid name or password' });
  }

  res.json(user);
});

export default router;
