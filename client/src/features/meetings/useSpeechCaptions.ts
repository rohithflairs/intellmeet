import { useCallback, useEffect, useRef, useState } from 'react';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Live transcription via the browser Web Speech API (free, no server/API key).
 * Accumulates a final transcript for post-meeting AI summarization.
 * Supported in Chromium-based browsers; degrades gracefully elsewhere.
 */
export function useSpeechCaptions() {
  const SR: any =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
      : undefined;
  const supported = !!SR;

  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const transcriptRef = useRef('');
  const recognitionRef = useRef<any>(null);
  const activeRef = useRef(false);

  const start = useCallback(() => {
    if (!supported || activeRef.current) return;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.onresult = (e: any) => {
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (result.isFinal) transcriptRef.current += result[0].transcript.trim() + '. ';
        else interimText += result[0].transcript;
      }
      setInterim(interimText);
    };
    // Auto-restart while the user keeps captions on (recognition stops on silence).
    rec.onend = () => {
      if (activeRef.current) {
        try {
          rec.start();
        } catch {
          /* already started */
        }
      }
    };
    rec.onerror = () => undefined;
    try {
      rec.start();
      recognitionRef.current = rec;
      activeRef.current = true;
      setListening(true);
    } catch {
      /* ignore */
    }
  }, [SR, supported]);

  const stop = useCallback(() => {
    activeRef.current = false;
    setListening(false);
    setInterim('');
    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }
    recognitionRef.current = null;
  }, []);

  const toggle = useCallback(() => (listening ? stop() : start()), [listening, start, stop]);

  useEffect(() => () => stop(), [stop]);

  return { supported, listening, interim, transcriptRef, start, stop, toggle };
}
