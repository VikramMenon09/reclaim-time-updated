import { Clock, Flag, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isToday, isTomorrow, isYesterday } from 'date-fns';

interface TaskCardProps {
  title: string;
  dueDate: string;
  duration: number; // in minutes
  priority: 1 | 2 | 3 | 4 | 5;
  energyLevel: 'low' | 'medium' | 'high';
  completed?: boolean;
  onToggle?: () => void;
}

const priorityColors = {
  1: 'text-muted-foreground',
  2: 'text-blue-600 dark:text-blue-400',
  3: 'text-yellow-600 dark:text-yellow-400',
  4: 'text-orange-600 dark:text-orange-400',
  5: 'text-red-600 dark:text-red-400',
};

const energyColors = {
  low: 'bg-primary/10 text-primary',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const formatDueDate = (dateStr: string) => {
  const date = new Date(dateStr.length === 10 ? dateStr + 'T00:00:00' : dateStr);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'MMM d');
};

export function TaskCard({ title, dueDate, duration, priority, energyLevel, completed = false, onToggle }: TaskCardProps) {
  return (
    <div className={cn(
      "p-4 rounded-xl bg-card border border-border shadow-sm",
      completed && "opacity-60"
    )}>
      <div className="flex items-start space-x-3">
        <button
          type="button"
          onClick={onToggle}
          disabled={!onToggle}
          aria-label={completed ? `Mark "${title}" as not done` : `Mark "${title}" as done`}
          aria-pressed={completed}
          className={cn(
            "w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors duration-200 ease-out",
            !onToggle && "cursor-default",
            completed
              ? "bg-primary border-primary text-primary-foreground"
              : "border-muted-foreground/50 hover:border-primary"
          )}
        >
          {completed && <Check className="w-3 h-3" strokeWidth={3} />}
        </button>

        <div className="flex-1">
          <h4 className={cn(
            "font-medium mb-2",
            completed 
              ? "line-through text-muted-foreground" 
              : "text-foreground "
          )}>
            {title}
          </h4>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-3 text-sm">
              <div className="flex items-center space-x-1 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>{duration} min</span>
              </div>

              <span className={cn(
                "px-2 py-1 rounded-full text-xs font-medium",
                energyColors[energyLevel]
              )}>
                {energyLevel} energy
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Flag className={cn("w-4 h-4", priorityColors[priority])} aria-label={`Priority ${priority} of 5`} />
              <span className="text-xs text-muted-foreground">{formatDueDate(dueDate)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
