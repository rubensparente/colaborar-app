import { Router } from 'express';
import { ChatController } from './chat.controller';
import { auth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createGroupValidator, sendMessageValidator, addParticipantsValidator } from './chat.validator';

export const chatRoutes = Router();
chatRoutes.use(auth);
chatRoutes.get('/conversations', ChatController.list);
chatRoutes.post('/groups', validate(createGroupValidator), ChatController.createGroup);
chatRoutes.post('/direct/:targetId', ChatController.direct);
chatRoutes.post('/conversations/:conversationId/participants', validate(addParticipantsValidator), ChatController.addParticipants);
chatRoutes.get('/conversations/:conversationId/messages', ChatController.messages);
chatRoutes.post('/conversations/:conversationId/messages', validate(sendMessageValidator), ChatController.send);
