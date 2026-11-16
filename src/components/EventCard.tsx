import { Clock, MapPin, Users2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { format, parse } from 'date-fns';

interface EventCardProps {
  title: string;
  time: string;
  type: 'school' | 'social' | 'task';
  location?: string;
  attendees?: number;
  className?: string;
}

const eventTypeStyles = {
  school: 'border-l-primary',
  social: 'border-l-green-600',
  task: 'border-l-orange-500',
};

function formatTime(time: string) {
  // Try to parse 24-hour or 12-hour time and always output 12-hour format with AM/PM
  let date;
  if (/\d{1,2}:\d{2}\s?(AM|PM|am|pm)?/.test(time)) {
    // Already in 12-hour format
    date = parse(time.replace(/\s?(AM|PM|am|pm)/, ''), 'H:mm', new Date());
  } else if (/\d{1,2}:\d{2}/.test(time)) {
    // 24-hour format
    date = parse(time, 'H:mm', new Date());
  } else {
    return time;
  }
  return format(date, 'h:mm a');
}

export function EventCard({ title, time, type, location, attendees, className }: EventCardProps) {
  return (
    <div className={cn(
      "p-4 rounded-xl border border-border border-l-4 shadow-sm bg-card flex flex-col gap-2",
      eventTypeStyles[type],
      className
    )}>
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-medium text-foreground">
          {title}
        </h4>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <div className="flex items-center gap-1 text-foreground">
          <Clock className="w-4 h-4" />
          <span>{formatTime(time)}</span>
        </div>
        {location && (
          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{location}</span>
          </div>
        )}
        {attendees && (
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users2 className="w-4 h-4" />
            <span>{attendees}</span>
          </div>
        )}
      </div>
    </div>
  );
}
