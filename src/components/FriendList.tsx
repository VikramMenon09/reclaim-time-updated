import React from 'react';
import { UserProfile } from '../types/social';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface Props {
  friends: UserProfile[];
  activeId?: string | null;
  onSelect: (chatId: string) => void;
}

const initials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

export const FriendList: React.FC<Props> = ({ friends, activeId, onSelect }) => (
  <ul className="flex-1 overflow-y-auto p-2">
    {friends.map(friend => (
      <li key={friend.userId}>
        <button
          type="button"
          className={cn(
            'w-full flex items-center gap-3 p-2 rounded-md text-left transition-colors duration-200 ease-out',
            activeId === friend.userId ? 'bg-accent' : 'hover:bg-accent'
          )}
          onClick={() => onSelect(friend.userId)}
        >
          <span className="relative shrink-0">
            <Avatar className="w-8 h-8">
              <AvatarImage src={friend.profilePicUrl} />
              <AvatarFallback className="text-xs bg-primary/10 text-primary">{initials(friend.displayName)}</AvatarFallback>
            </Avatar>
            <span
              aria-hidden="true"
              className={cn(
                'absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-card',
                friend.status === 'online' ? 'bg-green-600' : 'bg-muted-foreground'
              )}
            />
          </span>
          <span className="text-sm text-foreground truncate">{friend.displayName}</span>
        </button>
      </li>
    ))}
  </ul>
);
