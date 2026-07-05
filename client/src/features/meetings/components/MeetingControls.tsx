import { Mic, MicOff, Video, VideoOff, MonitorUp, MessageSquare, Users, PhoneOff, Circle, Square, Captions } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ControlButtonProps {
  label: string;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}

function ControlButton({ label, onClick, active, danger, children }: ControlButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant={danger ? 'destructive' : active ? 'secondary' : 'outline'}
          className={cn('h-11 w-11 rounded-full', !active && !danger && 'bg-background')}
          onClick={onClick}
          aria-label={label}
          aria-pressed={active}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

interface MeetingControlsProps {
  micOn: boolean;
  camOn: boolean;
  screenSharing: boolean;
  recording: boolean;
  captionsOn: boolean;
  captionsSupported: boolean;
  isHost: boolean;
  chatOpen: boolean;
  participantsOpen: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onToggleScreen: () => void;
  onToggleRecord: () => void;
  onToggleCaptions: () => void;
  onToggleChat: () => void;
  onToggleParticipants: () => void;
  onLeave: () => void;
  onEnd: () => void;
}

export function MeetingControls(props: MeetingControlsProps) {
  return (
    <div className="flex items-center justify-center gap-2 border-t border-border bg-card px-3 py-3">
      <ControlButton label={props.micOn ? 'Mute' : 'Unmute'} onClick={props.onToggleMic} active={props.micOn}>
        {props.micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
      </ControlButton>
      <ControlButton
        label={props.camOn ? 'Turn camera off' : 'Turn camera on'}
        onClick={props.onToggleCam}
        active={props.camOn}
      >
        {props.camOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
      </ControlButton>
      <ControlButton
        label={props.screenSharing ? 'Stop sharing' : 'Share screen'}
        onClick={props.onToggleScreen}
        active={props.screenSharing}
      >
        <MonitorUp className="h-5 w-5" />
      </ControlButton>
      <ControlButton
        label={props.recording ? 'Stop recording' : 'Record my view'}
        onClick={props.onToggleRecord}
        active={props.recording}
        danger={props.recording}
      >
        {props.recording ? <Square className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
      </ControlButton>
      {props.captionsSupported && (
        <ControlButton
          label={props.captionsOn ? 'Turn off captions' : 'Live captions'}
          onClick={props.onToggleCaptions}
          active={props.captionsOn}
        >
          <Captions className="h-5 w-5" />
        </ControlButton>
      )}

      <div className="mx-1 h-8 w-px bg-border" />

      <ControlButton label="Participants" onClick={props.onToggleParticipants} active={props.participantsOpen}>
        <Users className="h-5 w-5" />
      </ControlButton>
      <ControlButton label="Chat" onClick={props.onToggleChat} active={props.chatOpen}>
        <MessageSquare className="h-5 w-5" />
      </ControlButton>

      <div className="mx-1 h-8 w-px bg-border" />

      {props.isHost ? (
        <Button variant="destructive" className="rounded-full" onClick={props.onEnd}>
          <PhoneOff className="h-4 w-4" /> End
        </Button>
      ) : (
        <Button variant="destructive" className="rounded-full" onClick={props.onLeave}>
          <PhoneOff className="h-4 w-4" /> Leave
        </Button>
      )}
    </div>
  );
}
