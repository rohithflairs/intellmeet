import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createMeeting,
  deleteMeeting,
  endMeeting,
  getMeeting,
  getMeetingByCode,
  getMessages,
  getNote,
  joinMeeting,
  listMeetings,
} from '../controllers/meeting.controller';
import { createMeetingSchema } from '../validators/meeting.validators';
import { generateSummary, getSummary, toggleActionItem } from '../controllers/ai.controller';

const router = Router();

router.use(requireAuth); // all meeting routes require authentication

router.post('/', validate(createMeetingSchema), createMeeting);
router.get('/', listMeetings);
router.get('/code/:code', getMeetingByCode);
router.get('/:id', getMeeting);
router.post('/:id/join', joinMeeting);
router.post('/:id/end', endMeeting);
router.delete('/:id', deleteMeeting);
router.get('/:id/messages', getMessages);
router.get('/:id/note', getNote);

// AI meeting intelligence (F03)
router.post('/:id/summary', generateSummary);
router.get('/:id/summary', getSummary);
router.patch('/:id/summary/action-items/:itemId', toggleActionItem);

export default router;
