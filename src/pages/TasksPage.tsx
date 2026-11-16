import { useState } from 'react';
import { TaskCard } from '@/components/TaskCard';
import { Plus, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

interface TasksPageProps {
  events: Event[];
  onToggleTask: (id: number) => void;
  onAddEvent: () => void;
}

export function TasksPage({ events, onToggleTask, onAddEvent }: TasksPageProps) {
  const [filter, setFilter] = useState('all');
  const tasks = events.filter(e => e.type === 'task');
  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Tasks
          </h1>
          <p className="text-muted-foreground">
            {tasks.filter(t => !t.completed).length} pending tasks
          </p>
        </div>
        <Button size="icon" onClick={onAddEvent} aria-label="Add task">
          <Plus />
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 p-1 bg-muted rounded-md" role="tablist" aria-label="Filter tasks">
        {['all', 'pending', 'completed'].map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={filter === tab}
            onClick={() => setFilter(tab)}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium smooth-transition ${
              filter === tab
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            title={task.title}
            dueDate={task.date}
            duration={task.duration || 0}
            priority={task.priority || 1}
            energyLevel={task.energyLevel || 'medium'}
            completed={task.completed}
            onToggle={() => onToggleTask(task.id)}
          />
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">
            {filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}
          </p>
        </div>
      )}
    </div>
  );
}
