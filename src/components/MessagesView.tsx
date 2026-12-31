import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import type { Conversation, Message, Profile } from '../types';
import { Avatar } from './Avatar';
import { formatRelativeTime } from '../utils/media';

interface MessagesViewProps {
  currentUid?: string | null;
  profiles: Profile[];
  conversations: Conversation[];
  messages: Message[];
  activeRecipient: Profile | null;
  onSelectRecipient: (profile: Profile) => void;
  onSendMessage: (recipient: Profile, text: string) => Promise<void>;
  onRequireSignIn: () => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  currentUid,
  profiles,
  conversations,
  messages,
  activeRecipient,
  onSelectRecipient,
  onSendMessage,
  onRequireSignIn,
}) => {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const otherProfiles = profiles.filter((p) => p.uid !== currentUid);

  const activeConvId =
    currentUid && activeRecipient ? [currentUid, activeRecipient.uid].sort().join('__') : null;

  const activeMessages = activeConvId
    ? messages
        .filter((m) => m.conversationId === activeConvId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, activeConvId]);

  if (!currentUid) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs dark:border-slate-800 dark:bg-[#111827]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-fuchsia-600 text-white">
          <MessageCircle className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
          Real-time Direct Messages
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
          Sign in with Google to chat 1-on-1 with friends and creators across Siki.
        </p>
        <button
          type="button"
          onClick={onRequireSignIn}
          className="mt-5 rounded-full bg-gradient-to-r from-blue-600 to-fuchsia-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:brightness-110"
        >
          Sign in to Message
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecipient || !text.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(activeRecipient, text.trim());
      setText('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-150px)] min-h-[480px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-[#111827]">
      <aside className="flex w-32 shrink-0 flex-col border-r border-slate-100 sm:w-64 dark:border-slate-800">
        <div className="border-b border-slate-100 px-3 py-3.5 sm:px-4 dark:border-slate-800">
          <h2 className="font-display text-sm font-bold text-slate-900 sm:text-base dark:text-white">
            Messages
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {conversations.length > 0 && (
            <div className="mb-3 space-y-1">
              <p className="hidden px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:block">
                Chats
              </p>
              {conversations.map((conv) => {
                const otherUid = conv.participantIds.find((id) => id !== currentUid) || '';
                const name = conv.participantNames[otherUid] || 'Member';
                const avatar = conv.participantAvatars?.[otherUid] || '';
                const matched =
                  otherProfiles.find((p) => p.uid === otherUid) ||
                  ({
                    uid: otherUid,
                    displayName: name,
                    username: 'member',
                    bio: '',
                    avatarUrl: avatar,
                    coverUrl: '',
                    location: '',
                    website: '',
                    isPublic: true,
                    createdAt: conv.createdAt,
                    updatedAt: conv.updatedAt,
                  } as Profile);
                const selected = activeRecipient?.uid === otherUid;

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => onSelectRecipient(matched)}
                    className={`flex w-full items-center gap-2.5 rounded-2xl p-2 text-left transition-colors ${
                      selected
                        ? 'bg-blue-50 dark:bg-blue-500/15'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <Avatar name={name} src={avatar} size="sm" />
                    <div className="hidden min-w-0 flex-1 sm:block">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {conv.lastMessage}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {otherProfiles.length > 0 && (
            <div className="space-y-1">
              <p className="hidden px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:block">
                People
              </p>
              {otherProfiles
                .filter(
                  (p) => !conversations.some((c) => c.participantIds.includes(p.uid))
                )
                .map((person) => {
                  const selected = activeRecipient?.uid === person.uid;
                  return (
                    <button
                      key={person.uid}
                      type="button"
                      onClick={() => onSelectRecipient(person)}
                      className={`flex w-full items-center gap-2.5 rounded-2xl p-2 text-left transition-colors ${
                        selected
                          ? 'bg-blue-50 dark:bg-blue-500/15'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <Avatar name={person.displayName} src={person.avatarUrl} size="sm" />
                      <div className="hidden min-w-0 flex-1 sm:block">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {person.displayName}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">Start chat</p>
                      </div>
                    </button>
                  );
                })}
            </div>
          )}

          {conversations.length === 0 && otherProfiles.length === 0 && (
            <p className="p-3 text-center text-[11px] text-slate-400">
              No other members online yet.
            </p>
          )}
        </div>
      </aside>

      <section className="flex flex-1 flex-col">
        {!activeRecipient ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <MessageCircle className="h-10 w-10 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
              Select a conversation
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Pick a person from the left to send a real-time message.
            </p>
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <Avatar name={activeRecipient.displayName} src={activeRecipient.avatarUrl} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {activeRecipient.displayName}
                </p>
                <p className="truncate text-xs text-slate-500">@{activeRecipient.username}</p>
              </div>
            </header>

            <div className="flex-1 space-y-2.5 overflow-y-auto bg-slate-50/60 p-4 dark:bg-slate-900/40">
              {activeMessages.length === 0 ? (
                <p className="py-12 text-center text-xs text-slate-400">
                  Say hello to {activeRecipient.displayName.split(' ')[0]} 👋
                </p>
              ) : (
                activeMessages.map((msg) => {
                  const mine = msg.ownerId === currentUid;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-2xs ${
                          mine
                            ? 'rounded-br-md bg-gradient-to-tr from-blue-600 to-indigo-600 text-white'
                            : 'rounded-bl-md bg-white text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-slate-400">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={1500}
                placeholder="Write a message..."
                className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={!text.trim() || sending}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-fuchsia-600 text-white shadow-sm disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
};
