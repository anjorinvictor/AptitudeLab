import type { Exhibit } from '../../types';
import { BarChart, HorizontalBarChart, LineChart, PieChart } from './charts';

function DataTable({ columns, rows }: { columns: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[14px]">
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={c} scope="col" className={`border-b-2 border-ink px-3 py-2 font-semibold ${i === 0 ? 'text-left' : 'text-right'}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => {
            const isTotal = String(row[0]).toLowerCase() === 'total';
            return (
              <tr key={ri} className={isTotal ? 'font-semibold' : ''}>
                {row.map((cell, ci) => {
                  const Tag = ci === 0 ? 'th' : 'td';
                  return (
                    <Tag
                      key={ci}
                      scope={ci === 0 ? 'row' : undefined}
                      className={`border-b border-line px-3 py-2 tabular ${ci === 0 ? 'text-left font-medium' : 'text-right'} ${isTotal ? 'border-t border-t-ink-soft' : ''}`}
                    >
                      {typeof cell === 'number' ? cell.toLocaleString('en-GB') : cell}
                    </Tag>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** One table or chart with its title and note. */
export function ExhibitView({ exhibit }: { exhibit: Exhibit }) {
  return (
    <section className="print-break">
      <h3 className="mb-3 text-[15px] font-semibold leading-snug text-ink">{exhibit.title}</h3>
      {exhibit.type === 'table' && <DataTable columns={exhibit.columns} rows={exhibit.rows} />}
      {(exhibit.type === 'bar' || exhibit.type === 'line') && (
        // On a phone the chart keeps a readable size and can be swiped sideways.
        <div className="-mx-1 overflow-x-auto px-1">
          <div className="min-w-[500px]">
            {exhibit.type === 'line' ? (
              <LineChart categories={exhibit.categories} series={exhibit.series} unit={exhibit.unit} valueSuffix={exhibit.valueSuffix} />
            ) : exhibit.horizontal ? (
              <HorizontalBarChart categories={exhibit.categories} series={exhibit.series} unit={exhibit.unit} valueSuffix={exhibit.valueSuffix} />
            ) : (
              <BarChart categories={exhibit.categories} series={exhibit.series} unit={exhibit.unit} valueSuffix={exhibit.valueSuffix} />
            )}
          </div>
        </div>
      )}
      {exhibit.type === 'pie' && <PieChart slices={exhibit.slices} />}
      {exhibit.type === 'image' && <img src={exhibit.src} alt={exhibit.alt} className="w-full" />}
      {'note' in exhibit && exhibit.note && <p className="mt-3 text-[13px] text-muted">{exhibit.note}</p>}
    </section>
  );
}

export function ExhibitList({ exhibits }: { exhibits: Exhibit[] }) {
  return (
    <div className="space-y-8">
      {exhibits.map((e, i) => (
        <ExhibitView key={i} exhibit={e} />
      ))}
    </div>
  );
}
