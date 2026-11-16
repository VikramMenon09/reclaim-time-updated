import React, { useEffect, useRef, useState } from 'react';
import { Message, UserProfile } from '../types/social';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface Props {
  chatId: string;
  friend: UserProfile;
}

export const ChatRoom: React.FC<Props> = ({ chatId, friend }) => {
  // Messages live in memory only: this build has no backend
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const content = input.trim();
    if (!content) return;
    setMessages(prev => [
      ...prev,
      {
        id: `${Date.now()}`,
        chatId,
        senderId: 'me',
        content,
        type: 'text',
        timestamp: Date.now(),
        seenBy: [],
      },
    ]);
    setInput('');
  };

  return (
    <div className="flex flex-col flex-1 h-full min-h-0">
      {/* Chat header */}
      <div className="flex items-center gap-3 p-4 pr-12 border-b border-border">
        <Avatar className="w-10 h-10">
          <AvatarImage src={friend.profilePicUrl} />
          <AvatarFallback className="bg-primary/10 text-primary">
            {friend.displayName.split(' ').map(n => n[0]).join('').toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="text-lg font-semibold text-foreground">{friend.displayName}</span>
      </div>
      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-background" aria-live="polite">
        {messages.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No messages yet.</p>
        )}
        {messages.map(msg => (
          <div
            key={msg.id}
            className={cn('flex mb-2', msg.senderId === 'me' ? 'justify-end' : 'justify-start')}
          >
            <div
              className={cn(
                'max-w-xs px-4 py-2 rounded-xl text-sm break-words',
                msg.senderId === 'me' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
              )}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      {/* Chat input */}
      <form onSubmit={sendMessage} className="p-3 flex gap-2 border-t border-border">
        <Input
          className="flex-1"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a message"
          aria-label="Message"
        />
        <Button type="submit" disabled={!input.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
};
