export default function ConflictAlert({ conflicts = [], warnings = [] }) {
  if (conflicts.length === 0 && warnings.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {conflicts.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-sm font-semibold text-danger">Conflits détectés</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-danger">
            {conflicts.map((message, index) => (
              <li key={index}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-3">
          <p className="text-sm font-semibold text-warning">Avertissements</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-warning">
            {warnings.map((message, index) => (
              <li key={index}>{message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
