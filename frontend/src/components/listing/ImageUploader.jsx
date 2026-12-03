import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { AlertCircle, Star, Trash2, Upload } from 'lucide-react';
import { ACCEPTED_TYPES, LIMITS } from '../../data/listingForm';

const MAX_BYTES = LIMITS.maxImageMB * 1024 * 1024;

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Drag-and-drop photo uploader with previews. The first photo is the cover shown in the marketplace.
 * @param {{
 *  images: Array<{ id: string, name: string, size: number, url: string }>,
 *  onChange: (images: Array<object>) => void,
 *  onNotify: (message: string, tone: 'success'|'info'|'error') => void,
 *  error?: string
 * }} props
 */
export default function ImageUploader({ images, onChange, onNotify, error }) {
  const inputRef = useRef(null);
  const counter = useRef(0);
  const latest = useRef(images);
  const [dragging, setDragging] = useState(false);

  const isFull = images.length >= LIMITS.maxImages;

  useEffect(() => {
    latest.current = images;
  }, [images]);

  useEffect(
    () => () => {
      latest.current.forEach((image) => URL.revokeObjectURL(image.url));
    },
    []
  );

  const addFiles = (fileList) => {
    const room = LIMITS.maxImages - images.length;
    const accepted = [];
    const problems = [];

    Array.from(fileList).forEach((file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        problems.push(`${file.name} is not a JPG, PNG or WebP image.`);
      } else if (file.size > MAX_BYTES) {
        problems.push(`${file.name} is larger than ${LIMITS.maxImageMB} MB.`);
      } else if (accepted.length >= room) {
        problems.push(`Only ${LIMITS.maxImages} photos are allowed, so ${file.name} was skipped.`);
      } else {
        counter.current += 1;
        accepted.push({
          id: `img-${counter.current}`,
          name: file.name,
          size: file.size,
          url: URL.createObjectURL(file),
        });
      }
    });

    if (accepted.length > 0) onChange([...images, ...accepted]);
    if (problems.length > 0) {
      const extra = problems.length > 1 ? ` ${problems.length - 1} more could not be added.` : '';
      onNotify(`${problems[0]}${extra}`, 'error');
    }
  };

  const open = () => {
    if (!isFull && inputRef.current) inputRef.current.click();
  };

  const remove = (image) => {
    URL.revokeObjectURL(image.url);
    onChange(images.filter((item) => item.id !== image.id));
  };

  const makeCover = (image) => {
    onChange([image, ...images.filter((item) => item.id !== image.id)]);
    onNotify('Cover photo updated.', 'success');
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (!isFull) addFiles(event.dataTransfer.files);
  };

  let zoneStyle = 'border-slate-300 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/40';
  if (error) zoneStyle = 'border-rose-300 bg-rose-50/40';
  if (dragging) zoneStyle = 'border-indigo-500 bg-indigo-50';
  if (isFull) zoneStyle = 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60';

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div
        role="button"
        tabIndex={isFull ? -1 : 0}
        aria-disabled={isFull}
        aria-describedby="photo-help"
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isFull) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
          images.length > 0 ? 'py-6' : 'py-10'
        } ${zoneStyle}`}
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
          <Upload size={24} />
        </span>
        <p className="mt-3 text-sm font-semibold text-slate-900">
          {isFull ? 'Photo limit reached' : dragging ? 'Drop photos to upload' : 'Drag photos here or click to browse'}
        </p>
        <p id="photo-help" className="mt-1 text-sm text-slate-500">
          JPG, PNG or WebP, up to {LIMITS.maxImageMB} MB each. {images.length} of {LIMITS.maxImages} added.
        </p>
      </div>

      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600">
          <AlertCircle size={16} />
          {error}
        </p>
      )}

      {images.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <li key={image.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="relative aspect-[4/3] bg-slate-100">
                <img src={image.url} alt={`Preview of ${image.name}`} className="h-full w-full object-cover" />
                {index === 0 && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-xs font-semibold text-slate-800 shadow-sm">
                    <Star size={16} className="fill-amber-500 text-amber-500" />
                    Cover
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 p-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-slate-700">{image.name}</p>
                  <p className="text-xs tabular-nums text-slate-500">{formatBytes(image.size)}</p>
                </div>
                {index !== 0 && (
                  <button
                    type="button"
                    onClick={() => makeCover(image)}
                    aria-label={`Make ${image.name} the cover photo`}
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-amber-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <Star size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(image)}
                  aria-label={`Remove ${image.name}`}
                  className="rounded-md p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

ImageUploader.propTypes = {
  images: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      size: PropTypes.number.isRequired,
      url: PropTypes.string.isRequired,
    })
  ).isRequired,
  onChange: PropTypes.func.isRequired,
  onNotify: PropTypes.func.isRequired,
  error: PropTypes.string,
};