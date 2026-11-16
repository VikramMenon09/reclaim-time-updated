import React, { useState } from 'react';
import { Users, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

// Types for collaborative calendar
interface GroupCalendar {
  id: string;
  name: string;
  color: string;
  icon: number;
  role: 'Owner' | 'Editor' | 'Viewer';
  members: string[];
}

interface GroupEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  createdBy: string;
  calendarId: string;
}

const mockCalendars = [
  { id: '1', name: 'Study Group', role: 'Owner', members: ['You', 'Alice', 'Bob'] },
  { id: '2', name: 'Robotics Club', role: 'Editor', members: ['You', 'Eve', 'Mallory'] },
];

const mockEvents = [
  { id: 'e1', title: 'Group Study', date: '2025-06-20', time: '16:00', duration: 90, createdBy: 'Alice', calendarId: '1' },
  { id: 'e2', title: 'Robotics Meeting', date: '2025-06-21', time: '18:00', duration: 60, createdBy: 'Mallory', calendarId: '2' },
];

const CollaborativeCalendarPage: React.FC = () => {
  const [calendars, setCalendars] = useState(mockCalendars);
  const [selectedCalendar, setSelectedCalendar] = useState(mockCalendars[0]);
  const [showCreate, setShowCreate] = useState(false);
  const [newCalendarName, setNewCalendarName] = useState('');

  // Filter events for selected calendar
  const groupEvents = mockEvents.filter(e => e.calendarId === selectedCalendar.id);

  const handleCreateCalendar = () => {
    if (newCalendarName.trim()) {
      const newCal = {
        id: Math.random().toString(36).slice(2),
        name: newCalendarName,
        role: 'Owner',
        members: ['You'],
      };
      setCalendars([...calendars, newCal]);
      setSelectedCalendar(newCal);
      setShowCreate(false);
      setNewCalendarName('');
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Calendar picker */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {calendars.map((cal) => (
          <button
            key={cal.id}
            type="button"
            aria-pressed={selectedCalendar.id === cal.id}
            className={cn(
              'flex flex-col items-start justify-between min-w-[120px] h-20 p-3 rounded-xl border bg-card shadow-sm text-left transition-colors duration-200 ease-out',
              selectedCalendar.id === cal.id ? 'border-primary' : 'border-border hover:border-primary/40'
            )}
            onClick={() => setSelectedCalendar(cal)}
          >
            <span className="font-medium text-foreground truncate w-full">{cal.name}</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">{cal.role}</span>
          </button>
        ))}
        <button
          type="button"
          className="flex flex-col items-center justify-center min-w-[120px] h-20 rounded-xl border border-dashed border-primary/50 bg-card text-primary hover:bg-accent transition-colors duration-200 ease-out"
          onClick={() => setShowCreate(true)}
        >
          <Plus className="w-5 h-5 mb-1" />
          <span className="text-sm font-medium">New calendar</span>
        </button>
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Create calendar</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="collab-name">Group name</Label>
            <Input
              id="collab-name"
              value={newCalendarName}
              onChange={e => setNewCalendarName(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button className="flex-1" onClick={handleCreateCalendar} disabled={!newCalendarName.trim()}>Create</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Events panel */}
      <div className="rounded-xl border border-border bg-card shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <CalendarIcon className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Upcoming: {selectedCalendar.name}</h2>
        </div>
        {groupEvents.length > 0 ? (
          <div className="flex flex-col gap-3">
            {groupEvents.map(ev => (
              <div key={ev.id} className="rounded-xl border border-border border-l-4 border-l-primary p-3">
                <div className="font-medium text-foreground">{ev.title}</div>
                <div className="text-sm text-muted-foreground">
                  {new Date(ev.date + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at {ev.time} ({ev.duration} min)
                </div>
                <div className="text-xs text-muted-foreground">Created by {ev.createdBy}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted-foreground text-center py-6">No events yet.</div>
        )}
      </div>

      {/* Members panel */}
      <div className="rounded-xl border border-border bg-card shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Members</h2>
        </div>
        <ul className="flex flex-wrap gap-3">
          {selectedCalendar.members.map((m) => (
            <li key={m} className="flex items-center gap-2">
              <span className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                {m[0]}
              </span>
              <span className="text-sm text-foreground">{m}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CollaborativeCalendarPage;
