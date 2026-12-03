import PropTypes from 'prop-types';
import { CheckCircle2, CircleDot, Save } from 'lucide-react';
import Button from '../ui/Button';

/**
 * Footer for a settings form: unsaved-changes status, discard and submit buttons.
 * Render it inside the <form> so the save button submits it.
 * @param {{ dirty: boolean, canSave: boolean, saving: boolean, onDiscard: Function }} props
 */
export default function SaveBar({ dirty, canSave, saving, onDiscard }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <p className={`flex items-center gap-2 text-sm ${dirty ? 'font-medium text-amber-700' : 'text-slate-500'}`}>
        {dirty ? (
          <>
            <CircleDot size={16} />
            You have unsaved changes
          </>
        ) : (
          <>
            <CheckCircle2 size={16} className="text-emerald-600" />
            All changes saved
          </>
        )}
      </p>
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <Button variant="ghost" onClick={onDiscard} disabled={!dirty || saving}>
          Discard changes
        </Button>
        <Button type="submit" icon={Save} loading={saving} disabled={!canSave}>
          {saving ? 'Saving' : 'Save changes'}
        </Button>
      </div>
    </div>
  );
}

SaveBar.propTypes = {
  dirty: PropTypes.bool.isRequired,
  canSave: PropTypes.bool.isRequired,
  saving: PropTypes.bool.isRequired,
  onDiscard: PropTypes.func.isRequired,
};