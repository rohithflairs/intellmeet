import { env } from '../config/env';
import { logger } from '../config/logger';

export interface RawActionItem {
  text: string;
  assignee: string;
}
export interface Intelligence {
  summary: string;
  keyPoints: string[];
  actionItems: RawActionItem[];
  provider: 'openai' | 'local';
}

const STOPWORDS = new Set(
  ('a an and are as at be by for from has have i in is it its of on that the to was were will with we you they he she our your their this these those but or not can just really actually going gonna like okay yeah um uh so if then than about into over more most some any all what which who when where how do does did done get got make made need want said says say also').split(
    ' ',
  ),
);

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);
}

/** Extractive summary + key points + action items — deterministic, no external calls. */
export function localSummarize(text: string, participantNames: string[]): Intelligence {
  const sentences = splitSentences(text);

  if (sentences.length === 0) {
    return {
      summary: 'No transcript content was captured for this meeting.',
      keyPoints: [],
      actionItems: [],
      provider: 'local',
    };
  }

  // Word frequency (excluding stopwords) for sentence scoring.
  const freq = new Map<string, number>();
  for (const w of text.toLowerCase().match(/\b[a-z][a-z'-]+\b/g) ?? []) {
    if (STOPWORDS.has(w) || w.length < 3) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }

  const scored = sentences.map((s, idx) => {
    const words = s.toLowerCase().match(/\b[a-z][a-z'-]+\b/g) ?? [];
    let score = words.reduce((acc, w) => acc + (freq.get(w) ?? 0), 0) / Math.max(1, words.length);
    if (idx === 0) score *= 1.25; // opening sentence bias
    return { s, idx, score };
  });

  const topCount = Math.min(5, Math.max(2, Math.round(sentences.length * 0.3)));
  const top = [...scored].sort((a, b) => b.score - a.score).slice(0, topCount);
  const summary = top
    .sort((a, b) => a.idx - b.idx)
    .map((t) => t.s)
    .join(' ');

  const keyPoints = top
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((t) => t.s.replace(/\.$/, ''));

  return {
    summary,
    keyPoints,
    actionItems: extractActionItems(sentences, participantNames),
    provider: 'local',
  };
}

const ACTION_CUE =
  /\b(action item|todo|to-do|follow[- ]?up|will|need(s)? to|should|must|let'?s|assign(ed)?|responsible|by (mon|tue|wed|thu|fri|next|tomorrow|eod|end of)|deadline|please)\b/i;

function extractActionItems(sentences: string[], participantNames: string[]): RawActionItem[] {
  const items: RawActionItem[] = [];
  const seen = new Set<string>();

  for (const s of sentences) {
    if (!ACTION_CUE.test(s)) continue;
    const clean = s.replace(/^[\s*-]+/, '').trim();
    const key = clean.toLowerCase().slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);

    items.push({ text: clean, assignee: detectAssignee(clean, participantNames) });
    if (items.length >= 8) break;
  }
  return items;
}

function detectAssignee(sentence: string, participantNames: string[]): string {
  // Explicit @mention wins.
  const at = sentence.match(/@([A-Za-z][\w-]+)/);
  if (at) return at[1];

  // First participant name mentioned in the sentence.
  for (const name of participantNames) {
    const first = name.split(' ')[0];
    if (first && new RegExp(`\\b${first}\\b`, 'i').test(sentence)) return name;
  }

  // "Name will / needs to / should …" heuristic.
  const lead = sentence.match(/\b([A-Z][a-z]+)\s+(?:will|to|should|needs? to|is going to|can|must)\b/);
  if (lead) return lead[1];

  return '';
}

/** OpenAI-backed summarizer. Falls back to local on any error. */
async function openaiSummarize(text: string, participantNames: string[]): Promise<Intelligence> {
  try {
    const { default: OpenAI } = await import('openai');
    const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

    const completion = await client.chat.completions.create({
      model: env.OPENAI_MODEL,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a meeting assistant. Given a transcript, return strict JSON with keys: ' +
            'summary (a concise paragraph), keyPoints (array of short strings), and actionItems ' +
            '(array of objects {text, assignee}). Assignee should be one of the participant names ' +
            'when clear, otherwise an empty string.',
        },
        {
          role: 'user',
          content: `Participants: ${participantNames.join(', ') || 'unknown'}\n\nTranscript:\n${text}`,
        },
      ],
      temperature: 0.3,
    });

    const content = completion.choices[0]?.message?.content ?? '{}';
    const parsed = JSON.parse(content) as Partial<Intelligence>;
    return {
      summary: parsed.summary ?? '',
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
      actionItems: Array.isArray(parsed.actionItems)
        ? parsed.actionItems.map((a) => ({ text: a.text ?? '', assignee: a.assignee ?? '' }))
        : [],
      provider: 'openai',
    };
  } catch (err) {
    logger.warn({ err }, 'OpenAI summarization failed — falling back to local summarizer.');
    return localSummarize(text, participantNames);
  }
}

/** Generate meeting intelligence, choosing OpenAI or the local fallback. */
export async function generateIntelligence(
  text: string,
  participantNames: string[],
): Promise<Intelligence> {
  if (env.hasOpenAI) return openaiSummarize(text, participantNames);
  return localSummarize(text, participantNames);
}
