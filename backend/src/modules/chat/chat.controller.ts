import { Request, Response } from 'express';
import { ChatService } from './chat.service';

export const ChatController = {
  async createGroup(req: Request, res: Response) {
    res.status(201).json(await ChatService.createGroup(req.user!.id, req.body.title));
  },
  async addParticipants(req: Request, res: Response) {
    res.json(await ChatService.addParticipants(req.user!.id, req.params.conversationId, req.body.participantIds));
  },
  async direct(req: Request, res: Response) {
    res.status(201).json(await ChatService.ensureDirectConversation(req.user!.id, req.params.targetId));
  },
  async list(req: Request, res: Response) {
    res.json(await ChatService.listConversations(req.user!.id));
  },
  async messages(req: Request, res: Response) {
    res.json(await ChatService.getMessages(req.user!.id, req.params.conversationId));
  },
  async send(req: Request, res: Response) {
    res.status(201).json(await ChatService.sendMessage(req.user!.id, req.params.conversationId, req.body.content));
  }
};
