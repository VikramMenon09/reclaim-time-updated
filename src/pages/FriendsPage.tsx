import React, { useState } from 'react';
import { UserProfile, FriendRequest } from '../types/social';
import { ChatRoom } from '../components/ChatRoom';
import { FriendDiscovery } from '../components/FriendDiscovery';
import {
  Users2,
  Calendar,
  Search,
  UserPlus,
  Clock,
  BookOpen,
  Coffee,
  Star,
  MessageCircle,
  X,
  Check,
  UserX,
  Compass
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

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

interface FriendsPageProps {
  events: Event[];
}

// Enhanced dummy data
const dummyFriends: UserProfile[] = [
  {
    userId: '1',
    username: 'maya',
    displayName: 'Maya Chen',
    profilePicUrl: '/default-avatar.png',
    friendList: [],
    status: 'online',
    bio: 'Loves math and music',
  },
  {
    userId: '2',
    username: 'jordan',
    displayName: 'Jordan Smith',
    profilePicUrl: '/default-avatar.png',
    friendList: [],
    status: 'busy',
    bio: 'Soccer captain',
  },
  {
    userId: '3',
    username: 'sarah',
    displayName: 'Sarah Johnson',
    profilePicUrl: '/default-avatar.png',
    friendList: [],
    status: 'studying',
    bio: 'Computer science major',
  },
  {
    userId: '4',
    username: 'mike',
    displayName: 'Mike Rodriguez',
    profilePicUrl: '/default-avatar.png',
    friendList: [],
    status: 'free',
    bio: 'Photography enthusiast',
  },
];

const dummyRequests: FriendRequest[] = [
  { from: '5', to: 'me', status: 'pending' },
  { from: '6', to: 'me', status: 'pending' },
];

const dummyProfiles: Record<string, UserProfile> = {
  '5': {
    userId: '5',
    username: 'alex',
    displayName: 'Alex Rivera',
    profilePicUrl: '/default-avatar.png',
    friendList: [],
    status: 'offline',
    bio: 'Science club president',
  },
  '6': {
    userId: '6',
    username: 'emma',
    displayName: 'Emma Wilson',
    profilePicUrl: '/default-avatar.png',
    friendList: [],
    status: 'online',
    bio: 'Art and design lover',
  },
};

// Friend suggestions based on common interests
const friendSuggestions: UserProfile[] = [
  {
    userId: '7',
    username: 'david',
    displayName: 'David Kim',
    profilePicUrl: '/default-avatar.png',
    friendList: [],
    status: 'online',
    bio: 'Math tutor and chess player',
  },
  {
    userId: '8',
    username: 'lisa',
    displayName: 'Lisa Park',
    profilePicUrl: '/default-avatar.png',
    friendList: [],
    status: 'free',
    bio: 'Study group organizer',
  },
];

const statusOptions = ['online', 'busy', 'free', 'studying', 'offline'];

// Mutual free time data
const mutualFreeTime = [
  { friendId: '1', time: '2:00 PM - 4:00 PM', day: 'Today' },
  { friendId: '4', time: '6:00 PM - 8:00 PM', day: 'Tomorrow' },
  { friendId: '2', time: '10:00 AM - 12:00 PM', day: 'Saturday' },
];

export function FriendsPage({ events }: FriendsPageProps) {
  const [friends, setFriends] = useState<UserProfile[]>(dummyFriends);
  const [requests, setRequests] = useState<FriendRequest[]>(dummyRequests);
  const [suggestions] = useState<UserProfile[]>(friendSuggestions);
  const [chatFriend, setChatFriend] = useState<UserProfile | null>(null);
  const [profilePreview, setProfilePreview] = useState<UserProfile | null>(null);
  const [myStatus, setMyStatus] = useState('online');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'suggestions' | 'discover'>('friends');

  const acceptRequest = (req: FriendRequest) => {
    const person = dummyProfiles[req.from] ?? friendSuggestions.find(f => f.userId === req.from);
    if (person) setFriends(f => [...f, person]);
    setRequests(r => r.filter(rq => rq !== req));
  };

  const rejectRequest = (req: FriendRequest) => {
    setRequests(r => r.filter(rq => rq !== req));
  };

  const unfriend = (friend: UserProfile) => {
    setFriends(f => f.filter(fr => fr.userId !== friend.userId));
  };

  const handleSendFriendRequest = (userId: string) => {
    // In real app, this would call the API
    // Add to requests for demo
    const newRequest: FriendRequest = { from: userId, to: 'me', status: 'pending' };
    setRequests(prev => [...prev, newRequest]);
  };

  const handleViewProfile = (user: UserProfile) => {
    setProfilePreview(user);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-600';
      case 'busy': return 'bg-amber-500';
      case 'free': return 'bg-sky-500';
      case 'studying': return 'bg-primary';
      default: return 'bg-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'studying': return <BookOpen className="w-3 h-3" />;
      case 'free': return <Coffee className="w-3 h-3" />;
      default: return null;
    }
  };

  const filteredFriends = friends.filter(friend =>
    friend.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    friend.bio?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const tabs = [
    { id: 'friends', label: 'Friends', count: friends.length, icon: Users2 },
    { id: 'requests', label: 'Requests', count: requests.length, icon: UserPlus },
    { id: 'suggestions', label: 'Suggestions', count: suggestions.length, icon: Star },
    { id: 'discover', label: 'Discover', count: 0, icon: Compass },
  ] as const;

  const PersonRow = ({ person, action }: { person: UserProfile; action?: React.ReactNode }) => (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative shrink-0">
          <Avatar className="w-12 h-12">
            <AvatarImage src={person.profilePicUrl} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {getInitials(person.displayName)}
            </AvatarFallback>
          </Avatar>
          <span
            role="img"
            aria-label={person.status || 'offline'}
            className={cn('absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-card', getStatusColor(person.status || 'offline'))}
          />
        </div>
        <div className="min-w-0">
          <h3 className="font-medium text-foreground truncate">{person.displayName}</h3>
          <p className="text-sm text-muted-foreground truncate">{person.bio}</p>
          <span className="text-xs text-muted-foreground capitalize flex items-center gap-1">
            {getStatusIcon(person.status || 'offline')}
            {person.status || 'offline'}
          </span>
        </div>
      </div>
      {action}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Friends</h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${getStatusColor('online')}`} />
            {friends.filter(f => f.status === 'online').length} friends online
          </p>
        </div>
        <Button size="icon" onClick={() => setActiveTab('discover')} aria-label="Find friends">
          <UserPlus />
        </Button>
      </div>

      {/* Status */}
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <label htmlFor="my-status" className="text-sm font-medium text-foreground">My status</label>
          <select
            id="my-status"
            className="h-10 rounded-md px-3 text-sm bg-card text-foreground border border-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={myStatus}
            onChange={e => setMyStatus(e.target.value)}
          >
            {statusOptions.map(opt => (
              <option key={opt} value={opt}>
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </option>
            ))}
          </select>
          <span className={`w-3 h-3 rounded-full ${getStatusColor(myStatus)}`} aria-hidden="true" />
        </div>
      </Card>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search friends"
          aria-label="Search friends"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tab navigation */}
      <div className="grid grid-cols-4 gap-1 bg-muted rounded-md p-1" role="tablist" aria-label="Friends sections">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 py-2 rounded-md text-xs font-medium transition-colors duration-200 ease-out min-w-0',
                activeTab === tab.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full">{tab.label}</span>
              {tab.count > 0 && (
                <span className="px-2 rounded-full bg-primary/10 text-primary text-xs font-medium">{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Discover */}
      {activeTab === 'discover' && (
        <FriendDiscovery
          onSendRequest={handleSendFriendRequest}
          onViewProfile={handleViewProfile}
        />
      )}

      {/* Mutual free time */}
      {activeTab === 'friends' && mutualFreeTime.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Mutual free time</h2>
          </div>
          <div className="space-y-2">
            {mutualFreeTime.map((item, index) => {
              const friend = friends.find(f => f.userId === item.friendId);
              if (!friend) return null;

              return (
                <div key={index} className="flex items-center gap-3 p-3 rounded-md border border-border">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={friend.profilePicUrl} />
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {getInitials(friend.displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground">{friend.displayName}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.time} · {item.day}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Friends list */}
      {activeTab === 'friends' && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Users2 className="w-5 h-5 text-primary" />
            <span>Your friends ({filteredFriends.length})</span>
          </h2>

          <div className="space-y-3">
            {filteredFriends.map((friend) => (
              <Card key={friend.userId} className="p-4 card-hover cursor-pointer" onClick={() => setProfilePreview(friend)}>
                <PersonRow
                  person={friend}
                  action={
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label={`Message ${friend.displayName}`}
                      onClick={(e) => { e.stopPropagation(); setChatFriend(friend); }}
                    >
                      <MessageCircle />
                    </Button>
                  }
                />
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary" />
            <span>Friend requests ({requests.length})</span>
          </h2>
          {requests.length === 0 && <p className="text-muted-foreground">No pending requests.</p>}
          <div className="space-y-3">
            {requests.map(req => {
              const person = dummyProfiles[req.from] ?? friendSuggestions.find(f => f.userId === req.from);
              if (!person) return null;
              return (
                <Card key={req.from} className="p-4">
                  <PersonRow
                    person={person}
                    action={
                      <div className="flex gap-2">
                        <Button size="icon" aria-label={`Accept ${person.displayName}`} onClick={() => acceptRequest(req)}>
                          <Check />
                        </Button>
                        <Button size="icon" variant="outline" aria-label={`Decline ${person.displayName}`} onClick={() => rejectRequest(req)}>
                          <X />
                        </Button>
                      </div>
                    }
                  />
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {activeTab === 'suggestions' && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Star className="w-5 h-5 text-primary" />
            <span>People you may know</span>
          </h2>

          <div className="space-y-3">
            {suggestions.map((suggestion) => (
              <Card key={suggestion.userId} className="p-4">
                <PersonRow
                  person={suggestion}
                  action={
                    <Button
                      size="icon"
                      aria-label={`Send friend request to ${suggestion.displayName}`}
                      onClick={() => handleSendFriendRequest(suggestion.userId)}
                    >
                      <UserPlus />
                    </Button>
                  }
                />
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {activeTab === 'friends' && friends.length === 0 && (
        <Card className="p-8 text-center">
          <Users2 className="w-8 h-8 text-primary mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No friends yet</h3>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto text-sm">
            Add friends to see when you are both free and to chat.
          </p>
          <Button onClick={() => setActiveTab('discover')}>
            <Compass />
            Discover friends
          </Button>
        </Card>
      )}

      {/* Chat dialog */}
      <Dialog open={!!chatFriend} onOpenChange={(open) => { if (!open) setChatFriend(null); }}>
        <DialogContent className="max-w-2xl h-[600px] max-h-[90vh] p-0 gap-0 overflow-hidden flex flex-col">
          <DialogHeader className="sr-only">
            <DialogTitle>Chat with {chatFriend?.displayName}</DialogTitle>
          </DialogHeader>
          {chatFriend && <ChatRoom chatId={chatFriend.userId} friend={chatFriend} />}
        </DialogContent>
      </Dialog>

      {/* Profile preview dialog */}
      <Dialog open={!!profilePreview} onOpenChange={(open) => { if (!open) setProfilePreview(null); }}>
        <DialogContent className="max-w-sm">
          {profilePreview && (
            <div className="flex flex-col items-center text-center">
              <Avatar className="w-20 h-20 mb-4">
                <AvatarImage src={profilePreview.profilePicUrl} />
                <AvatarFallback className="text-xl bg-primary/10 text-primary font-semibold">
                  {getInitials(profilePreview.displayName)}
                </AvatarFallback>
              </Avatar>
              <DialogHeader>
                <DialogTitle>{profilePreview.displayName}</DialogTitle>
              </DialogHeader>
              <p className="text-muted-foreground my-2">{profilePreview.bio}</p>
              <div className="flex items-center gap-2 mb-4">
                <span className={`w-3 h-3 rounded-full ${getStatusColor(profilePreview.status || 'offline')}`} aria-hidden="true" />
                <span className="text-sm text-muted-foreground capitalize">
                  {profilePreview.status || 'offline'}
                </span>
              </div>
              <div className="flex flex-col gap-2 w-full">
                <Button onClick={() => { setChatFriend(profilePreview); setProfilePreview(null); }}>
                  <MessageCircle />
                  Message
                </Button>
                {friends.some(f => f.userId === profilePreview.userId) && (
                  <Button variant="outline" onClick={() => { unfriend(profilePreview); setProfilePreview(null); }}>
                    <UserX />
                    Remove friend
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
