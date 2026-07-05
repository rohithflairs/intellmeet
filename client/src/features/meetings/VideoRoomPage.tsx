import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Socket } from 'socket.io-client';
import { Copy, Loader2, Wifi } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { createSocket } from '@/lib/socket';
import { useAuth } from '@/store/auth';
import type { Meeting } from '@/types';
import { joinMeeting, endMeeting } from './api';
import { apiErrorMessage } from '@/lib/api';
import { useCall } from './useCall';
import { useSpeechCaptions } from './useSpeechCaptions';
import { generateSummary } from '@/features/post-meeting/api';
import { VideoTile } from './components/VideoTile';
import { MeetingControls } from './components/MeetingControls';
import { ParticipantList } from './components/ParticipantList';
import { ChatPanel } from './components/ChatPanel';
import { NotesPanel } from './components/NotesPanel';

type Phase = 'joining' | 'in-call' | 'error';

export function VideoRoomPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);

  const [phase, setPhase] = useState<Phase>('joining');
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState<'none' | 'participants' | 'chat' | 'notes'>('none');
  const [recording, setRecording] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  // Join via REST (idempotent) then open the socket.
  useEffect(() => {
    let active = true;
    joinMeeting(id)
      .then((m) => {
        if (!active) return;
        setMeeting(m);
        const s = createSocket();
        socketRef.current = s;
        setSocket(s);
        setPhase('in-call');
      })
      .catch((err) => {
        if (!active) return;
        setError(apiErrorMessage(err, 'Could not join meeting'));
        setPhase('error');
      });
    return () => {
      active = false;
      socketRef.current?.disconnect();
    };
  }, [id]);

  const isHost = !!user && meeting?.host.id === user.id;

  const call = useCall({ socket, meetingId: id, enabled: phase === 'in-call' });
  const captions = useSpeechCaptions();

  useEffect(() => {
    if (call.mediaError) toast.warning(call.mediaError);
  }, [call.mediaError]);

  const tileCount = call.peers.length + 1;
  const gridCols = useMemo(() => {
    if (tileCount <= 1) return 'grid-cols-1';
    if (tileCount <= 4) return 'grid-cols-1 sm:grid-cols-2';
    if (tileCount <= 9) return 'grid-cols-2 lg:grid-cols-3';
    return 'grid-cols-2 lg:grid-cols-4';
  }, [tileCount]);

  const copyCode = () => {
    if (!meeting) return;
    navigator.clipboard.writeText(meeting.code).then(() => toast.success('Meeting code copied'));
  };

  const leave = () => {
    socketRef.current?.disconnect();
    navigate('/app/meetings');
  };

  const end = async () => {
    try {
      captions.stop();
      await endMeeting(id);
      toast.success('Meeting ended — generating AI summary…');
      // Generate the summary from captured captions (falls back to chat + notes server-side).
      try {
        await generateSummary(id, captions.transcriptRef.current);
      } catch {
        /* summary can be generated later from the history page */
      }
      socketRef.current?.disconnect();
      navigate(`/app/history/${id}`);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not end meeting'));
    }
  };

  const toggleRecord = () => {
    if (recording) {
      recorderRef.current?.stop();
      return;
    }
    if (!call.localStream) {
      toast.error('No local media to record');
      return;
    }
    try {
      const recorder = new MediaRecorder(call.localStream, { mimeType: 'video/webm' });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `intellmeet-${meeting?.code ?? id}-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setRecording(false);
        toast.success('Recording saved to your downloads');
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      toast.info('Recording your view…');
    } catch {
      toast.error('Recording is not supported in this browser');
    }
  };

  if (phase === 'joining') {
    return (
      <div className="grid h-screen place-items-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Joining meeting…</p>
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="grid h-screen place-items-center bg-background px-4">
        <div className="text-center">
          <h1 className="text-lg font-semibold">Unable to join</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button className="mt-4" onClick={() => navigate('/app/meetings')}>
            Back to meetings
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold">{meeting?.title}</h1>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <button onClick={copyCode} className="inline-flex items-center gap-1 hover:text-foreground">
              {meeting?.code} <Copy className="h-3 w-3" />
            </button>
          </div>
        </div>
        <Badge variant="success" className="ml-auto gap-1">
          <Wifi className="h-3 w-3" /> Live
        </Badge>
      </header>

      {/* Body */}
      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-y-auto p-4">
          <div className={cn('grid gap-3', gridCols)}>
            <VideoTile
              stream={call.localStream}
              name={user?.name ?? 'You'}
              avatarUrl={user?.avatarUrl}
              muted
              isSelf
              isScreen={call.screenSharing}
              micOn={call.micOn}
              camOn={call.camOn}
            />
            {call.peers.map((p) => (
              <VideoTile
                key={p.socketId}
                stream={p.stream}
                name={p.user?.name ?? 'Guest'}
                avatarUrl={p.user?.avatarUrl}
                micOn={p.media?.micOn ?? true}
                camOn={p.media?.camOn ?? true}
              />
            ))}
          </div>

          {/* Live captions overlay */}
          {captions.listening && (
            <div className="pointer-events-none sticky bottom-2 mt-3 flex justify-center">
              <div className="max-w-2xl rounded-lg bg-black/75 px-4 py-2 text-center text-sm text-white">
                <span className="mr-2 rounded bg-primary/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase">
                  Live CC
                </span>
                {captions.interim || 'Listening…'}
              </div>
            </div>
          )}
        </main>

        {/* Side panel */}
        {panel !== 'none' && (
          <aside className="hidden w-80 shrink-0 border-l border-border bg-card md:flex md:flex-col">
            <Tabs value={panel} onValueChange={(v) => setPanel(v as typeof panel)} className="flex h-full flex-col">
              <div className="border-b border-border p-2">
                <TabsList className="w-full">
                  <TabsTrigger value="participants" className="flex-1">
                    People
                  </TabsTrigger>
                  <TabsTrigger value="chat" className="flex-1">
                    Chat
                  </TabsTrigger>
                  <TabsTrigger value="notes" className="flex-1">
                    Notes
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="participants" className="m-0 min-h-0 flex-1">
                <ParticipantList
                  self={{ name: user?.name ?? 'You', avatarUrl: user?.avatarUrl, micOn: call.micOn, camOn: call.camOn }}
                  peers={call.peers}
                />
              </TabsContent>
              <TabsContent value="chat" className="m-0 min-h-0 flex-1">
                <ChatPanel socket={socket} meetingId={id} />
              </TabsContent>
              <TabsContent value="notes" className="m-0 min-h-0 flex-1">
                <NotesPanel socket={socket} meetingId={id} />
              </TabsContent>
            </Tabs>
          </aside>
        )}
      </div>

      {/* Controls */}
      <MeetingControls
        micOn={call.micOn}
        camOn={call.camOn}
        screenSharing={call.screenSharing}
        recording={recording}
        captionsOn={captions.listening}
        captionsSupported={captions.supported}
        isHost={isHost}
        chatOpen={panel === 'chat'}
        participantsOpen={panel === 'participants'}
        onToggleMic={call.toggleMic}
        onToggleCam={call.toggleCam}
        onToggleScreen={call.toggleScreenShare}
        onToggleRecord={toggleRecord}
        onToggleCaptions={captions.toggle}
        onToggleChat={() => setPanel((p) => (p === 'chat' ? 'none' : 'chat'))}
        onToggleParticipants={() => setPanel((p) => (p === 'participants' ? 'none' : 'participants'))}
        onLeave={leave}
        onEnd={end}
      />
    </div>
  );
}
