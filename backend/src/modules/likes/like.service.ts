import { prisma } from '../../config/db';

export const LikeService = {
  async toggle(userId: string, postId: string) {
    const exists = await prisma.like.findUnique({ where: { userId_postId: { userId, postId } } });
    if (exists) {
      await prisma.like.delete({ where: { id: exists.id } });
      return { liked: false };
    }
    await prisma.like.create({ data: { userId, postId } });
    return { liked: true };
  }
};
