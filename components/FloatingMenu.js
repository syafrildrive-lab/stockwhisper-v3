'use client';
import { useEffect, useRef, useState } from 'react';

const MENU = [
  { label: 'Dashboard', href: '/', icon: '🏠' },
  { label: 'Radar', href: '/radar', icon: '📡' },
  { label: 'Chart', href: '/charttv', icon: '📈' },
  { label: 'Watchlist', href: '/watchlist', icon: '⭐' },
  { label: 'AI Chat', href: '/ai', icon: '🤖', utama: true },
];
const UKURAN = 52;

export default function FloatingMenu() {
  const [pos, setPos] = useState(null);
  const [aktif, setAktif] = useState(false);
  const [buka, setBuka] = useState(false);
  const drag = useRef(null);

  useEffect(() => {
    let awal = null;
    try { awal = JSON.parse(localStorage.getItem('floatingMenuPos')); } catch {}
    setPos(awal || { x: window.innerWidth - UKURAN - 12, y: window.innerHeight - UKURAN - 110 });
  }, []);

  if (!pos) return null;

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, px: pos.x, py: pos.y, gerak: false };
    setAktif(true);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 6) d.gerak = true;
    if (d.gerak) setPos({
      x: Math.min(Math.max(0, d.px + dx), window.innerWidth - UKURAN),
      y: Math.min(Math.max(0, d.py + dy), window.innerHeight - UKURAN),
    });
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    setAktif(false);
    if (!d) return;
    if (!d.gerak) { setBuka(true); return; }
    setPos((p) => {
      const snap = { x: p.x + UKURAN / 2 < window.innerWidth / 2 ? 8 : window.innerWidth - UKURAN - 8, y: p.y };
      try { localStorage.setItem('floatingMenuPos', JSON.stringify(snap)); } catch {}
      return snap;
    });
  };

  return (
    <>
      <button
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        style={{
          position: 'fixed', left: pos.x, top: pos.y, width: UKURAN, height: UKURAN,
          borderRadius: '50%', zIndex: 9998, touchAction: 'none', cursor: 'pointer',
          border: '1.5px solid rgba(59,130,246,.9)', color: '#fff', fontWeight: 800, fontSize: 15,
          background: aktif ? 'rgba(37,99,235,1)' : 'rgba(37,99,235,.45)',
          opacity: aktif ? 1 : 0.65, transform: aktif ? 'scale(1.08)' : 'scale(1)',
          backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
          boxShadow: aktif ? '0 0 18px rgba(59,130,246,.8)' : '0 2px 10px rgba(0,0,0,.35)',
          transition: 'opacity .15s, transform .15s, background .15s, left .2s',
        }}
      >AI</button>

      {buka && (
        <div onClick={() => setBuka(false)} style={{
          position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }}>
          <div onClick={(e) => e.stopPropagation()} style={{
            width: '100%', maxWidth: 360, borderRadius: 18, padding: 18,
            background: 'rgba(13,20,36,.92)', border: '1px solid rgba(59,130,246,.8)',
            backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', color: '#fff',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <b>Menu</b>
              <button onClick={() => setBuka(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 20, cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
              {MENU.map((m) => (
                <a key={m.href} href={m.href} style={{
                  textDecoration: 'none', color: '#fff', textAlign: 'center', padding: '14px 4px',
                  borderRadius: 14, fontSize: 12,
                  background: m.utama ? 'rgba(37,99,235,.9)' : 'rgba(255,255,255,.07)',
                  border: m.utama ? '1px solid rgba(147,197,253,.9)' : '1px solid rgba(255,255,255,.12)',
                }}>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{m.icon}</div>{m.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
