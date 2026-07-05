import {
  LayoutDashboard,
  Video,
  History,
  KanbanSquare,
  BarChart3,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

/** Primary sidebar navigation. Grows as feature routes come online. */
export const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/app/dashboard', icon: LayoutDashboard },
  { label: 'Meetings', to: '/app/meetings', icon: Video },
  { label: 'History', to: '/app/history', icon: History },
  { label: 'Teams & Tasks', to: '/app/teams', icon: KanbanSquare },
  { label: 'Analytics', to: '/app/analytics', icon: BarChart3 },
];
