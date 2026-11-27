import { useState } from 'react';

/**
 * School identity block: logo + Arabic name + French name.
 * If /logo.png cannot be loaded, the image is simply hidden.
 *
 * stacked: logo above the names (used in the sidebar),
 * otherwise logo on the left and names on the right.
 */
export default function SchoolHeader({ className = '', dark = false, stacked = false }) {
  const [logoMissing, setLogoMissing] = useState(false);

  return (
    <div
      className={`${stacked ? 'flex flex-col items-start gap-2' : 'flex items-center gap-3'} ${className}`}
    >
      {!logoMissing && (
        <img
          src="/logo.png"
          alt="Logo EST Agadir"
          className={
            stacked
              ? 'h-50 w-auto max-w-full object-contain'
              : 'h-50 w-auto max-w-[150px] shrink-0 object-contain'
          }
          onError={() => setLogoMissing(true)}
        />
      )}

    </div>
  );
}
