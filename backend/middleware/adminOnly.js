import prisma from '../lib/prisma.js';

export async function adminOnly(req, res, next) {
  const userId = req.headers['x-user-id'];
  if (!userId) {
    return res.status(401).json({ error: 'User ID required in x-user-id header' });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access only' });
  }

  next();
}
