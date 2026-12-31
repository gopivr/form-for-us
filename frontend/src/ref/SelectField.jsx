import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
function getClippingBounds(element) {
  let top = 8;
  let bottom = window.innerHeight - 8;
  let current = element.parentElement;
  while (current && current !== document.body && current !== document.documentElement) {
    const style = window.getComputedStyle(current);
    const clipsY = /(auto|scroll|hidden|clip)/.test(style.overflowY);
    if (clipsY) {
      const rect = current.getBoundingClientRect();
      top = Math.max(top, rect.top + 8);
      bottom = Math.min(bottom, rect.bottom - 8);
    }
    current = current.parentElement;
  }
  return { top, bottom };
}
export default function SelectField({
  label,
  options,
  name,
  placeholder,
  value,
  defaultValue,
  onChange,
  required = false,
  disabled = false,
  wide = false,
  compact = false
}) {
  const normalized = useMemo(
    () => options.map((opt) => typeof opt === "string" ? { value: opt, label: opt } : opt),
    [options]
  );
  const isControlled = value !== void 0;
  const initialValue = defaultValue ?? (placeholder ? "" : normalized[0]?.value ?? "");
  const [internalValue, setInternalValue] = useState(initialValue);
  const currentValue = isControlled ? value : internalValue;
  const selectedIndex = normalized.findIndex((opt) => opt.value === currentValue);
  const selectedOption = selectedIndex >= 0 ? normalized[selectedIndex] : void 0;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex >= 0 ? selectedIndex : 0);
  const [invalid, setInvalid] = useState(false);
  const [placement, setPlacement] = useState("bottom");
  const [maxHeight, setMaxHeight] = useState(256);
  const reactId = useId();
  const labelId = `${reactId}-label`;
  const buttonId = `${reactId}-button`;
  const listboxId = `${reactId}-listbox`;
  const errorId = `${reactId}-error`;
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const typeBuffer = useRef("");
  const typeTimer = useRef(null);
  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const bounds = getClippingBounds(trigger);
    const spaceBelow = Math.max(0, bounds.bottom - rect.bottom - 8);
    const spaceAbove = Math.max(0, rect.top - bounds.top - 8);
    const preferred = Math.min(256, normalized.length * 44 + 14);
    if (spaceBelow < Math.min(preferred, 200) && spaceAbove > spaceBelow) {
      setPlacement("top");
      setMaxHeight(Math.max(108, Math.min(256, spaceAbove)));
    } else {
      setPlacement("bottom");
      setMaxHeight(Math.max(108, Math.min(256, spaceBelow)));
    }
  }, [normalized.length]);
  useEffect(() => {
    if (!open) return;
    updatePosition();
    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleViewportChange = () => updatePosition();
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open, updatePosition]);
  useEffect(() => {
    if (open && activeIndex >= 0) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex]);
  useEffect(() => {
    return () => {
      if (typeTimer.current) clearTimeout(typeTimer.current);
    };
  }, []);
  function openMenu(initialIndex) {
    if (disabled || normalized.length === 0) return;
    const nextIndex = initialIndex ?? (selectedIndex >= 0 ? selectedIndex : 0);
    setActiveIndex(Math.max(0, Math.min(normalized.length - 1, nextIndex)));
    updatePosition();
    setOpen(true);
  }
  function commitSelection(index) {
    const next = normalized[index];
    if (!next) return;
    if (!isControlled) setInternalValue(next.value);
    onChange?.(next.value);
    setInvalid(false);
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }
  function handleTypeAhead(char) {
    if (typeTimer.current) clearTimeout(typeTimer.current);
    typeBuffer.current += char.toLowerCase();
    typeTimer.current = setTimeout(() => {
      typeBuffer.current = "";
    }, 500);
    const matchIndex = normalized.findIndex(
      (opt) => opt.label.toLowerCase().startsWith(typeBuffer.current)
    );
    if (matchIndex >= 0) {
      if (open) {
        setActiveIndex(matchIndex);
      } else {
        openMenu(matchIndex);
      }
    }
  }
  function handleKeyDown(event) {
    if (disabled) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openMenu(selectedIndex >= 0 ? selectedIndex : 0);
        else setActiveIndex((prev) => (prev + 1) % normalized.length);
        return;
      case "ArrowUp":
        event.preventDefault();
        if (!open) openMenu(selectedIndex >= 0 ? selectedIndex : normalized.length - 1);
        else setActiveIndex((prev) => (prev - 1 + normalized.length) % normalized.length);
        return;
      case "Home":
        if (!open) return;
        event.preventDefault();
        setActiveIndex(0);
        return;
      case "End":
        if (!open) return;
        event.preventDefault();
        setActiveIndex(normalized.length - 1);
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        if (!open) openMenu();
        else commitSelection(activeIndex);
        return;
      case "Escape":
        if (!open) return;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        return;
      case "Tab":
        setOpen(false);
        return;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          handleTypeAhead(event.key);
        }
    }
  }
  function handleInvalid(event) {
    event.preventDefault();
    setInvalid(true);
    const firstInvalid = event.currentTarget.form?.querySelector(":invalid");
    if (firstInvalid === event.currentTarget) {
      triggerRef.current?.focus();
    }
  }
  const heightClass = compact ? "min-h-11 px-3 py-2" : "min-h-12 px-3.5 py-2.5";
  const borderClass = invalid ? "border-[#b4451f] ring-2 ring-[#b4451f]/15" : open ? "border-brand ring-2 ring-brand/15" : "border-line hover:border-brand/60";
  return <div ref={containerRef} className={`grid min-w-0 gap-1.5 text-sm font-bold text-ink ${wide ? "sm:col-span-2" : ""}`}><label id={labelId} htmlFor={buttonId}>{label}</label><div className="relative min-w-0">{name && <input
    name={name}
    value={currentValue}
    required={required}
    disabled={disabled}
    tabIndex={-1}
    aria-hidden="true"
    onChange={() => {
    }}
    onInvalid={handleInvalid}
    className="pointer-events-none absolute inset-x-0 bottom-0 h-px w-full opacity-0"
  />}<button
    ref={triggerRef}
    id={buttonId}
    type="button"
    role="combobox"
    disabled={disabled}
    aria-labelledby={labelId}
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls={open ? listboxId : void 0}
    aria-activedescendant={open && normalized[activeIndex] ? `${listboxId}-${activeIndex}` : void 0}
    aria-invalid={invalid || void 0}
    aria-describedby={invalid ? errorId : void 0}
    onClick={() => open ? setOpen(false) : openMenu()}
    onKeyDown={handleKeyDown}
    className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border bg-white text-left text-sm font-normal transition-colors disabled:cursor-not-allowed disabled:bg-field disabled:text-muted ${heightClass} ${borderClass}`}
  ><span className={`min-w-0 flex-1 truncate ${selectedOption ? "text-ink" : "text-muted"}`}>{selectedOption?.label ?? placeholder ?? "Select an option"}</span><ChevronDown
    size={18}
    aria-hidden="true"
    className={`shrink-0 text-muted transition-transform duration-150 ${open ? "rotate-180 text-brand" : ""}`}
  /></button>{open && <ul
    id={listboxId}
    role="listbox"
    aria-labelledby={labelId}
    style={{ maxHeight }}
    className={`absolute inset-x-0 z-50 w-full min-w-0 overflow-y-auto overscroll-contain rounded-xl border border-line bg-white p-1.5 font-normal shadow-[0_14px_38px_#064e3b24] ${placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}
  >{normalized.map((option, index) => {
    const isSelected = option.value === currentValue;
    const isActive = index === activeIndex;
    return <li
      key={option.value}
      id={`${listboxId}-${index}`}
      ref={(el) => {
        optionRefs.current[index] = el;
      }}
      role="option"
      aria-selected={isSelected}
      onMouseEnter={() => setActiveIndex(index)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => commitSelection(index)}
      className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${isSelected ? isActive ? "bg-mint font-bold text-forest" : "bg-mint/70 font-bold text-forest" : isActive ? "bg-field font-medium text-forest" : "font-normal text-ink"}`}
    ><span className="min-w-0 flex-1 break-words">{option.label}</span>{isSelected && <Check size={16} aria-hidden="true" className="shrink-0 text-brand" />}</li>;
  })}</ul>}</div>{invalid && <p id={errorId} role="alert" className="text-xs font-bold text-[#863817]">
          Please select an option.
        </p>}</div>;
}
