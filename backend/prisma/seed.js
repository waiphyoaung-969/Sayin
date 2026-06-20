import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = [
    { id: 'u1', name: 'Wai Phyo Aung', password: 'admin123', role: 'admin' },
    { id: 'u2', name: 'Nyi Lynn Htwe', password: 'user123', role: 'user' },
    { id: 'u3', name: 'Arkar Min Thant Kyaw', password: 'user123', role: 'user' },
    { id: 'u4', name: 'Htet Oo Wai Yan', password: 'user123', role: 'user' },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: { name: user.name, password: user.password },
      create: user,
    });
  }

  console.log('Seed complete: 4 users with passwords');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
