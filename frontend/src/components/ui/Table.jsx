import React from 'react';

export const Table = ({ headers, children }) => {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-white/10 bg-midnight-abyss/50 backdrop-blur-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 bg-white/5">
            {headers.map((header, index) => (
              <th 
                key={index} 
                className="px-6 py-4 text-sm font-semibold text-comet uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {children}
        </tbody>
      </table>
    </div>
  );
};

export const TableRow = ({ children }) => {
  return (
    <tr className="hover:bg-white/5 transition-colors duration-150">
      {children}
    </tr>
  );
};

export const TableCell = ({ children, className = "" }) => {
  return (
    <td className={`px-6 py-4 text-sm text-arctic-mist ${className}`}>
      {children}
    </td>
  );
};
