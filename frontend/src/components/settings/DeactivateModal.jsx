import { useState } from 'react';
import PropTypes from 'prop-types';
import { Ban } from 'lucide-react';
import Button from '../ui/Button';
import Field from '../ui/Field';
import Modal from '../ui/Modal';
import { CONFIRM_WORD } from '../../data/settingsData';

const CONSEQUENCES = [
  'Your listings are hidden from the marketplace straight away.',
  'Open orders and negotiations must be completed or cancelled first.',
  'You can ask support to reactivate your account within 30 days.',
];

/**
 * Confirmation dialog that requires typing a keyword before deactivating the account.
 * @param {{ name: string, onClose: Function, onConfirm: Function }} props
 */
export default function DeactivateModal({ name, onClose, onConfirm }) {
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false);
  const error = text.trim() === CONFIRM_WORD ? '' : `Type ${CONFIRM_WORD} exactly to confirm.`;

  const submit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (error) return;
    onConfirm();
  };

  return (
    <Modal
      title="Deactivate account?"
      description={`This will deactivate ${name}.`}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Keep account
          </Button>
          <Button type="submit" form="deactivate-form" variant="danger" icon={Ban} disabled={Boolean(error)}>
            Deactivate account
          </Button>
        </>
      }
    >
      <form id="deactivate-form" onSubmit={submit} noValidate className="space-y-5">
        <ul className="space-y-2">
          {CONSEQUENCES.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
              {item}
            </li>
          ))}
        </ul>
        <Field
          id="deactivate-confirm"
          label={`Type ${CONFIRM_WORD} to confirm`}
          value={text}
          onChange={setText}
          onBlur={() => setTouched(true)}
          placeholder={CONFIRM_WORD}
          error={touched ? error : ''}
        />
      </form>
    </Modal>
  );
}

DeactivateModal.propTypes = {
  name: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};