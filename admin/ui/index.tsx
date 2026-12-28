"use client";

import {
  Alert as ShadcnAlert,
  AlertDescription as ShadcnAlertDescription,
  AlertTitle as ShadcnAlertTitle,
} from "@repo/design-system/components/ui/alert";
import {
  AvatarFallback,
  AvatarImage,
  Avatar as ShadcnAvatar,
} from "@repo/design-system/components/ui/avatar";
import { Badge as ShadcnBadge } from "@repo/design-system/components/ui/badge";
import { Button as ShadcnButton } from "@repo/design-system/components/ui/button";
import {
  Card as ShadcnCard,
  CardContent as ShadcnCardContent,
  CardDescription as ShadcnCardDescription,
  CardFooter as ShadcnCardFooter,
  CardHeader as ShadcnCardHeader,
  CardTitle as ShadcnCardTitle,
} from "@repo/design-system/components/ui/card";
import { Checkbox as ShadcnCheckbox } from "@repo/design-system/components/ui/checkbox";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Dialog as ShadcnDialog,
} from "@repo/design-system/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@repo/design-system/components/ui/dropdown-menu";
import { Input as ShadcnInput } from "@repo/design-system/components/ui/input";
import { Label } from "@repo/design-system/components/ui/label";
import { Separator as ShadcnSeparator } from "@repo/design-system/components/ui/separator";
import { Switch as ShadcnSwitch } from "@repo/design-system/components/ui/switch";
import { Textarea as ShadcnTextarea } from "@repo/design-system/components/ui/textarea";
import { cn } from "@repo/design-system/lib/utils";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import type React from "react";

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
  const mappedSize = size === "icon-sm" ? "icon:sm" : size;
  const classes = cn("rounded-md", className);

  if (href && !disabled && !loading) {
    const isExternal = href.startsWith("#") || href.startsWith("http");
    return (
      <ShadcnButton variant={variant} size={mappedSize} className={classes} asChild>
        {isExternal ? <a href={href}>{children}</a> : <Link href={href}>{children}</Link>}
      </ShadcnButton>
    );
  }

  return (
    <ShadcnButton
      type={type}
      variant={variant}
      size={mappedSize}
      className={classes}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
      {children}
    </ShadcnButton>
  );
}

/* ===== Card ===== */

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <ShadcnCard className={cn("gap-0 py-0", className)} {...props} />;
}

export function CardHeader({
  className,
  row = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { row?: boolean }) {
  return (
    <ShadcnCardHeader
      className={cn(
        "p-5 pb-3",
        row && "flex flex-row items-center justify-between gap-3 space-y-0",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <ShadcnCardTitle className={cn("text-base font-semibold", className)} {...props} />;
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <ShadcnCardDescription className={className} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <ShadcnCardContent className={cn("p-5 pt-0", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <ShadcnCardFooter
      className={cn("border-t px-5 py-3.5 justify-end gap-2", className)}
      {...props}
    />
  );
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
  const shadcnVariant =
    variant === "success" || variant === "warning" ? "outline" : variant;
  const extraClass =
    variant === "success"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      : variant === "warning"
        ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
        : undefined;

  return (
    <ShadcnBadge
      variant={shadcnVariant}
      className={cn(extraClass, className)}
      {...props}
    />
  );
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
      <div className="relative flex items-center">
        {prefixIcon && (
          <span className="text-muted-foreground pointer-events-none absolute left-3 flex items-center [&>svg]:size-4">
            {prefixIcon}
          </span>
        )}
        <ShadcnInput
          className={cn(
            compact ? "h-8 text-xs" : "h-9",
            Boolean(prefixIcon) && "pl-9",
            Boolean(suffixAction) && "pr-9",
            className,
          )}
          {...props}
        />
        {suffixAction && (
          <span className="absolute right-1.5 flex items-center">{suffixAction}</span>
        )}
      </div>
    );
  }

  return (
    <ShadcnInput
      className={cn(compact ? "h-8 text-xs" : "h-9", className)}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <ShadcnTextarea className={cn("min-h-22", className)} {...props} />;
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
    <div className="flex flex-col gap-1.5">
      {label && <Label htmlFor={id}>{label}</Label>}
      {children}
      {error ? (
        <p className="text-destructive text-xs">{error}</p>
      ) : hint ? (
        <p className="text-muted-foreground text-xs">{hint}</p>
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
    <ShadcnSwitch
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      aria-label={label}
    />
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
  return (
    <div className="flex items-center gap-2">
      <ShadcnCheckbox
        id={id}
        checked={indeterminate ? "indeterminate" : checked}
        onCheckedChange={() => onCheckedChange()}
      />
      {label ? (
        <Label htmlFor={id} className="text-muted-foreground cursor-pointer text-xs font-normal">
          {label}
        </Label>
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
  return (
    <ShadcnSeparator
      orientation={orientation}
      className={cn(orientation === "vertical" && "h-5", className)}
    />
  );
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
    <ShadcnAvatar className={size === "sm" ? "size-7" : "size-8"}>
      {src && <AvatarImage src={src} alt={alt ?? fallback} />}
      <AvatarFallback className="text-xs font-semibold">{fallback}</AvatarFallback>
    </ShadcnAvatar>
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
  const shadcnVariant = variant === "destructive" ? "destructive" : "default";
  const extraClass =
    variant === "warning"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200"
      : variant === "success"
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
        : undefined;

  return (
    <ShadcnAlert variant={shadcnVariant} className={extraClass}>
      {icon}
      {title && <ShadcnAlertTitle>{title}</ShadcnAlertTitle>}
      <ShadcnAlertDescription>{children}</ShadcnAlertDescription>
    </ShadcnAlert>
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
  return (
    <ShadcnDialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className={cn(size === "lg" ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        {(title || description) && (
          <DialogHeader>
            {title && <DialogTitle>{title}</DialogTitle>}
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
        )}
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </ShadcnDialog>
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
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
