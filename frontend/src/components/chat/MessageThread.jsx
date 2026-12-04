import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  BadgeCheck,
  Info,
  Mail,
  MoreHorizontal,
  Pin,
  PinOff,
  Send,
  Star,
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import { TypingIndicator } from '../negotiation/MessageBubble';
import { QUICK_REPLIES } from '../../data/chatData';
import { MAX_MESSAGE, groupByDay } from '../../utils/chat';
import { formatNumber, formatTime } from '../../utils/format';

/**
 * One entry in the thread: a system notice or a chat bubble.
 * @param {{ message: { id: number, kind: 'system'|'text', from?: 'buyer'|'seller', text: string, time: number } }} props
 */
function Bubble({ message }) {
  if (message.kind === 'system') {
    return (
      <div className="flex justify-center">
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          <Info size={16} className="shrink-0" />
          <span className="truncate">{message.text}</span>
        </span>
      </div>
    );
  }

  const mine = message.from === 'buyer';
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className="max-w-[85%] sm:max-w-md">
        <div
          className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
            mine ? 'rounded-br-md bg-indigo-600 text-white' : 'rounded-bl-md border border-slate-200 bg-white text-slate-700'
          }`}
        >
          {message.text}
        </div>
        <p className={`mt-1 text-xs tabular-nums text-slate-500 ${mine ? 'pr-1 text-right' : 'pl-1'}`}>
          {formatTime(message.time)}
        </p>
      </div>
    </div>
  );
}

Bubble.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.number.isRequired,
    kind: PropTypes.oneOf(['system', 'text']).isRequired,
    from: PropTypes.oneOf(['buyer', 'seller']),
    text: PropTypes.string.isRequired,
    time: PropTypes.number.isRequired,
  }).isRequired,
};

/**
 * Header, message list and composer for one conversation. Give it a `key` of the conversation id so the draft resets.
 * @param {{
 *  conversation: { id: string, seller: string, role: string, online: boolean, pinned: boolean, archived: boolean, messages: Array<object> },
 *  profile: { initials: string, city: string, responseTime: string },
 *  typing: boolean,
 *  onSend: (text: string) => void,
 *  onBack: Function,
 *  onInfo: Function,
 *  onTogglePin: Function,
 *  onMarkUnread: Function,
 *  onArchive: Function,
 *  onRestore: Function,
 *  onViewReviews: Function
 * }} props
 */
export default function MessageThread({
  conversation,
  profile,
  typing,
  onSend,
  onBack,
  onInfo,
  onTogglePin,
  onMarkUnread,
  onArchive,
  onRestore,
  onViewReviews,
}) {
  const [draft, setDraft] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollRef = useRef(null);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  const trimmed = draft.trim();
  const tooLong = draft.length > MAX_MESSAGE;
  const error = tooLong
    ? `Messages are limited to ${formatNumber(MAX_MESSAGE)} characters. Shorten yours by ${draft.length - MAX_MESSAGE}.`
    : '';
  const canSend = trimmed.length > 0 && !tooLong;
  const groups = groupByDay(conversation.messages);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [conversation.messages.length, typing]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const submit = (event) => {
    if (event) event.preventDefault();
    if (!canSend) return;
    onSend(trimmed);
    setDraft('');
  };

  const useQuickReply = (text) => {
    setDraft(text);
    if (inputRef.current) inputRef.current.focus();
  };

  const menuItems = [
    { label: conversation.pinned ? 'Unpin conversation' : 'Pin conversation', icon: conversation.pinned ? PinOff : Pin, onClick: onTogglePin },
    { label: 'Mark as unread', icon: Mail, onClick: onMarkUnread },
    { label: 'Read seller reviews', icon: Star, onClick: onViewReviews },
    conversation.archived
      ? { label: 'Restore conversation', icon: ArchiveRestore, onClick: onRestore }
      : { label: 'Archive conversation', icon: Archive, onClick: onArchive },
  ];

  const subtitle = typing
    ? 'Typing a reply'
    : conversation.online
      ? 'Online now'
      : `Typically replies ${profile.responseTime.toLowerCase()}`;

  return (
    <div className="flex min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
        >
          <ArrowLeft size={20} />
        </button>
        <Avatar initials={profile.initials} name={conversation.seller} online={conversation.online} />
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 truncate text-base font-semibold text-slate-900">
            <span className="truncate">{conversation.seller}</span>
            <BadgeCheck size={16} className="shrink-0 text-emerald-600" aria-label="Verified seller" />
          </h2>
          <p className={`truncate text-sm ${conversation.online || typing ? 'font-medium text-emerald-600' : 'text-slate-500'}`}>
            {subtitle}
            <span className="font-normal text-slate-500">
              {' '}
              | {conversation.role}, {profile.city}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onInfo}
          aria-label="Conversation details"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 xl:hidden"
        >
          <Info size={20} />
        </button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Conversation actions"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <MoreHorizontal size={20} />
          </button>
          {menuOpen && (
            <div role="menu" className="absolute right-0 z-20 mt-2 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
              {menuItems.map(({ label, icon: Icon, onClick }) => (
                <button
                  key={label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onClick();
                  }}
                  className="flex h-10 w-full items-center gap-2.5 px-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:bg-slate-50"
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-4 py-5 sm:px-6">
        {groups.map((group) => (
          <div key={group.key} className="mb-5">
            <div className="mb-4 flex justify-center">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-500 ring-1 ring-slate-200">
                {group.label}
              </span>
            </div>
            <div className="space-y-3">
              {group.items.map((message) => (
                <Bubble key={message.id} message={message} />
              ))}
            </div>
          </div>
        ))}
        {typing && <TypingIndicator seller={conversation.seller} initials={profile.initials} />}
      </div>

      {conversation.archived ? (
        <div className="flex flex-col gap-3 border-t border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-slate-500">This conversation is archived. Restore it to send a message.</p>
          <Button icon={ArchiveRestore} onClick={onRestore}>
            Restore conversation
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="border-t border-slate-200 bg-white p-4 sm:px-6">
          <div className="mb-3 flex gap-2 overflow-x-auto" aria-label="Quick replies">
            {QUICK_REPLIES.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => useQuickReply(reply)}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {reply}
              </button>
            ))}
          </div>

          <label htmlFor="chat-message" className="sr-only">
            Message to {conversation.seller}
          </label>
          <div className="flex items-end gap-3">
            <textarea
              id="chat-message"
              ref={inputRef}
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder={`Write a message to ${conversation.seller}`}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'chat-message-error' : 'chat-message-hint'}
              className={`min-w-0 flex-1 resize-none rounded-lg border px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 ${
                error ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500'
              }`}
            />
            <Button type="submit" icon={Send} disabled={!canSend}>
              Send
            </Button>
          </div>
          <div className="mt-1.5 flex items-start justify-between gap-4">
            {error ? (
              <p id="chat-message-error" className="text-xs text-rose-600">
                {error}
              </p>
            ) : (
              <p id="chat-message-hint" className="text-xs text-slate-500">
                Press Enter to send, Shift and Enter for a new line.
              </p>
            )}
            {draft.length > MAX_MESSAGE * 0.8 && (
              <span className={`shrink-0 text-xs tabular-nums ${tooLong ? 'text-rose-600' : 'text-slate-500'}`}>
                {draft.length} / {formatNumber(MAX_MESSAGE)}
              </span>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

MessageThread.propTypes = {
  conversation: PropTypes.shape({
    id: PropTypes.string.isRequired,
    seller: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    online: PropTypes.bool.isRequired,
    pinned: PropTypes.bool.isRequired,
    archived: PropTypes.bool.isRequired,
    messages: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  profile: PropTypes.shape({
    initials: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    responseTime: PropTypes.string.isRequired,
  }).isRequired,
  typing: PropTypes.bool.isRequired,
  onSend: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onInfo: PropTypes.func.isRequired,
  onTogglePin: PropTypes.func.isRequired,
  onMarkUnread: PropTypes.func.isRequired,
  onArchive: PropTypes.func.isRequired,
  onRestore: PropTypes.func.isRequired,
  onViewReviews: PropTypes.func.isRequired,
};