import { prisma } from '../../config/db';

export const UnitService = {
  async listActive() {
    return prisma.unit.findMany({ where: { active: true }, orderBy: { name: 'asc' } });
  }
};
