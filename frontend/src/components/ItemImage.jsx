import React, { useState, useEffect } from 'react';
import { ImageOff } from 'lucide-react';

export default function ItemImage({
  src,
  alt = 'Item photograph',
  style = {},
  className = '',
  iconSize = 24,
  onMouseEnter,
  onMouseLeave
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={className}
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.35rem',
          backgroundColor: 'var(--bg-subtle)',
          color: 'var(--text-muted)',
          ...style
        }}
        role="img"
        aria-label={alt}
      >
        <ImageOff size={iconSize} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setFailed(true)}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        display: 'block',
        ...style
      }}
    />
  );
}
