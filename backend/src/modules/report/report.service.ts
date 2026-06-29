import { prisma } from '../../config/db';
import { sanitizeText } from '../../utils/sanitize';
import { audit } from '../../logs/audit.service';

export const ReportService = {
  async create(reporterId: string, postId: string, reason: string) {
    return prisma.report.create({ data: { reporterId, postId, reason: sanitizeText(reason) } });
  },
  async list() {
    return prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        post: { include: { author: { select: { id: true, name: true, email: true } } } }
      }
    });
  },
  async update(id: string, status: 'PENDING' | 'REVIEWED' | 'DISMISSED' | 'REMOVED', adminId?: string) {
    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) throw new Error('Denúncia não encontrada.');

    if (status === 'REMOVED') {
      const [updatedReport] = await prisma.$transaction([
        prisma.report.update({ where: { id }, data: { status } }),
        prisma.post.update({ where: { id: report.postId }, data: { hidden: true } })
      ]);

      if (adminId) {
        await audit('HIDE_REPORTED_POST', 'Post', adminId, report.postId, {
          reportId: id,
          status,
          reason: report.reason
        });
      }

      return updatedReport;
    }

    const updatedReport = await prisma.report.update({ where: { id }, data: { status } });

    if (adminId) {
      await audit('UPDATE_REPORT_STATUS', 'Report', adminId, id, { status, postId: report.postId });
    }

    return updatedReport;
  }
};
