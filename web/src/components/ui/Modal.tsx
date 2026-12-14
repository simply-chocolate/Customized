import { type ReactNode, useEffect } from "react";
import "./Modal.css";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// A box over the page (like SCP's Modal). Closes with ✕, Escape or a click outside it.
export function Modal({ title, onClose, children }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Luk">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
