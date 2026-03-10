import { FaSort, FaSortUp, FaSortDown, FaChevronLeft, FaChevronRight, FaSearch, FaTrash } from 'react-icons/fa';

export function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="relative">
      <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={13} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-3 py-2 border border-gray-200 dark:border-dark-600 rounded-xl text-sm bg-white dark:bg-dark-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-accent focus:border-transparent outline-none w-64 transition-colors"
      />
    </div>
  );
}

export function SortHeader({ label, field, sortField, sortOrder, onSort }) {
  const active = sortField === field;
  return (
    <th
      className="px-4 py-3 cursor-pointer select-none hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors"
      onClick={() => onSort(field)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {active ? (
          sortOrder === 'asc' ? <FaSortUp size={10} /> : <FaSortDown size={10} />
        ) : (
          <FaSort size={10} className="text-gray-300 dark:text-gray-600" />
        )}
      </span>
    </th>
  );
}

export function Pagination({ page, totalPages, setPage, totalFiltered }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-dark-700 text-sm text-gray-500 dark:text-gray-400">
      <span>{totalFiltered} result{totalFiltered !== 1 ? 's' : ''}</span>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-dark-700 disabled:opacity-30 transition-colors"
        >
          <FaChevronLeft size={12} />
        </button>
        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => setPage(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-dark-700 disabled:opacity-30 transition-colors"
        >
          <FaChevronRight size={12} />
        </button>
      </div>
    </div>
  );
}

export function BulkActions({ selected, onDelete, clearSelection }) {
  if (selected.length === 0) return null;
  return (
    <div className="flex items-center gap-3 bg-accent/5 dark:bg-accent/10 border border-accent/20 rounded-xl px-4 py-2 text-sm">
      <span className="font-medium text-accent dark:text-accent-light">{selected.length} selected</span>
      <button
        onClick={onDelete}
        className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium"
      >
        <FaTrash size={11} /> Delete Selected
      </button>
      <button
        onClick={clearSelection}
        className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-medium"
      >
        Clear
      </button>
    </div>
  );
}

export function SelectCheckbox({ checked, onChange }) {
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="rounded border-gray-300 dark:border-dark-500 dark:bg-dark-700 dark:checked:bg-accent"
    />
  );
}
