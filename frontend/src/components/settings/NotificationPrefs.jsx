import { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Field from '../ui/Field';
import Switch from '../ui/Switch';
import { useToast } from '../ui/Toast';
import SaveBar from './SaveBar';
import { CHANNELS, DIGEST_OPTIONS } from '../../data/settingsData';

/**
 * Notification preferences: global switches plus an event by channel matrix.
 * @param {{
 *  events: Array<{ id: string, label: string, hint: string }>,
 *  initialPrefs: { pauseAll: boolean, digest: string, quietHours: boolean, matrix: Object<string, { email: boolean, app: boolean, sms: boolean }> },
 *  onDirtyChange: (dirty: boolean) => void
 * }} props
 * `onDirtyChange` must be a stable callback.
 */
export default function NotificationPrefs({ events, initialPrefs, onDirtyChange }) {
  const { showToast } = useToast();
  const timer = useRef(null);
  const [saved, setSaved] = useState(initialPrefs);
  const [draft, setDraft] = useState(initialPrefs);
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft]);

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const toggleCell = (eventId, channel) =>
    setDraft((current) => ({
      ...current,
      matrix: {
        ...current.matrix,
        [eventId]: { ...current.matrix[eventId], [channel]: !current.matrix[eventId][channel] },
      },
    }));

  const discard = () => {
    setDraft(saved);
    showToast('Your changes were discarded.', 'info');
  };

  const submit = (event) => {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    timer.current = setTimeout(() => {
      setSaved(draft);
      setSaving(false);
      showToast(
        draft.pauseAll ? 'Notification preferences saved. All notifications are paused.' : 'Notification preferences saved.',
        'success'
      );
    }, 700);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Delivery</h2>
        <p className="mt-1 text-sm text-slate-500">Control when and how often TextileLink contacts you.</p>

        <div className="mt-6 space-y-5">
          <div className="rounded-lg border border-slate-200 p-4">
            <Switch
              id="pref-pause"
              label="Pause all notifications"
              description="Nothing is sent while this is on. Orders and messages still appear in the app."
              checked={draft.pauseAll}
              onChange={(checked) => setDraft((current) => ({ ...current, pauseAll: checked }))}
            />
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <Switch
              id="pref-quiet"
              label="Quiet hours"
              description="No SMS messages between 10 PM and 7 AM. Email and in-app are unaffected."
              checked={draft.quietHours}
              onChange={(checked) => setDraft((current) => ({ ...current, quietHours: checked }))}
              disabled={draft.pauseAll}
            />
          </div>
          <Field
            id="pref-digest"
            label="Email frequency"
            as="select"
            options={DIGEST_OPTIONS}
            value={draft.digest}
            onChange={(value) => setDraft((current) => ({ ...current, digest: value || DIGEST_OPTIONS[0] }))}
            disabled={draft.pauseAll}
            hint="Digests group several emails into one message."
            className="max-w-sm"
          />
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="p-6 pb-4">
          <h2 className="text-xl font-semibold text-slate-900">What you are notified about</h2>
          <p className="mt-1 text-sm text-slate-500">Choose a channel for each type of event. SMS charges from your carrier may apply.</p>
        </div>

        <div className={`overflow-x-auto ${draft.pauseAll ? 'opacity-50' : ''}`}>
          <table className="w-full min-w-[32rem] border-collapse">
            <thead className="border-y border-slate-200 bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  Event
                </th>
                {CHANNELS.map((channel) => (
                  <th
                    key={channel.key}
                    scope="col"
                    className="w-24 px-3 py-3 text-center text-xs font-medium uppercase tracking-wider text-slate-500"
                  >
                    {channel.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {events.map((event) => (
                <tr key={event.id} className="transition hover:bg-slate-50">
                  <th scope="row" className="px-6 py-4 text-left font-normal">
                    <span className="block text-sm font-semibold text-slate-900">{event.label}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{event.hint}</span>
                  </th>
                  {CHANNELS.map((channel) => (
                    <td key={channel.key} className="px-3 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={draft.matrix[event.id][channel.key]}
                        onChange={() => toggleCell(event.id, channel.key)}
                        disabled={draft.pauseAll}
                        aria-label={`${event.label} by ${channel.label}`}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <SaveBar dirty={dirty} canSave={dirty && !saving} saving={saving} onDiscard={discard} />
    </form>
  );
}

NotificationPrefs.propTypes = {
  events: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      hint: PropTypes.string.isRequired,
    })
  ).isRequired,
  initialPrefs: PropTypes.shape({
    pauseAll: PropTypes.bool.isRequired,
    digest: PropTypes.string.isRequired,
    quietHours: PropTypes.bool.isRequired,
    matrix: PropTypes.object.isRequired,
  }).isRequired,
  onDirtyChange: PropTypes.func.isRequired,
};