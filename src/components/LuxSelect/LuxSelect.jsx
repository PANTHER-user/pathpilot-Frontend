import { useState, useEffect, useRef } from 'react';
import './LuxSelect.css';

// options: ['A', 'B'] or [{ value: 'a', label: 'Option A' }]
// onChange receives the chosen VALUE (not an event)
const LuxSelect = ({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  disabled = false,
  className = '',
  style
}) => {
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const items = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const selected = items.find((i) => i.value === value);

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  // Keep the highlighted option visible while using the arrow keys
  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.children[active]?.scrollIntoView({ block: 'nearest' });
    }
  }, [active, open]);

  const openMenu = () => {
    setActive(Math.max(0, items.findIndex((i) => i.value === value)));
    setOpen(true);
  };

  const choose = (item) => {
    onChange(item.value);
    setOpen(false);
  };

  const handleKey = (e) => {
    if (disabled) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return openMenu();
      setActive((a) =>
        e.key === 'ArrowDown' ? Math.min(a + 1, items.length - 1) : Math.max(a - 1, 0)
      );
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) return openMenu();
      if (items[active]) choose(items[active]);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={`lux-select ${open ? 'open' : ''} ${className}`} style={style}>
      <button
        type="button"
        className="form-select lux-select-btn"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKey}
      >
        <span className={selected ? 'lux-value' : 'lux-placeholder'}>
          {selected ? selected.label : placeholder}
        </span>
        <i className="bi bi-chevron-down lux-caret" />
      </button>

      {open && (
        <ul className="lux-menu" role="listbox" ref={listRef}>
          {items.map((item, i) => (
            <li
              key={item.value}
              role="option"
              aria-selected={item.value === value}
              className={`lux-option ${i === active ? 'active' : ''} ${
                item.value === value ? 'selected' : ''
              }`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(item)}
            >
              <span>{item.label}</span>
              {item.value === value && <i className="bi bi-check2" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LuxSelect;