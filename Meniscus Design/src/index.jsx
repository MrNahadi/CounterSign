/* Meniscus components. Source for components/bundle.js (esbuild, IIFE, React read from window). */
const React = window.React;
const { useState, useRef, useEffect, useLayoutEffect, useId } = React;

const cx = (...a) => a.filter(Boolean).join(' ');
const still = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* Controlled when `value` is given, otherwise keeps its own state. */
function useControl(value, initial, onChange) {
  const [inner, setInner] = useState(initial);
  const current = value !== undefined ? value : inner;
  const set = (next) => {
    if (value === undefined) setInner(next);
    if (onChange) onChange(next);
  };
  return [current, set];
}

/* True for 190ms after go(): the moment a thumb turns to clear glass. */
function useTravel() {
  const [moving, setMoving] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const go = () => {
    if (still()) return;
    setMoving(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMoving(false), 190);
  };
  return [moving, go];
}

/* ───────────── Icons: a subset of Lucide (ISC licence) ───────────── */

export const ICONS = {
  'arrow-right': 'M5 12h14M12 5l7 7-7 7',
  'arrow-up': 'M12 19V5M5 12l7-7 7 7',
  'arrow-down': 'M12 5v14M19 12l-7 7-7-7',
  bell: 'M10.268 21a2 2 0 0 0 3.464 0M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
  'bell-off': 'M10.268 21a2 2 0 0 0 3.464 0M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05M2 2l20 20',
  bluetooth: 'm7 7 10 10-5 5V2l5 5L7 17',
  book: 'M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',
  bookmark: 'm19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z',
  camera: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  check: 'M20 6 9 17l-5-5',
  'chevron-down': 'm6 9 6 6 6-6',
  'chevron-left': 'm15 18-6-6 6-6',
  'chevron-right': 'm9 18 6-6-6-6',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 6v6l4 2',
  columns: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 3v18M15 3v18',
  copy: 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2zM4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2',
  download: 'M12 3v12M7 10l5 5 5-5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4',
  file: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4',
  folder: 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
  home: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4M21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
  link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  mail: 'M22 7l-8.991 5.727a2 2 0 0 1-2.009 0L2 7M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  map: 'M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0zM15 5.764v15M9 3.236v15',
  minus: 'M5 12h14',
  more: 'M4 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M18 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
  moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
  music: 'M9 18V5l12-2v13M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M18 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  pencil: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
  plus: 'M5 12h14M12 5v14',
  search: 'M11 3.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M21 21l-4.6-4.6',
  settings: 'M20 7h-9M14 17H5M17 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6M7 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41',
  trash: 'M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  volume: 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6M19.364 18.364a9 9 0 0 0 0-12.728',
  wifi: 'M12 20h.01M2 8.82a15 15 0 0 1 20 0M5 12.859a10 10 0 0 1 14 0M8.5 16.429a5 5 0 0 1 7 0',
  x: 'M18 6 6 18M6 6l12 12'
};

export function Icon({ name, size = 20, stroke = 2.1, title, className }) {
  return (
    <svg className={cx('mn-icon', className)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" focusable="false"
      role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={ICONS[name] || ''} />
    </svg>
  );
}

/* ───────────── Actions ───────────── */

export const Button = React.forwardRef(function Button({ variant = 'plain', icon, iconEnd, state = 'idle', className, children, type = 'button', ...rest }, ref) {
  const busy = state === 'busy', done = state === 'done';
  return (
    <button ref={ref} type={type} className={cx('mn-button', 'mn-button--' + variant, className)} aria-busy={busy || undefined} data-state={state} {...rest}>
      <span className="mn-button__label">
        {icon && <Icon name={icon} size={17} />}
        {children}
        {iconEnd && <Icon name={iconEnd} size={15} stroke={2.4} />}
      </span>
      {busy && <svg className="mn-button__over mn-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 3v4M18.4 5.6l-2.8 2.8M21 12h-4M18.4 18.4l-2.8-2.8M12 21v-4M5.6 18.4l2.8-2.8M3 12h4M5.6 5.6l2.8 2.8" /></svg>}
      {done && <span className="mn-button__over"><Icon name="check" size={20} stroke={2.8} /></span>}
    </button>
  );
});

export const IconButton = React.forwardRef(function IconButton({ icon, label, badge, glass, bare, className, ...rest }, ref) {
  return (
    <button ref={ref} type="button" className={cx('mn-iconbutton', glass && 'mn-iconbutton--glass', bare && 'mn-iconbutton--bare', className)} aria-label={badge ? label + ', ' + badge + ' unread' : label} {...rest}>
      <Icon name={icon} size={glass ? 23 : 19} stroke={glass ? 2.4 : 2.1} />
      {badge ? <span className="mn-badge" aria-hidden="true">{badge}</span> : null}
    </button>
  );
});

export function Chip({ children, onRemove, add, className, ...rest }) {
  if (add) return <button type="button" className={cx('mn-chip mn-chip--add', className)} {...rest}><Icon name="plus" size={13} stroke={2.8} />{children || 'Add'}</button>;
  if (!onRemove) return <span className={cx('mn-chip', className)} {...rest}>{children}</span>;
  return <button type="button" className={cx('mn-chip', className)} aria-label={'Remove ' + children} onClick={onRemove} {...rest}>{children}<Icon name="x" size={12} stroke={2.6} className="mn-muted" /></button>;
}

/* Arrow keys, Home, End and first letters move between rows. */
function moveFocus(e, root) {
  const rows = [...root.querySelectorAll('button:not(:disabled)')];
  const at = rows.indexOf(document.activeElement);
  let to = -1;
  if (e.key === 'ArrowDown') to = (at + 1) % rows.length;
  else if (e.key === 'ArrowUp') to = (at - 1 + rows.length) % rows.length;
  else if (e.key === 'Home') to = 0;
  else if (e.key === 'End') to = rows.length - 1;
  else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
    const k = e.key.toLowerCase();
    to = rows.findIndex((b, i) => i > at && b.textContent.trim().toLowerCase().startsWith(k));
    if (to < 0) to = rows.findIndex((b) => b.textContent.trim().toLowerCase().startsWith(k));
  }
  if (to >= 0) { e.preventDefault(); rows[to].focus(); }
}

export function Menu({ items = [], label = 'Actions', popup, onClose, className }) {
  const root = useRef(null);
  useEffect(() => { if (popup) { const first = root.current.querySelector('button:not(:disabled)'); if (first) first.focus({ preventScroll: true }); } }, []);
  return (
    <div ref={root} className={cx('mn-menu', className)} role={popup ? 'menu' : 'group'} aria-label={label}
      onKeyDown={(e) => { if (e.key === 'Tab' && popup && onClose) onClose(); else moveFocus(e, root.current); }}>
      {items.map((it, i) => it === 'divider'
        ? <hr key={i} className="mn-menu__line" />
        : <button key={i} type="button" role={popup ? 'menuitem' : undefined} tabIndex={popup ? -1 : undefined} className={cx('mn-menu__row', it.danger && 'is-danger')} disabled={it.disabled}
            onClick={() => { if (onClose) onClose(); if (it.onSelect) it.onSelect(); }}>
            {it.icon && <Icon name={it.icon} size={17} />}
            <span className="mn-menu__name">{it.label}</span>
            {it.hint && <span className="mn-menu__hint">{it.hint}</span>}
          </button>)}
    </div>
  );
}

/* Holds anything that opens on top of the page. Uses the top layer, so cards and scroll areas never cut it off. */
function Float({ anchor, point, align = 'start', side = 'bottom', gap = 6, match, onClose, passive, children, ...rest }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useLayoutEffect(() => {
    const el = ref.current, m = 8;
    if (el.showPopover) { try { el.showPopover(); } catch (e) { /* already open */ } }
    const place = () => {
      if (!point && !anchor.current) return; /* mounted in the same pass as its anchor: placed on the next frame */
      const a = point ? { left: point.x, right: point.x, top: point.y, bottom: point.y, width: 0 } : anchor.current.getBoundingClientRect();
      if (match) el.style.minWidth = a.width + 'px';
      const w = el.offsetWidth, h = el.offsetHeight;
      let left = align === 'end' ? a.right - w : align === 'center' ? a.left + a.width / 2 - w / 2 : a.left;
      const below = a.bottom + gap, above = a.top - h - gap;
      let top = side === 'top' ? (above < m ? below : above) : (below + h > window.innerHeight - m && above > m ? above : below);
      left = Math.max(m, Math.min(left, window.innerWidth - w - m));
      top = Math.max(m, Math.min(top, window.innerHeight - h - m));
      el.style.left = left + 'px';
      el.style.top = top + 'px';
    };
    place();
    const frame = requestAnimationFrame(place);
    const out = (e) => { if (!el.contains(e.target) && !(anchor && anchor.current && anchor.current.contains(e.target))) close.current && close.current(); };
    const esc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close.current && close.current('escape'); } };
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    if (!passive) { document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', esc, true); }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      document.removeEventListener('pointerdown', out, true);
      document.removeEventListener('keydown', esc, true);
    };
  }, [point && point.x, point && point.y]);
  return <div ref={ref} popover="manual" className="mn-float" {...rest}>{children}</div>;
}

export function MenuButton({ label, icon, items = [], variant = 'plain', align = 'start', iconOnly, className }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const props = {
    ref, className, 'aria-haspopup': 'menu', 'aria-expanded': open, onClick: () => setOpen(!open),
    onKeyDown: (e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }
  };
  return (
    <>
      {iconOnly ? <IconButton icon={icon || 'more'} label={label} bare={variant === 'bare'} {...props} /> : <Button variant={variant} icon={icon} iconEnd="chevron-down" {...props}>{label}</Button>}
      {open && <Float anchor={ref} align={align} onClose={() => { setOpen(false); ref.current.focus(); }}><Menu popup items={items} label={label} onClose={() => { setOpen(false); ref.current.focus(); }} /></Float>}
    </>
  );
}

export function ContextMenu({ items = [], label = 'Actions', children, className, ...rest }) {
  const [at, setAt] = useState(null);
  const back = useRef(null);
  const close = () => { setAt(null); if (back.current && back.current.focus) back.current.focus(); };
  return (
    <div className={cx('mn-context', className)} {...rest} onContextMenu={(e) => { e.preventDefault(); back.current = document.activeElement; setAt({ x: e.clientX, y: e.clientY }); }}>
      {children}
      {at && <Float key={at.x + ',' + at.y} point={at} gap={2} onClose={close}><Menu popup items={items} label={label} onClose={close} /></Float>}
    </div>
  );
}

const isMac = () => /Mac|iPhone|iPad/.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '');
const keyName = (k) => (k === 'Mod' ? (isMac() ? '\u2318' : 'Ctrl') : k === 'Shift' && isMac() ? '\u21e7' : k);

/* keys is a string such as "Mod K". Mod is Command on a Mac and Ctrl elsewhere. */
export function Kbd({ keys = '', className }) {
  return <kbd className={cx('mn-kbd', className)}>{keys.split(' ').map((k) => <span key={k}>{keyName(k)}</span>)}</kbd>;
}

const matches = (e, keys) => {
  const parts = keys.split(' '), k = parts[parts.length - 1].toLowerCase();
  const mod = isMac() ? e.metaKey : e.ctrlKey;
  return e.key.toLowerCase() === k && parts.includes('Mod') === mod && parts.includes('Shift') === e.shiftKey;
};

/* Runs an action when a shortcut such as "Mod K" is pressed anywhere on the page. */
export function useShortcut(keys, action) {
  const run = useRef(action);
  run.current = action;
  useEffect(() => {
    if (!keys) return undefined;
    const on = (e) => { if (matches(e, keys)) { e.preventDefault(); run.current(e); } };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [keys]);
}

export function Tooltip({ label, keys, side = 'bottom', defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const ref = useRef(null), timer = useRef(0), id = useId();
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (ms) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), ms); };
  const hide = () => { clearTimeout(timer.current); setOpen(false); };
  return (
    <span ref={ref} className="mn-tip" onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(450); }} onPointerLeave={hide} onPointerDown={hide}
      onFocus={(e) => { if (e.target.matches(':focus-visible')) show(0); }} onBlur={hide} onKeyDown={(e) => { if (e.key === 'Escape') hide(); }}>
      {React.cloneElement(React.Children.only(children), { 'aria-describedby': open ? id : undefined })}
      {open && <Float anchor={ref} align="center" side={side} gap={8} passive><span id={id} role="tooltip" className="mn-tip__b">{label}{keys && <Kbd keys={keys} />}</span></Float>}
    </span>
  );
}

/* ───────────── Inputs ───────────── */

export function Switch({ checked, defaultChecked = false, onChange, label, disabled, className }) {
  const [on, set] = useControl(checked, defaultChecked, onChange);
  const [moving, go] = useTravel();
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled}
      className={cx('mn-switch', on && 'is-on', moving && 'is-moving', className)} onClick={() => { go(); set(!on); }}>
      <span className="mn-switch__track" /><span className="mn-switch__thumb" />
    </button>
  );
}

export function Stepper({ value, defaultValue = 0, min = 0, max = Infinity, onChange, label = 'Quantity', className }) {
  const [n, set] = useControl(value, defaultValue, onChange);
  return (
    <div className={cx('mn-stepper', className)} role="group" aria-label={label}>
      <button type="button" aria-label="Decrease" disabled={n <= min} onClick={() => set(Math.max(min, n - 1))}><Icon name="minus" size={14} stroke={2.8} /></button>
      <output className="mn-stepper__n">{n}</output>
      <button type="button" aria-label="Increase" disabled={n >= max} onClick={() => set(Math.min(max, n + 1))}><Icon name="plus" size={14} stroke={2.8} /></button>
    </div>
  );
}

export function Slider({ label, value, defaultValue = 50, min = 0, max = 100, step = 1, unit = '%', onChange, className }) {
  const id = useId();
  const [n, set] = useControl(value, defaultValue, onChange);
  const pct = ((n - min) / (max - min)) * 100;
  return (
    <div className={cx('mn-slider', className)}>
      <div className="mn-slider__head"><label htmlFor={id}>{label}</label><span className="mn-muted mn-num">{n}{unit}</span></div>
      <div className="mn-slider__rail">
        <span className="mn-slider__track" /><span className="mn-slider__fill" style={{ width: pct + '%' }} />
        <input id={id} type="range" min={min} max={max} step={step} value={n} onChange={(e) => set(+e.target.value)} />
      </div>
    </div>
  );
}

export function LevelSlider({ label, icon = 'sun', tone = 'blue', value, defaultValue = 60, onChange, className }) {
  const [n, set] = useControl(value, defaultValue, onChange);
  return (
    <label className={cx('mn-level', 'mn-level--' + tone, className)}>
      <span className="mn-level__fill" style={{ height: n + '%' }} />
      <Icon name={icon} size={24} stroke={2.2} />
      <input type="range" min="0" max="100" value={n} aria-label={label} onChange={(e) => set(+e.target.value)} />
    </label>
  );
}

export function QuickToggles({ items = [], onToggle, label = 'Quick settings', className }) {
  const [on, setOn] = useState(() => items.map((i) => !!i.on));
  return (
    <div className={cx('mn-quick', className)} role="group" aria-label={label}>
      {items.map((it, i) => (
        <button key={it.label} type="button" aria-label={it.label} aria-pressed={on[i]} title={it.label}
          className={cx('mn-quick__b', on[i] && 'is-on', 'mn-tone-' + (it.tone || 'blue'))}
          onClick={() => { const next = on.map((v, j) => (j === i ? !v : v)); setOn(next); if (onToggle) onToggle(it, next[i]); }}>
          <Icon name={it.icon} size={23} stroke={2.2} />
        </button>
      ))}
    </div>
  );
}

export function Checkbox({ label, hideLabel, mixed, className, ...rest }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.indeterminate = !!mixed; }, [mixed]);
  return (
    <label className={cx('mn-check', className)}>
      <input ref={ref} type="checkbox" {...rest} />
      <span className="mn-check__box" aria-hidden="true"><Icon name="check" size={13} stroke={3.4} /></span>
      <span className={hideLabel ? 'mn-hidden' : undefined}>{label}</span>
    </label>
  );
}

export function Field({ label, error, hint, className, id, ...rest }) {
  const auto = useId();
  const fid = id || auto;
  const note = error || hint;
  return (
    <div className={cx('mn-field', error && 'is-error', className)}>
      <div className="mn-field__box">
        <label htmlFor={fid}>{label}</label>
        <input id={fid} aria-invalid={error ? true : undefined} aria-describedby={note ? fid + '-note' : undefined} {...rest} />
      </div>
      {note && <p id={fid + '-note'} className="mn-field__note">{note}</p>}
    </div>
  );
}

export function Select({ label, options = [], value, defaultValue, onChange, hideLabel, disabled, className }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const [v, set] = useControl(value, defaultValue !== undefined ? defaultValue : opts[0] && opts[0].value, onChange);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const ref = useRef(null), list = useRef(null), id = useId();
  const chosen = Math.max(0, opts.findIndex((o) => o.value === v));
  useEffect(() => { if (open && list.current && list.current.children[at]) list.current.children[at].scrollIntoView({ block: 'nearest' }); }, [open, at]);
  const pick = (i) => { set(opts[i].value); setOpen(false); };
  const key = (e) => {
    const n = opts.length;
    if (!open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); setAt(chosen); setOpen(true); } return; }
    if (e.key === 'Tab') { setOpen(false); return; }
    let to = -1;
    if (e.key === 'ArrowDown') to = Math.min(n - 1, at + 1);
    else if (e.key === 'ArrowUp') to = Math.max(0, at - 1);
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = n - 1;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(at); return; }
    else if (e.key.length === 1) {
      const k = e.key.toLowerCase(), hit = (o) => o.label.toLowerCase().startsWith(k);
      to = opts.findIndex((o, i) => i > at && hit(o));
      if (to < 0) to = opts.findIndex(hit);
    }
    if (to >= 0) { e.preventDefault(); setAt(to); }
  };
  return (
    <div className={cx('mn-field mn-select', hideLabel && 'mn-select--bare', className)}>
      <div className="mn-field__box">
        <span id={id + 'l'} className={hideLabel ? 'mn-hidden' : 'mn-lab'}>{label}</span>
        <button ref={ref} type="button" role="combobox" className="mn-select__v" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined}
          aria-labelledby={id + 'l ' + id + 'v'} aria-activedescendant={open ? id + at : undefined} onClick={() => { setAt(chosen); setOpen(!open); }} onKeyDown={key}>
          <span id={id + 'v'}>{opts[chosen] ? opts[chosen].label : ''}</span><Icon name="chevron-down" size={15} stroke={2.3} />
        </button>
      </div>
      {open && <Float anchor={ref} match onClose={() => setOpen(false)}>
        <ul ref={list} id={id} role="listbox" aria-labelledby={id + 'l'} className="mn-list">
          {opts.map((o, i) => <li key={o.value} id={id + i} role="option" aria-selected={i === chosen} className={i === at ? 'is-at' : undefined} onPointerMove={() => setAt(i)} onClick={() => pick(i)}><Icon name="check" size={15} stroke={2.6} className="mn-list__tick" />{o.label}</li>)}
        </ul></Float>}
    </div>
  );
}

export function SearchField({ label = 'Search', keys, className, ...rest }) {
  const ref = useRef(null);
  useShortcut(keys, () => { ref.current.focus(); ref.current.select(); });
  return (
    <label className={cx('mn-search', className)}>
      <Icon name="search" size={16} stroke={2.4} />
      <span className="mn-hidden">{label}</span>
      <input ref={ref} type="search" placeholder={label} {...rest} />
      {keys && <Kbd keys={keys} />}
    </label>
  );
}

export function SettingRow({ label, note, children, className }) {
  return (
    <div className={cx('mn-set', className)}>
      <span className="mn-set__l">{label}{note && <span className="mn-support">{note}</span>}</span>
      <span className="mn-set__c">{children}</span>
    </div>
  );
}

export function CodeField({ length = 6, value, defaultValue = '', onChange, onComplete, label = 'Code', error, className }) {
  const [code, set] = useControl(value, defaultValue, onChange);
  const [focus, setFocus] = useState(false);
  const id = useId();
  const at = Math.min(length - 1, code.length);
  return (
    <div className={cx('mn-code', error && 'is-error', className)}>
      <div className="mn-code__cells">
        {Array.from({ length }, (_, i) => <span key={i} aria-hidden="true" className={cx('mn-code__cell', focus && i === at && 'is-current', length > 4 && i === length / 2 - 1 && 'is-half')}>{code[i] || ''}</span>)}
        <input type="text" inputMode="numeric" autoComplete="one-time-code" aria-label={label} aria-invalid={error ? true : undefined}
          aria-describedby={error ? id : undefined} value={code} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          onChange={(e) => { const next = e.target.value.replace(/[^0-9]/g, '').slice(0, length); set(next); if (next.length === length && onComplete) onComplete(next); }} />
      </div>
      {error && <p id={id} className="mn-field__note">{error}</p>}
    </div>
  );
}

export function Segmented({ options = [], value, defaultValue, onChange, label = 'View', className }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const [v, set] = useControl(value, defaultValue !== undefined ? defaultValue : opts[0] && opts[0].value, onChange);
  const i = Math.max(0, opts.findIndex((o) => o.value === v));
  return (
    <div className={cx('mn-seg', className)} role="group" aria-label={label} style={{ '--n': opts.length, '--i': i }}>
      <span className="mn-seg__thumb" aria-hidden="true" />
      {opts.map((o) => <button key={o.value} type="button" aria-pressed={o.value === v} onClick={() => set(o.value)}>{o.icon && <Icon name={o.icon} size={16} />}{o.label}</button>)}
    </div>
  );
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const iso = (y, m, d) => y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');

export function Calendar({ value, defaultValue, month, weekStart = 0, onChange, className }) {
  const [v, set] = useControl(value, defaultValue, onChange);
  const seed = (month || v || new Date().toISOString()).split('-');
  const [at, setAt] = useState([+seed[0], +seed[1] - 1]);
  const [y, m] = at;
  const move = (by) => { const d = new Date(y, m + by, 1); setAt([d.getFullYear(), d.getMonth()]); };
  const lead = (new Date(y, m, 1).getDay() - weekStart + 7) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  return (
    <div className={cx('mn-card mn-cal', className)} role="group" aria-label={'Calendar, ' + MONTHS[m] + ' ' + y}>
      <div className="mn-cal__head"><strong className="mn-title" aria-live="polite">{MONTHS[m]} {y}</strong>
        <span><button type="button" aria-label="Previous month" onClick={() => move(-1)}><Icon name="chevron-left" size={18} stroke={2.4} /></button>
          <button type="button" aria-label="Next month" onClick={() => move(1)}><Icon name="chevron-right" size={18} stroke={2.4} /></button></span></div>
      <div className="mn-cal__grid">
        {DAYS.map((_, i) => { const d = DAYS[(i + weekStart) % 7]; return <span key={d} className="mn-cal__wd" aria-hidden="true">{d.slice(0, 3)}</span>; })}
        {Array.from({ length: count }, (_, i) => {
          const d = i + 1, key = iso(y, m, d), wd = DAYS[new Date(y, m, d).getDay()];
          return <button key={key} type="button" className={cx('mn-cal__day', key === v && 'is-on')} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
            aria-pressed={key === v} aria-label={wd + ' ' + d + ' ' + MONTHS[m] + ' ' + y} onClick={() => set(key)}><span>{d}</span></button>;
        })}
      </div>
    </div>
  );
}

/* ───────────── Navigation ───────────── */

export function TabBar({ items = [], value, defaultValue, onChange, label = 'Main', action, className }) {
  const [v, set] = useControl(value, defaultValue !== undefined ? defaultValue : items[0] && items[0].value, onChange);
  const [moving, go] = useTravel();
  const i = Math.max(0, items.findIndex((t) => t.value === v));
  return (
    <div className={cx('mn-tabs', className)}>
      <nav className={cx('mn-tabs__bar', moving && 'is-moving')} aria-label={label} style={{ '--n': items.length, '--i': i }}>
        <span className="mn-tabs__pill" aria-hidden="true" />
        {items.map((t) => <button key={t.value} type="button" aria-current={t.value === v ? 'page' : undefined} onClick={() => { if (t.value !== v) go(); set(t.value); }}><Icon name={t.icon} size={21} />{t.label}</button>)}
      </nav>
      {action && <IconButton glass icon={action.icon} label={action.label} onClick={action.onClick} />}
    </div>
  );
}

export function Pagination({ count = 6, page, defaultPage = 1, onChange, className }) {
  const [p, set] = useControl(page, defaultPage, onChange);
  return (
    <nav className={cx('mn-pages', className)} aria-label="Pages" style={{ '--i': p, '--n': count + 2 }}>
      <span className="mn-pages__tile" aria-hidden="true" />
      <button type="button" aria-label="Previous page" disabled={p <= 1} onClick={() => set(p - 1)}><Icon name="chevron-left" size={16} stroke={2.3} /></button>
      {Array.from({ length: count }, (_, i) => i + 1).map((n) => <button key={n} type="button" className={n === p ? 'is-on' : undefined} aria-label={'Page ' + n} aria-current={n === p ? 'page' : undefined} onClick={() => set(n)}>{n}</button>)}
      <button type="button" aria-label="Next page" disabled={p >= count} onClick={() => set(p + 1)}><Icon name="chevron-right" size={16} stroke={2.3} /></button>
    </nav>
  );
}

export function Sidebar({ items = [], value, defaultValue, onChange, label = 'Sections', className }) {
  const [v, set] = useControl(value, defaultValue !== undefined ? defaultValue : items[0] && items[0].value, onChange);
  const i = Math.max(0, items.findIndex((t) => t.value === v));
  return (
    <nav className={cx('mn-side', className)} aria-label={label} style={{ '--i': i }}>
      <span className="mn-side__pill" aria-hidden="true" />
      {items.map((t) => <button key={t.value} type="button" aria-current={t.value === v ? 'page' : undefined} title={t.label} onClick={() => set(t.value)}><Icon name={t.icon} size={18} /><span className="mn-side__t">{t.label}</span>{t.count !== undefined && <span className="mn-side__count">{t.count}</span>}</button>)}
    </nav>
  );
}

export function Steps({ items = [], current = 0, className }) {
  return (
    <ol className={cx('mn-steps', className)}>
      {items.map((s, i) => <li key={s} className={i < current ? 'is-done' : i === current ? 'is-current' : undefined} aria-current={i === current ? 'step' : undefined}>
        <span className="mn-steps__n">{i < current ? <Icon name="check" size={13} stroke={3} title="Done" /> : i + 1}</span><span className="mn-steps__t">{s}</span></li>)}
    </ol>
  );
}

/* ───────────── Display ───────────── */

export function Card({ title, aside, note, children, className, ...rest }) {
  return (
    <section className={cx('mn-card', className)} {...rest}>
      {(title || aside) && <div className="mn-card__head">{title && <strong className="mn-title">{title}</strong>}{aside && <span className="mn-muted mn-num">{aside}</span>}</div>}
      {note && <p className="mn-card__note">{note}</p>}
      {children}
    </section>
  );
}

export function Progress({ label, value = 0, note, className }) {
  const n = Math.max(0, Math.min(100, value)), done = n >= 100;
  return (
    <div className={cx('mn-prog', done && 'is-done', className)}>
      <div className="mn-prog__head"><strong>{label}</strong><span className="mn-muted mn-num">{n}%</span></div>
      <div className="mn-prog__track" role="progressbar" aria-label={label} aria-valuenow={n} aria-valuemin={0} aria-valuemax={100}><span style={{ width: n + '%' }} /></div>
      {note && <span className="mn-support">{note}</span>}
    </div>
  );
}

export function Ring({ label, value = 0, note, className }) {
  const n = Math.max(0, Math.min(100, value)), c = 2 * Math.PI * 27;
  return (
    <div className={cx('mn-ring', className)}>
      <span className="mn-ring__dial"><svg width="62" height="62" viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="27" /><circle className="is-value" cx="31" cy="31" r="27" strokeDasharray={(c * n) / 100 + ' ' + c} transform="rotate(-90 31 31)" /></svg><b>{n}%</b></span>
      <span><strong>{label}</strong>{note && <span className="mn-support">{note}</span>}</span>
    </div>
  );
}

const TONES = ['coral', 'blue', 'violet', 'teal', 'amber', 'pink'];
const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export function Avatar({ name = '', tone, size = 36, className }) {
  const t = tone || TONES[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % TONES.length];
  return <span className={cx('mn-avatar', 'mn-avatar--' + t, className)} style={{ width: size, height: size, fontSize: Math.max(12, Math.round(size * 0.36)) }} role="img" aria-label={name}>{initials(name)}</span>;
}

export function AvatarStack({ people = [], max = 6, className }) {
  const shown = people.slice(0, max), rest = people.length - shown.length;
  return (
    <div className={cx('mn-stack', className)}>
      {shown.map((p, i) => <span key={p} className="mn-stack__one" data-name={p}><Avatar name={p} tone={TONES[i % TONES.length]} /></span>)}
      {rest > 0 && <span className="mn-stack__more">+{rest}</span>}
    </div>
  );
}

export function Tag({ tone = 'neutral', children, className }) {
  return <span className={cx('mn-tag', 'mn-tag--' + tone, className)}>{children}</span>;
}

export function Table({ columns = [], rows = [], sortBy, sortDir = 'asc', caption, selectable, selected, defaultSelected = [], onSelect, current, onOpen, className }) {
  const [sort, setSort] = useState(sortBy ? [sortBy, sortDir] : null);
  const [picked, setPicked] = useControl(selected, defaultSelected, onSelect);
  let data = rows;
  if (sort) {
    const col = columns.find((c) => c.key === sort[0]) || {};
    const get = (r) => (col.sortValue ? col.sortValue(r) : r[sort[0]]);
    data = [...rows].sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * (sort[1] === 'asc' ? 1 : -1));
  }
  const side = (c) => (c.align === 'end' ? 'is-end' : undefined);
  const cell = (c, r) => (c.render ? c.render(r) : r[c.key]);
  const name = (r) => String(r[columns[0].key]);
  return (
    <div className={cx('mn-table', className)}>
      <table>
        {caption && <caption>{caption}</caption>}
        <thead><tr>
          {selectable && <th className="is-pick"><Checkbox hideLabel label="Select all rows" checked={rows.length > 0 && picked.length === rows.length} mixed={picked.length > 0 && picked.length < rows.length} onChange={(e) => setPicked(e.target.checked ? rows.map((r) => r.id) : [])} /></th>}
          {columns.map((c) => {
            const on = sort && sort[0] === c.key;
            return <th key={c.key} scope="col" className={side(c)} style={c.width ? { width: c.width } : undefined} aria-sort={on ? (sort[1] === 'asc' ? 'ascending' : 'descending') : undefined}>
              {c.sortable ? <button type="button" className={on ? 'is-on' : undefined} onClick={() => setSort([c.key, on && sort[1] === 'asc' ? 'desc' : 'asc'])}>{on && <Icon name={sort[1] === 'asc' ? 'arrow-up' : 'arrow-down'} size={14} stroke={2.4} />}{c.label}</button> : c.label}</th>;
          })}</tr></thead>
        <tbody>{data.map((r, i) => <tr key={r.id || i} className={current !== undefined && r.id === current ? 'is-current' : undefined}>
          {selectable && <td className="is-pick"><Checkbox hideLabel label={'Select ' + name(r)} checked={picked.includes(r.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, r.id] : picked.filter((x) => x !== r.id))} /></td>}
          {columns.map((c, j) => j === 0
            ? <th key={c.key} scope="row" className={side(c)}>{onOpen ? <button type="button" className="mn-table__open" aria-current={r.id === current || undefined} onClick={() => onOpen(r)}>{cell(c, r)}</button> : cell(c, r)}</th>
            : <td key={c.key} className={side(c)}>{cell(c, r)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Accordion({ items = [], defaultOpen = 0, className }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={cx('mn-acc', className)}>
      {items.map((it, i) => <div key={i} className={cx('mn-acc__item', open === i && 'is-open')}>
        <button type="button" aria-expanded={open === i} aria-controls={id + i} onClick={() => setOpen(open === i ? -1 : i)}>{it.title}<Icon name="chevron-down" size={16} stroke={2.3} /></button>
        <div className="mn-acc__fold" id={id + i}><div><p>{it.body}</p></div></div>
      </div>)}
    </div>
  );
}

export function Sheet({ title, note, children, className }) {
  const id = useId();
  return (
    <section className={cx('mn-card mn-sheet', className)} aria-labelledby={id}>
      <span className="mn-sheet__grab" aria-hidden="true" />
      <strong id={id} className="mn-title">{title}</strong>
      {note && <p className="mn-card__note">{note}</p>}
      {children}
    </section>
  );
}

export function Notice({ icon = 'bell', title, note, tone = 'blue', className }) {
  return (
    <div className={cx('mn-notice', className)} role="status">
      <span className={cx('mn-notice__dot', 'mn-tone-' + tone)}><Icon name={icon} size={23} stroke={2.2} /></span>
      <span><strong>{title}</strong>{note && <span className="mn-muted">{note}</span>}</span>
    </div>
  );
}

/* ───────────── Windows and dialogs ───────────── */

export function Toolbar({ title, note, start, children, end, className }) {
  return (
    <header className={cx('mn-bar', className)}>
      {start}
      {title && <span className="mn-bar__t"><strong className="mn-title">{title}</strong>{note && <span className="mn-support">{note}</span>}</span>}
      <div className="mn-bar__c">{children}</div>
      {end && <div className="mn-bar__e">{end}</div>}
    </header>
  );
}

export function AppShell({ brand, items = [], value, defaultValue, onChange, toolbar, inspector, inspectorLabel = 'Details', footer, height, children, className }) {
  const [v, set] = useControl(value, defaultValue !== undefined ? defaultValue : items[0] && items[0].value, onChange);
  return (
    <div className={cx('mn-shell', className)} style={height ? { height } : undefined}>
      <div className={cx('mn-shell__g', inspector && 'has-insp')}>
        <div className="mn-shell__side">
          {brand && <strong className="mn-title mn-shell__brand"><span>{brand}</span><i aria-hidden="true">{String(brand)[0]}</i></strong>}
          <Sidebar items={items} value={v} onChange={set} label="Main" />
          {footer && <div className="mn-shell__foot">{footer}</div>}
        </div>
        <div className="mn-shell__main">{toolbar}<main className="mn-shell__body">{children}</main></div>
        {inspector && <aside className="mn-shell__insp" aria-label={inspectorLabel}>{inspector}</aside>}
      </div>
      <div className="mn-shell__tabs"><TabBar items={items.slice(0, 5)} value={v} onChange={set} label="Main" /></div>
    </div>
  );
}

function Modal({ open, onClose, inline, className, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (inline) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open, inline]);
  return (
    <dialog ref={ref} open={inline || undefined} className={cx('mn-dialog', inline && 'is-inline', className)} {...rest}
      onCancel={(e) => { e.preventDefault(); if (onClose) onClose(); }} onPointerDown={(e) => { if (!inline && e.target === ref.current && onClose) onClose(); }}>
      {(open || inline) && children}
    </dialog>
  );
}

export function Dialog({ open, onClose, title, note, actions, inline, children, className }) {
  const id = useId();
  return (
    <Modal open={open} onClose={onClose} inline={inline} className={className} aria-labelledby={id}>
      <div className="mn-dialog__in">
        <strong id={id} className="mn-title">{title}</strong>
        {note && <p className="mn-card__note">{note}</p>}
        {children && <div className="mn-dialog__body">{children}</div>}
        {actions && <div className="mn-dialog__end">{actions}</div>}
      </div>
    </Modal>
  );
}

export function CommandMenu({ open, onClose, items = [], placeholder = 'Search or type a command', inline, className }) {
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const id = useId(), list = useRef(null), input = useRef(null);
  useEffect(() => { if (open) { setQ(''); setAt(0); if (input.current) input.current.focus(); } }, [open]);
  const words = q.trim().toLowerCase().split(/\s+/);
  const found = items.filter((it) => words.every((w) => (it.label + ' ' + (it.group || '')).toLowerCase().includes(w)));
  const on = Math.min(at, Math.max(0, found.length - 1));
  const run = (it) => { if (!it) return; if (onClose) onClose(); if (it.onSelect) it.onSelect(); };
  const go = (to) => { setAt(to); const el = document.getElementById(id + to); if (el) el.scrollIntoView({ block: 'nearest' }); };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); go((on + 1) % Math.max(1, found.length)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); go((on - 1 + found.length) % Math.max(1, found.length)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(found[on]); }
  };
  return (
    <Modal open={open} onClose={onClose} inline={inline} className={cx('mn-dialog--cmd', className)} aria-label="Commands">
      <div className="mn-cmd">
        <div className="mn-cmd__top"><Icon name="search" size={19} stroke={2.3} />
          <input ref={input} type="text" role="combobox" aria-expanded="true" aria-controls={id} aria-activedescendant={found.length ? id + on : undefined} aria-label={placeholder} placeholder={placeholder} value={q}
            onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={key} /><Kbd keys="Esc" /></div>
        {found.length ? <ul ref={list} id={id} role="listbox" aria-label="Results" className="mn-list">
          {found.map((it, i) => [
            it.group && (i === 0 || found[i - 1].group !== it.group) ? <li key={'g' + it.group} role="presentation" className="mn-list__group">{it.group}</li> : null,
            <li key={it.group + it.label} id={id + i} role="option" aria-selected={i === on} className={i === on ? 'is-at' : undefined} onPointerMove={() => setAt(i)} onClick={() => run(it)}>{it.icon && <Icon name={it.icon} size={17} />}{it.label}{it.keys && <Kbd keys={it.keys} />}</li>
          ])}
        </ul> : <p id={id} className="mn-cmd__none" role="status">Nothing matches "{q}"</p>}
      </div>
    </Modal>
  );
}

/* ───────────── Night glass ───────────── */

export function NightPanel({ children, className, ...rest }) {
  return <div className={cx('mn-night', className)} {...rest}>{children}</div>;
}

export function Island({ open, defaultOpen = false, onChange, label = 'Now playing', compact, width = 400, height = 200, children, className }) {
  const [o, set] = useControl(open, defaultOpen, onChange);
  return (
    <div className="mn-island-slot"><div className={cx('mn-island', o && 'is-open', className)} style={{ '--w': width + 'px', '--h': height + 'px' }}>
      <button type="button" className="mn-island__hit" aria-expanded={o} aria-label={label + (o ? ', collapse' : ', expand')} onClick={() => set(!o)} />
      <div className="mn-island__compact" aria-hidden={o || undefined}>{compact}</div>
      <div className="mn-island__full" aria-hidden={!o || undefined}>{children}</div>
    </div></div>
  );
}

export function Widget({ title, reading, children, className }) {
  return (
    <section className={cx('mn-widget', className)}>
      {title && <strong>{title}</strong>}
      {reading !== undefined && <span className="mn-widget__reading">{reading}</span>}
      <div className="mn-widget__foot">{children}</div>
    </section>
  );
}

export function AppTile({ icon, label, className, ...rest }) {
  return <button type="button" className={cx('mn-app', className)} aria-label={label} title={label} {...rest}><Icon name={icon} size={30} stroke={1.9} /></button>;
}
