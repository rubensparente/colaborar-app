import { prisma } from '../../config/db';

export const FollowService = {
  async requestFollow(requesterId: string, targetId: string) {
    if (requesterId === targetId) throw new Error('Você não pode seguir a si mesmo.');
    const target = await prisma.user.findUnique({ where: { id: targetId } });
    if (!target || !target.active) throw new Error('Usuário não encontrado ou inativo.');

    const alreadyFollowing = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: requesterId, followingId: targetId } }
    });
    if (alreadyFollowing) return { status: 'ACCEPTED', following: true };

    const request = await prisma.followRequest.upsert({
      where: { requesterId_targetId: { requesterId, targetId } },
      update: { status: 'PENDING' },
      create: { requesterId, targetId, status: 'PENDING' },
      include: { target: { select: { id: true, name: true, avatarUrl: true } } }
    });
    return request;
  },

  async listIncoming(userId: string) {
    return prisma.followRequest.findMany({
      where: { targetId: userId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      include: { requester: { select: { id: true, name: true, email: true, avatarUrl: true, bio: true } } }
    });
  },

  async listOutgoing(userId: string) {
    return prisma.followRequest.findMany({
      where: { requesterId: userId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      include: { target: { select: { id: true, name: true, email: true, avatarUrl: true, bio: true } } }
    });
  },

  async accept(userId: string, requestId: string) {
    const request = await prisma.followRequest.findUnique({ where: { id: requestId } });
    if (!request || request.targetId !== userId) throw new Error('Solicitação não encontrada.');

    await prisma.$transaction([
      prisma.follow.upsert({
        where: { followerId_followingId: { followerId: request.requesterId, followingId: request.targetId } },
        update: {},
        create: { followerId: request.requesterId, followingId: request.targetId }
      }),
      prisma.followRequest.update({ where: { id: request.id }, data: { status: 'ACCEPTED' } })
    ]);
    return { accepted: true };
  },

  async reject(userId: string, requestId: string) {
    const request = await prisma.followRequest.findUnique({ where: { id: requestId } });
    if (!request || request.targetId !== userId) throw new Error('Solicitação não encontrada.');
    await prisma.followRequest.update({ where: { id: request.id }, data: { status: 'REJECTED' } });
    return { rejected: true };
  },

  async unfollow(userId: string, targetId: string) {
    await prisma.follow.deleteMany({ where: { followerId: userId, followingId: targetId } });
    await prisma.followRequest.deleteMany({ where: { requesterId: userId, targetId } });
    return { following: false };
  }
};
