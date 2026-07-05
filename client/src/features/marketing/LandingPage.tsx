import { Link } from 'react-router-dom';
import {
  Video,
  Sparkles,
  MessageSquare,
  LayoutDashboard,
  KanbanSquare,
  BarChart3,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme-toggle';

const features = [
  {
    icon: Video,
    title: 'Real-Time Video Meetings',
    body: 'WebRTC video with screen sharing, recording, and live participant presence.',
  },
  {
    icon: Sparkles,
    title: 'AI Meeting Intelligence',
    body: 'Automatic transcription, concise summaries, and smart action-item extraction.',
  },
  {
    icon: MessageSquare,
    title: 'Real-Time Chat & Notes',
    body: 'In-meeting chat with typing indicators and collaborative shared notes.',
  },
  {
    icon: LayoutDashboard,
    title: 'Post-Meeting Dashboard',
    body: 'Searchable history with recordings, summaries, and exportable action items.',
  },
  {
    icon: KanbanSquare,
    title: 'Teams & Kanban',
    body: 'Turn action items into tasks on live, drag-and-drop Kanban boards.',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Insights',
    body: 'Meeting frequency, productivity metrics, and engagement reports.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <Brand />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/signup">Get started</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center md:px-6 md:py-24">
        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          AI-Powered Enterprise Meeting Platform
        </div>
        <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight md:text-6xl">
          Turn every meeting into <span className="text-primary">actionable outcomes</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-muted-foreground">
          IntellMeet combines real-time video, AI-powered summaries, smart action items, and team
          collaboration — reducing meeting follow-up time by 40–60%.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to="/login">
              Try the live demo <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/signup">Create an account</Link>
          </Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          No credit card. One-click demo account available.
        </p>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="transition-shadow hover:shadow-md">
              <CardContent className="p-6">
                <span className="mb-4 inline-grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mb-1 font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-t border-border bg-secondary/40">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-10 text-center md:px-6">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <p className="max-w-xl text-sm text-muted-foreground">
            Built with JWT authentication, role-based access, rate limiting, and OWASP-aware
            practices. Sensitive business discussions stay private.
          </p>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-muted-foreground md:px-6">
        IntellMeet v2.0 — Zidio Development · Web Development (MERN) Domain
      </footer>
    </div>
  );
}
