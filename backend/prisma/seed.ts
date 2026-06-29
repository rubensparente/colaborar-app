import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function ensurePost(content: string, authorId: string, visibility: string = 'PUBLIC', unitIds: string[] = []) {
  const exists = await prisma.post.findFirst({ where: { content, authorId } });
  if (exists) return exists;

  return prisma.post.create({
    data: {
      content,
      authorId,
      visibility,
      targetUnits: unitIds.length
        ? { create: unitIds.map((unitId) => ({ unitId })) }
        : undefined
    }
  });
}

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@social.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@social.com',
      passwordHash,
      role: 'ADMIN',
      bio: 'Administrador da plataforma'
    }
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@social.com' },
    update: {},
    create: {
      name: 'Usuário Teste',
      email: 'user@social.com',
      passwordHash,
      role: 'USER',
      bio: 'Perfil de demonstração'
    }
  });

  const rh = await prisma.unit.upsert({
    where: { name: 'RH' },
    update: {},
    create: { name: 'RH', description: 'Recursos Humanos' }
  });

  const operacoes = await prisma.unit.upsert({
    where: { name: 'Operações' },
    update: {},
    create: { name: 'Operações', description: 'Unidade Operacional' }
  });

  await prisma.userUnit.upsert({
    where: { userId_unitId: { userId: admin.id, unitId: rh.id } },
    update: {},
    create: { userId: admin.id, unitId: rh.id }
  });

  await prisma.userUnit.upsert({
    where: { userId_unitId: { userId: admin.id, unitId: operacoes.id } },
    update: {},
    create: { userId: admin.id, unitId: operacoes.id }
  });

  await prisma.userUnit.upsert({
    where: { userId_unitId: { userId: user.id, unitId: rh.id } },
    update: {},
    create: { userId: user.id, unitId: rh.id }
  });

  await ensurePost('Bem-vindo à rede social corporativa! Este é um post público.', admin.id, 'PUBLIC');
  await ensurePost('Comunicado interno exclusivo para RH.', admin.id, 'UNITS', [rh.id]);
  await ensurePost('Este é um post inicial para testar curtidas, comentários e compartilhamento.', user.id, 'PUBLIC');

  console.log('Seed executado com sucesso.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
