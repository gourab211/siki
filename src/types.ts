export type PostType = 'photo' | 'text' | 'reel';
export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad';
export type NotificationType = 'like' | 'comment' | 'follow' | 'message' | 'group_join' | 'story_reply';
export type ActiveTab =
  | 'feed'
  | 'explore'
  | 'reels'
  | 'communities'
  | 'friends'
  | 'messages'
  | 'notifications'
  | 'profile';

export interface Profile {
  uid: string;
  displayName: string;
  username: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  location: string;
  website: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  ownerId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  type: PostType;
  caption: string;
  mediaUrl?: string;
  bgGradient?: string;
  audioLabel?: string;
  location?: string;
  tags?: string[];
  groupId?: string;
  groupName?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface Story {
  id: string;
  ownerId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  caption?: string;
  mediaUrl?: string;
  bgGradient?: string;
  isPublic: boolean;
  expiresAt: string;
  createdAt: string;
  isSample?: boolean;
}

export interface Reaction {
  id: string;
  postId: string;
  postOwnerId: string;
  postIsPublic: boolean;
  ownerId: string;
  userName: string;
  userAvatar?: string;
  type: ReactionType;
  createdAt: string;
}

export interface CommentItem {
  id: string;
  postId: string;
  postOwnerId: string;
  postIsPublic: boolean;
  ownerId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar?: string;
  text: string;
  createdAt: string;
}

export interface Bookmark {
  id: string;
  ownerId: string;
  postId: string;
  createdAt: string;
}

export interface Follow {
  id: string;
  ownerId: string;
  targetUid: string;
  createdAt: string;
}

export interface Group {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  category: string;
  coverUrl?: string;
  bgGradient?: string;
  isPublic: boolean;
  createdAt: string;
  isSample?: boolean;
}

export interface GroupMember {
  id: string;
  groupId: string;
  groupOwnerId: string;
  groupIsPublic: boolean;
  ownerId: string;
  memberName: string;
  memberAvatar?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: Record<string, string>;
  participantAvatars: Record<string, string>;
  lastMessage: string;
  lastSenderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  ownerId: string;
  recipientId: string;
  participantIds: string[];
  text: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientUid: string;
  ownerId: string;
  actorName: string;
  actorAvatar?: string;
  type: NotificationType;
  targetId?: string;
  text: string;
  read: boolean;
  createdAt: string;
}
