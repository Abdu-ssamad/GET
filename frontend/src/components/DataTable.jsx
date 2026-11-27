import { useMemo, useState } from 'react';
import Modal from './Modal';

function EditIcon() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 20h4L18.5 9.5a2.83 2.83 0 10-4-4L4 16v4z" />
      <path d="M13.5 6.5l4 4" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  );
}

/**
 * Reusable table with:
 * - a search box (client-side, matches any text value of a row)
 * - an "Actions" column with Modifier / Supprimer
 * - a loading state and an empty state
 * - a "Êtes-vous sûr ?" confirmation before deleting
 *
 * columns: [{ key, label, render? }]
 */
export default function DataTable({
  columns,
  rows,
  loading = false,
  onEdit,
  onDelete,
  actionsAsIcons = false,
  emptyMessage = 'Aucun résultat.',
  deleteLabel = () => 'cet élément',
}) {
  const [search, setSearch] = useState('');
  const [rowToDelete, setRowToDelete] = useState(null);

  const hasActions = Boolean(onEdit || onDelete);

  // Very simple search: any displayed value may match the query.
  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return rows;
    }

    return rows.filter((row) =>
      Object.values(row).some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [rows, search]);

  const columnCount = columns.length + (hasActions ? 1 : 0);

  function confirmDelete() {
    const row = rowToDelete;
    setRowToDelete(null);
    onDelete(row);
  }

  return (
    <div className="card">
      <div className="mb-4">
        <input
          type="search"
          className="input sm:max-w-xs"
          placeholder="Rechercher…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-3 py-2 font-semibold">
                  {column.label}
                </th>
              ))}
              {hasActions && <th className="px-3 py-2 text-right font-semibold">Actions</th>}
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={columnCount} className="px-3 py-8 text-center text-slate-500">
                  Chargement…
                </td>
              </tr>
            )}

            {!loading && filteredRows.length === 0 && (
              <tr>
                <td colSpan={columnCount} className="px-3 py-8 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            )}

            {!loading &&
              filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-3 py-2">
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}

                  {hasActions && (
                    <td className="px-3 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        {onEdit &&
                          (actionsAsIcons ? (
                            <button
                              type="button"
                              title="Modifier"
                              aria-label="Modifier"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600 ring-1 ring-inset ring-primary-100 transition hover:bg-primary-100 hover:text-primary-700 active:scale-95"
                              onClick={() => onEdit(row)}
                            >
                              <EditIcon />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="text-sm font-medium text-primary hover:underline"
                              onClick={() => onEdit(row)}
                            >
                              Modifier
                            </button>
                          ))}

                        {onDelete &&
                          (actionsAsIcons ? (
                            <button
                              type="button"
                              title="Supprimer"
                              aria-label="Supprimer"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-danger ring-1 ring-inset ring-red-100 transition hover:bg-red-100 hover:text-red-700 active:scale-95"
                              onClick={() => setRowToDelete(row)}
                            >
                              <TrashIcon />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="text-sm font-medium text-danger hover:underline"
                              onClick={() => setRowToDelete(row)}
                            >
                              Supprimer
                            </button>
                          ))}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={rowToDelete !== null}
        title="Confirmer la suppression"
        onClose={() => setRowToDelete(null)}
      >
        <p className="text-sm text-slate-600">
          Êtes-vous sûr de vouloir supprimer {rowToDelete ? deleteLabel(rowToDelete) : ''} ? Cette
          action est définitive.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => setRowToDelete(null)}>
            Annuler
          </button>
          <button type="button" className="btn-danger" onClick={confirmDelete}>
            Supprimer
          </button>
        </div>
      </Modal>
    </div>
  );
}
