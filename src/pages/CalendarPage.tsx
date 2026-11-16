import { useState } from 'react';
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, endOfWeek } from 'date-fns';
import { Plus, Users, BookOpen, Star, User, Flag, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import CollaborativeCalendarPage from './CollaborativeCalendarPage';

// Use the Event interface from App.tsx
interface Event {
  id: number;
  title: string;
  description?: string;
  date: string; // ISO string
  time?: string; // e.g. '14:00' or '2:00 PM'
  duration?: number;
  priority?: 1 | 2 | 3 | 4 | 5;
  energyLevel?: 'low' | 'medium' | 'high';
  completed?: boolean;
  type: 'task' | 'school' | 'social' | 'custom' | 'class' | 'club' | 'study' | 'personal';
  location?: string;
  attendees?: number;
  collaborativeId?: string;
}

// One restrained palette for event types: brand blue for school, green for social/study, amber for tasks
const eventColors: Record<Event['type'], string> = {
  class: 'bg-primary',
  school: 'bg-primary',
  club: 'bg-highlight',
  personal: 'bg-muted-foreground',
  custom: 'bg-muted-foreground',
  study: 'bg-emerald-600',
  social: 'bg-emerald-600',
  task: 'bg-amber-500',
};

const typeIcons: Partial<Record<Event['type'], JSX.Element>> = {
  class: <BookOpen className="w-4 h-4 text-primary" />,
  club: <Users className="w-4 h-4 text-primary" />,
  study: <Star className="w-4 h-4 text-amber-600" />,
  personal: <User className="w-4 h-4 text-primary" />,
  social: <Users className="w-4 h-4 text-emerald-600" />,
  task: <Flag className="w-4 h-4 text-amber-600" />,
};

const VIEW_MODES = ['month', 'week', 'day'] as const;
type ViewMode = typeof VIEW_MODES[number];

const fieldClass = 'w-full h-10 px-3 text-sm rounded-md border border-input bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function EventRow({ ev, showDate }: { ev: Event; showDate?: boolean }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl border border-border bg-card shadow-sm">
      <span className={cn('mt-2 w-2 h-2 rounded-full shrink-0', eventColors[ev.type])} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <div className="font-medium text-foreground break-words">{ev.title}</div>
        <div className="text-sm text-muted-foreground">
          {[ev.time, ev.location].filter(Boolean).join(' · ') || ev.type}
        </div>
        {showDate && (
          <div className="text-xs text-muted-foreground mt-1">{format(new Date(ev.date.length === 10 ? ev.date + 'T00:00:00' : ev.date), 'EEEE, MMM d')}</div>
        )}
      </div>
      {typeIcons[ev.type]}
    </div>
  );
}

interface CalendarPageProps {
  events: Event[];
  onAddEvent?: (eventData: Omit<Event, 'id'>) => void;
  showCollaborativeSection?: boolean;
}

export function CalendarPage({ events = [], onAddEvent, showCollaborativeSection }: CalendarPageProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDay, setModalDay] = useState('');
  const [topTab, setTopTab] = useState<'personal' | 'collab'>('personal');
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState<{
    title: string;
    date: string;
    time: string;
    description: string;
    type: 'task';
    priority: 1 | 2 | 3 | 4 | 5;
    energyLevel: 'low' | 'medium' | 'high';
  }>({
    title: '',
    date: format(selectedDate, 'yyyy-MM-dd'),
    time: '',
    description: '',
    type: 'task',
    priority: 3,
    energyLevel: 'medium'
  });
  const [sortMode, setSortMode] = useState<'priority' | 'urgency' | 'workload'>('priority');

  // Map events by date string
  const eventsByDate = events.reduce((acc, ev) => {
    acc[ev.date] = acc[ev.date] || [];
    acc[ev.date].push(ev);
    return acc;
  }, {} as Record<string, Event[]>);

  // Get calendar days for current month view
  const getCalendarDays = (date: Date) => {
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    const startDate = startOfWeek(start, { weekStartsOn: 0 });
    const endDate = endOfWeek(end, { weekStartsOn: 0 });
    
    return eachDayOfInterval({ start: startDate, end: endDate });
  };

  const calendarDays = getCalendarDays(selectedDate);

  // On day click, open modal with events
  function onDayClick(date: Date) {
    setModalDay(format(date, 'yyyy-MM-dd'));
    setModalOpen(true);
    setSelectedDate(date);
  }

  // Handle adding new task
  const handleAddTask = () => {
    if (newTask.title.trim() && onAddEvent) {
      onAddEvent({
        title: newTask.title,
        description: newTask.description,
        date: newTask.date,
        time: newTask.time || undefined,
        type: newTask.type,
        priority: newTask.priority,
        energyLevel: newTask.energyLevel,
        completed: false
      });
      setNewTask({
        title: '',
        date: format(selectedDate, 'yyyy-MM-dd'),
        time: '',
        description: '',
        type: 'task',
        priority: 3,
        energyLevel: 'medium'
      });
      setShowAddTask(false);
    }
  };

  // Modal event list
  const modalEvents = eventsByDate[modalDay] || [];

  // New: AI sort logic
  function aiSort(events: Event[]) {
    switch (sortMode) {
      case 'priority':
        return [...events].sort((a, b) => (b.priority || 0) - (a.priority || 0));
      case 'urgency':
        return [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      case 'workload':
        return [...events].sort((a, b) => (b.duration || 0) - (a.duration || 0));
      default:
        return events;
    }
  }

  // Day events
  const dayStr = format(selectedDate, 'yyyy-MM-dd');
  const dayEvents = aiSort(eventsByDate[dayStr] || []);

  // Week events
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 });
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekEvents = aiSort(weekDates.flatMap(date => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return (eventsByDate[dateStr] || []);
  }));

  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-foreground">Calendar</h1>

      {/* Personal / Collaborative */}
      <div className="flex gap-1 p-1 bg-muted rounded-md" role="tablist" aria-label="Calendar type">
        {(['personal', 'collab'] as const).map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={topTab === tab}
            className={cn(
              'flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors duration-200 ease-out',
              topTab === tab ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            )}
            onClick={() => setTopTab(tab)}
          >
            {tab === 'personal' ? 'Personal' : 'Collaborative'}
          </button>
        ))}
      </div>

      {topTab === 'personal' ? (
        <>
          {/* View and sort controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1" role="tablist" aria-label="Calendar view">
              {VIEW_MODES.map((mode) => (
                <button
                  key={mode}
                  role="tab"
                  aria-selected={viewMode === mode}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    'h-9 px-3 rounded-md text-sm font-medium border transition-colors duration-200 ease-out',
                    viewMode === mode
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card text-foreground border-border hover:bg-accent'
                  )}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sort-mode" className="text-sm text-muted-foreground">Sort</Label>
              <select
                id="sort-mode"
                value={sortMode}
                onChange={e => setSortMode(e.target.value as 'priority' | 'urgency' | 'workload')}
                className="h-9 px-3 text-sm rounded-md border border-input bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="priority">Priority</option>
                <option value="urgency">Urgency</option>
                <option value="workload">Time</option>
              </select>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl shadow-sm p-4">
            {/* Month View */}
            {viewMode === 'month' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Previous month"
                    onClick={() => setSelectedDate(subMonths(selectedDate, 1))}
                  >
                    <ChevronLeft />
                  </Button>
                  <h2 className="text-lg font-semibold text-foreground">
                    {format(selectedDate, 'MMMM yyyy')}
                  </h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Next month"
                    onClick={() => setSelectedDate(addMonths(selectedDate, 1))}
                  >
                    <ChevronRight />
                  </Button>
                </div>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                    <div key={i} className="text-center py-1 text-xs font-medium text-muted-foreground">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((date) => {
                    const dateStr = format(date, 'yyyy-MM-dd');
                    const dayEvents = eventsByDate[dateStr] || [];
                    const isCurrentMonth = isSameMonth(date, selectedDate);
                    const isToday = isSameDay(date, new Date());
                    const isSelected = isSameDay(date, selectedDate);
                    const tasks = dayEvents.filter(ev => ev.type === 'task');
                    const otherEvents = dayEvents.filter(ev => ev.type !== 'task');
                    return (
                      <button
                        type="button"
                        key={dateStr}
                        onClick={() => onDayClick(date)}
                        aria-label={format(date, 'EEEE, MMMM d') + (dayEvents.length ? `, ${dayEvents.length} events` : '')}
                        className={cn(
                          'flex flex-col items-center justify-start gap-1 p-1 min-h-[56px] rounded-md border transition-colors duration-200 ease-out',
                          isToday ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-transparent hover:bg-accent',
                          !isCurrentMonth && !isToday && 'text-muted-foreground',
                          isSelected && !isToday && 'border-primary'
                        )}
                      >
                        <span className="text-sm font-medium">{format(date, 'd')}</span>
                        <span className="flex items-center gap-1 flex-wrap justify-center">
                          {tasks.length > 0 && (
                            <span className={cn('w-2 h-2 rounded-full', isToday ? 'bg-primary-foreground' : eventColors.task)} />
                          )}
                          {otherEvents.slice(0, 2).map((ev, i) => (
                            <span
                              key={i}
                              className={cn('w-2 h-2 rounded-full', isToday ? 'bg-primary-foreground' : eventColors[ev.type] || 'bg-muted-foreground')}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-4 mt-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-2"><span className={cn('w-2 h-2 rounded-full', eventColors.task)} /> Task</span>
                  <span className="flex items-center gap-2"><span className={cn('w-2 h-2 rounded-full', eventColors.school)} /> School</span>
                  <span className="flex items-center gap-2"><span className={cn('w-2 h-2 rounded-full', eventColors.social)} /> Social</span>
                </div>
              </div>
            )}
            {/* Week View */}
            {viewMode === 'week' && (
              <div>
                <h2 className="text-lg font-semibold mb-4 text-foreground">This week</h2>
                <div className="flex flex-col gap-3">
                  {weekEvents.length === 0 && (
                    <div className="text-muted-foreground text-center py-8">No events this week</div>
                  )}
                  {weekEvents.map((ev) => <EventRow key={ev.id} ev={ev} showDate />)}
                </div>
              </div>
            )}
            {/* Day View */}
            {viewMode === 'day' && (
              <div>
                <h2 className="text-lg font-semibold mb-4 text-foreground">{format(selectedDate, 'EEEE, MMMM d')}</h2>
                <div className="flex flex-col gap-3">
                  {dayEvents.length === 0 && (
                    <div className="text-muted-foreground text-center py-8">No events for this day</div>
                  )}
                  {dayEvents.map((ev) => <EventRow key={ev.id} ev={ev} />)}
                </div>
              </div>
            )}
          </div>

          {/* Day events dialog */}
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogContent className="max-w-sm max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{modalDay ? format(new Date(modalDay + 'T00:00:00'), 'EEEE, MMMM d') : ''}</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3">
                {modalEvents.length === 0 && <div className="text-muted-foreground text-center py-6">No events</div>}
                {modalEvents.map((ev) => <EventRow key={ev.id} ev={ev} />)}
              </div>
              <Button className="w-full" onClick={() => { setModalOpen(false); setShowAddTask(true); }}>
                <Plus />
                Add event
              </Button>
            </DialogContent>
          </Dialog>

          {/* Add task dialog */}
          <Dialog open={showAddTask} onOpenChange={setShowAddTask}>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add task</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cal-task-title">Task title</Label>
                  <Input
                    id="cal-task-title"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cal-task-date">Date</Label>
                  <Input
                    id="cal-task-date"
                    type="date"
                    value={newTask.date}
                    onChange={(e) => setNewTask({ ...newTask, date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cal-task-time">Time (optional)</Label>
                  <Input
                    id="cal-task-time"
                    type="time"
                    value={newTask.time}
                    onChange={(e) => setNewTask({ ...newTask, time: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cal-task-priority">Priority</Label>
                    <select
                      id="cal-task-priority"
                      className={fieldClass}
                      value={newTask.priority}
                      onChange={(e) => setNewTask({ ...newTask, priority: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 })}
                    >
                      <option value={1}>1 - Low</option>
                      <option value={2}>2 - Minor</option>
                      <option value={3}>3 - Medium</option>
                      <option value={4}>4 - High</option>
                      <option value={5}>5 - Urgent</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cal-task-energy">Energy</Label>
                    <select
                      id="cal-task-energy"
                      className={fieldClass}
                      value={newTask.energyLevel}
                      onChange={(e) => setNewTask({ ...newTask, energyLevel: e.target.value as 'low' | 'medium' | 'high' })}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cal-task-desc">Description (optional)</Label>
                  <Textarea
                    id="cal-task-desc"
                    rows={3}
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setShowAddTask(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleAddTask} disabled={!newTask.title.trim()}>
                  Add task
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <CollaborativeCalendarPage />
      )}
    </div>
  );
}
