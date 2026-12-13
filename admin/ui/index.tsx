"use client";

import classNames from "classnames";
import { Check, Loader2, Minus, X } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { useEffect, useRef } from "react";

/* ===== Button ===== */

export type ButtonVariant = "default" | "secondary" | "outline" | "ghost" | "destructive";
export type ButtonSize = "sm" | "default" | "lg" | "icon" | "icon-sm";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  href?: string;
}

export function Button({
  variant = "default",
  size = "default",
  loading = false,
  href,
  className,
  disabled,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = classNames(
    "sa-btn",
    `sa-btn--${variant}`,
    size !== "default" && `sa-btn--${size}`,
    className,
  );

  if (href && !disabled && !loading) {
    if (href.startsWith("#") || href.startsWith("http")) {
      return (
        <a href={href} className={classes}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="sa-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/* ===== Card ===== */

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={classNames("sa-card", className)} {...props} />;
}

export function CardHeader({
  className,
  row = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { row?: boolean }) {
  return (
    <div
      className={classNames("sa-card-header", row && "sa-card-header--row", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={classNames("sa-card-title", className)} {...props} />;
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={classNames("sa-card-desc", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={classNames("sa-card-content", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={classNames("sa-card-footer", className)} {...props} />;
}

/* ===== Badge ===== */

export type BadgeVariant =
  | "default"
  | "secondary"
  | "outline"
  | "success"
  | "warning"
  | "destructive";

export function Badge({
  variant = "secondary",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return <span className={classNames("sa-badge", `sa-badge--${variant}`, className)} {...props} />;
}

/* ===== Input / Textarea / Field ===== */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  compact?: boolean;
  prefixIcon?: React.ReactNode;
  suffixAction?: React.ReactNode;
}

export function Input({
  compact = false,
  prefixIcon,
  suffixAction,
  className,
  ...props
}: InputProps) {
  if (prefixIcon || suffixAction) {
    return (
      <div className="sa-input-icon-wrap">
        {prefixIcon && <span className="sa-input-prefix">{prefixIcon}</span>}
        <input
          className={classNames(
            "sa-input",
            compact && "sa-input--sm",
            Boolean(prefixIcon) && "sa-input--with-prefix",
            Boolean(suffixAction) && "sa-input--with-suffix",
            className,
          )}
          {...props}
        />
        {suffixAction && <span className="sa-input-suffix">{suffixAction}</span>}
      </div>
    );
  }

  return (
    <input className={classNames("sa-input", compact && "sa-input--sm", className)} {...props} />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={classNames("sa-textarea", className)} {...props} />;
}

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="sa-field">
      {label && (
        <label htmlFor={id} className="sa-label">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="sa-hint" style={{ color: "var(--sa-destructive)" }}>
          {error}
        </p>
      ) : hint ? (
        <p className="sa-hint">{hint}</p>
      ) : null}
    </div>
  );
}

/* ===== Switch & Checkbox ===== */

export function Switch({
  checked,
  onCheckedChange,
  label,
  id,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={classNames("sa-switch", checked && "sa-switch--checked")}
      onClick={() => onCheckedChange(!checked)}
    >
      <span className="sa-switch-thumb" />
    </button>
  );
}

export function Checkbox({
  checked,
  indeterminate = false,
  onCheckedChange,
  id,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onCheckedChange: () => void;
  id?: string;
  label?: React.ReactNode;
}) {
  const active = checked || indeterminate;
  return (
    <div className="sa-row" style={{ gap: 8 }}>
      <button
        id={id}
        type="button"
        role="checkbox"
        aria-checked={indeterminate ? "mixed" : checked}
        className={classNames("sa-checkbox", active && "sa-checkbox--checked")}
        onClick={onCheckedChange}
      >
        {indeterminate ? <Minus /> : checked ? <Check /> : null}
      </button>
      {label ? (
        <label htmlFor={id} className="sa-text-xs sa-muted" style={{ cursor: "pointer" }}>
          {label}
        </label>
      ) : null}
    </div>
  );
}

/* ===== Separator ===== */

export function Separator({
  orientation = "horizontal",
  className,
}: {
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  return <div role="separator" className={classNames("sa-sep", `sa-sep--${orientation}`, className)} />;
}

/* ===== Avatar ===== */

export function Avatar({
  src,
  alt,
  fallback,
  size = "default",
}: {
  src?: string;
  alt?: string;
  fallback: string;
  size?: "sm" | "default";
}) {
  return (
    <span className={classNames("sa-avatar", size === "sm" && "sa-avatar--sm")}>
      {src ? <img src={src} alt={alt ?? fallback} /> : fallback}
    </span>
  );
}

/* ===== Alert ===== */

export function Alert({
  variant = "default",
  icon,
  title,
  children,
}: {
  variant?: "default" | "warning" | "destructive" | "success";
  icon?: React.ReactNode;
  title?: string;
  children?: React.ReactNode;
}) {
  return (
    <div role="alert" className={classNames("sa-alert", variant !== "default" && `sa-alert--${variant}`)}>
      {icon}
      <div className="sa-stack-xs" style={{ flex: 1, minWidth: 0 }}>
        {title && <strong style={{ fontSize: 13.5 }}>{title}</strong>}
        {children}
      </div>
    </div>
  );
}

/* ===== Dialog ===== */

export function Dialog({
  open,
  onClose,
  title,
  description,
  size = "default",
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: "default" | "lg";
  footer?: React.ReactNode;
  children?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="sa-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={classNames("sa-dialog", size === "lg" && "sa-dialog--lg")}>
        {(title || description) && (
          <div className="sa-dialog-head">
            <div className="sa-stack-xs" style={{ minWidth: 0 }}>
              {title && <h2 className="sa-card-title">{title}</h2>}
              {description && <p className="sa-card-desc">{description}</p>}
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={onClose}>
              <X />
            </Button>
          </div>
        )}
        {children && <div className="sa-dialog-body">{children}</div>}
        {footer && <div className="sa-dialog-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ===== Dropdown ===== */

export function Dropdown({
  open,
  onOpenChange,
  trigger,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onOpenChange(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={ref} className="sa-dropdown">
      {trigger}
      {open && <div className="sa-dropdown-menu">{children}</div>}
    </div>
  );
}
