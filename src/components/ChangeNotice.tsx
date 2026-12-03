export function ChangeNotice({ changes }: { changes: string[] }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        changes.length > 0
          ? 'rounded-xl border border-blue-200 bg-blue-50 p-4 text-slate-900'
          : 'sr-only'
      }
    >
      {changes.length > 0 && (
        <>
          <p className="font-semibold text-slate-900">What changed across your CareerOS profile</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-800">
            {changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
