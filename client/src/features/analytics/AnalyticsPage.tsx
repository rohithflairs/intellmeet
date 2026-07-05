import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Video, CheckCircle2, Clock, KanbanSquare, Users, ListTodo } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { StatTile } from '@/components/stat-tile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAnalyticsOverview } from './hooks';
import { ChartTooltip } from './ChartTooltip';

function formatDuration(sec = 0): string {
  if (sec === 0) return '—';
  const m = Math.round(sec / 60);
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
}

const AXIS_TICK = { fontSize: 11, fill: 'var(--muted-foreground)' };

export function AnalyticsPage() {
  const { data, isLoading } = useAnalyticsOverview();

  if (isLoading || !data) {
    return (
      <div>
        <PageHeader title="Analytics" description="Meeting frequency, productivity, and engagement." />
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const statusData = [
    { name: 'To do', value: data.tasksByStatus.todo, color: 'var(--muted-foreground)' },
    { name: 'In progress', value: data.tasksByStatus.in_progress, color: 'var(--warning)' },
    { name: 'Done', value: data.tasksByStatus.done, color: 'var(--success)' },
  ];
  const actionData = [
    { name: 'Completed', value: data.actionItems.done, color: 'var(--success)' },
    { name: 'Open', value: data.actionItems.open, color: 'var(--chart-1)' },
  ];
  const totalActions = data.actionItems.done + data.actionItems.open;
  const completionRate = totalActions ? Math.round((data.actionItems.done / totalActions) * 100) : 0;

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Meeting frequency, productivity metrics, and engagement across your workspace."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Total meetings" value={data.totalMeetings} icon={Video} />
        <StatTile label="Avg. meeting length" value={formatDuration(data.avgDurationSec)} icon={Clock} />
        <StatTile
          label="Open action items"
          value={data.actionItems.open}
          icon={CheckCircle2}
          hint={`${completionRate}% completed`}
        />
        <StatTile label="Active teams" value={data.teams} icon={KanbanSquare} hint={`${data.totalTasks} tasks`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Meetings over time */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Meetings over the last 14 days</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={data.meetingsByDay} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="meetingsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="label"
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  interval={1}
                />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border)' }} />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Meetings"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  fill="url(#meetingsGradient)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tasks by status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tasks by status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                layout="vertical"
                data={statusData}
                margin={{ top: 4, right: 28, left: 8, bottom: 4 }}
              >
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  width={84}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--muted)' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={22}>
                  {statusData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    style={{ fill: 'var(--foreground)', fontSize: 12, fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Action item completion */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Action item completion</CardTitle>
          </CardHeader>
          <CardContent>
            {totalActions === 0 ? (
              <div className="flex h-[200px] flex-col items-center justify-center text-center">
                <ListTodo className="mb-2 h-6 w-6 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No action items yet.</p>
              </div>
            ) : (
              <div className="relative">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={actionData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={80}
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {actionData.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold tabular-nums">{completionRate}%</span>
                  <span className="text-xs text-muted-foreground">completed</span>
                </div>
              </div>
            )}
            <div className="mt-2 flex items-center justify-center gap-4 text-xs">
              {actionData.map((d) => (
                <span key={d.name} className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  {d.name} ({d.value})
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Users className="h-3.5 w-3.5" />
        Metrics reflect meetings you host or attend, and teams you belong to.
      </p>
    </div>
  );
}
