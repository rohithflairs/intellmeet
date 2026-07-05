import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { NotebookPen } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { getMeetingNote } from '../api';

interface NotesPanelProps {
  socket: Socket | null;
  meetingId: string;
}

/** Collaborative shared notes — synced live via Socket.io. */
export function NotesPanel({ socket, meetingId }: NotesPanelProps) {
  const [content, setContent] = useState('');
  const [editedBy, setEditedBy] = useState<string | null>(null);
  const emitTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    getMeetingNote(meetingId)
      .then((n) => setContent(n.content))
      .catch(() => undefined);
  }, [meetingId]);

  useEffect(() => {
    if (!socket) return;
    const onUpdate = ({ content: c, updatedBy }: { content: string; updatedBy: string }) => {
      setContent(c);
      setEditedBy(updatedBy);
    };
    socket.on('note:update', onUpdate);
    return () => {
      socket.off('note:update', onUpdate);
    };
  }, [socket]);

  const onChange = (value: string) => {
    setContent(value);
    setEditedBy(null);
    if (!socket) return;
    clearTimeout(emitTimeout.current);
    emitTimeout.current = setTimeout(() => socket.emit('note:update', { content: value }), 250);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <NotebookPen className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">Shared notes</h3>
        {editedBy && <span className="ml-auto text-xs text-muted-foreground">edited by {editedBy}</span>}
      </div>
      <Textarea
        value={content}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Take collaborative notes… everyone in the meeting sees these live."
        className="min-h-0 flex-1 resize-none rounded-none border-0 focus-visible:ring-0"
      />
    </div>
  );
}
