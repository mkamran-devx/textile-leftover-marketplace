import { useState } from 'react';
import PropTypes from 'prop-types';
import { Flag } from 'lucide-react';
import Button from '../ui/Button';
import Field from '../ui/Field';
import Modal from '../ui/Modal';
import { REPORT_REASONS } from '../../data/reviewsData';

/**
 * Lets a seller ask the admin team to look at a review that breaks the rules.
 * @param {{ review: { buyer: string, rating: number }, onClose: Function, onSubmit: (report: { reason: string, details: string }) => void }} props
 */
export default function ReportModal({ review, onClose, onSubmit }) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [touched, setTouched] = useState({ reason: false, details: false });

  const errors = {
    reason: reason ? '' : 'Choose why you are reporting this review.',
    details: details.trim().length >= 10 ? '' : 'Explain the problem in at least 10 characters.',
  };
  const isValid = !errors.reason && !errors.details;

  const submit = (event) => {
    event.preventDefault();
    setTouched({ reason: true, details: true });
    if (!isValid) return;
    onSubmit({ reason, details: details.trim() });
  };

  return (
    <Modal
      title="Report this review"
      description={`Review by ${review.buyer}, ${review.rating} out of 5 stars. Reviews stay public unless they break our rules.`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="report-form" icon={Flag} disabled={!isValid}>
            Send report
          </Button>
        </>
      }
    >
      <form id="report-form" onSubmit={submit} noValidate className="space-y-5">
        <Field
          id="report-reason"
          label="Reason"
          as="select"
          options={REPORT_REASONS}
          placeholder="Choose a reason"
          value={reason}
          onChange={setReason}
          onBlur={() => setTouched((t) => ({ ...t, reason: true }))}
          error={touched.reason ? errors.reason : ''}
        />
        <Field
          id="report-details"
          label="What should the admin team know?"
          as="textarea"
          rows={4}
          value={details}
          onChange={setDetails}
          onBlur={() => setTouched((t) => ({ ...t, details: true }))}
          error={touched.details ? errors.details : ''}
          maxLength={300}
          showCount
          placeholder="Point to the part of the review that breaks the rules."
        />
      </form>
    </Modal>
  );
}

ReportModal.propTypes = {
  review: PropTypes.shape({
    buyer: PropTypes.string.isRequired,
    rating: PropTypes.number.isRequired,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};