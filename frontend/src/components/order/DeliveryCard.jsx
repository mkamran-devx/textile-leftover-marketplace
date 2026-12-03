import PropTypes from 'prop-types';
import { CalendarDays, Copy, Hash, MapPin, PackageCheck, Phone, Truck, User, Wallet } from 'lucide-react';
import { describeEta } from '../../utils/orderFlow';
import { formatDateTime, formatLongDate } from '../../utils/format';

const ETA_TONES = {
  late: 'text-rose-600',
  soon: 'text-emerald-600',
  ok: 'text-slate-500',
};

function Row({ icon: Icon, label, children }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
        <Icon size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <div className="mt-0.5 text-sm text-slate-900">{children}</div>
      </div>
    </li>
  );
}

Row.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

/**
 * Delivery address, buyer contact and manual shipment details.
 * @param {{
 *  buyer: string,
 *  contact: { name: string, phone: string, email: string },
 *  delivery: { address: string, city: string, postcode: string },
 *  shipment: { courier: string|null, trackingNo: string|null, eta: string|null },
 *  status: string,
 *  payment: string,
 *  deliveredAt?: string,
 *  onCopy: Function
 * }} props
 */
export default function DeliveryCard({ buyer, contact, delivery, shipment, status, payment, deliveredAt, onCopy }) {
  const hasShipment = Boolean(shipment.trackingNo);
  const eta = status === 'DISPATCHED' && shipment.eta ? describeEta(shipment.eta) : null;

  return (
    <section aria-label="Delivery details" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Delivery details</h2>

      <ul className="mt-5 space-y-4">
        <Row icon={MapPin} label="Deliver to">
          <p className="font-semibold">{buyer}</p>
          <p className="text-slate-500">
            {delivery.address}, {delivery.city} {delivery.postcode}
          </p>
        </Row>
        <Row icon={User} label="Contact person">
          <p className="font-semibold">{contact.name}</p>
          <p className="truncate text-slate-500">{contact.email}</p>
        </Row>
        <Row icon={Phone} label="Phone">
          <a
            href={`tel:${contact.phone.replace(/\s/g, '')}`}
            className="font-medium text-indigo-600 transition hover:text-indigo-700"
          >
            {contact.phone}
          </a>
        </Row>
        <Row icon={Wallet} label="Payment terms">
          {payment}
        </Row>
      </ul>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Shipment</p>

        {hasShipment ? (
          <ul className="mt-4 space-y-4">
            <Row icon={Truck} label="Courier">
              {shipment.courier}
            </Row>
            <Row icon={Hash} label="Tracking number">
              <span className="inline-flex items-center gap-2">
                <span className="font-mono font-medium tabular-nums">{shipment.trackingNo}</span>
                <button
                  type="button"
                  onClick={onCopy}
                  aria-label="Copy tracking number"
                  className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <Copy size={16} />
                </button>
              </span>
            </Row>
            {shipment.eta && (
              <Row icon={CalendarDays} label="Expected delivery">
                <p className="font-semibold">{formatLongDate(shipment.eta)}</p>
                {eta && <p className={`text-sm font-medium ${ETA_TONES[eta.tone]}`}>{eta.text}</p>}
              </Row>
            )}
            {deliveredAt && (
              <Row icon={PackageCheck} label="Delivered">
                {formatDateTime(deliveredAt)}
              </Row>
            )}
          </ul>
        ) : (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-dashed border-slate-300 p-4">
            <Truck size={20} className="mt-0.5 shrink-0 text-slate-400" />
            <p className="text-sm text-slate-500">
              {status === 'CANCELLED'
                ? 'No shipment was created for this order.'
                : 'Courier and tracking details appear here once the seller dispatches the order.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

DeliveryCard.propTypes = {
  buyer: PropTypes.string.isRequired,
  contact: PropTypes.shape({
    name: PropTypes.string.isRequired,
    phone: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
  }).isRequired,
  delivery: PropTypes.shape({
    address: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    postcode: PropTypes.string.isRequired,
  }).isRequired,
  shipment: PropTypes.shape({
    courier: PropTypes.string,
    trackingNo: PropTypes.string,
    eta: PropTypes.string,
  }).isRequired,
  status: PropTypes.string.isRequired,
  payment: PropTypes.string.isRequired,
  deliveredAt: PropTypes.string,
  onCopy: PropTypes.func.isRequired,
};