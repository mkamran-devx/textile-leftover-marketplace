const NTN_PATTERN = /^\d{7}-\d$/;
const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;

/** Hides the middle block of a CNIC: 35201-*******-1 */
export function maskCnic(cnic) {
  return cnic.replace(/^(\d{5})-(\d{7})-(\d)$/, '$1-*******-$3');
}

export function businessTypeLabel(type) {
  return type === 'FACTORY' ? 'Factory' : type === 'WHOLESALER' ? 'Wholesaler' : 'Shop';
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Automated checks shown to the admin: computed document checks plus checks recorded for the application.
 * Returns Array<{ label: string, ok: boolean, hint?: string }>.
 */
export function runChecks(application, details) {
  const body = application.cnic.split('-')[1];
  const registrant = application.ntn.split('-')[0];
  return [
    { label: 'NTN format is valid', ok: NTN_PATTERN.test(application.ntn) },
    { label: 'CNIC format is valid', ok: CNIC_PATTERN.test(application.cnic) },
    {
      label: 'NTN number matches the CNIC record',
      ok: body === registrant,
      hint: 'The NTN and CNIC numbers differ. Check that both belong to the same person.',
    },
    ...details.extraChecks,
  ];
}

/**
 * Reducer for the verification queue.
 * Actions: APPROVE { id, date }, REJECT { id, date, reason, note }, REOPEN { id }.
 */
export function applicationsReducer(state, action) {
  const update = (changes) => state.map((item) => (item.id === action.id ? { ...item, ...changes } : item));

  switch (action.type) {
    case 'APPROVE':
      return update({ status: 'APPROVED', reviewedOn: action.date, reason: undefined, note: undefined });
    case 'REJECT':
      return update({ status: 'REJECTED', reviewedOn: action.date, reason: action.reason, note: action.note });
    case 'REOPEN':
      return update({ status: 'PENDING', reviewedOn: undefined, reason: undefined, note: undefined });
    default:
      return state;
  }
}