import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  FileText,
  ImagePlus,
  Layers,
  Lock,
  Ruler,
  Save,
  Wallet,
} from 'lucide-react';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import CompletenessCard from '../components/listing/CompletenessCard';
import ImageUploader from '../components/listing/ImageUploader';
import ListingPreview from '../components/listing/ListingPreview';
import { mockListings, mockUsers } from '../data/mockData';
import {
  CITIES,
  FABRIC_TYPES,
  FORMATS,
  GRADE_OPTIONS,
  INITIAL_VALUES,
  LIMITS,
  SECTION_FIELDS,
  SURPLUS_REASONS,
} from '../data/listingForm';
import { formatNumber, formatPKR, formatTime } from '../utils/format';
import { validateListing } from '../utils/listingForm';
import { minimumOffer } from '../utils/negotiation';
import { MIN_ORDER } from '../utils/order';

const SELLER = mockUsers.seller;
const SELLER_RATING = mockListings.find((item) => item.seller === SELLER.name)?.sellerRating ?? 4.8;

/**
 * Card wrapper for one group of fields.
 * @param {{ icon: React.ElementType, title: string, description: string, children: React.ReactNode }} props
 */
function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Icon size={20} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

Section.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

/**
 * Radio-card picker for the quality grade.
 * @param {{ value: string, onChange: (value: string) => void, onBlur: Function, error?: string }} props
 */
function GradePicker({ value, onChange, onBlur, error }) {
  return (
    <div>
      <p id="listing-grade-label" className="mb-1.5 text-sm font-medium text-slate-700">
        Quality grade
      </p>
      <div role="radiogroup" aria-labelledby="listing-grade-label" className="grid gap-3 sm:grid-cols-2">
        {GRADE_OPTIONS.map((option) => {
          const selected = value === option.value;
          let border = 'border-slate-300 hover:bg-slate-50';
          if (selected) border = 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600';
          else if (error) border = 'border-rose-300 hover:bg-slate-50';
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              onBlur={onBlur}
              className={`flex items-start gap-3 rounded-lg border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${border}`}
            >
              <span
                className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  selected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 bg-white'
                }`}
              >
                {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">{option.title}</span>
                <span className="mt-0.5 block text-sm text-slate-500">{option.text}</span>
              </span>
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

GradePicker.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func.isRequired,
  error: PropTypes.string,
};

/**
 * Switch row for enabling AI price negotiation.
 * @param {{ checked: boolean, onChange: (checked: boolean) => void }} props
 */
function NegotiationToggle({ checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-4">
      <div>
        <p id="negotiation-label" className="text-sm font-semibold text-slate-900">
          Allow AI price negotiation
        </p>
        <p id="negotiation-desc" className="mt-0.5 text-sm text-slate-500">
          Buyers can send offers and your AI agent counters on your behalf, within the floor price you set.
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby="negotiation-label"
        aria-describedby="negotiation-desc"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
          checked ? 'bg-indigo-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

NegotiationToggle.propTypes = {
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default function CreateListing() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const timer = useRef(null);

  const [values, setValues] = useState(INITIAL_VALUES);
  const [images, setImages] = useState([]);
  const [touched, setTouched] = useState({});
  const [publishing, setPublishing] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState(null);
  const [discardOpen, setDiscardOpen] = useState(false);

  const approved = SELLER.status === 'APPROVED';
  const errors = useMemo(() => validateListing(values, images.length), [values, images]);
  const errorKeys = Object.keys(errors);
  const invalidCount = errorKeys.filter((key) => errors[key]).length;
  const percent = Math.round(((errorKeys.length - invalidCount) / errorKeys.length) * 100);
  const canPublish = approved && invalidCount === 0 && !publishing;

  const sections = useMemo(
    () =>
      SECTION_FIELDS.map((section) => ({
        key: section.key,
        label: section.label,
        left: section.fields.filter((field) => errors[field]).length,
      })),
    [errors]
  );

  const isDirty = useMemo(
    () => images.length > 0 || Object.keys(INITIAL_VALUES).some((key) => values[key] !== INITIAL_VALUES[key]),
    [values, images]
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!isDirty || publishing) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty, publishing]);

  const closeDiscard = useCallback(() => setDiscardOpen(false), []);

  const setField = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const touch = (key) => setTouched((current) => ({ ...current, [key]: true }));
  const shown = (key) => (touched[key] ? errors[key] : '');
  const revealAll = () => setTouched(Object.fromEntries(errorKeys.map((key) => [key, true])));

  const bind = (key) => ({
    id: `listing-${key}`,
    value: values[key],
    onChange: (value) => setField(key, value),
    onBlur: () => touch(key),
    error: shown(key),
  });

  const handleImages = (next) => {
    setImages(next);
    touch('images');
  };

  const saveDraft = () => {
    if (!values.title.trim()) {
      touch('title');
      showToast('Add a title before saving a draft.', 'error');
      return;
    }
    setDraftSavedAt(Date.now());
    showToast('Draft saved. Photos are not stored in drafts, so add them again when you return.', 'success');
  };

  const requestCancel = () => {
    if (isDirty) setDiscardOpen(true);
    else navigate('/listings');
  };

  const discard = () => {
    setDiscardOpen(false);
    showToast('Listing discarded.', 'info');
    navigate('/listings');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    revealAll();
    if (!canPublish) return;
    setPublishing(true);
    timer.current = setTimeout(() => {
      showToast(`${values.title.trim()} is now live on the marketplace.`, 'success');
      navigate('/listings');
    }, 900);
  };

  const price = Number(values.price);
  const qty = Number(values.qty);
  const priceValid = !errors.price && price > 0;
  const stockValue = priceValid && !errors.qty && qty > 0 ? price * qty : 0;

  let floorHint = 'Buyers never see this number. Your AI agent will not accept less than this price per meter.';
  if (priceValid) {
    floorHint = `Buyers never see this. Offers below ${formatPKR(minimumOffer(price))} per meter are declined automatically.`;
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500">
        <Link to="/listings" className="transition hover:text-slate-900">
          My Listings
        </Link>
        <ChevronRight size={16} className="text-slate-400" />
        <span className="font-medium text-slate-700">Create listing</span>
      </nav>

      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Create listing</h1>
          <p className="mt-1 text-sm text-slate-500">
            Describe your surplus stock so verified buyers can find it, order it or negotiate a price.
          </p>
        </div>
        {draftSavedAt && <p className="text-sm text-slate-500">Draft saved at {formatTime(draftSavedAt)}</p>}
      </div>

      {!approved && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="text-sm text-amber-900">
            Your account is still waiting for verification. You can prepare this listing now, but you can only publish
            once an admin approves your NTN and CNIC documents.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-2">
          <Section
            icon={Layers}
            title="Fabric details"
            description="The basics buyers scan first in search results."
          >
            <div className="space-y-5">
              <Field
                {...bind('title')}
                label="Listing title"
                placeholder="e.g. Premium Cotton Surplus"
                hint="Name the fabric and its condition so it is easy to recognise."
                maxLength={LIMITS.title.max}
                showCount
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field {...bind('fabricType')} label="Fabric type" as="select" options={FABRIC_TYPES} placeholder="Choose a fabric" />
                <Field {...bind('format')} label="Supplied as" as="select" options={FORMATS} placeholder="Choose a format" />
              </div>
              <GradePicker
                value={values.grade}
                onChange={(value) => setField('grade', value)}
                onBlur={() => touch('grade')}
                error={shown('grade')}
              />
              <Field
                {...bind('surplusReason')}
                label="Why is this stock surplus?"
                as="select"
                options={SURPLUS_REASONS}
                placeholder="Choose a reason"
                hint="Buyers trust listings that explain where the stock comes from."
              />
            </div>
          </Section>

          <Section
            icon={ImagePlus}
            title="Photos"
            description="Clear photos of the roll, weave and colour help buyers order with confidence."
          >
            <ImageUploader images={images} onChange={handleImages} onNotify={showToast} error={shown('images')} />
          </Section>

          <Section icon={Ruler} title="Specifications" description="Technical details that buyers filter and compare on.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                {...bind('composition')}
                label="Composition"
                placeholder="e.g. 100% combed cotton"
                className="sm:col-span-2"
              />
              <Field
                {...bind('width')}
                label="Width"
                type="number"
                inputMode="decimal"
                placeholder="e.g. 58"
                suffix="inches"
                min={20}
                max={120}
                step={0.5}
              />
              <Field
                {...bind('weight')}
                label="Weight"
                type="number"
                inputMode="numeric"
                placeholder="e.g. 140"
                suffix="GSM"
                min={20}
                max={800}
              />
              <Field
                {...bind('color')}
                label="Colour"
                placeholder="e.g. Ivory white or assorted jewel tones"
                className="sm:col-span-2"
              />
            </div>
          </Section>

          <Section
            icon={Wallet}
            title="Stock and pricing"
            description="Set the quantity you can supply and the price per meter."
          >
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  {...bind('qty')}
                  label="Quantity available"
                  type="number"
                  inputMode="numeric"
                  placeholder={`Minimum ${MIN_ORDER}`}
                  suffix="meters"
                  min={MIN_ORDER}
                />
                <Field
                  {...bind('minOrder')}
                  label="Minimum order"
                  type="number"
                  inputMode="numeric"
                  placeholder={`Minimum ${MIN_ORDER}`}
                  suffix="meters"
                  min={MIN_ORDER}
                  hint="The smallest quantity a buyer can order."
                />
                <Field
                  {...bind('price')}
                  label="Price per meter"
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 90"
                  prefix="PKR"
                  min={1}
                />
                <Field {...bind('city')} label="Ships from" as="select" options={CITIES} placeholder="Choose a city" />
              </div>

              <NegotiationToggle
                checked={values.allowNegotiation}
                onChange={(checked) => setField('allowNegotiation', checked)}
              />

              {values.allowNegotiation && (
                <Field
                  {...bind('floorPrice')}
                  label="Floor price (private)"
                  type="number"
                  inputMode="numeric"
                  placeholder="Lowest price per meter you would accept"
                  prefix="PKR"
                  min={1}
                  hint={floorHint}
                />
              )}

              {values.allowNegotiation && (
                <p className="flex items-start gap-2 text-xs text-slate-500">
                  <Lock size={16} className="mt-0.5 shrink-0" />
                  Only you and the AI agent acting for you can see the floor price.
                </p>
              )}

              {stockValue > 0 && (
                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">
                    {formatNumber(qty)} meters at {formatPKR(price)}
                  </p>
                  <p className="text-lg font-bold tabular-nums text-slate-900">{formatPKR(stockValue)}</p>
                </div>
              )}
            </div>
          </Section>

          <Section icon={FileText} title="Description" description="Tell buyers what makes this stock worth ordering.">
            <Field
              {...bind('description')}
              label="Description"
              as="textarea"
              rows={5}
              placeholder="Describe the hand feel, shade consistency, roll condition and what the fabric suits."
              maxLength={LIMITS.description.max}
              showCount
              hint={`Write at least ${LIMITS.description.min} characters.`}
            />
          </Section>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              {invalidCount === 0
                ? 'Everything looks good. Your listing is ready to publish.'
                : `${invalidCount} ${invalidCount === 1 ? 'field needs' : 'fields need'} attention before you can publish.`}
            </p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button variant="ghost" onClick={requestCancel} disabled={publishing}>
                Cancel
              </Button>
              <Button variant="secondary" icon={Save} onClick={saveDraft} disabled={publishing}>
                Save draft
              </Button>
              <Button type="submit" icon={CheckCircle2} loading={publishing} disabled={!canPublish}>
                {publishing ? 'Publishing' : 'Publish listing'}
              </Button>
            </div>
          </div>
        </form>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <ListingPreview
            values={values}
            coverUrl={images.length > 0 ? images[0].url : undefined}
            sellerName={SELLER.name}
            sellerRating={SELLER_RATING}
          />
          <CompletenessCard sections={sections} percent={percent} onReveal={revealAll} />
        </aside>
      </div>

      {discardOpen && (
        <Modal
          title="Discard this listing?"
          description="Everything you entered on this page, including uploaded photos, will be lost."
          onClose={closeDiscard}
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={closeDiscard}>
                Keep editing
              </Button>
              <Button variant="danger" onClick={discard}>
                Discard listing
              </Button>
            </>
          }
        >
          <p className="text-sm text-slate-700">
            If you only need a break, close this dialog and use Save draft to keep your progress.
          </p>
        </Modal>
      )}
    </div>
  );
}