import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  User,
  XCircle,
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { MANUAL_CHECKS, REJECTION_REASONS } from '../../data/verificationData';
import { businessTypeLabel, maskCnic } from '../../utils/verification';
import { formatDate } from '../../utils/format';

const INPUT =
  'w-full rounded-lg border px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2';
const RING_OK = 'border-slate-300 focus:ring-indigo-500';
const RING_BAD = 'border-rose-300 focus:ring-rose-500';

const applicationShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  email: PropTypes.string.isRequired,
  ntn: PropTypes.string.isRequired,
  cnic: PropTypes.string.isRequired,
  appliedOn: PropTypes.string.isRequired,
  businessType: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  reviewedOn: PropTypes.string,
  reason: PropTypes.string,
  note: PropTypes.string,
});

function previewLines(doc, application, details) {
  if (doc.kind === 'ntn') {
    return [
      ['Registered name', application.name],
      ['NTN', application.ntn],
      ['Issued by', 'Federal Board of Revenue'],
    ];
  }
  if (doc.kind === 'cnic') {
    return [
      ['Name', details.owner],
      ['CNIC', application.cnic],
      ['Issued by', 'NADRA'],
    ];
  }
  return [
    ['Business', application.name],
    ['Service address', details.address],
    ['Document', 'Utility bill'],
  ];
}

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm text-slate-900">{children}</dd>
      </div>
    </div>
  );
}

DetailRow.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-rose-600">
      {message}
    </p>
  );
}

FieldError.propTypes = {
  id: PropTypes.string.isRequired,
  message: PropTypes.string,
};

/**
 * Full application review: business details, automated checks, documents and the manual checklist.
 * @param {{
 *  application: object,
 *  details: object,
 *  checks: Array<{ label: string, ok: boolean, hint?: string }>,
 *  onClose: Function,
 *  onApprove: Function,
 *  onReject: Function,
 *  onReopen: Function
 * }} props
 */
export function ReviewModal({ application, details, checks, onClose, onApprove, onReject, onReopen }) {
  const [showCnic, setShowCnic] = useState(false);
  const [openDoc, setOpenDoc] = useState(null);
  const [done, setDone] = useState(() => MANUAL_CHECKS.map(() => false));

  const isPending = application.status === 'PENDING';
  const allDone = done.every(Boolean);
  const failed = checks.filter((check) => !check.ok).length;

  const toggleCheck = (index) => setDone((list) => list.map((value, i) => (i === index ? !value : value)));

  let footer = (
    <Button variant="secondary" onClick={onClose}>
      Close
    </Button>
  );
  if (isPending) {
    footer = (
      <>
        <Button variant="danger" icon={XCircle} onClick={onReject}>
          Reject application
        </Button>
        <Button icon={CheckCircle2} disabled={!allDone} onClick={onApprove}>
          Approve seller
        </Button>
      </>
    );
  } else if (application.status === 'REJECTED') {
    footer = (
      <>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        <Button icon={RotateCcw} onClick={onReopen}>
          Reopen application
        </Button>
      </>
    );
  }

  return (
    <Modal
      title="Review application"
      description={`${application.id}, submitted ${formatDate(application.appliedOn)}`}
      onClose={onClose}
      size="lg"
      footer={footer}
    >
      <div className="space-y-7">
        <div className="flex items-center gap-4">
          <Avatar name={application.name} size="lg" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-semibold text-slate-900">{application.name}</h3>
            <p className="truncate text-sm text-slate-500">
              {businessTypeLabel(application.businessType)}, {details.city}
            </p>
          </div>
          <Badge status={application.status} label={isPending ? 'Pending review' : undefined} />
        </div>

        <section aria-label="Business details">
          <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">Business details</h4>
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailRow icon={User} label="Owner">
              {details.owner}
            </DetailRow>
            <DetailRow icon={Mail} label="Email">
              {application.email}
            </DetailRow>
            <DetailRow icon={Phone} label="Phone">
              {details.phone}
            </DetailRow>
            <DetailRow icon={MapPin} label="Address">
              {details.address}
            </DetailRow>
            <DetailRow icon={Hash} label="NTN">
              <span className="font-mono tabular-nums">{application.ntn}</span>
            </DetailRow>
            <DetailRow icon={CreditCard} label="CNIC">
              <span className="inline-flex items-center gap-2">
                <span className="font-mono tabular-nums">{showCnic ? application.cnic : maskCnic(application.cnic)}</span>
                <button
                  type="button"
                  onClick={() => setShowCnic((v) => !v)}
                  aria-label={showCnic ? 'Hide CNIC' : 'Show full CNIC'}
                  className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  {showCnic ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </DetailRow>
          </dl>
        </section>

        <section aria-label="Automated checks">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-xs font-medium uppercase tracking-wider text-slate-500">Automated checks</h4>
            <span className={`text-xs font-semibold ${failed ? 'text-amber-600' : 'text-emerald-600'}`}>
              {checks.length - failed} of {checks.length} passed
            </span>
          </div>
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {checks.map((check) => (
              <li key={check.label} className="flex items-start gap-3 px-4 py-3">
                {check.ok ? (
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
                )}
                <div className="min-w-0">
                  <p className="text-sm text-slate-900">{check.label}</p>
                  {!check.ok && check.hint && <p className="mt-0.5 text-sm text-amber-700">{check.hint}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Submitted documents">
          <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">Submitted documents</h4>
          <ul className="space-y-3">
            {details.documents.map((doc) => {
              const open = openDoc === doc.id;
              return (
                <li key={doc.id} className="rounded-lg border border-slate-200">
                  <div className="flex items-center gap-3 px-4 py-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <FileText size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{doc.label}</p>
                      <p className="truncate text-xs text-slate-500">
                        {doc.file}, {doc.size}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" icon={open ? EyeOff : Eye} onClick={() => setOpenDoc(open ? null : doc.id)}>
                      {open ? 'Hide' : 'Preview'}
                    </Button>
                  </div>
                  {open && (
                    <div className="border-t border-slate-200 bg-slate-50 p-4">
                      <div className="mx-auto max-w-sm rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{doc.label}</p>
                        <dl className="mt-3 space-y-2">
                          {previewLines(doc, application, details).map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-4 text-sm">
                              <dt className="text-slate-500">{label}</dt>
                              <dd className="text-right font-medium text-slate-900">{value}</dd>
                            </div>
                          ))}
                        </dl>
                        <div className="mt-4 space-y-2" aria-hidden="true">
                          <span className="block h-2 w-full rounded-full bg-slate-100" />
                          <span className="block h-2 w-4/5 rounded-full bg-slate-100" />
                          <span className="block h-2 w-3/5 rounded-full bg-slate-100" />
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {isPending ? (
          <fieldset>
            <legend className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
              Admin checklist
            </legend>
            <div className="space-y-1">
              {MANUAL_CHECKS.map((label, index) => (
                <label
                  key={label}
                  htmlFor={`manual-check-${index}`}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 hover:bg-slate-50"
                >
                  <input
                    id={`manual-check-${index}`}
                    type="checkbox"
                    checked={done[index]}
                    onChange={() => toggleCheck(index)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-slate-700">{label}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {allDone
                ? 'Checklist complete. You can approve this seller.'
                : 'Complete every item to enable approval.'}
            </p>
          </fieldset>
        ) : (
          <section
            aria-label="Decision"
            className={`rounded-lg border p-4 ${
              application.status === 'REJECTED' ? 'border-rose-200 bg-rose-50' : 'border-emerald-200 bg-emerald-50'
            }`}
          >
            <p className={`text-sm font-semibold ${application.status === 'REJECTED' ? 'text-rose-900' : 'text-emerald-900'}`}>
              {application.status === 'REJECTED' ? 'Rejected' : 'Approved'} on {formatDate(application.reviewedOn)}
            </p>
            {application.reason && <p className="mt-1 text-sm text-rose-800">Reason: {application.reason}</p>}
            {application.note && <p className="mt-1 text-sm text-rose-800">{application.note}</p>}
            {application.status === 'APPROVED' && (
              <p className="mt-1 text-sm text-emerald-800">This seller can publish listings on the marketplace.</p>
            )}
          </section>
        )}
      </div>
    </Modal>
  );
}

ReviewModal.propTypes = {
  application: applicationShape.isRequired,
  details: PropTypes.shape({
    owner: PropTypes.string.isRequired,
    phone: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    address: PropTypes.string.isRequired,
    documents: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  checks: PropTypes.arrayOf(
    PropTypes.shape({ label: PropTypes.string.isRequired, ok: PropTypes.bool.isRequired, hint: PropTypes.string })
  ).isRequired,
  onClose: PropTypes.func.isRequired,
  onApprove: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
  onReopen: PropTypes.func.isRequired,
};

/**
 * Collects a rejection reason and a message for the applicant.
 * @param {{ application: object, onClose: Function, onConfirm: (result: { reason: string, note: string }) => void }} props
 */
export function RejectModal({ application, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState({ reason: false, note: false });

  const errors = {
    reason: reason ? '' : 'Select a reason for rejecting this application.',
    note: note.trim().length >= 10 ? '' : 'Write at least 10 characters so the applicant knows what to fix.',
  };
  const isValid = !errors.reason && !errors.note;
  const showReason = touched.reason && errors.reason;
  const showNote = touched.note && errors.note;

  const submit = (event) => {
    event.preventDefault();
    setTouched({ reason: true, note: true });
    if (!isValid) return;
    onConfirm({ reason, note: note.trim() });
  };

  return (
    <Modal
      title="Reject application"
      description={`${application.name} will be emailed your reason and can resubmit corrected documents.`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="reject-form" variant="danger" icon={XCircle} disabled={!isValid}>
            Reject application
          </Button>
        </>
      }
    >
      <form id="reject-form" onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="reject-reason" className="mb-1.5 block text-sm font-medium text-slate-700">
            Reason
          </label>
          <select
            id="reject-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, reason: true }))}
            aria-invalid={Boolean(showReason)}
            aria-describedby={showReason ? 'reject-reason-error' : undefined}
            className={`${INPUT} bg-white ${reason ? 'text-slate-900' : 'text-slate-400'} ${showReason ? RING_BAD : RING_OK}`}
          >
            <option value="">Choose a reason</option>
            {REJECTION_REASONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <FieldError id="reject-reason-error" message={showReason} />
        </div>

        <div>
          <label htmlFor="reject-note" className="mb-1.5 block text-sm font-medium text-slate-700">
            Message to applicant
          </label>
          <textarea
            id="reject-note"
            rows={4}
            maxLength={300}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, note: true }))}
            placeholder="Explain what is missing or incorrect and what to resubmit."
            aria-invalid={Boolean(showNote)}
            aria-describedby={showNote ? 'reject-note-error' : undefined}
            className={`${INPUT} resize-none text-slate-900 ${showNote ? RING_BAD : RING_OK}`}
          />
          <div className="mt-1.5 flex items-start justify-between gap-4">
            <div className="flex-1">
              <FieldError id="reject-note-error" message={showNote} />
            </div>
            <span className="text-xs tabular-nums text-slate-500">{note.length} / 300</span>
          </div>
        </div>

        <p className="flex items-start gap-2 text-xs text-slate-500">
          <Building2 size={16} className="mt-0.5 shrink-0" />
          The applicant cannot list products until a corrected application is approved.
        </p>
      </form>
    </Modal>
  );
}

RejectModal.propTypes = {
  application: applicationShape.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};