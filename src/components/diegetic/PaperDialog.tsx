import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface PaperDialogProps {
  open: boolean;
  /** Omit when the question has to be answered: no X, no Esc, no click outside. */
  onClose?: () => void;
  title: string;
  subtitle?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Stays put under the scrolling part. */
  footer?: React.ReactNode;
  /** Stays put above it: tabs, filters. */
  toolbar?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Ogni finestra del gioco, su un foglio solo.
 *
 * A native dialog: the browser traps the focus, answers Esc and puts it above
 * the table, which eleven hand-made overlays each did differently or not at all.
 */
export function PaperDialog({ open, onClose, title, subtitle, size = 'md', footer, toolbar, children }: PaperDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const node = ref.current;
    if (open && node && !node.open) node.showModal();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <dialog
      ref={ref}
      className="paper-dialog"
      data-size={size}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="paper-dialog-sheet menu-card bar-paper">
        <header className="paper-dialog-head">
          <div className="min-w-0">
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {onClose && (
            <button type="button" className="paper-dialog-close" onClick={onClose} aria-label="Chiudi">
              <X size={22} strokeWidth={1.8} aria-hidden />
            </button>
          )}
        </header>
        {toolbar && <div className="paper-dialog-toolbar">{toolbar}</div>}
        <div className="paper-dialog-body">{children}</div>
        {footer && <footer className="paper-dialog-foot">{footer}</footer>}
      </div>
    </dialog>,
    document.body
  );
}

/** The dialog's buttons: one filled, the others outlined. */
export function PaperButton({
  children,
  onClick,
  variant = 'plain',
  disabled,
  className = '',
  pressed,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'plain' | 'danger';
  disabled?: boolean;
  className?: string;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      data-variant={variant}
      className={`paper-btn ${className}`}
    >
      {children}
    </button>
  );
}
