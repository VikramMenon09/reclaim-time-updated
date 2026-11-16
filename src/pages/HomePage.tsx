import { WellnessCard } from '@/components/WellnessCard';
import { EventCard } from '@/components/EventCard';
import { TaskCard } from '@/components/TaskCard';
import { Calendar, CheckSquare, Clock } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface User {
  id: string;
  name: string;
  email: string;
  school?: string;
  avatar?: string;
}

interface Event {
  id: number;
  title: string;
  description?: string;
  date: string;
  time?: string;
  duration?: number;
  priority?: 1 | 2 | 3 | 4 | 5;
  energyLevel?: 'low' | 'medium' | 'high';
  completed?: boolean;
  type: 'task' | 'school' | 'social' | 'custom';
  location?: string;
  attendees?: number;
  collaborativeId?: string;
}

interface HomePageProps {
  user: User;
  events: Event[];
}

function StatTile({ icon: Icon, label, value, className }: { icon: LucideIcon; label: string; value: string; className?: string }) {
  return (
    <div className={cn("bg-card border border-border shadow-sm p-4 rounded-xl", className)}>
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-primary" />
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-xl font-semibold text-foreground">{value}</p>
        </div>
      </div>
    </div>
  );
}

export function HomePage({ user, events }: HomePageProps) {
  const firstName = user.name.split(' ')[0];
  const currentHour = new Date().getHours();
  const greeting = (() => {
    if (currentHour >= 5 && currentHour < 12) return 'Good morning';
    if (currentHour >= 12 && currentHour < 18) return 'Good afternoon';
    if (currentHour >= 18 && currentHour < 22) return 'Good evening';
    return 'Good night';
  })();
  
  const tasks = events.filter(e => e.type === 'task');
  const todaysTasks = tasks.filter(task => !task.completed).slice(0, 3);
  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const balanceScore = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysEvents = events.filter(e => e.type !== 'task' && e.date === todayStr);

  // No streak tracking yet, so the streak line is not shown
  const streak = undefined;

  // --- New Dashboard Metrics Logic ---
  // Time blocks
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const getBlock = (hour: number) => {
    if (hour < 12) return 'Morning';
    if (hour < 18) return 'Afternoon';
    return 'Evening';
  };
  const blocks = ['Morning', 'Afternoon', 'Evening'];
  // Example: Assume 8am-12pm, 12pm-6pm, 6pm-10pm
  const blockRanges = {
    Morning: [8, 12],
    Afternoon: [12, 18],
    Evening: [18, 22],
  };
  // Calculate available time in each block (placeholder: 4h/block minus events)
  const availableTime = blocks.map(block => {
    const [start, end] = blockRanges[block];
    // Find events in this block
    const blockEvents = events.filter(e => e.date === today && e.time &&
      parseInt(e.time.split(':')[0]) >= start && parseInt(e.time.split(':')[0]) < end);
    // Subtract event durations from 4h
    const used = blockEvents.reduce((sum, e) => sum + (e.duration || 0), 0);
    const free = Math.max(0, 4 * 60 - used); // in minutes
    return { block, free };
  });
  // Free time left today
  const freeTimeLeft = availableTime.reduce((sum, b) => sum + b.free, 0);
  // Week progress (placeholder: completed tasks this week / total tasks this week)
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);
  const weekTasks = events.filter(e => e.type === 'task' && new Date(e.date) >= weekStart && new Date(e.date) < weekEnd);
  const weekCompleted = weekTasks.filter(t => t.completed).length;
  const weekProgress = weekTasks.length > 0 ? Math.round((weekCompleted / weekTasks.length) * 100) : 0;
  // Study hours (sum durations of study tasks/events this week)
  const studyEvents = weekTasks.filter(t => t.title.toLowerCase().includes('study') || t.type === 'school');
  const studyMinutes = studyEvents.reduce((sum, e) => sum + (e.duration || 0), 0);
  const studyHours = (studyMinutes / 60).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground">
          {greeting}{firstName ? `, ${firstName}` : ''}
        </h1>
        <p className="text-muted-foreground">
          {todaysTasks.length === 0 ? 'No tasks pending.' : `${todaysTasks.length} ${todaysTasks.length === 1 ? 'task' : 'tasks'} pending.`}
        </p>
      </div>

      {/* Wellness Score */}
      <WellnessCard score={balanceScore} streak={streak} />

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <StatTile icon={CheckSquare} label="Tasks pending" value={String(todaysTasks.length)} />
        <StatTile icon={Calendar} label="Completed" value={String(completedTasks)} />
        <StatTile
          icon={Clock}
          label="Free time left today"
          value={`${Math.floor(freeTimeLeft / 60)}h ${freeTimeLeft % 60}m`}
          className="col-span-2"
        />
      </div>

      {/* Available time by block */}
      <div className="grid grid-cols-3 gap-2">
        {availableTime.map(b => (
          <div key={b.block} className="bg-card border border-border shadow-sm p-3 rounded-md text-center">
            <div className="text-xs text-muted-foreground">{b.block}</div>
            <div className="text-sm font-medium text-foreground">{Math.floor(b.free / 60)}h {b.free % 60}m</div>
          </div>
        ))}
      </div>

      {/* Week progress and study hours */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-card border border-border shadow-sm p-4 rounded-xl">
          <div className="text-sm text-muted-foreground">Week progress</div>
          <div className="text-xl font-semibold text-foreground">{weekProgress}%</div>
          <div className="text-xs text-muted-foreground">{weekCompleted} of {weekTasks.length} tasks done</div>
        </div>
        <div className="bg-card border border-border shadow-sm p-4 rounded-xl">
          <div className="text-sm text-muted-foreground">Study hours</div>
          <div className="text-xl font-semibold text-foreground">{studyHours}h</div>
          <div className="text-xs text-muted-foreground">Scheduled this week</div>
        </div>
      </div>

      {/* Today's Events */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">
          Today's Schedule
        </h3>
        
        {todaysEvents.length > 0 ? (
          todaysEvents.map(event => (
            <EventCard
              key={event.id}
              title={event.title}
              time={event.time || ''}
              type={event.type as any}
              location={event.location}
              attendees={event.attendees}
            />
          ))
        ) : (
          <p className="text-muted-foreground">No events today</p>
        )}
      </div>

      {/* Upcoming Tasks */}
      {todaysTasks.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">
            Tasks Due Soon
          </h3>
          
          <div className="space-y-3">
            {todaysTasks.map((task) => (
              <TaskCard
                key={task.id}
                title={task.title}
                dueDate={task.date}
                duration={task.duration || 0}
                priority={task.priority || 1}
                energyLevel={task.energyLevel || 'medium'}
                completed={task.completed}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
