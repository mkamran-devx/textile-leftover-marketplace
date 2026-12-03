import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { AlignJustify, ChevronLeft, ChevronRight, Grid3x3, Layers, Palette } from 'lucide-react';

function buildViews(gradient) {
  return [
    {
      key: 'roll',
      label: 'Full roll',
      icon: Layers,
      background: `radial-gradient(circle at 25% 15%, rgba(255,255,255,0.35), transparent 55%), ${gradient}`,
    },
    {
      key: 'weave',
      label: 'Weave close-up',
      icon: Grid3x3,
      background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.22) 0 2px, transparent 2px 7px), repeating-linear-gradient(90deg, rgba(0,0,0,0.14) 0 2px, transparent 2px 7px), ${gradient}`,
    },
    {
      key: 'stack',
      label: 'Folded stack',
      icon: AlignJustify,
      background: `repeating-linear-gradient(180deg, rgba(255,255,255,0.24) 0 18px, rgba(0,0,0,0.12) 18px 36px), ${gradient}`,
    },
    {
      key: 'swatch',
      label: 'Colour swatch',
      icon: Palette,
      background: gradient.replace('135deg', '45deg'),
    },
  ];
}

/**
 * Product image gallery with a large stage and selectable thumbnails.
 * @param {{ gradient: string, title: string }} props
 * `gradient` is the listing's CSS gradient; each view layers a fabric texture over it.
 */
export default function ImageGallery({ gradient, title }) {
  const views = useMemo(() => buildViews(gradient), [gradient]);
  const [index, setIndex] = useState(0);
  const active = views[index];
  const ActiveIcon = active.icon;

  const go = (next) => setIndex((next + views.length) % views.length);

  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(index - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(index + 1);
    }
  };

  return (
    <div onKeyDown={onKeyDown}>
      <div
        role="img"
        aria-label={`${title}: ${active.label}`}
        className="relative h-72 overflow-hidden rounded-xl border border-slate-200 shadow-sm sm:h-96"
        style={{ background: active.background }}
      >
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm">
          <ActiveIcon size={16} className="text-indigo-600" />
          {active.label}
        </span>
        <span className="absolute bottom-4 right-4 rounded-full bg-slate-900/70 px-2.5 py-1 text-xs font-semibold tabular-nums text-white">
          {index + 1} / {views.length}
        </span>

        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label="Previous image"
          className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label="Next image"
          className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3" role="group" aria-label="Choose image">
        {views.map((view, i) => (
          <button
            key={view.key}
            type="button"
            onClick={() => setIndex(i)}
            aria-pressed={i === index}
            aria-label={view.label}
            className={`h-16 rounded-lg border border-slate-200 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:h-20 ${
              i === index
                ? 'ring-2 ring-indigo-600 ring-offset-2'
                : 'opacity-80 hover:opacity-100'
            }`}
            style={{ background: view.background }}
          />
        ))}
      </div>
    </div>
  );
}

ImageGallery.propTypes = {
  gradient: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
};