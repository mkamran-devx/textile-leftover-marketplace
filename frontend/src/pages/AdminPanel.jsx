import { useCallback, useMemo, useReducer, useState } from 'react';
import PropTypes from 'prop-types';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  Factory,
  Info,
  Mail,
  Percent,
  RotateCcw,
  Search,
  SearchX,
  ShieldCheck,
  UserCheck,
  Warehouse,
  XCircle,
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/ui/StatCard';
import { useToast } from '../components/ui/Toast';
import { RejectModal, ReviewModal } from '../components/admin/VerificationModals';
import { applicationDetails, initialApplications } from '../data/verificationData';
import { applicationsReducer, businessTypeLabel, maskCnic, runChecks, todayISO } from '../utils/verification';
import { formatDate } from '../utils/format';

const TABS = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
];

const TYPE_OPTIONS = [
  { value: 'ALL', label: 'All business types' },
  { value: 'FACTORY', label: 'Factories' },
  { value: 'WHOLESALER', label: 'Wholesalers' },
];

const EMPTY_COPY = {
  PENDING: {
    icon: ShieldCheck,
    title: 'No applications waiting',
    description: 'You are all caught up. New seller applications appear here as soon as they are submitted.',
  },
  APPROVED: {
    icon: UserCheck,
    title: 'No approved sellers yet',
    description: 'Sellers you approve will be listed here, with the date they were verified.',
  },
  REJECTED: {
    icon: XCircle,
    title: 'No rejected applications',
    description: 'Applications you reject will be kept here so you can reopen them if the seller resubmits.',
  },
};

/**
 * Small pill showing the applicant's business type.
 * @param {{ type: string }} props
 */
function TypePill({ type }) {
  const Icon = type === 'FACTORY' ? Factory : Warehouse;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
      <Icon size={16} />
      {businessTypeLabel(type)}
    </span>
  );
}

TypePill.propTypes = {
  type: PropTypes.string.isRequired,
};

export default function AdminPanel() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [applications, dispatch] = useReducer(applicationsReducer, initialApplications);
  const [tab, setTab] = useState('PENDING');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [modal, setModal] = useState(null);

  const setQuery = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const closeModal = useCallback(() => setModal(null), []);

  const counts = useMemo(() => {
    const result = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
    applications.forEach((app) => {
      result[app.status] += 1;
    });
    return result;
  }, [applications]);

  const decided = counts.APPROVED + counts.REJECTED;
  const approvalRate = decided ? Math.round((counts.APPROVED / decided) * 100) : 0;

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return applications.filter((app) => {
      if (app.status !== tab) return false;
      if (typeFilter !== 'ALL' && app.businessType !== typeFilter) return false;
      if (term && !`${app.id} ${app.name} ${app.email} ${app.ntn}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [applications, tab, typeFilter, query]);

  const active = modal ? applications.find((app) => app.id === modal.id) : null;
  const activeDetails = active ? applicationDetails[active.id] : null;
  const activeChecks = useMemo(
    () => (active && activeDetails ? runChecks(active, activeDetails) : []),
    [active, activeDetails]
  );

  const approve = (app) => {
    dispatch({ type: 'APPROVE', id: app.id, date: todayISO() });
    setModal(null);
    showToast(`${app.name} approved. They can now publish listings.`, 'success');
  };

  const reject = (app, { reason, note }) => {
    dispatch({ type: 'REJECT', id: app.id, date: todayISO(), reason, note });
    setModal(null);
    showToast(`${app.name} rejected. The applicant has been emailed your reason.`, 'error');
  };

  const reopen = (app) => {
    dispatch({ type: 'REOPEN', id: app.id });
    setModal(null);
    setTab('PENDING');
    showToast(`${app.name} moved back to the pending queue.`, 'info');
  };

  const copyNtn = async (app) => {
    try {
      await navigator.clipboard.writeText(app.ntn);
      showToast(`NTN ${app.ntn} copied to your clipboard.`, 'success');
    } catch {
      showToast('Could not copy automatically. Select the NTN and copy it manually.', 'error');
    }
  };

  const clearFilters = () => {
    setQuery('');
    setTypeFilter('ALL');
  };

  const columns = [
    {
      key: 'applicant',
      header: 'Applicant',
      sortable: true,
      sortValue: (app) => app.name,
      render: (app) => (
        <span className="flex items-center gap-3">
          <Avatar name={app.name} size="sm" />
          <span>
            <span className="block font-semibold text-slate-900">{app.name}</span>
            <span className="block text-xs text-slate-500">{app.email}</span>
          </span>
        </span>
      ),
    },
    { key: 'businessType', header: 'Type', sortable: true, render: (app) => <TypePill type={app.businessType} /> },
    {
      key: 'ntn',
      header: 'NTN',
      sortable: true,
      render: (app) => <span className="font-mono tabular-nums">{app.ntn}</span>,
    },
    {
      key: 'cnic',
      header: 'CNIC',
      render: (app) => <span className="font-mono tabular-nums text-slate-500">{maskCnic(app.cnic)}</span>,
    },
    { key: 'appliedOn', header: 'Applied', sortable: true, render: (app) => formatDate(app.appliedOn) },
    {
      key: 'checks',
      header: 'Auto checks',
      sortable: true,
      sortValue: (app) => runChecks(app, applicationDetails[app.id]).filter((c) => c.ok).length,
      render: (app) => {
        const checks = runChecks(app, applicationDetails[app.id]);
        const passed = checks.filter((c) => c.ok).length;
        const allPassed = passed === checks.length;
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums ${
              allPassed ? 'text-emerald-600' : 'text-amber-600'
            }`}
          >
            {allPassed ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            {passed} of {checks.length}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (app) => <Badge status={app.status} label={app.status === 'PENDING' ? 'Pending review' : undefined} />,
    },
    {
      key: 'reviewedOn',
      header: 'Reviewed',
      sortable: true,
      render: (app) => (app.reviewedOn ? formatDate(app.reviewedOn) : <span className="text-slate-400">Not yet</span>),
    },
  ];

  const getActions = (app) => [
    { label: 'Review application', icon: Eye, onClick: () => setModal({ type: 'review', id: app.id }) },
    {
      label: 'Review and approve',
      icon: CheckCircle2,
      hidden: app.status !== 'PENDING',
      onClick: () => setModal({ type: 'review', id: app.id }),
    },
    {
      label: 'Reject application',
      icon: XCircle,
      danger: true,
      hidden: app.status !== 'PENDING',
      onClick: () => setModal({ type: 'reject', id: app.id }),
    },
    { label: 'Reopen application', icon: RotateCcw, hidden: app.status !== 'REJECTED', onClick: () => reopen(app) },
    { label: 'Copy NTN', icon: Copy, onClick: () => copyNtn(app) },
    {
      label: 'Email applicant',
      icon: Mail,
      onClick: () => showToast(`Draft email to ${app.email} opened in your mail app.`, 'info'),
    },
  ];

  const empty = EMPTY_COPY[tab];
  const isFiltered = Boolean(query.trim()) || typeFilter !== 'ALL';

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Seller verification</h1>
          <p className="mt-1 text-sm text-slate-500">
            Check NTN and CNIC documents before factories and wholesalers can publish listings.
          </p>
        </div>
        <Button
          variant="secondary"
          icon={Download}
          onClick={() => showToast('Your verification report is being prepared.', 'info')}
        >
          Export report
        </Button>
      </div>

      <section aria-label="Verification metrics" className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending review" value={counts.PENDING} icon={Clock} />
        <StatCard label="Approved sellers" value={counts.APPROVED} icon={UserCheck} trend={25} trendLabel="vs last week" />
        <StatCard label="Rejected" value={counts.REJECTED} icon={XCircle} />
        <StatCard label="Approval rate" value={`${approvalRate}%`} icon={Percent} />
      </section>

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <Info size={20} className="mt-0.5 shrink-0 text-blue-600" />
        <p className="text-sm text-blue-900">
          Sellers cannot publish listings until you approve them. Rejected applicants are emailed your reason and can
          resubmit corrected documents.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-6 pb-4">
          <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="Filter applications by status">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  tab === key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    tab === key ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {counts[key]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, NTN or application ID"
                aria-label="Search applications"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="type-filter" className="sr-only">
                Filter by business type
              </label>
              <select
                id="type-filter"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-transparent focus:ring-2 focus:ring-indigo-500 sm:w-56"
              >
                {TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {rows.length > 0 ? (
          <DataTable
            columns={columns}
            rows={rows}
            rowKey="id"
            getActions={getActions}
            initialSort={{ key: 'appliedOn', direction: 'asc' }}
          />
        ) : (
          <div className="border-t border-slate-200">
            {isFiltered ? (
              <EmptyState
                bordered={false}
                icon={SearchX}
                title="No applications match your filters"
                description="Try a different search term or business type, or clear the filters to see everything in this tab."
                action={{ label: 'Clear filters', onClick: clearFilters }}
              />
            ) : (
              <EmptyState
                bordered={false}
                icon={empty.icon}
                title={empty.title}
                description={empty.description}
                action={tab === 'PENDING' ? { label: 'View approved sellers', onClick: () => setTab('APPROVED') } : undefined}
              />
            )}
          </div>
        )}
      </section>

      {modal && modal.type === 'review' && active && activeDetails && (
        <ReviewModal
          key={active.id}
          application={active}
          details={activeDetails}
          checks={activeChecks}
          onClose={closeModal}
          onApprove={() => approve(active)}
          onReject={() => setModal({ type: 'reject', id: active.id })}
          onReopen={() => reopen(active)}
        />
      )}
      {modal && modal.type === 'reject' && active && (
        <RejectModal key={active.id} application={active} onClose={closeModal} onConfirm={(result) => reject(active, result)} />
      )}
    </div>
  );
}