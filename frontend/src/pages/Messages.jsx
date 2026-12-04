import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck, MessageSquare, Store } from 'lucide-react';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import ContextPanel from '../components/chat/ContextPanel';
import ConversationList from '../components/chat/ConversationList';
import MessageThread from '../components/chat/MessageThread';
import { initialConversations } from '../data/chatData';
import { mockListings, mockOrders } from '../data/mockData';
import { sellerProfiles } from '../data/listingDetails';
import { chatReducer, pickReply, sortConversations } from '../utils/chat';

const REPLY_DELAY = 2000;

export default function Messages() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [conversations, dispatch] = useReducer(chatReducer, initialConversations);
  const [activeId, setActiveId] = useState(() => {
    const first = sortConversations(initialConversations.filter((c) => !c.archived))[0];
    return first ? first.id : null;
  });
  const [filter, setFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [mobileView, setMobileView] = useState('list');
  const [infoOpen, setInfoOpen] = useState(false);
  const [typingId, setTypingId] = useState(null);

  const activeRef = useRef(activeId);
  const idRef = useRef(1000);
  const timers = useRef([]);
  const pending = useRef(new Set());

  useEffect(() => {
    activeRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((timer) => clearTimeout(timer));
  }, []);

  const closeInfo = useCallback(() => setInfoOpen(false), []);

  const counts = useMemo(
    () => ({
      ALL: conversations.filter((c) => !c.archived).length,
      UNREAD: conversations.filter((c) => !c.archived && c.unread > 0).length,
      ARCHIVED: conversations.filter((c) => c.archived).length,
    }),
    [conversations]
  );
  const totalUnread = conversations.reduce((sum, c) => sum + (c.archived ? 0 : c.unread), 0);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return sortConversations(
      conversations.filter((c) => {
        if (filter === 'ARCHIVED' ? !c.archived : c.archived) return false;
        if (filter === 'UNREAD' && c.unread === 0) return false;
        if (term) {
          const haystack = `${c.seller} ${c.messages.map((m) => m.text).join(' ')}`.toLowerCase();
          if (!haystack.includes(term)) return false;
        }
        return true;
      })
    );
  }, [conversations, filter, query]);

  const active = conversations.find((c) => c.id === activeId) || null;
  const profile = active ? sellerProfiles[active.seller] : null;
  const listing = active ? mockListings.find((item) => item.id === active.listingId) || null : null;
  const order = active && active.orderId ? mockOrders.find((item) => item.id === active.orderId) || null : null;
  const rating = active ? mockListings.find((item) => item.seller === active.seller)?.sellerRating ?? 4.8 : 4.8;

  const handleSelect = (id) => {
    setActiveId(id);
    setMobileView('thread');
    dispatch({ type: 'OPEN', id });
  };

  const closeThread = () => {
    setActiveId(null);
    setMobileView('list');
  };

  const handleSend = (text) => {
    if (!active) return;
    const { id, seller } = active;
    idRef.current += 1;
    dispatch({ type: 'SEND', id, msgId: idRef.current, text, time: Date.now() });

    if (pending.current.has(id)) return;
    pending.current.add(id);
    setTypingId(id);

    timers.current.push(
      setTimeout(() => {
        pending.current.delete(id);
        setTypingId((current) => (current === id ? null : current));
        idRef.current += 1;
        const viewing = activeRef.current === id;
        dispatch({ type: 'RECEIVE', id, msgId: idRef.current, text: pickReply(text), time: Date.now(), viewing });
        if (!viewing) showToast(`New message from ${seller}.`, 'info');
      }, REPLY_DELAY)
    );
  };

  const handleArchive = () => {
    dispatch({ type: 'ARCHIVE', id: active.id });
    showToast(`${active.seller} archived. Find it under the Archived tab.`, 'info');
    closeThread();
  };

  const handleRestore = () => {
    dispatch({ type: 'RESTORE', id: active.id });
    showToast(`${active.seller} restored to your inbox.`, 'success');
  };

  const handleMarkUnread = () => {
    dispatch({ type: 'MARK_UNREAD', id: active.id });
    showToast(`Conversation with ${active.seller} marked as unread.`, 'info');
    closeThread();
  };

  const handleTogglePin = () => {
    dispatch({ type: 'TOGGLE_PIN', id: active.id });
    showToast(active.pinned ? `${active.seller} unpinned.` : `${active.seller} pinned to the top.`, 'info');
  };

  const markAllRead = () => {
    dispatch({ type: 'MARK_ALL_READ' });
    showToast('All conversations marked as read.', 'success');
  };

  const contextProps = active && profile
    ? {
        conversation: active,
        profile,
        rating,
        listing,
        order,
        onViewListing: () => navigate(`/listings/${listing.id}`),
        onNegotiate: () => {
          showToast(`Starting AI negotiation with ${active.seller}.`, 'info');
          navigate(`/negotiations?listing=${listing.id}`);
        },
        onViewOrder: () => navigate(`/orders/${order.id}`),
        onViewReviews: () => navigate(`/reviews?seller=${encodeURIComponent(active.seller)}`),
      }
    : null;

  const showThread = mobileView === 'thread';

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Messages</h1>
          <p className="mt-1 text-sm text-slate-500">
            {totalUnread > 0
              ? `You have ${totalUnread} unread ${totalUnread === 1 ? 'message' : 'messages'} from sellers.`
              : 'Ask sellers about stock, samples, pricing and delivery before you order.'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={CheckCheck} onClick={markAllRead} disabled={totalUnread === 0}>
            Mark all as read
          </Button>
          <Button icon={Store} onClick={() => navigate('/marketplace')}>
            Browse marketplace
          </Button>
        </div>
      </div>

      <div className="grid h-[calc(100vh-18rem)] min-h-[36rem] grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)_20rem]">
        <section
          aria-label="Conversations"
          className={`min-h-0 flex-col border-r border-slate-200 ${showThread ? 'hidden lg:flex' : 'flex'}`}
        >
          <ConversationList
            conversations={visible}
            activeId={activeId}
            onSelect={handleSelect}
            query={query}
            onQueryChange={setQuery}
            filter={filter}
            onFilterChange={setFilter}
            counts={counts}
            onBrowse={() => navigate('/marketplace')}
          />
        </section>

        <section aria-label="Conversation" className={`min-h-0 flex-col ${showThread ? 'flex' : 'hidden lg:flex'}`}>
          {active && profile ? (
            <MessageThread
              key={active.id}
              conversation={active}
              profile={profile}
              typing={typingId === active.id}
              onSend={handleSend}
              onBack={() => setMobileView('list')}
              onInfo={() => setInfoOpen(true)}
              onTogglePin={handleTogglePin}
              onMarkUnread={handleMarkUnread}
              onArchive={handleArchive}
              onRestore={handleRestore}
              onViewReviews={() => navigate(`/reviews?seller=${encodeURIComponent(active.seller)}`)}
            />
          ) : (
            <div className="flex flex-1 items-center justify-center bg-slate-50">
              <EmptyState
                bordered={false}
                icon={MessageSquare}
                title="Select a conversation"
                description="Choose a seller from the list to read your messages, or find new stock to ask about."
                action={{ label: 'Browse marketplace', icon: Store, onClick: () => navigate('/marketplace') }}
              />
            </div>
          )}
        </section>

        {contextProps && (
          <aside aria-label="Conversation details" className="hidden min-h-0 overflow-y-auto border-l border-slate-200 p-6 xl:block">
            <ContextPanel {...contextProps} />
          </aside>
        )}
      </div>

      {infoOpen && contextProps && (
        <Modal
          title="Conversation details"
          description={`Seller, listing and order context for ${active.seller}.`}
          onClose={closeInfo}
          size="sm"
        >
          <ContextPanel {...contextProps} />
        </Modal>
      )}
    </div>
  );
}