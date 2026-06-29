import { prisma } from '../../config/db';

function publicUser(user: any) {
  const { passwordHash, ...safe } = user;
  return safe;
}

export const UserService = {
  async search(viewerId: string, q: string) {
    const users = await prisma.user.findMany({
      where: {
        active: true,
        id: { not: viewerId },
        OR: [
          { name: { contains: q } },
          { email: { contains: q } }
        ]
      },
      take: 20,
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        email: true,
        bio: true,
        avatarUrl: true,
        role: true,
        unitMemberships: { include: { unit: true } }
      }
    });

    const enriched = await Promise.all(users.map(async (user) => {
      const [follow, sentRequest, receivedRequest] = await Promise.all([
        prisma.follow.findUnique({ where: { followerId_followingId: { followerId: viewerId, followingId: user.id } } }),
        prisma.followRequest.findUnique({ where: { requesterId_targetId: { requesterId: viewerId, targetId: user.id } } }),
        prisma.followRequest.findUnique({ where: { requesterId_targetId: { requesterId: user.id, targetId: viewerId } } })
      ]);

      return {
        ...user,
        isFollowing: !!follow,
        sentRequestStatus: sentRequest?.status || null,
        receivedRequestStatus: receivedRequest?.status || null
      };
    }));

    return enriched.map(publicUser);
  }
};
