import { useState, useEffect } from 'react';

export default function BreweryLogo({ logoUrl, name }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [logoUrl]);

  const label = (name ?? '???').slice(0, 3).toUpperCase();

  return (
    <div className="logo-wrap-inner">
      {logoUrl && !failed ? (
        <img
          className="airline-logo"
          src={logoUrl}
          alt={name ?? ''}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="airline-logo-fallback">
          <span>{label}</span>
        </div>
      )}
      <span className="airline-name">{name ?? '?'}</span>
    </div>
  );
}
