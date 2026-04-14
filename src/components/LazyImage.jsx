import { useState, useEffect, useRef } from 'react';

export default function LazyImage({ src, alt, style = {}, className = '' }) {
  const [state, setState] = useState('idle');
  const ref = useRef(null);

  useEffect(() => {
    if (!src) { setState('error'); return; }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setState('loading'); obs.disconnect(); }
    }, { rootMargin: '300px' });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [src]);

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', height: '100%', ...style }} className={className}>
      {state === 'loading' || state === 'loaded' ? (
        <img
          src={src}
          alt={alt}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          style={{ width:'100%', height:'100%', objectFit:'cover',
            opacity: state === 'loaded' ? 1 : 0,
            transition: 'opacity 0.4s ease',
            position:'absolute', inset:0
          }}
        />
      ) : null}
      {(state === 'idle' || state === 'loading' || state === 'error') && (
        <div className="card-placeholder">
          <div className="card-placeholder-icon">🎬</div>
          <div className="card-placeholder-text" style={{ fontSize:'10px', opacity:0.6 }}>{alt}</div>
        </div>
      )}
    </div>
  );
}
