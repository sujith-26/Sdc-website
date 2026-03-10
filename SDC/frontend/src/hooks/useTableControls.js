import { useState, useMemo } from 'react';

export default function useTableControls(data, { defaultSort = '', defaultOrder = 'asc', pageSize = 10, searchFields = [] } = {}) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState(defaultSort);
  const [sortOrder, setSortOrder] = useState(defaultOrder);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);

  const filtered = useMemo(() => {
    if (!search.trim() || searchFields.length === 0) return data;
    const q = search.toLowerCase();
    return data.filter((item) =>
      searchFields.some((field) => {
        const val = field.split('.').reduce((o, k) => o?.[k], item);
        return val && String(val).toLowerCase().includes(q);
      })
    );
  }, [data, search, searchFields]);

  const sorted = useMemo(() => {
    if (!sortField) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = sortField.split('.').reduce((o, k) => o?.[k], a);
      const bVal = sortField.split('.').reduce((o, k) => o?.[k], b);
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp = typeof aVal === 'string' ? aVal.localeCompare(bVal) : aVal - bVal;
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const toggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    const pageIds = paginated.map((item) => item._id);
    const allSelected = pageIds.every((id) => selected.includes(id));
    if (allSelected) {
      setSelected((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelected((prev) => [...new Set([...prev, ...pageIds])]);
    }
  };

  const clearSelection = () => setSelected([]);

  const handleSearch = (val) => {
    setSearch(val);
    setPage(1);
  };

  return {
    search, setSearch: handleSearch,
    sortField, sortOrder, toggleSort,
    page, setPage, totalPages,
    selected, toggleSelect, toggleSelectAll, clearSelection,
    filtered: sorted,
    paginated,
    totalFiltered: sorted.length,
  };
}
