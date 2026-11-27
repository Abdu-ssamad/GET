import { useState } from 'react';

/**
 * Header shown only on printed pages: logo centered, then the school names
 * and the title. The logo is hidden if /logo.png cannot be loaded.
 */
export default function PrintHeader({ title }) {
  const [logoMissing, setLogoMissing] = useState(false);

  return (
    <div className="mb-4 hidden text-center print:flex print:flex-col print:items-center">
      {!logoMissing && (
        <img
          src="/logo.png"
          alt="Logo EST Agadir"
          className="h-24 w-auto object-contain"
          onError={() => setLogoMissing(true)}
        />
      )}
      {title && <h1 className="mt-2 text-base font-bold text-slate-800">{title}</h1>}
    </div>
  );
}
