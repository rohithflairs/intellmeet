import { Mic, MicOff, Video, VideoOff } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { initials } from '@/lib/utils';
import type { PeerState } from '../useCall';

interface SelfInfo {
  name: string;
  avatarUrl?: string;
  micOn: boolean;
  camOn: boolean;
}

interface ParticipantListProps {
  self: SelfInfo;
  peers: PeerState[];
}

function Row({
  name,
  avatarUrl,
  micOn,
  camOn,
  tag,
}: {
  name: string;
  avatarUrl?: string;
  micOn: boolean;
  camOn: boolean;
  tag?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-accent">
      <Avatar className="h-8 w-8">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
        <AvatarFallback className="text-xs">{initials(name)}</AvatarFallback>
      </Avatar>
      <span className="flex-1 truncate text-sm">
        {name}
        {tag && <span className="ml-1.5 text-xs text-muted-foreground">({tag})</span>}
      </span>
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 text-destructive" />}
        {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4 text-destructive" />}
      </div>
    </div>
  );
}

export function ParticipantList({ self, peers }: ParticipantListProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">Participants</h3>
        <Badge variant="secondary">{peers.length + 1}</Badge>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2">
          <Row name={self.name} avatarUrl={self.avatarUrl} micOn={self.micOn} camOn={self.camOn} tag="You" />
          {peers.map((p) => (
            <Row
              key={p.socketId}
              name={p.user?.name ?? 'Guest'}
              avatarUrl={p.user?.avatarUrl}
              micOn={p.media?.micOn ?? true}
              camOn={p.media?.camOn ?? true}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
