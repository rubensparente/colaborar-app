import bcrypt from 'bcryptjs';
import { prisma } from '../../config/db';
import { signToken } from '../../utils/jwt';
import { sanitizeText } from '../../utils/sanitize';
import { UnauthorizedError } from '../../utils/errors';

function publicUser(user: any) {
  const { passwordHash, ...safe } = user;
  return safe;
}

async function getViewerUnitIds(viewerId?: string) {
  if (!viewerId) return [] as string[];
  const memberships = await prisma.userUnit.findMany({ where: { userId: viewerId }, select: { unitId: true } });
  return memberships.map((item) => item.unitId);
}

export const AuthService = {
  async register(data: { name: string; email: string; password: string; unitId?: string }) {
    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) throw new Error('E-mail já cadastrado.');

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        name: sanitizeText(data.name),
        email: data.email.toLowerCase(),
        passwordHash,
        active: false,
        unitMemberships: data.unitId
          ? { create: [{ unitId: data.unitId }] }
          : undefined
      },
      include: { unitMemberships: { include: { unit: true } } }
    });

    return {
      pendingApproval: true,
      message: 'Cadastro realizado com sucesso. Seu acesso será liberado após aprovação do administrador.',
      user: publicUser(user)
    };
  },

  async login(data: { email: string; password: string }) {
    const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (!user) throw new Error('Credenciais inválidas.');
    if (!user.active) throw new Error('Seu cadastro está aguardando aprovação do administrador. Aguarde a liberação para acessar o sistema.');

    const ok = await bcrypt.compare(data.password, user.passwordHash);
    if (!ok) throw new Error('Credenciais inválidas.');

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    return { token, user: publicUser(user) };
  },

  async me(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: { select: { posts: true, followers: true, following: true } },
        unitMemberships: { include: { unit: true } }
      }
    });
    if (!user) throw new UnauthorizedError();
    return publicUser(user);
  },

  async updateProfile(userId: string, data: { name?: string; bio?: string; avatarUrl?: string; unitId?: string | null }) {
    if (Object.prototype.hasOwnProperty.call(data, 'unitId')) {
      await prisma.userUnit.deleteMany({ where: { userId } });
      if (data.unitId) {
        await prisma.userUnit.create({ data: { userId, unitId: data.unitId } });
      }
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name ? sanitizeText(data.name) : undefined,
        bio: data.bio ? sanitizeText(data.bio) : undefined,
        avatarUrl: data.avatarUrl
      },
      include: { unitMemberships: { include: { unit: true } } }
    });
    return publicUser(user);
  },

  async getProfile(profileId: string, viewerId?: string) {
    const viewerUnitIds = await getViewerUnitIds(viewerId);
    const user = await prisma.user.findUnique({
      where: { id: profileId },
      include: {
        _count: { select: { posts: true, followers: true, following: true } },
        unitMemberships: { include: { unit: true } }
      }
    });
    if (!user) throw new Error('Perfil não encontrado.');

    const postWhere: any = { authorId: profileId, hidden: false };
    if (profileId !== viewerId) {
      postWhere.OR = [
        { visibility: 'PUBLIC' },
        { visibility: 'UNITS', targetUnits: { some: { unitId: { in: viewerUnitIds.length ? viewerUnitIds : ['__none__'] } } } }
      ];
    }

    const posts = await prisma.post.findMany({
      where: postWhere,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { likes: true, comments: true } },
        targetUnits: { include: { unit: true } }
      }
    });

    const isFollowing = viewerId
      ? !!(await prisma.follow.findUnique({ where: { followerId_followingId: { followerId: viewerId, followingId: profileId } } }))
      : false;
    const followRequest = viewerId
      ? await prisma.followRequest.findUnique({ where: { requesterId_targetId: { requesterId: viewerId, targetId: profileId } } })
      : null;
    const receivedFollowRequest = viewerId
      ? await prisma.followRequest.findUnique({ where: { requesterId_targetId: { requesterId: profileId, targetId: viewerId } } })
      : null;

    return {
      ...publicUser(user),
      posts,
      isFollowing,
      followRequestStatus: followRequest?.status || null,
      receivedFollowRequestStatus: receivedFollowRequest?.status || null
    };
  }
};
