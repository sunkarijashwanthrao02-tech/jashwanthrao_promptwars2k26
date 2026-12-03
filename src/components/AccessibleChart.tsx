import type { ReactNode } from 'react';

interface Row {
  label: string;
  value: number;
  target?: number;
}

interface Props {
  title: string;
  summary: string;
  rows: Row[];
  valueLabel: string;
  children: ReactNode;
}

export function AccessibleChart({ title, summary, rows, valueLabel, children }: Props) {
  return (
    <figure className="space-y-3">
      <figcaption className="text-base font-semibold text-slate-900">{title}</figcaption>
      <div role="img" aria-label={summary} className="w-full overflow-x-auto">
        {children}
      </div>
      <details className="text-sm text-slate-700">
        <summary className="cursor-pointer font-medium text-blue-700 hover:underline">
          View data as a table
        </summary>
        <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">
                  Item
                </th>
                <th scope="col" className="px-4 py-2 text-right font-semibold">
                  {valueLabel}
                </th>
                {rows.some((r) => typeof r.target === 'number') && (
                  <th scope="col" className="px-4 py-2 text-right font-semibold">
                    Target
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row" className="px-4 py-2 font-medium text-slate-900">
                    {r.label}
                  </th>
                  <td className="px-4 py-2 text-right font-mono-tabular text-slate-900">
                    {r.value}
                  </td>
                  {rows.some((row) => typeof row.target === 'number') && (
                    <td className="px-4 py-2 text-right font-mono-tabular text-slate-600">
                      {r.target ?? '—'}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
