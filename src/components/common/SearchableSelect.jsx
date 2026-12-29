// SearchableSelect — a dropdown with a type-to-filter search box. Drop-in replacement
// for a plain <select> where the option list can be long (parties, products,
// invoices). Keyboard: type to filter, Esc to close; click outside closes it.
import { useState, useRef, useEffect, useMemo } from "react";
import { FiSearch, FiChevronDown, FiX } from "react-icons/fi";

/**
 * @param {Array} options   [{ value, label, sub }]  — `sub` is optional muted text
 * @param {string} value    selected value
 * @param {Function} onChange(value)
 * @param {string} placeholder
 * @param {boolean} disabled
 * @param {string} className applied to the trigger button (reuses form input styling)
 * @param {boolean} clearable show an X to clear the selection
 */
export default function SearchableSelect({
  options = [],
  value = "",
  onChange,
  placeholder = "Select...",
  disabled = false,
  className = "",
  clearable = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const selected = useMemo(() => options.find((o) => o.value === value) || null, [options, value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        (o.label || "").toLowerCase().includes(q) ||
        (o.sub || "").toLowerCase().includes(q)
    );
  }, [options, query]);

  // Close on outside click.
  useEffect(() => {
    function onDocClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Focus the search box when opened.
  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  function pick(v) {
    onChange && onChange(v);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%" }}>
      <button
        type="button"
        className={className}
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        style={{
          width: "100%",
          textAlign: "left",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.6 : 1,
          background: "#fff",
        }}
      >
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            color: selected ? "#1c1b17" : "#9a927f",
          }}
        >
          {selected ? selected.label : placeholder}
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          {clearable && selected && !disabled ? (
            <FiX
              size={14}
              onClick={(e) => { e.stopPropagation(); pick(""); }}
              style={{ color: "#999" }}
            />
          ) : null}
          <FiChevronDown size={16} style={{ color: "#999" }} />
        </span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            zIndex: 9999,
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            background: "#fff",
            border: "1px solid #dcd3be",
            borderRadius: 8,
            boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
            maxHeight: 280,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 10px", borderBottom: "1px solid #f0e8d5" }}>
            <FiSearch size={14} style={{ color: "#999", flexShrink: 0 }} />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type to search..."
              style={{ border: "none", outline: "none", width: "100%", fontSize: "0.88rem", background: "transparent" }}
            />
          </div>
          <div style={{ overflowY: "auto" }}>
            {filtered.length === 0 ? (
              <div style={{ padding: "12px 14px", color: "#9a927f", fontSize: "0.85rem" }}>No matches.</div>
            ) : (
              filtered.map((o) => (
                <button
                  type="button"
                  key={o.value}
                  onClick={() => pick(o.value)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "9px 14px",
                    border: "none",
                    background: o.value === value ? "#fff6dc" : "#fff",
                    cursor: "pointer",
                    fontSize: "0.88rem",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#faf7ef")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = o.value === value ? "#fff6dc" : "#fff")}
                >
                  <div style={{ fontWeight: 600, color: "#1c1b17" }}>{o.label}</div>
                  {o.sub ? <div style={{ fontSize: "0.76rem", color: "#8a8372" }}>{o.sub}</div> : null}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
