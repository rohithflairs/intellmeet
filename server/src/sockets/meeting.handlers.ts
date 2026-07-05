import type { Server, Socket } from 'socket.io';
import { Meeting } from '../models/Meeting';
import { Message } from '../models/Message';
import { Note } from '../models/Note';
import { isMember } from '../services/meeting.service';
import { logger } from '../config/logger';

const roomOf = (meetingId: string) => `meeting:${meetingId}`;

interface MediaState {
  micOn: boolean;
  camOn: boolean;
}

// Debounced persistence of shared notes, keyed by meeting id.
const noteFlush = new Map<string, NodeJS.Timeout>();

export function registerMeetingHandlers(io: Server, socket: Socket) {
  const user = socket.user;

  socket.on('meeting:join', async ({ meetingId }: { meetingId: string }) => {
    try {
      const meeting = await Meeting.findById(meetingId);
      if (!meeting || !isMember(meeting, user.id)) {
        socket.emit('meeting:error', { message: 'You are not part of this meeting' });
        return;
      }

      const room = roomOf(meetingId);
      socket.data.meetingId = meetingId;
      socket.data.user = user;
      socket.data.media = { micOn: true, camOn: true } satisfies MediaState;

      // Send the newcomer the list of existing peers (they will initiate offers).
      const peers = await io.in(room).fetchSockets();
      socket.emit('meeting:peers', {
        peers: peers.map((p) => ({ socketId: p.id, user: p.data.user, media: p.data.media })),
      });

      await socket.join(room);

      // Tell existing peers a newcomer arrived.
      socket.to(room).emit('meeting:peer-joined', {
        socketId: socket.id,
        user,
        media: socket.data.media,
      });
    } catch (err) {
      logger.error({ err }, 'meeting:join failed');
      socket.emit('meeting:error', { message: 'Could not join meeting' });
    }
  });

  // Relay WebRTC offer/answer/ICE to a specific peer.
  socket.on(
    'webrtc:signal',
    (payload: { to: string; description?: unknown; candidate?: unknown }) => {
      io.to(payload.to).emit('webrtc:signal', {
        from: socket.id,
        description: payload.description,
        candidate: payload.candidate,
      });
    },
  );

  // Broadcast local mic/cam state changes.
  socket.on('meeting:state', (media: MediaState) => {
    socket.data.media = media;
    const room = socket.data.meetingId && roomOf(socket.data.meetingId);
    if (room) socket.to(room).emit('meeting:peer-state', { socketId: socket.id, media });
  });

  // In-meeting chat.
  socket.on('chat:message', async ({ body }: { body: string }) => {
    const meetingId = socket.data.meetingId as string | undefined;
    if (!meetingId || !body?.trim()) return;
    const msg = await Message.create({ meeting: meetingId, author: user.id, body: body.trim().slice(0, 2000) });
    await msg.populate('author', 'name avatarUrl');
    io.to(roomOf(meetingId)).emit('chat:message', { message: msg.toJSON() });
  });

  socket.on('chat:typing', ({ isTyping }: { isTyping: boolean }) => {
    const meetingId = socket.data.meetingId as string | undefined;
    if (!meetingId) return;
    socket.to(roomOf(meetingId)).emit('chat:typing', {
      user: { id: user.id, name: user.name },
      isTyping,
    });
  });

  // Collaborative shared notes (broadcast live, persist debounced).
  socket.on('note:update', ({ content }: { content: string }) => {
    const meetingId = socket.data.meetingId as string | undefined;
    if (!meetingId) return;
    socket.to(roomOf(meetingId)).emit('note:update', { content, updatedBy: user.name });

    const existing = noteFlush.get(meetingId);
    if (existing) clearTimeout(existing);
    noteFlush.set(
      meetingId,
      setTimeout(() => {
        void Note.findOneAndUpdate(
          { meeting: meetingId },
          { content, updatedBy: user.id },
          { upsert: true },
        ).catch((err) => logger.error({ err }, 'note persist failed'));
        noteFlush.delete(meetingId);
      }, 1200),
    );
  });

  const leave = () => {
    const meetingId = socket.data.meetingId as string | undefined;
    if (meetingId) {
      socket.to(roomOf(meetingId)).emit('meeting:peer-left', { socketId: socket.id });
    }
  };

  socket.on('meeting:leave', () => {
    leave();
    const meetingId = socket.data.meetingId as string | undefined;
    if (meetingId) void socket.leave(roomOf(meetingId));
    socket.data.meetingId = undefined;
  });

  socket.on('disconnect', leave);
}
