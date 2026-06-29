import { prisma } from '../../config/db';
import { audit } from '../../logs/audit.service';
import { sanitizeText } from '../../utils/sanitize';

export const AdminService = {
  async dashboard() {
    const [users, posts, comments, reports, likes, units, pendingUsers] = await Promise.all([
      prisma.user.count(),
      prisma.post.count(),
      prisma.comment.count(),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.like.count(),
      prisma.unit.count(),
      prisma.user.count({ where: { active: false } })
    ]);
    return { users, posts, comments, pendingReports: reports, likes, units, pendingUsers };
  },
  async users() {
    return prisma.user.findMany({
      orderBy: [{ active: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
        unitMemberships: { include: { unit: true } },
        _count: { select: { posts: true, followers: true } }
      }
    });
  },
  async updateUser(adminId: string, id: string, data: { active?: boolean; role?: 'USER' | 'ADMIN' }) {
    const user = await prisma.user.update({
      where: { id },
      data: { active: data.active, role: data.role },
      select: { id: true, name: true, email: true, role: true, active: true }
    });
    await audit('UPDATE_USER', 'User', adminId, id, data);
    return user;
  },
  async logs() {
    return prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, name: true, email: true } } }, take: 100 });
  },
  async listUnits() {
    return prisma.unit.findMany({ orderBy: { name: 'asc' } });
  },
  async createUnit(adminId: string, data: { name: string; description?: string }) {
    const unit = await prisma.unit.create({
      data: { name: sanitizeText(data.name), description: data.description ? sanitizeText(data.description) : null }
    });
    await audit('CREATE_UNIT', 'Unit', adminId, unit.id, data);
    return unit;
  },
  async updateUnit(adminId: string, id: string, data: { name?: string; description?: string; active?: boolean }) {
    const unit = await prisma.unit.update({
      where: { id },
      data: {
        name: data.name ? sanitizeText(data.name) : undefined,
        description: typeof data.description === 'string' ? sanitizeText(data.description) : undefined,
        active: data.active
      }
    });
    await audit('UPDATE_UNIT', 'Unit', adminId, id, data);
    return unit;
  },
  async getUserUnits(userId: string) {
    return prisma.userUnit.findMany({ where: { userId }, include: { unit: true }, orderBy: { createdAt: 'asc' } });
  },
  async updateUserUnits(adminId: string, userId: string, unitIds: string[]) {
    await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const uniqueIds = Array.from(new Set(unitIds));
    await prisma.$transaction([
      prisma.userUnit.deleteMany({ where: { userId } }),
      ...uniqueIds.map((unitId) => prisma.userUnit.create({ data: { userId, unitId } }))
    ]);
    await audit('UPDATE_USER_UNITS', 'User', adminId, userId, { unitIds: uniqueIds });
    return this.getUserUnits(userId);
  }
};
