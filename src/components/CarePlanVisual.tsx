import { motion } from 'framer-motion';
import { ParsedTable } from '../lib/carePlanParser';

interface CarePlanVisualProps {
  tables: ParsedTable[];
}

export function CarePlanVisual({ tables }: CarePlanVisualProps) {
  if (!tables || tables.length === 0) {
    return null;
  }

  return (
    <div className="space-y-12">
      {tables.map((table, tableIndex) => (
        <motion.div
          key={tableIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: tableIndex * 0.1 }}
        >
          <div className="mb-4">
            <h4 className="text-2xl font-serif text-gray-800">{table.title}</h4>
          </div>
          <div className="overflow-x-auto bg-white/50 rounded-xl shadow-inner">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-900/10">
                  {table.headers.map((header, headerIndex) => (
                    <th
                      key={headerIndex}
                      scope="col"
                      className="px-6 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-900/5">
                {table.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className="px-6 py-4 text-sm text-gray-700 align-top whitespace-pre-wrap"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
