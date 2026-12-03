import PropTypes from 'prop-types';
import { Archive, CheckCircle2, MessageSquare, Pin, Search, SearchX, X } from 'lucide-react';
import Avatar from '../ui/Avatar';
import EmptyState from '../ui/EmptyState';
import { sellerProfiles } from '../../data/listingDetails';
import { formatListTime, lastMessage, previewText } from '../../utils/chat';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'UNREAD', label: 'Unread' },
  { key: 'ARCHIVED', label: 'Archived' },
];

/**
 * Searchable, filterable list of conversations.
 * @param {{
 *  conversations: Array<object>,
 *  activeId: string|null,
 *  onSelect: (id: string) => void,
 *  query: string,
 *  onQueryChange: (value: string) => void,
 *  filter: 'ALL'|'UNREAD'|'ARCHIVED',
 *  onFilterChange: (filter: string) => void,
 *  counts: { ALL: number, UNREAD: number, ARCHIVED: number },
 *  onBrowse: Function
 * }} props
 */
export default function ConversationList({
  conversations,
  activeId,
  onSelect,
  query,
  onQueryChange,
  filter,
  onFilterChange,
  counts,
  onBrowse,
}) {
  const searching = Boolean(query.trim());

  let empty = {
    icon: MessageSquare,
    title: 'No conversations yet',
    description: 'Message a seller from any listing and the conversation will appear here.',
    action: { label: 'Browse marketplace', onClick: onBrowse },
  };
  if (searching) {
    empty = {
      icon: SearchX,
      title: 'No conversations match',
      description: 'Try a different seller name or keyword.',
      action: { label: 'Clear search', onClick: () => onQueryChange('') },
    };
  } else if (filter === 'UNREAD') {
    empty = {
      icon: CheckCircle2,
      title: 'You are all caught up',
      description: 'There are no unread messages right now.',
      action: { label: 'Show all conversations', onClick: () => onFilterChange('ALL') },
    };
  } else if (filter === 'ARCHIVED') {
    empty = {
      icon: Archive,
      title: 'Nothing archived',
      description: 'Archive finished conversations to keep your inbox tidy. You can restore them any time.',
      action: { label: 'Show all conversations', onClick: () => onFilterChange('ALL') },
    };
  }

  return (
    <div className="flex min-h-0 flex-col">
      <div className="border-b border-slate-200 p-4">
        <div className="relative">
          <label htmlFor="conversation-search" className="sr-only">
            Search conversations
          </label>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="conversation-search"
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search sellers and messages"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-9 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="mt-3 flex gap-2" role="tablist" aria-label="Filter conversations">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              onClick={() => onFilterChange(key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                filter === key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                  filter === key ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {counts[key]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {conversations.length > 0 ? (
        <ul className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto">
          {conversations.map((conversation) => {
            const profile = sellerProfiles[conversation.seller];
            const last = lastMessage(conversation);
            const active = conversation.id === activeId;
            const unread = conversation.unread > 0;

            return (
              <li key={conversation.id}>
                <button
                  type="button"
                  onClick={() => onSelect(conversation.id)}
                  aria-current={active ? 'true' : undefined}
                  className={`flex w-full items-start gap-3 px-4 py-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 ${
                    active ? 'bg-indigo-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <Avatar initials={profile.initials} name={conversation.seller} online={conversation.online} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate text-sm text-slate-900 ${unread ? 'font-bold' : 'font-semibold'}`}>
                        {conversation.seller}
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-slate-500">{formatListTime(last.time)}</span>
                    </span>
                    <span className="mt-0.5 flex items-center gap-2">
                      <span className={`min-w-0 flex-1 truncate text-sm ${unread ? 'font-medium text-slate-900' : 'text-slate-500'}`}>
                        {previewText(conversation)}
                      </span>
                      {conversation.pinned && <Pin size={16} className="shrink-0 text-slate-400" aria-label="Pinned" />}
                      {unread && (
                        <span className="inline-flex min-w-[1.25rem] shrink-0 items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                          {conversation.unread}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <EmptyState bordered={false} icon={empty.icon} title={empty.title} description={empty.description} action={empty.action} />
        </div>
      )}
    </div>
  );
}

ConversationList.propTypes = {
  conversations: PropTypes.arrayOf(PropTypes.object).isRequired,
  activeId: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  query: PropTypes.string.isRequired,
  onQueryChange: PropTypes.func.isRequired,
  filter: PropTypes.oneOf(['ALL', 'UNREAD', 'ARCHIVED']).isRequired,
  onFilterChange: PropTypes.func.isRequired,
  counts: PropTypes.shape({
    ALL: PropTypes.number.isRequired,
    UNREAD: PropTypes.number.isRequired,
    ARCHIVED: PropTypes.number.isRequired,
  }).isRequired,
  onBrowse: PropTypes.func.isRequired,
};