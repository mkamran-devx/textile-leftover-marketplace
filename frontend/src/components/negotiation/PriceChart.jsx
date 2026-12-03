import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatPKR } from '../../utils/format';

function buildSeries(messages, listPrice) {
  const data = [{ round: 'Listed', buyer: null, seller: listPrice }];
  let round = 0;
  messages.forEach((m) => {
    if (m.kind === 'offer') {
      round += 1;
      data.push({ round: `R${round}`, buyer: m.price, seller: null });
    } else if (m.kind === 'counter' || (m.kind === 'accepted' && m.from === 'seller')) {
      data[data.length - 1].seller = m.price;
    }
  });
  return data;
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const rows = payload.filter((p) => p.value != null);
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      {rows.map((row) => (
        <p key={row.dataKey} className="mt-1 flex items-center justify-between gap-4 text-sm">
          <span className="text-slate-500">{row.dataKey === 'buyer' ? 'You' : 'Seller'}</span>
          <span className="font-semibold tabular-nums text-slate-900">{formatPKR(row.value)}</span>
        </p>
      ))}
    </div>
  );
}

ChartTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.arrayOf(PropTypes.object),
  label: PropTypes.string,
};

/**
 * Line chart of buyer offers and seller counters across rounds.
 * @param {{ messages: Array<object>, listPrice: number }} props
 */
export default function PriceChart({ messages, listPrice }) {
  const data = useMemo(() => buildSeries(messages, listPrice), [messages, listPrice]);

  const [floorY, ceilY] = useMemo(() => {
    const prices = data.flatMap((d) => [d.buyer, d.seller]).filter((v) => v != null);
    return [Math.floor((Math.min(...prices) * 0.92) / 5) * 5, Math.ceil((listPrice * 1.04) / 5) * 5];
  }, [data, listPrice]);

  return (
    <section aria-label="Price movement" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Price movement</h2>
      <p className="mt-1 text-sm text-slate-500">How the two sides are converging, in PKR per meter.</p>

      <div className="mt-4 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="round" tickLine={false} axisLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={6} />
            <YAxis
              domain={[floorY, ceilY]}
              tickLine={false}
              axisLine={false}
              width={36}
              tick={{ fill: '#64748B', fontSize: 12 }}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#CBD5E1', strokeDasharray: '4 4' }} />
            <Line
              type="monotone"
              dataKey="seller"
              stroke="#64748B"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#64748B', stroke: '#FFFFFF', strokeWidth: 2 }}
              connectNulls
            />
            <Line
              type="monotone"
              dataKey="buyer"
              stroke="#4F46E5"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#4F46E5', stroke: '#FFFFFF', strokeWidth: 2 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex items-center gap-5 text-xs font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
          Your offers
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          Seller counters
        </span>
      </div>
    </section>
  );
}

PriceChart.propTypes = {
  messages: PropTypes.arrayOf(PropTypes.object).isRequired,
  listPrice: PropTypes.number.isRequired,
};