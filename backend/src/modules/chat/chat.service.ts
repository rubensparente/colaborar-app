import { prisma } from '../../config/db';
import { sanitizeText } from '../../utils/sanitize';

async function assertParticipant(userId: string, conversationId: string) {
  const participant = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } }
  });
  if (!participant) throw new Error('Você não participa desta conversa.');
}

export const ChatService = {
  async createGroup(userId: string, title: string) {
    const creator = await prisma.user.findUnique({ where: { id: userId } });
    if (!creator || !creator.active) {
      throw new Error('Sessão expirada ou usuário inválido. Faça login novamente.');
    }

    return prisma.conversation.create({
      data: {
        title: sanitizeText(title),
        type: 'GROUP',
        createdById: userId,
        participants: { create: [{ userId }] }
      },
      include: { participants: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } } }
    });
  },

  async addParticipants(userId: string, conversationId: string, participantIds: string[]) {
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { participants: true }
    });
    if (!conversation) throw new Error('Conversa não encontrada.');
    await assertParticipant(userId, conversationId);
    if (conversation.type !== 'GROUP') throw new Error('Só é possível adicionar membros em grupos.');
    if (conversation.createdById !== userId) throw new Error('Apenas o criador do grupo pode adicionar membros.');

    const existingIds = new Set(conversation.participants.map((item) => item.userId));
    const uniqueCandidateIds = Array.from(new Set(participantIds)).filter((id) => !existingIds.has(id));

    const validUsers = await prisma.user.findMany({
      where: { id: { in: uniqueCandidateIds }, active: true },
      select: { id: true }
    });
    const idsToCreate = validUsers.map((user) => user.id);

    if (!idsToCreate.length) throw new Error('Nenhum usuário válido para adicionar ao grupo.');

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { participants: { create: idsToCreate.map((id) => ({ userId: id })) }, updatedAt: new Date() }
    });

    return prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        participants: { include: { user: { select: { id: true, name: true, avatarUrl: true, email: true } } } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1, include: { sender: { select: { id: true, name: true } } } }
      }
    });
  },

  async listConversations(userId: string) {
    return prisma.conversation.findMany({
      where: { participants: { some: { userId } } },
      orderBy: { updatedAt: 'desc' },
      include: {
        participants: { include: { user: { select: { id: true, name: true, avatarUrl: true, email: true } } } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1, include: { sender: { select: { id: true, name: true } } } }
      }
    });
  },

  async getMessages(userId: string, conversationId: string) {
    await assertParticipant(userId, conversationId);
    return prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      include: { sender: { select: { id: true, name: true, avatarUrl: true } } }
    });
  },

  async sendMessage(userId: string, conversationId: string, content: string) {
    await assertParticipant(userId, conversationId);
    const message = await prisma.message.create({
      data: { senderId: userId, conversationId, content: sanitizeText(content) },
      include: { sender: { select: { id: true, name: true, avatarUrl: true } } }
    });
    await prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
    return message;
  },

  async ensureDirectConversation(userId: string, targetId: string) {
    if (userId === targetId) throw new Error('Você não pode iniciar conversa consigo mesmo.');

    const [currentUser, targetUser] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { id: true, active: true } }),
      prisma.user.findUnique({ where: { id: targetId }, select: { id: true, active: true } })
    ]);

    if (!currentUser || !currentUser.active) {
      throw new Error('Sessão expirada ou usuário inválido. Faça login novamente.');
    }

    if (!targetUser || !targetUser.active) {
      throw new Error('Usuário de destino não encontrado ou inativo.');
    }

    const conversations = await prisma.conversation.findMany({
      where: {
        type: 'DIRECT',
        participants: { some: { userId } }
      },
      include: {
        participants: true
      }
    });

    const existing = conversations.find((conversation) => {
      const ids = conversation.participants.map((item) => item.userId).sort();
      return ids.length === 2 && ids[0] === [userId, targetId].sort()[0] && ids[1] === [userId, targetId].sort()[1];
    });

    if (existing) {
      return prisma.conversation.findUnique({
        where: { id: existing.id },
        include: {
          participants: { include: { user: { select: { id: true, name: true, avatarUrl: true, email: true } } } }
        }
      });
    }

    return prisma.conversation.create({
      data: {
        type: 'DIRECT',
        createdById: userId,
        participants: { create: [{ userId }, { userId: targetId }] }
      },
      include: { participants: { include: { user: { select: { id: true, name: true, avatarUrl: true, email: true } } } } }
    });
  }
};
