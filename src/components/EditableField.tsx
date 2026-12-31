import { type CSSProperties, type ElementType, useEffect, useRef } from "react";

interface EditableFieldProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  className?: string;
  placeholder?: string;
  style?: CSSProperties;
  inputMode?:
    | "none"
    | "text"
    | "tel"
    | "url"
    | "email"
    | "numeric"
    | "decimal"
    | "search";
  as?: ElementType;
}

export function EditableField({
  value,
  onChange,
  id,
  className,
  placeholder,
  style,
  inputMode,
  as: Tag = "div",
}: EditableFieldProps) {
  const ref = useRef<HTMLElement | null>(null);
  const lastEmittedRef = useRef<string>(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (value !== lastEmittedRef.current || el.textContent !== value) {
      if (document.activeElement !== el) {
        el.textContent = value;
      }
      lastEmittedRef.current = value;
    }
  }, [value]);

  const handleInput = () => {
    const el = ref.current;
    if (!el) return;
    const text = el.textContent ?? "";
    lastEmittedRef.current = text;
    onChange(text);
  };

  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      style={style}
      contentEditable
      suppressContentEditableWarning
      inputMode={inputMode}
      data-placeholder={placeholder}
      onInput={handleInput}
    />
  );
}
