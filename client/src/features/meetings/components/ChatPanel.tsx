import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { Send } from 'lucide-react';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { initials } from '@/lib/utils';
import { useAuth } from '@/store/auth';
import type { ChatMessage } from '@/types';
import { getMeetingMessages } from '../api';

interface ChatPanelProps {
  socket: Socket | null;
  meetingId: string;
}

export function ChatPanel({ socket, meetingId }: ChatPanelProps) {
  const currentUser = useAuth((s) => s.user);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [typers, setTypers] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    getMeetingMessages(meetingId).then(setMessages).catch(() => undefined);
  }, [meetingId]);

  useEffect(() => {
    if (!socket) return;
    const onMessage = ({ message }: { message: ChatMessage }) =>
      setMessages((prev) => [...prev, message]);
    const onTyping = ({ user, isTyping }: { user: { id: string; name: string }; isTyping: boolean }) =>
      setTypers((prev) =>
        isTyping ? [...new Set([...prev, user.name])] : prev.filter((n) => n !== user.name),
      );
    socket.on('chat:message', onMessage);
    socket.on('chat:typing', onTyping);
    return () => {
      socket.off('chat:message', onMessage);
      socket.off('chat:typing', onTyping);
    };
  }, [socket]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typers]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !socket) return;
    socket.emit('chat:message', { body });
    socket.emit('chat:typing', { isTyping: false });
    setDraft('');
  };

  const onType = (value: string) => {
    setDraft(value);
    if (!socket) return;
    socket.emit('chat:typing', { isTyping: true });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => socket.emit('chat:typing', { isTyping: false }), 1500);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">In-meeting chat</h3>
      </div>
      <ScrollArea className="flex-1" viewportRef={scrollRef}>
        <div className="space-y-3 p-4">
          {messages.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No messages yet. Say hello 👋
            </p>
          )}
          {messages.map((m) => {
            const mine = m.author.id === currentUser?.id;
            return (
              <div key={m.id} className="flex items-start gap-2">
                <Avatar className="h-7 w-7">
                  {m.author.avatarUrl && <AvatarImage src={m.author.avatarUrl} alt={m.author.name} />}
                  <AvatarFallback className="text-[10px]">{initials(m.author.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-medium">{mine ? 'You' : m.author.name}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {format(new Date(m.createdAt), 'HH:mm')}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm text-foreground/90">{m.body}</p>
                </div>
              </div>
            );
          })}
          {typers.length > 0 && (
            <p className="text-xs italic text-muted-foreground">
              {typers.join(', ')} {typers.length === 1 ? 'is' : 'are'} typing…
            </p>
          )}
        </div>
      </ScrollArea>
      <form onSubmit={send} className="flex items-center gap-2 border-t border-border p-3">
        <Input
          value={draft}
          onChange={(e) => onType(e.target.value)}
          placeholder="Type a message…"
          aria-label="Chat message"
        />
        <Button type="submit" size="icon" disabled={!draft.trim()} aria-label="Send message">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
