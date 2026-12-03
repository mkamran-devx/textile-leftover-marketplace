import { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { ChevronDown, ChevronUp, ChevronsUpDown, MoreHorizontal } from 'lucide-react';

const MENU_WIDTH = 208;

function compare(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

function SortIcon({ active, direction }) {
  if (!active) return <ChevronsUpDown size={14} className="text-slate-400" />;
  return direction === 'asc' ? (
    <ChevronUp size={14} className="text-indigo-600" />
  ) : (
    <ChevronDown size={14} className="text-indigo-600" />
  );
}

SortIcon.propTypes = {
  active: PropTypes.bool.isRequired,
  direction: PropTypes.oneOf(['asc', 'desc']).isRequired,
};

/**
 * Sortable table with hover rows and a per-row action menu.
 * @param {{
 *  columns: Array<{ key: string, header: string, sortable?: boolean, align?: 'left'|'right', sortValue?: Function, render?: Function }>,
 *  rows: Array<object>,
 *  rowKey: string,
 *  getActions?: (row: object) => Array<{ label: string, icon?: React.ElementType, onClick: Function, danger?: boolean, hidden?: boolean }>,
 *  initialSort?: { key: string, direction: 'asc'|'desc' },
 *  className?: string
 * }} props
 */
export default function DataTable({ columns, rows, rowKey, getActions, initialSort, className = '' }) {
  const [sort, setSort] = useState(initialSort || { key: null, direction: 'asc' });
  const [menu, setMenu] = useState(null);
  const menuRef = useRef(null);

  const sortedRows = useMemo(() => {
    if (!sort.key) return rows;
    const column = columns.find((c) => c.key === sort.key);
    if (!column) return rows;
    const read = column.sortValue || ((row) => row[column.key]);
    const factor = sort.direction === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => compare(read(a), read(b)) * factor);
  }, [rows, columns, sort]);

  useEffect(() => {
    if (!menu) return undefined;
    const close = () => setMenu(null);
    const onDown = (event) => {
      if (menuRef.current && menuRef.current.contains(event.target)) return;
      if (event.target.closest && event.target.closest('[data-row-menu-trigger]')) return;
      close();
    };
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [menu]);

  const toggleSort = (key) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  const toggleMenu = (event, row) => {
    const id = row[rowKey];
    if (menu && menu.id === id) {
      setMenu(null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const count = getActions(row).filter((action) => !action.hidden).length;
    const height = count * 40 + 16;
    const openUp = window.innerHeight - rect.bottom < height + 8;
    setMenu({
      id,
      top: openUp ? rect.top - height - 4 : rect.bottom + 4,
      left: Math.max(8, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8)),
    });
  };

  const menuRow = menu ? sortedRows.find((row) => row[rowKey] === menu.id) : null;
  const menuActions = menuRow && getActions ? getActions(menuRow).filter((action) => !action.hidden) : [];

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full min-w-[56rem] border-collapse">
        <thead className="border-y border-slate-200 bg-slate-50">
          <tr>
            {columns.map((column) => {
              const active = sort.key === column.key;
              const align = column.align === 'right' ? 'text-right' : 'text-left';
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                  className={`px-6 py-3 text-xs font-medium uppercase tracking-wider text-slate-500 ${align}`}
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className="inline-flex items-center gap-1.5 uppercase tracking-wider transition hover:text-slate-900 focus:outline-none focus-visible:text-indigo-600"
                    >
                      {column.header}
                      <SortIcon active={active} direction={sort.direction} />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
            {getActions && (
              <th scope="col" className="w-16 px-6 py-3 text-right">
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {sortedRows.map((row) => (
            <tr key={row[rowKey]} className="transition hover:bg-slate-50">
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`whitespace-nowrap px-6 py-4 text-sm text-slate-700 ${
                    column.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
              {getActions && (
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    data-row-menu-trigger
                    onClick={(event) => toggleMenu(event, row)}
                    aria-label={`Actions for ${row[rowKey]}`}
                    aria-haspopup="menu"
                    aria-expanded={menu ? menu.id === row[rowKey] : false}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <MoreHorizontal size={16} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {menuRow && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: menu.top, left: menu.left, width: MENU_WIDTH }}
          className="fixed z-50 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {menuActions.map(({ label, icon: Icon, onClick, danger }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null);
                onClick();
              }}
              className={`flex h-10 w-full items-center gap-2.5 px-3 text-left text-sm font-medium transition focus:outline-none ${
                danger
                  ? 'text-rose-600 hover:bg-rose-50 focus-visible:bg-rose-50'
                  : 'text-slate-700 hover:bg-slate-50 focus-visible:bg-slate-50'
              }`}
            >
              {Icon && <Icon size={16} />}
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      header: PropTypes.string.isRequired,
      sortable: PropTypes.bool,
      align: PropTypes.oneOf(['left', 'right']),
      sortValue: PropTypes.func,
      render: PropTypes.func,
    })
  ).isRequired,
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  rowKey: PropTypes.string.isRequired,
  getActions: PropTypes.func,
  initialSort: PropTypes.shape({
    key: PropTypes.string.isRequired,
    direction: PropTypes.oneOf(['asc', 'desc']).isRequired,
  }),
  className: PropTypes.string,
};