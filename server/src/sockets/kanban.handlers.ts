import type { Server, Socket } from 'socket.io';
import { Team } from '../models/Team';
import { isTeamMember } from '../services/team.service';
import { getIo } from './index';

const roomOf = (teamId: string) => `team:${teamId}`;

/** Broadcast a Kanban change to everyone viewing a team board. */
export function emitToTeam(teamId: string, event: string, payload: unknown) {
  try {
    getIo().to(roomOf(teamId)).emit(event, payload);
  } catch {
    /* io not ready — ignore */
  }
}

export function registerKanbanHandlers(_io: Server, socket: Socket) {
  socket.on('kanban:join', async ({ teamId }: { teamId: string }) => {
    const team = await Team.findById(teamId);
    if (!team || !isTeamMember(team, socket.user.id)) return;
    await socket.join(roomOf(teamId));
  });

  socket.on('kanban:leave', ({ teamId }: { teamId: string }) => {
    void socket.leave(roomOf(teamId));
  });
}
