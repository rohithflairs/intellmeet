import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';

export interface PeerUser {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
}
export interface MediaState {
  micOn: boolean;
  camOn: boolean;
}
export interface PeerState {
  socketId: string;
  user: PeerUser;
  media: MediaState;
  stream?: MediaStream;
}

const ICE_SERVERS: RTCIceServer[] = [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
];

interface UseCallArgs {
  socket: Socket | null;
  meetingId: string;
  enabled: boolean;
}

/**
 * Manages a WebRTC mesh call: local media, peer connections, and media controls.
 * Signaling is relayed through Socket.io. The newcomer initiates offers to all
 * existing peers, which avoids offer glare.
 */
export function useCall({ socket, meetingId, enabled }: UseCallArgs) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [peers, setPeers] = useState<Record<string, PeerState>>({});
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const pcs = useRef<Map<string, RTCPeerConnection>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);
  const cameraTrackRef = useRef<MediaStreamTrack | null>(null);

  const upsertPeer = useCallback((socketId: string, patch: Partial<PeerState>) => {
    setPeers((prev) => ({
      ...prev,
      [socketId]: { ...prev[socketId], socketId, ...patch } as PeerState,
    }));
  }, []);

  const removePeer = useCallback((socketId: string) => {
    pcs.current.get(socketId)?.close();
    pcs.current.delete(socketId);
    setPeers((prev) => {
      const next = { ...prev };
      delete next[socketId];
      return next;
    });
  }, []);

  const createPeerConnection = useCallback(
    (socketId: string, user: PeerUser, media: MediaState) => {
      if (pcs.current.has(socketId)) return pcs.current.get(socketId)!;
      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

      localStreamRef.current?.getTracks().forEach((t) => pc.addTrack(t, localStreamRef.current!));

      pc.onicecandidate = (e) => {
        if (e.candidate) socket?.emit('webrtc:signal', { to: socketId, candidate: e.candidate });
      };
      pc.ontrack = (e) => upsertPeer(socketId, { stream: e.streams[0] });
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed') removePeer(socketId);
      };

      pcs.current.set(socketId, pc);
      upsertPeer(socketId, { user, media });
      return pc;
    },
    [socket, upsertPeer, removePeer],
  );

  // ── Acquire local media once enabled ──────────────────────────────
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    (async () => {
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      } catch {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (!cancelled) setCamOn(false);
        } catch {
          if (!cancelled) {
            setMediaError('Camera/microphone unavailable — you can still view and chat.');
            setCamOn(false);
            setMicOn(false);
          }
        }
      }
      if (cancelled) {
        stream?.getTracks().forEach((t) => t.stop());
        return;
      }
      if (stream) {
        localStreamRef.current = stream;
        cameraTrackRef.current = stream.getVideoTracks()[0] ?? null;
        setLocalStream(stream);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  // ── Signaling + mesh lifecycle ────────────────────────────────────
  useEffect(() => {
    if (!enabled || !socket || !localStream) return;
    const connections = pcs.current; // stable Map identity for cleanup

    const onPeers = ({ peers: existing }: { peers: PeerState[] }) => {
      existing.forEach(async (p) => {
        const pc = createPeerConnection(p.socketId, p.user, p.media);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('webrtc:signal', { to: p.socketId, description: pc.localDescription });
      });
    };

    const onPeerJoined = ({ socketId, user, media }: PeerState) => {
      createPeerConnection(socketId, user, media); // wait for their offer
    };

    const onSignal = async ({
      from,
      description,
      candidate,
    }: {
      from: string;
      description?: RTCSessionDescriptionInit;
      candidate?: RTCIceCandidateInit;
    }) => {
      let pc = pcs.current.get(from);
      if (!pc) pc = createPeerConnection(from, { id: from, name: 'Guest' }, { micOn: true, camOn: true });
      try {
        if (description) {
          await pc.setRemoteDescription(new RTCSessionDescription(description));
          if (description.type === 'offer') {
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit('webrtc:signal', { to: from, description: pc.localDescription });
          }
        } else if (candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch {
        /* ignore transient signaling races */
      }
    };

    const onPeerState = ({ socketId, media }: { socketId: string; media: MediaState }) =>
      upsertPeer(socketId, { media });

    const onPeerLeft = ({ socketId }: { socketId: string }) => removePeer(socketId);

    socket.on('meeting:peers', onPeers);
    socket.on('meeting:peer-joined', onPeerJoined);
    socket.on('webrtc:signal', onSignal);
    socket.on('meeting:peer-state', onPeerState);
    socket.on('meeting:peer-left', onPeerLeft);

    socket.emit('meeting:join', { meetingId });

    return () => {
      socket.off('meeting:peers', onPeers);
      socket.off('meeting:peer-joined', onPeerJoined);
      socket.off('webrtc:signal', onSignal);
      socket.off('meeting:peer-state', onPeerState);
      socket.off('meeting:peer-left', onPeerLeft);
      socket.emit('meeting:leave');
      connections.forEach((pc) => pc.close());
      connections.clear();
      setPeers({});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, socket, localStream, meetingId]);

  // Stop media tracks on unmount.
  useEffect(() => {
    return () => {
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const broadcastState = useCallback(
    (next: MediaState) => socket?.emit('meeting:state', next),
    [socket],
  );

  const toggleMic = useCallback(() => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMicOn(track.enabled);
    broadcastState({ micOn: track.enabled, camOn });
  }, [broadcastState, camOn]);

  const toggleCam = useCallback(() => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setCamOn(track.enabled);
    broadcastState({ micOn, camOn: track.enabled });
  }, [broadcastState, micOn]);

  const replaceVideoTrackEverywhere = useCallback((track: MediaStreamTrack | null) => {
    pcs.current.forEach((pc) => {
      const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
      if (sender && track) void sender.replaceTrack(track);
    });
  }, []);

  const toggleScreenShare = useCallback(async () => {
    if (!localStreamRef.current) return;
    if (!screenSharing) {
      try {
        const display = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = display.getVideoTracks()[0];
        replaceVideoTrackEverywhere(screenTrack);
        // Swap into local stream for self-preview.
        const old = localStreamRef.current.getVideoTracks()[0];
        if (old) localStreamRef.current.removeTrack(old);
        localStreamRef.current.addTrack(screenTrack);
        setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
        setScreenSharing(true);
        screenTrack.onended = () => void stopScreenShare();
      } catch {
        /* user cancelled the picker */
      }
    } else {
      await stopScreenShare();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenSharing, replaceVideoTrackEverywhere]);

  const stopScreenShare = useCallback(async () => {
    if (!localStreamRef.current) return;
    const camTrack = cameraTrackRef.current;
    const current = localStreamRef.current.getVideoTracks()[0];
    if (current && current !== camTrack) {
      current.stop();
      localStreamRef.current.removeTrack(current);
    }
    if (camTrack) {
      localStreamRef.current.addTrack(camTrack);
      replaceVideoTrackEverywhere(camTrack);
    }
    setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
    setScreenSharing(false);
  }, [replaceVideoTrackEverywhere]);

  return {
    localStream,
    peers: Object.values(peers),
    micOn,
    camOn,
    screenSharing,
    mediaError,
    toggleMic,
    toggleCam,
    toggleScreenShare,
  };
}
