import { prisma } from '../../config/db';
import { sanitizeText } from '../../utils/sanitize';

async function getUserUnitIds(userId: string) {
  const memberships = await prisma.userUnit.findMany({ where: { userId }, select: { unitId: true } });
  return memberships.map((item) => item.unitId);
}

export const PostService = {
  async feed(userId: string) {
    const unitIds = await getUserUnitIds(userId);

    const posts = await prisma.post.findMany({
      where: {
        hidden: false,
        OR: [
          { visibility: 'PUBLIC' },
          { visibility: 'UNITS', targetUnits: { some: { unitId: { in: unitIds.length ? unitIds : ['__none__'] } } } }
        ]
      },
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        comments: { orderBy: { createdAt: 'asc' }, include: { user: { select: { id: true, name: true } } } },
        likes: { where: { userId } },
        _count: { select: { likes: true, comments: true } },
        targetUnits: { include: { unit: true } }
      }
    });
    return posts.map((post) => ({ ...post, likedByMe: post.likes.length > 0, likes: undefined }));
  },

  async create(userId: string, data: { content: string; mediaUrl?: string; mediaType?: string; visibility?: string; unitIds?: string[] }) {
    const visibility = data.visibility || 'PUBLIC';
    const unitIds = Array.from(new Set(data.unitIds || []));

    if (visibility === 'UNITS' && unitIds.length === 0) {
      throw new Error('Selecione ao menos uma unidade para direcionar a publicação.');
    }

    return prisma.post.create({
      data: {
        content: sanitizeText(data.content),
        mediaUrl: data.mediaUrl,
        mediaType: data.mediaType,
        visibility,
        authorId: userId,
        targetUnits: visibility === 'UNITS' ? { create: unitIds.map((unitId) => ({ unitId })) } : undefined
      },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { likes: true, comments: true } },
        targetUnits: { include: { unit: true } }
      }
    });
  },

  async update(userId: string, postId: string, data: { content: string; visibility?: string; unitIds?: string[] }, isAdmin = false) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new Error('Post não encontrado.');
    if (!isAdmin && post.authorId !== userId) throw new Error('Você não pode editar este post.');

    const visibility = data.visibility || 'PUBLIC';
    const unitIds = Array.from(new Set(data.unitIds || []));

    if (visibility === 'UNITS' && unitIds.length === 0) {
      throw new Error('Selecione ao menos uma unidade para direcionar a publicação.');
    }

    await prisma.$transaction([
      prisma.postUnit.deleteMany({ where: { postId } }),
      prisma.post.update({
        where: { id: postId },
        data: {
          content: sanitizeText(data.content),
          visibility,
          targetUnits: visibility === 'UNITS'
            ? { create: unitIds.map((unitId) => ({ unitId })) }
            : undefined
        }
      })
    ]);

    return prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        comments: { orderBy: { createdAt: 'asc' }, include: { user: { select: { id: true, name: true } } } },
        _count: { select: { likes: true, comments: true } },
        targetUnits: { include: { unit: true } }
      }
    });
  },

  async upload(file?: Express.Multer.File) {
    if (!file) throw new Error('Arquivo não enviado.');
    const isVideo = file.mimetype.startsWith('video/');
    const isImage = file.mimetype.startsWith('image/');
    if (!isVideo && !isImage) throw new Error('Envie apenas imagem ou vídeo.');
    return { mediaUrl: `/uploads/${file.filename}`, mediaType: isVideo ? 'video' : 'image' };
  },

  async comment(userId: string, postId: string, content: string) {
    return prisma.comment.create({
      data: { userId, postId, content: sanitizeText(content) },
      include: { user: { select: { id: true, name: true } } }
    });
  },

  async updateComment(userId: string, commentId: string, content: string, isAdmin = false) {
    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw new Error('Comentário não encontrado.');
    if (!isAdmin && comment.userId !== userId) throw new Error('Você não pode editar este comentário.');

    return prisma.comment.update({
      where: { id: commentId },
      data: { content: sanitizeText(content) },
      include: { user: { select: { id: true, name: true } } }
    });
  },

  async deleteComment(userId: string, commentId: string, isAdmin = false) {
    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw new Error('Comentário não encontrado.');
    if (!isAdmin && comment.userId !== userId) throw new Error('Você não pode excluir este comentário.');

    await prisma.comment.delete({ where: { id: commentId } });
    return { deleted: true };
  },

  async delete(userId: string, postId: string, isAdmin = false) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new Error('Post não encontrado.');
    if (!isAdmin && post.authorId !== userId) throw new Error('Você não pode excluir este post.');
    await prisma.post.delete({ where: { id: postId } });
    return { deleted: true };
  }
};
