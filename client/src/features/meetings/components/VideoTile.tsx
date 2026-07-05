import { useEffect, useRef } from 'react';
import { MicOff, VideoOff } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn, initials } from '@/lib/utils';

interface VideoTileProps {
  stream?: MediaStream | null;
  name: string;
  avatarUrl?: string;
  muted?: boolean; // mute the <video> element (always true for self)
  micOn: boolean;
  camOn: boolean;
  isSelf?: boolean;
  isScreen?: boolean;
}

export function VideoTile({
  stream,
  name,
  avatarUrl,
  muted,
  micOn,
  camOn,
  isSelf,
  isScreen,
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const showVideo = camOn && stream;

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-secondary">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        className={cn(
          'h-full w-full object-cover',
          isScreen && 'object-contain bg-black',
          isSelf && !isScreen && '-scale-x-100', // mirror self camera
          !showVideo && 'hidden',
        )}
      />
      {!showVideo && (
        <div className="flex h-full w-full items-center justify-center">
          <Avatar className="h-16 w-16">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
            <AvatarFallback className="text-xl">{initials(name)}</AvatarFallback>
          </Avatar>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/60 to-transparent px-3 py-2">
        <span className="truncate text-sm font-medium text-white">
          {name}
          {isSelf && ' (You)'}
        </span>
        <div className="flex items-center gap-1.5">
          {!micOn && <MicOff className="h-4 w-4 text-red-400" />}
          {!camOn && <VideoOff className="h-4 w-4 text-red-400" />}
        </div>
      </div>
    </div>
  );
}
