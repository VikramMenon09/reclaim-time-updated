import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { FriendList } from './FriendList';
import { ChatRoom } from './ChatRoom';
import { UserProfile } from '../types/social';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

// Demo friends (this build has no backend)
const dummyFriends: UserProfile[] = [
  {
    userId: '1',
    username: 'maya',
    displayName: 'Maya Chen',
    friendList: [],
    status: 'online',
  },
  {
    userId: '2',
    username: 'jordan',
    displayName: 'Jordan Smith',
    friendList: [],
    status: 'offline',
  },
];

export const ChatOverlay: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const activeFriend = dummyFriends.find(f => f.userId === activeChat);

  return (
    <>
      <Button
        className="fixed bottom-20 right-4 z-40 rounded-full shadow-md h-12 px-4"
        onClick={() => setOpen(true)}
      >
        <MessageCircle />
        Chat
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl h-[600px] max-h-[90vh] p-0 gap-0 overflow-hidden flex">
          <DialogHeader className="sr-only">
            <DialogTitle>Chat</DialogTitle>
          </DialogHeader>
          <div className="w-1/3 min-w-[120px] border-r border-border flex flex-col">
            <div className="p-4 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground">Friends</h2>
            </div>
            <FriendList friends={dummyFriends} activeId={activeChat} onSelect={setActiveChat} />
          </div>
          <div className="flex-1 flex flex-col min-w-0">
            {activeFriend ? (
              <ChatRoom key={activeFriend.userId} chatId={activeFriend.userId} friend={activeFriend} />
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm p-4 text-center">
                Select a friend to chat
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
