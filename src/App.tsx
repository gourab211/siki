import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Compass,
  ExternalLink,
  Film,
  Home,
  ImagePlus,
  MessageCircle,
  Moon,
  Plus,
  Sparkles,
  Sun,
  User as UserIcon,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isPopupFallbackError,
  normalizeLocalhostUrl,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import type {
  ActiveTab,
  Bookmark,
  CommentItem,
  Conversation,
  Follow,
  Group,
  GroupMember,
  Message,
  NotificationItem,
  NotificationType,
  Post,
  PostType,
  Profile,
  Reaction,
  ReactionType,
  Story,
} from './types';
import {
  extractHashtags,
  makeBookmarkId,
  makeConversationId,
  makeFollowId,
  makeGroupMemberId,
  makeReactionId,
  safeAvatarRef,
  slugUsername,
} from './utils/media';
import { SAMPLE_GROUPS, SAMPLE_POSTS, SAMPLE_STORIES, TRENDING_TAGS } from './utils/starterData';
import { Avatar } from './components/Avatar';
import { StoryBar } from './components/StoryBar';
import { PostCard } from './components/PostCard';
import { CreateModal, type ComposerMode } from './components/CreateModal';
import { ReelsView } from './components/ReelsView';
import { ExploreView } from './components/ExploreView';
import { CommunitiesView } from './components/CommunitiesView';
import { FriendsView } from './components/FriendsView';
import { MessagesView } from './components/MessagesView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';

const IN_IFRAME = typeof window !== 'undefined' && window.self !== window.top;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('feed');
  const [viewedProfileUid, setViewedProfileUid] = useState<string | null>(null);
  const [exploreTag, setExploreTag] = useState('');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('vs-theme') === 'dark';
  });

  const [publicPosts, setPublicPosts] = useState<Post[]>([]);
  const [myPrivatePosts, setMyPrivatePosts] = useState<Post[]>([]);
  const [publicStories, setPublicStories] = useState<Story[]>([]);
  const [myPrivateStories, setMyPrivateStories] = useState<Story[]>([]);
  const [publicGroups, setPublicGroups] = useState<Group[]>([]);
  const [myPrivateGroups, setMyPrivateGroups] = useState<Group[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [follows, setFollows] = useState<Follow[]>([]);
  const [groupMembers, setGroupMembers] = useState<GroupMember[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerMode, setComposerMode] = useState<ComposerMode>('post');
  const [composerGroupId, setComposerGroupId] = useState('');
  const [activeChatRecipient, setActiveChatRecipient] = useState<Profile | null>(null);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showBrowserLink, setShowBrowserLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    window.localStorage.setItem('vs-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname === '127.0.0.1') {
      window.location.replace(normalizeLocalhostUrl());
    }
  }, []);

  // Public listeners (only explicitly public non-PII documents)
  useEffect(() => {
    const unsubs: Unsubscribe[] = [];

    unsubs.push(
      onSnapshot(
        query(collection(db, 'posts'), where('isPublic', '==', true)),
        (snap) => {
          setPublicPosts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Post, 'id'>) })));
        },
        (err) => {
          console.warn('Public posts listener error:', err.message);
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'stories'), where('isPublic', '==', true)),
        (snap) => {
          setPublicStories(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Story, 'id'>) }))
          );
        },
        (err) => {
          console.warn('Public stories listener error:', err.message);
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'groups'), where('isPublic', '==', true)),
        (snap) => {
          setPublicGroups(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Group, 'id'>) })));
        },
        (err) => {
          console.warn('Public groups listener error:', err.message);
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'profiles'), where('isPublic', '==', true)),
        (snap) => {
          setProfiles(
            snap.docs.map((d) => ({ ...(d.data() as Profile), uid: d.id }))
          );
        },
        (err) => {
          console.warn('Public profiles listener error:', err.message);
        }
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, []);

  // Authenticated listeners gated strictly inside onAuthStateChanged
  useEffect(() => {
    let scopedUnsubs: Unsubscribe[] = [];

    const clearScoped = () => {
      scopedUnsubs.forEach((u) => u());
      scopedUnsubs = [];
      setMyPrivatePosts([]);
      setMyPrivateStories([]);
      setMyPrivateGroups([]);
      setReactions([]);
      setComments([]);
      setBookmarks([]);
      setFollows([]);
      setGroupMembers([]);
      setConversations([]);
      setMessages([]);
      setNotifications([]);
    };

    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      clearScoped();
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) return;

      // Ensure user has a public profile document without private PII
      const profileRef = doc(db, 'profiles', currentUser.uid);
      try {
        const snap = await getDoc(profileRef);
        if (!snap.exists()) {
          const now = new Date().toISOString();
          const baseName = currentUser.displayName || 'Siki Member';
          const newProfile: Profile = {
            uid: currentUser.uid,
            displayName: baseName.slice(0, 80),
            username: slugUsername(baseName, currentUser.uid),
            bio: 'New on Siki ✨',
            avatarUrl: currentUser.photoURL || '',
            coverUrl: '',
            location: '',
            website: '',
            isPublic: true,
            createdAt: now,
            updatedAt: now,
          };
          await setDoc(profileRef, newProfile);
        }
      } catch (err) {
        console.warn('Profile initialization skipped:', err);
      }

      const uid = currentUser.uid;

      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'posts'), where('ownerId', '==', uid)),
          (snap) => {
            setMyPrivatePosts(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Post, 'id'>) }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'posts')
        )
      );

      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'stories'), where('ownerId', '==', uid)),
          (snap) => {
            setMyPrivateStories(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Story, 'id'>) }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'stories')
        )
      );

      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'groups'), where('ownerId', '==', uid)),
          (snap) => {
            setMyPrivateGroups(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Group, 'id'>) }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'groups')
        )
      );

      const reactionBuckets: Record<'pub' | 'own' | 'mine', Reaction[]> = { pub: [], own: [], mine: [] };
      const flushReactions = () => {
        const m = new Map<string, Reaction>();
        for (const r of [...reactionBuckets.pub, ...reactionBuckets.own, ...reactionBuckets.mine]) m.set(r.id, r);
        setReactions(Array.from(m.values()));
      };
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'reactions'), where('postIsPublic', '==', true)),
          (snap) => {
            reactionBuckets.pub = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Reaction, 'id'>) }));
            flushReactions();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'reactions')
        )
      );
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'reactions'), where('postOwnerId', '==', uid)),
          (snap) => {
            reactionBuckets.own = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Reaction, 'id'>) }));
            flushReactions();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'reactions')
        )
      );
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'reactions'), where('ownerId', '==', uid)),
          (snap) => {
            reactionBuckets.mine = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Reaction, 'id'>) }));
            flushReactions();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'reactions')
        )
      );

      const commentBuckets: Record<'pub' | 'own' | 'mine', CommentItem[]> = { pub: [], own: [], mine: [] };
      const flushComments = () => {
        const m = new Map<string, CommentItem>();
        for (const c of [...commentBuckets.pub, ...commentBuckets.own, ...commentBuckets.mine]) m.set(c.id, c);
        setComments(Array.from(m.values()));
      };
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'comments'), where('postIsPublic', '==', true)),
          (snap) => {
            commentBuckets.pub = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommentItem, 'id'>) }));
            flushComments();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'comments')
        )
      );
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'comments'), where('postOwnerId', '==', uid)),
          (snap) => {
            commentBuckets.own = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommentItem, 'id'>) }));
            flushComments();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'comments')
        )
      );
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'comments'), where('ownerId', '==', uid)),
          (snap) => {
            commentBuckets.mine = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommentItem, 'id'>) }));
            flushComments();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'comments')
        )
      );

      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'bookmarks'), where('ownerId', '==', uid)),
          (snap) => {
            setBookmarks(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Bookmark, 'id'>) }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'bookmarks')
        )
      );

      const followBuckets: Record<'out' | 'in', Follow[]> = { out: [], in: [] };
      const flushFollows = () => {
        const m = new Map<string, Follow>();
        for (const f of [...followBuckets.out, ...followBuckets.in]) m.set(f.id, f);
        setFollows(Array.from(m.values()));
      };
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'follows'), where('ownerId', '==', uid)),
          (snap) => {
            followBuckets.out = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Follow, 'id'>) }));
            flushFollows();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'follows')
        )
      );
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'follows'), where('targetUid', '==', uid)),
          (snap) => {
            followBuckets.in = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Follow, 'id'>) }));
            flushFollows();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'follows')
        )
      );

      const memberBuckets: Record<'pub' | 'own' | 'mine', GroupMember[]> = { pub: [], own: [], mine: [] };
      const flushMembers = () => {
        const m = new Map<string, GroupMember>();
        for (const gm of [...memberBuckets.pub, ...memberBuckets.own, ...memberBuckets.mine]) m.set(gm.id, gm);
        setGroupMembers(Array.from(m.values()));
      };
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'groupMembers'), where('groupIsPublic', '==', true)),
          (snap) => {
            memberBuckets.pub = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GroupMember, 'id'>) }));
            flushMembers();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'groupMembers')
        )
      );
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'groupMembers'), where('groupOwnerId', '==', uid)),
          (snap) => {
            memberBuckets.own = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GroupMember, 'id'>) }));
            flushMembers();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'groupMembers')
        )
      );
      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'groupMembers'), where('ownerId', '==', uid)),
          (snap) => {
            memberBuckets.mine = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GroupMember, 'id'>) }));
            flushMembers();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'groupMembers')
        )
      );

      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'conversations'), where('participantIds', 'array-contains', uid)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<Conversation, 'id'>) }))
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
            setConversations(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'conversations')
        )
      );

      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'messages'), where('participantIds', 'array-contains', uid)),
          (snap) => {
            setMessages(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Message, 'id'>) }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'messages')
        )
      );

      scopedUnsubs.push(
        onSnapshot(
          query(collection(db, 'notifications'), where('recipientUid', '==', uid)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) }))
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            setNotifications(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
        )
      );
    });

    return () => {
      unsubAuth();
      clearScoped();
    };
  }, []);

  const currentProfile = useMemo(() => {
    if (!user) return null;
    const found = profiles.find((p) => p.uid === user.uid);
    if (found) return found;
    const now = new Date().toISOString();
    return {
      uid: user.uid,
      displayName: user.displayName || 'Siki Member',
      username: slugUsername(user.displayName || 'member', user.uid),
      bio: '',
      avatarUrl: user.photoURL || '',
      coverUrl: '',
      location: '',
      website: '',
      isPublic: true,
      createdAt: now,
      updatedAt: now,
    } as Profile;
  }, [user, profiles]);

  const livePosts = useMemo(() => {
    const map = new Map<string, Post>();
    for (const p of publicPosts) map.set(p.id, p);
    for (const p of myPrivatePosts) map.set(p.id, p);
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [publicPosts, myPrivatePosts]);

  const allPosts = useMemo(() => {
    return livePosts.length > 0 ? livePosts : SAMPLE_POSTS;
  }, [livePosts]);

  const liveStories = useMemo(() => {
    const map = new Map<string, Story>();
    for (const s of publicStories) map.set(s.id, s);
    for (const s of myPrivateStories) map.set(s.id, s);
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [publicStories, myPrivateStories]);

  const allStories = useMemo(() => {
    return liveStories.length > 0 ? liveStories : SAMPLE_STORIES;
  }, [liveStories]);

  const liveGroups = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of publicGroups) map.set(g.id, g);
    for (const g of myPrivateGroups) map.set(g.id, g);
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [publicGroups, myPrivateGroups]);

  const allGroups = useMemo(() => {
    return liveGroups.length > 0 ? liveGroups : SAMPLE_GROUPS;
  }, [liveGroups]);

  const reactionsByPost = useMemo(() => {
    const acc: Record<string, Reaction[]> = {};
    for (const r of reactions) {
      if (!acc[r.postId]) acc[r.postId] = [];
      acc[r.postId].push(r);
    }
    return acc;
  }, [reactions]);

  const commentsByPost = useMemo(() => {
    const acc: Record<string, CommentItem[]> = {};
    for (const c of comments) {
      if (!acc[c.postId]) acc[c.postId] = [];
      acc[c.postId].push(c);
    }
    for (const k of Object.keys(acc)) {
      acc[k].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    return acc;
  }, [comments]);

  const membersByGroup = useMemo(() => {
    const acc: Record<string, GroupMember[]> = {};
    for (const m of groupMembers) {
      if (!acc[m.groupId]) acc[m.groupId] = [];
      acc[m.groupId].push(m);
    }
    return acc;
  }, [groupMembers]);

  const bookmarkedIds = useMemo(() => new Set(bookmarks.map((b) => b.postId)), [bookmarks]);

  const followingIds = useMemo(() => {
    if (!user) return new Set<string>();
    return new Set(follows.filter((f) => f.ownerId === user.uid).map((f) => f.targetUid));
  }, [follows, user]);

  const followerIds = useMemo(() => {
    if (!user) return new Set<string>();
    return new Set(follows.filter((f) => f.targetUid === user.uid).map((f) => f.ownerId));
  }, [follows, user]);

  const unreadNotifs = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    setAuthError('');
    setShowBrowserLink(IN_IFRAME);
    setSignInModalOpen(true);
    return null;
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        setSignInModalOpen(false);
        showToast(`Welcome, ${signedIn.displayName?.split(' ')[0] || 'friend'}!`);
      }
    } catch (err) {
      if (isPopupFallbackError(err)) {
        setShowBrowserLink(true);
        setAuthError(
          'Pop-up sign-in was blocked or cancelled. Open Siki in a browser tab to sign in with Google.'
        );
      } else {
        setAuthError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
      }
    }
  };

  const emitNotification = async (
    recipientUid: string,
    type: NotificationType,
    text: string,
    targetId?: string
  ) => {
    if (!auth.currentUser || !currentProfile) return;
    if (recipientUid === auth.currentUser.uid || recipientUid.startsWith('sample-')) return;
    try {
      await addDoc(collection(db, 'notifications'), {
        recipientUid,
        ownerId: auth.currentUser.uid,
        actorName: currentProfile.displayName,
        actorAvatar: safeAvatarRef(currentProfile.avatarUrl),
        type,
        targetId: targetId || '',
        text: text.slice(0, 280),
        read: false,
        createdAt: new Date().toISOString(),
      });
    } catch {
      // Non-critical notification failures should not block primary actions
    }
  };

  const handleSeedStarterContent = async () => {
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile || seeding) return;
    setSeeding(true);
    try {
      const now = new Date().toISOString();
      for (const p of SAMPLE_POSTS) {
        await addDoc(collection(db, 'posts'), {
          ownerId: activeUser.uid,
          authorName: currentProfile.displayName,
          authorUsername: currentProfile.username,
          authorAvatar: currentProfile.avatarUrl,
          type: p.type,
          caption: p.caption,
          mediaUrl: p.mediaUrl || '',
          bgGradient: p.bgGradient || '',
          audioLabel: p.audioLabel || '',
          location: p.location || '',
          tags: p.tags || [],
          groupId: '',
          groupName: '',
          isPublic: true,
          createdAt: now,
          updatedAt: now,
        });
      }
      for (const s of SAMPLE_STORIES.slice(0, 2)) {
        await addDoc(collection(db, 'stories'), {
          ownerId: activeUser.uid,
          authorName: currentProfile.displayName,
          authorUsername: currentProfile.username,
          authorAvatar: currentProfile.avatarUrl,
          caption: s.caption || '',
          mediaUrl: s.mediaUrl || '',
          bgGradient: s.bgGradient || '',
          isPublic: true,
          expiresAt: new Date(Date.now() + 86400 * 1000).toISOString(),
          createdAt: now,
        });
      }
      for (const g of SAMPLE_GROUPS) {
        const gRef = await addDoc(collection(db, 'groups'), {
          ownerId: activeUser.uid,
          name: g.name,
          description: g.description,
          category: g.category,
          coverUrl: g.coverUrl || '',
          bgGradient: g.bgGradient || '',
          isPublic: true,
          createdAt: now,
        });
        await setDoc(doc(db, 'groupMembers', makeGroupMemberId(gRef.id, activeUser.uid)), {
          groupId: gRef.id,
          groupOwnerId: activeUser.uid,
          groupIsPublic: true,
          ownerId: activeUser.uid,
          memberName: currentProfile.displayName,
          memberAvatar: safeAvatarRef(currentProfile.avatarUrl),
          createdAt: now,
        });
      }
      showToast('Starter feed, stories & groups published!');
    } catch (err) {
      showToast('Could not publish starter content.');
      handleFirestoreError(err, OperationType.WRITE, 'posts');
    } finally {
      setSeeding(false);
    }
  };

  const openComposer = async (mode: ComposerMode, groupId = '') => {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    setComposerMode(mode);
    setComposerGroupId(groupId);
    setComposerOpen(true);
  };

  const handleCreatePost = async (payload: {
    type: PostType;
    caption: string;
    mediaUrl?: string;
    bgGradient?: string;
    audioLabel?: string;
    location?: string;
    groupId?: string;
    groupName?: string;
    isPublic: boolean;
  }) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile) return;
    const now = new Date().toISOString();
    const selectedGroup = payload.groupId
      ? liveGroups.find((g) => g.id === payload.groupId)
      : undefined;
    const effectiveIsPublic = selectedGroup && !selectedGroup.isPublic ? false : payload.isPublic;
    const docData = {
      ownerId: activeUser.uid,
      authorName: currentProfile.displayName,
      authorUsername: currentProfile.username,
      authorAvatar: currentProfile.avatarUrl,
      type: payload.type,
      caption: payload.caption,
      mediaUrl: payload.mediaUrl || '',
      bgGradient: payload.bgGradient || '',
      audioLabel: payload.audioLabel || '',
      location: payload.location || '',
      tags: extractHashtags(payload.caption),
      groupId: selectedGroup ? selectedGroup.id : '',
      groupName: selectedGroup ? selectedGroup.name : '',
      isPublic: effectiveIsPublic,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await addDoc(collection(db, 'posts'), docData);
      showToast(payload.type === 'reel' ? 'Reel published!' : 'Post shared!');
      setActiveTab(payload.type === 'reel' ? 'reels' : 'feed');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'posts');
    }
  };

  const handleCreateStory = async (payload: {
    caption: string;
    mediaUrl?: string;
    bgGradient?: string;
    isPublic: boolean;
  }) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile) return;
    const now = new Date().toISOString();
    try {
      await addDoc(collection(db, 'stories'), {
        ownerId: activeUser.uid,
        authorName: currentProfile.displayName,
        authorUsername: currentProfile.username,
        authorAvatar: currentProfile.avatarUrl,
        caption: payload.caption,
        mediaUrl: payload.mediaUrl || '',
        bgGradient: payload.bgGradient || '',
        isPublic: payload.isPublic,
        expiresAt: new Date(Date.now() + 86400 * 1000).toISOString(),
        createdAt: now,
      });
      showToast('Story added to your tray!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'stories');
    }
  };

  const handleDeleteStory = async (storyId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'stories', storyId));
      showToast('Story deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `stories/${storyId}`);
    }
  };

  const handleReplyStory = async (story: Story, text: string) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile) return;
    await emitNotification(story.ownerId, 'story_reply', `replied to your story: "${text}"`, story.id);
    showToast('Story reply sent!');
  };

  const handleCreateGroup = async (payload: {
    name: string;
    description: string;
    category: string;
    coverUrl?: string;
    bgGradient?: string;
    isPublic: boolean;
  }) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile) return;
    const now = new Date().toISOString();
    try {
      const ref = await addDoc(collection(db, 'groups'), {
        ownerId: activeUser.uid,
        name: payload.name,
        description: payload.description,
        category: payload.category,
        coverUrl: payload.coverUrl || '',
        bgGradient: payload.bgGradient || '',
        isPublic: payload.isPublic,
        createdAt: now,
      });
      await setDoc(doc(db, 'groupMembers', makeGroupMemberId(ref.id, activeUser.uid)), {
        groupId: ref.id,
        groupOwnerId: activeUser.uid,
        groupIsPublic: payload.isPublic,
        ownerId: activeUser.uid,
        memberName: currentProfile.displayName,
        memberAvatar: safeAvatarRef(currentProfile.avatarUrl),
        createdAt: now,
      });
      showToast(`Community "${payload.name}" created!`);
      setActiveTab('communities');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'groups');
    }
  };

  const handleToggleJoinGroup = async (group: Group) => {
    if (group.isSample) {
      showToast('Publish starter content or create a live group to join.');
      return;
    }
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile) return;
    const memId = makeGroupMemberId(group.id, activeUser.uid);
    const already = groupMembers.some((m) => m.id === memId);
    try {
      if (already) {
        await deleteDoc(doc(db, 'groupMembers', memId));
        showToast(`Left ${group.name}`);
      } else {
        await setDoc(doc(db, 'groupMembers', memId), {
          groupId: group.id,
          groupOwnerId: group.ownerId,
          groupIsPublic: group.isPublic,
          ownerId: activeUser.uid,
          memberName: currentProfile.displayName,
          memberAvatar: safeAvatarRef(currentProfile.avatarUrl),
          createdAt: new Date().toISOString(),
        });
        await emitNotification(group.ownerId, 'group_join', `joined ${group.name}`, group.id);
        showToast(`Joined ${group.name}!`);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `groupMembers/${memId}`);
    }
  };

  const handleReact = async (post: Post, type: ReactionType) => {
    if (post.isSample) {
      const signed = await ensureSignedIn();
      if (signed) showToast('Click "Load Sample Feed" on the right to interact with real posts!');
      return;
    }
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile) return;
    const rId = makeReactionId(post.id, activeUser.uid);
    const existing = reactions.find((r) => r.id === rId);
    try {
      if (existing && existing.type === type) {
        await deleteDoc(doc(db, 'reactions', rId));
      } else if (existing) {
        await updateDoc(doc(db, 'reactions', rId), { type });
      } else {
        await setDoc(doc(db, 'reactions', rId), {
          postId: post.id,
          postOwnerId: post.ownerId,
          postIsPublic: post.isPublic,
          ownerId: activeUser.uid,
          userName: currentProfile.displayName,
          userAvatar: safeAvatarRef(currentProfile.avatarUrl),
          type,
          createdAt: new Date().toISOString(),
        });
        await emitNotification(post.ownerId, 'like', `reacted to your post`, post.id);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `reactions/${rId}`);
    }
  };

  const handleAddComment = async (post: Post, text: string) => {
    if (post.isSample) {
      const signed = await ensureSignedIn();
      if (signed) showToast('Load the sample feed or create a post to comment!');
      return;
    }
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile) return;
    try {
      await addDoc(collection(db, 'comments'), {
        postId: post.id,
        postOwnerId: post.ownerId,
        postIsPublic: post.isPublic,
        ownerId: activeUser.uid,
        authorName: currentProfile.displayName,
        authorUsername: currentProfile.username,
        authorAvatar: safeAvatarRef(currentProfile.avatarUrl),
        text,
        createdAt: new Date().toISOString(),
      });
      await emitNotification(post.ownerId, 'comment', `commented: "${text.slice(0, 80)}"`, post.id);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'comments');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'comments', commentId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `comments/${commentId}`);
    }
  };

  const handleToggleBookmark = async (post: Post) => {
    if (post.isSample) {
      showToast('Create or load live posts to save bookmarks.');
      return;
    }
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const bId = makeBookmarkId(activeUser.uid, post.id);
    try {
      if (bookmarkedIds.has(post.id)) {
        await deleteDoc(doc(db, 'bookmarks', bId));
        showToast('Removed from Saved.');
      } else {
        await setDoc(doc(db, 'bookmarks', bId), {
          ownerId: activeUser.uid,
          postId: post.id,
          createdAt: new Date().toISOString(),
        });
        showToast('Saved to your profile!');
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `bookmarks/${bId}`);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'posts', postId));
      showToast('Post deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `posts/${postId}`);
    }
  };

  const handleShare = (post: Post) => {
    const shareUrl = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl);
    }
    showToast('Post link copied to clipboard!');
  };

  const handleToggleFollow = async (targetUid: string, targetName: string) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser || activeUser.uid === targetUid) return;
    const fId = makeFollowId(activeUser.uid, targetUid);
    try {
      if (followingIds.has(targetUid)) {
        await deleteDoc(doc(db, 'follows', fId));
        showToast(`Unfollowed ${targetName}`);
      } else {
        await setDoc(doc(db, 'follows', fId), {
          ownerId: activeUser.uid,
          targetUid,
          createdAt: new Date().toISOString(),
        });
        await emitNotification(targetUid, 'follow', 'started following you', activeUser.uid);
        showToast(`You are now following ${targetName}!`);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `follows/${fId}`);
    }
  };

  const handleSendMessage = async (recipient: Profile, text: string) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser || !currentProfile) return;
    const convId = makeConversationId(activeUser.uid, recipient.uid);
    const participantIds = [activeUser.uid, recipient.uid].sort();
    const now = new Date().toISOString();
    try {
      const convRef = doc(db, 'conversations', convId);
      const existing = conversations.find((c) => c.id === convId);
      if (existing) {
        await updateDoc(convRef, {
          lastMessage: text.slice(0, 500),
          lastSenderId: activeUser.uid,
          updatedAt: now,
        });
      } else {
        await setDoc(convRef, {
          participantIds,
          participantNames: {
            [activeUser.uid]: currentProfile.displayName,
            [recipient.uid]: recipient.displayName,
          },
          participantAvatars: {
            [activeUser.uid]: safeAvatarRef(currentProfile.avatarUrl),
            [recipient.uid]: safeAvatarRef(recipient.avatarUrl),
          },
          lastMessage: text.slice(0, 500),
          lastSenderId: activeUser.uid,
          createdAt: now,
          updatedAt: now,
        });
      }
      await addDoc(collection(db, 'messages'), {
        conversationId: convId,
        ownerId: activeUser.uid,
        recipientId: recipient.uid,
        participantIds,
        text,
        createdAt: now,
      });
      await emitNotification(recipient.uid, 'message', `sent you a message`, convId);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `messages/${convId}`);
    }
  };

  const handleUpdateProfile = async (updates: {
    displayName: string;
    username: string;
    bio: string;
    location: string;
    website: string;
    avatarUrl: string;
    coverUrl: string;
  }) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const now = new Date().toISOString();
    const ref = doc(db, 'profiles', activeUser.uid);
    try {
      const existing = profiles.find((p) => p.uid === activeUser.uid);
      if (existing) {
        await updateDoc(ref, {
          ...updates,
          updatedAt: now,
        });
      } else {
        await setDoc(ref, {
          uid: activeUser.uid,
          ...updates,
          isPublic: true,
          createdAt: now,
          updatedAt: now,
        });
      }
      showToast('Profile updated!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `profiles/${activeUser.uid}`);
    }
  };

  const handleMarkNotifRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
    }
  };

  const handleMarkAllNotifsRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    for (const n of unread) {
      await updateDoc(doc(db, 'notifications', n.id), { read: true });
    }
    showToast('All notifications marked read.');
  };

  const handleDeleteNotif = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `notifications/${id}`);
    }
  };

  const openProfile = (uid: string) => {
    setViewedProfileUid(uid);
    setActiveTab('profile');
  };

  const startMessage = (profile: Profile) => {
    setActiveChatRecipient(profile);
    setActiveTab('messages');
  };

  const handleTagClick = (tag: string) => {
    setExploreTag(tag);
    setActiveTab('explore');
  };

  const activeProfileData = useMemo(() => {
    if (!viewedProfileUid || (user && viewedProfileUid === user.uid)) return currentProfile;
    return profiles.find((p) => p.uid === viewedProfileUid) || null;
  }, [viewedProfileUid, user, currentProfile, profiles]);

  const activeProfilePosts = useMemo(() => {
    if (!activeProfileData) return [];
    return livePosts.filter((p) => p.ownerId === activeProfileData.uid);
  }, [livePosts, activeProfileData]);

  const savedPosts = useMemo(
    () => livePosts.filter((p) => bookmarkedIds.has(p.id)),
    [livePosts, bookmarkedIds]
  );

  const profileFollowerCount = useMemo(() => {
    if (!activeProfileData) return 0;
    return follows.filter((f) => f.targetUid === activeProfileData.uid).length;
  }, [follows, activeProfileData]);

  const profileFollowingCount = useMemo(() => {
    if (!activeProfileData) return 0;
    return follows.filter((f) => f.ownerId === activeProfileData.uid).length;
  }, [follows, activeProfileData]);

  const suggestedCreators = useMemo(
    () => profiles.filter((p) => p.uid !== user?.uid && !followingIds.has(p.uid)).slice(0, 4),
    [profiles, user, followingIds]
  );

  const reelsList = useMemo(() => allPosts.filter((p) => p.type === 'reel'), [allPosts]);

  const navItems: { id: ActiveTab; label: string; Icon: React.ElementType; badge?: number }[] = [
    { id: 'feed', label: 'Home', Icon: Home },
    { id: 'explore', label: 'Explore', Icon: Compass },
    { id: 'reels', label: 'Reels', Icon: Film },
    { id: 'communities', label: 'Groups', Icon: Users },
    { id: 'friends', label: 'Friends', Icon: UserPlus },
    { id: 'messages', label: 'Messages', Icon: MessageCircle },
    { id: 'notifications', label: 'Activity', Icon: Bell, badge: unreadNotifs },
    { id: 'profile', label: 'Profile', Icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#090d16] dark:text-slate-100">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-[#0f1623]/90">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className="flex items-center gap-2"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-fuchsia-600 text-sm font-black text-white shadow-sm">
            V
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
            Siki
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notifications')}
            className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadNotifs > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className="rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Messages"
          >
            <MessageCircle className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1380px] gap-6 px-3 pb-24 pt-4 sm:px-6 lg:pb-10 lg:pt-6">
        {/* Desktop Left Sidebar */}
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-60 shrink-0 flex-col justify-between lg:flex">
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              className="flex items-center gap-2.5 px-3"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-fuchsia-600 text-lg font-black text-white shadow-md shadow-indigo-500/25">
                V
              </span>
              <div className="text-left">
                <p className="font-display text-xl font-extrabold leading-none tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
                  Siki
                </p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Feed · Reels · Groups
                </p>
              </div>
            </button>

            <nav className="space-y-1">
              {navItems.map(({ id, label, Icon, badge }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id === 'profile') setViewedProfileUid(user?.uid || null);
                      setActiveTab(id);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-[#111827] dark:text-white'
                        : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-5 w-5 ${active ? 'text-blue-600 dark:text-blue-400' : ''}`}
                      />
                      {label}
                    </span>
                    {badge && badge > 0 ? (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        {badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => void openComposer('post')}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Create Post
            </button>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300"
            >
              <span className="flex items-center gap-2">
                {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
                {darkMode ? 'Light mode' : 'Dark mode'}
              </span>
              <span className="text-[10px] text-slate-400">{darkMode ? 'ON' : 'OFF'}</span>
            </button>

            {authReady && (
              user && currentProfile ? (
                <button
                  type="button"
                  onClick={() => openProfile(user.uid)}
                  className="flex w-full items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-2.5 text-left shadow-xs hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <Avatar name={currentProfile.displayName} src={currentProfile.avatarUrl} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {currentProfile.displayName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">@{currentProfile.username}</p>
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void ensureSignedIn()}
                  className="w-full rounded-2xl border border-blue-200 bg-blue-50 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
                >
                  Sign in with Google
                </button>
              )
            )}
          </div>
        </aside>

        {/* Main Center Stage */}
        <main className="mx-auto w-full min-w-0 max-w-[660px] flex-1">
          {activeTab === 'feed' && (
            <div className="space-y-4">
              <StoryBar
                stories={allStories}
                currentUid={user?.uid}
                currentUserName={currentProfile?.displayName || 'You'}
                currentUserAvatar={currentProfile?.avatarUrl}
                onAddStory={() => void openComposer('story')}
                onDeleteStory={handleDeleteStory}
                onReplyStory={handleReplyStory}
              />

              {/* Facebook-style Quick Composer */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={currentProfile?.displayName || 'Guest'}
                    src={currentProfile?.avatarUrl}
                    size="md"
                  />
                  <button
                    type="button"
                    onClick={() => void openComposer('post')}
                    className="flex-1 rounded-full bg-slate-100 px-4 py-2.5 text-left text-sm text-slate-500 transition-colors hover:bg-slate-200/75 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    {currentProfile
                      ? `What's on your mind, ${currentProfile.displayName.split(' ')[0]}?`
                      : 'Share a photo, thought, or reel...'}
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => void openComposer('post')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ImagePlus className="h-4 w-4 text-emerald-500" />
                    Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => void openComposer('reel')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Film className="h-4 w-4 text-rose-500" />
                    Reel
                  </button>
                  <button
                    type="button"
                    onClick={() => void openComposer('story')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    Story
                  </button>
                </div>
              </div>

              {livePosts.length === 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-blue-50 to-fuchsia-50 px-4 py-3 dark:border-indigo-500/30 dark:from-indigo-500/10 dark:via-blue-500/10 dark:to-fuchsia-500/10">
                  <div>
                    <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                      Showing community preview posts
                    </p>
                    <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80">
                      Create your first post or load these starters to react, comment & save.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeedStarterContent()}
                    className="rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {seeding ? 'Loading...' : 'Load Sample Feed'}
                  </button>
                </div>
              )}

              <div className="space-y-4">
                {allPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    reactions={reactionsByPost[post.id] || []}
                    comments={commentsByPost[post.id] || []}
                    isBookmarked={bookmarkedIds.has(post.id)}
                    currentUid={user?.uid}
                    onReact={handleReact}
                    onAddComment={handleAddComment}
                    onDeleteComment={handleDeleteComment}
                    onToggleBookmark={handleToggleBookmark}
                    onShare={handleShare}
                    onDeletePost={handleDeletePost}
                    onOpenAuthor={openProfile}
                    onTagClick={handleTagClick}
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'explore' && (
            <ExploreView
              posts={allPosts}
              profiles={profiles}
              reactionsByPost={reactionsByPost}
              commentsByPost={commentsByPost}
              initialTag={exploreTag}
              onClearTag={() => setExploreTag('')}
              onOpenAuthor={openProfile}
            />
          )}

          {activeTab === 'reels' && (
            <ReelsView
              reels={reelsList.length > 0 ? reelsList : allPosts.slice(0, 3)}
              reactionsByPost={reactionsByPost}
              commentsByPost={commentsByPost}
              bookmarkedIds={bookmarkedIds}
              followingIds={followingIds}
              currentUid={user?.uid}
              onReact={handleReact}
              onAddComment={handleAddComment}
              onToggleBookmark={handleToggleBookmark}
              onToggleFollow={handleToggleFollow}
              onShare={handleShare}
              onCreateReel={() => void openComposer('reel')}
            />
          )}

          {activeTab === 'communities' && (
            <CommunitiesView
              groups={allGroups}
              membersByGroup={membersByGroup}
              posts={livePosts}
              currentUid={user?.uid}
              onCreateGroup={() => void openComposer('group')}
              onToggleJoin={handleToggleJoinGroup}
              onPostInGroup={(gid) => void openComposer('post', gid)}
            />
          )}

          {activeTab === 'friends' && (
            <FriendsView
              profiles={profiles}
              currentUid={user?.uid}
              followingIds={followingIds}
              followerIds={followerIds}
              onToggleFollow={handleToggleFollow}
              onStartMessage={startMessage}
              onOpenProfile={openProfile}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesView
              currentUid={user?.uid}
              profiles={profiles}
              conversations={conversations}
              messages={messages}
              activeRecipient={activeChatRecipient}
              onSelectRecipient={setActiveChatRecipient}
              onSendMessage={handleSendMessage}
              onRequireSignIn={() => void ensureSignedIn()}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              currentUid={user?.uid}
              onMarkRead={handleMarkNotifRead}
              onMarkAllRead={handleMarkAllNotifsRead}
              onDelete={handleDeleteNotif}
              onRequireSignIn={() => void ensureSignedIn()}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              profile={activeProfileData}
              isSelf={Boolean(user && (!viewedProfileUid || viewedProfileUid === user.uid))}
              currentUid={user?.uid}
              posts={activeProfilePosts}
              savedPosts={savedPosts}
              followerCount={profileFollowerCount}
              followingCount={profileFollowingCount}
              isFollowing={Boolean(activeProfileData && followingIds.has(activeProfileData.uid))}
              reactionsByPost={reactionsByPost}
              commentsByPost={commentsByPost}
              bookmarkedIds={bookmarkedIds}
              onUpdateProfile={handleUpdateProfile}
              onToggleFollow={handleToggleFollow}
              onMessageProfile={startMessage}
              onReact={handleReact}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
              onToggleBookmark={handleToggleBookmark}
              onShare={handleShare}
              onDeletePost={handleDeletePost}
              onTagClick={handleTagClick}
              onOpenAuthor={openProfile}
              onSignIn={() => void ensureSignedIn()}
              onSignOut={() => {
                void signOutUser();
                showToast('Signed out.');
              }}
            />
          )}
        </main>

        {/* Desktop Right Sidebar */}
        <aside className="sticky top-6 hidden h-fit w-72 shrink-0 space-y-4 xl:block">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Trending Topics
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagClick(tag)}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-blue-100 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-blue-500/20 dark:hover:text-blue-300"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                People to Follow
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('friends')}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                See all
              </button>
            </div>

            {suggestedCreators.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                When new creators join, you can discover and follow them here.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {suggestedCreators.map((p) => (
                  <div key={p.uid} className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openProfile(p.uid)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <Avatar name={p.displayName} src={p.avatarUrl} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                          {p.displayName}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">@{p.username}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleFollow(p.uid, p.displayName)}
                      className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300"
                    >
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Top Communities
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('communities')}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Explore
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {allGroups.slice(0, 3).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveTab('communities')}
                  className="flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70"
                >
                  <div
                    className="h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-slate-200"
                    style={
                      !g.coverUrl
                        ? { background: g.bgGradient || 'linear-gradient(135deg, #2563eb, #9333ea)' }
                        : undefined
                    }
                  >
                    {g.coverUrl && <img src={g.coverUrl} alt={g.name} className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {g.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {g.category} · {(membersByGroup[g.id] || []).length} members
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-[#0f1623]/95">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 ${activeTab === 'feed' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}
          aria-label="Home"
        >
          <Home className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Home</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 ${activeTab === 'explore' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}
          aria-label="Explore"
        >
          <Compass className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Explore</span>
        </button>

        <button
          type="button"
          onClick={() => void openComposer('post')}
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-fuchsia-600 text-white shadow-md"
          aria-label="Create"
        >
          <Plus className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reels')}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 ${activeTab === 'reels' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}
          aria-label="Reels"
        >
          <Film className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Reels</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setViewedProfileUid(user?.uid || null);
            setActiveTab('profile');
          }}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 ${activeTab === 'profile' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}
          aria-label="Profile"
        >
          <UserIcon className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Profile</span>
        </button>
      </nav>

      {/* Unified Create Modal */}
      <CreateModal
        open={composerOpen}
        initialMode={composerMode}
        groups={allGroups}
        defaultGroupId={composerGroupId}
        onClose={() => setComposerOpen(false)}
        onCreatePost={handleCreatePost}
        onCreateStory={handleCreateStory}
        onCreateGroup={handleCreateGroup}
      />

      {/* Deferred Google Sign-In Modal */}
      {signInModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="animate-fade-in relative w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-[#111827]">
            <button
              type="button"
              onClick={() => setSignInModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close sign in dialog"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-fuchsia-600 text-2xl font-black text-white shadow-lg shadow-indigo-500/25">
              V
            </div>
            <h2 className="mt-4 font-display text-xl font-extrabold text-slate-900 dark:text-white">
              Join Siki
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Sign in with Google to publish posts, share stories & reels, react, comment, follow friends, join groups, and chat live.
            </p>

            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.01] dark:bg-white dark:text-slate-900"
            >
              Sign in with Google
            </button>

            {showBrowserLink && (
              <a
                href={normalizeLocalhostUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in Browser to Sign In
              </a>
            )}

            {authError && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                {authError}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xl lg:bottom-6 dark:bg-white dark:text-slate-900">
          {toast}
        </div>
      )}
    </div>
  );
}
