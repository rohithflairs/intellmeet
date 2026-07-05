import type { TeamDoc } from '../models/Team';

function idOf(ref: unknown): string {
  if (ref && typeof ref === 'object' && '_id' in ref) return String((ref as { _id: unknown })._id);
  return String(ref);
}

export function isTeamMember(team: TeamDoc, userId: string): boolean {
  if (idOf(team.owner) === userId) return true;
  return team.members.some((m) => idOf(m) === userId);
}

export const teamPopulate = [
  { path: 'owner', select: 'name email avatarUrl' },
  { path: 'members', select: 'name email avatarUrl' },
];

export const taskPopulate = [{ path: 'assignee', select: 'name email avatarUrl' }];
