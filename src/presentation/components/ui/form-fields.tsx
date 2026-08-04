import { forwardRef } from "react";
import type {
  HTMLAttributes,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import type { Control, FieldValues, Path, UseFormRegister } from "react-hook-form";
import { useController } from "react-hook-form";
import { Check, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

function FieldShell({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <span className="text-xs text-slate">{hint}</span>}
      {error && <span className="text-xs font-medium text-danger">{error}</span>}
    </div>
  );
}

const inputClasses =
  "h-12 w-full rounded-lg border border-ink/15 bg-white px-4 text-[15px] text-ink placeholder:text-slate-light transition-colors focus:border-route focus:outline-none focus:ring-2 focus:ring-route/20";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, hint, error, id, className, ...props }, ref) => {
    const fieldId = id ?? props.name ?? label;
    return (
      <FieldShell label={label} hint={hint} error={error} htmlFor={fieldId}>
        <input
          ref={ref}
          id={fieldId}
          className={cn(inputClasses, error && "border-danger", className)}
          {...props}
        />
      </FieldShell>
    );
  }
);
TextField.displayName = "TextField";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ label, hint, error, id, className, options, ...props }, ref) => {
    const fieldId = id ?? props.name ?? label;
    return (
      <FieldShell label={label} hint={hint} error={error} htmlFor={fieldId}>
        <select
          ref={ref}
          id={fieldId}
          className={cn(inputClasses, "appearance-none bg-white", error && "border-danger", className)}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </FieldShell>
    );
  }
);
SelectField.displayName = "SelectField";

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  ({ label, hint, error, id, className, ...props }, ref) => {
    const fieldId = id ?? props.name ?? label;
    return (
      <FieldShell label={label} hint={hint} error={error} htmlFor={fieldId}>
        <textarea
          ref={ref}
          id={fieldId}
          rows={4}
          className={cn(
            "w-full rounded-lg border border-ink/15 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-slate-light transition-colors focus:border-route focus:outline-none focus:ring-2 focus:ring-route/20",
            error && "border-danger",
            className
          )}
          {...props}
        />
      </FieldShell>
    );
  }
);
TextAreaField.displayName = "TextAreaField";

interface ToggleFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  description?: string;
}

export const ToggleField = forwardRef<HTMLInputElement, ToggleFieldProps>(
  ({ label, description, id, className, ...props }, ref) => {
    const fieldId = id ?? props.name ?? label;
    return (
      <label
        htmlFor={fieldId}
        className={cn(
          "flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-ink/15 bg-white px-4 py-3.5 transition-colors has-[:checked]:border-route has-[:checked]:bg-route-light/40",
          className
        )}
      >
        <span className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-ink">{label}</span>
          {description && <span className="text-xs text-slate">{description}</span>}
        </span>
        <span className="relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-ink/15 transition-colors has-[:checked]:bg-route peer-checked:bg-route">
          <input
            ref={ref}
            id={fieldId}
            type="checkbox"
            className="peer sr-only"
            {...props}
          />
          <span className="pointer-events-none absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
        </span>
      </label>
    );
  }
);
ToggleField.displayName = "ToggleField";

interface RadioCardOption {
  value: string;
  label: string;
  description?: string;
}

interface RadioCardGroupProps<TFieldValues extends FieldValues> {
  legend: string;
  name: Path<TFieldValues>;
  options: RadioCardOption[];
  register: UseFormRegister<TFieldValues>;
  error?: string;
  columns?: 2 | 3;
}

export function RadioCardGroup<TFieldValues extends FieldValues>({
  legend,
  name,
  options,
  register,
  error,
  columns = 3,
}: RadioCardGroupProps<TFieldValues>) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className={cn("grid gap-2", columns === 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3")}>
        {options.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer flex-col gap-0.5 rounded-lg border border-ink/15 bg-white px-3.5 py-3 text-sm transition-colors has-[:checked]:border-route has-[:checked]:bg-route-light/40 has-[:checked]:ring-1 has-[:checked]:ring-route"
          >
            <input
              type="radio"
              value={opt.value}
              className="sr-only"
              {...register(name)}
            />
            <span className="font-medium text-ink">{opt.label}</span>
            {opt.description && <span className="text-xs text-slate">{opt.description}</span>}
          </label>
        ))}
      </div>
      {error && <span className="text-xs font-medium text-danger">{error}</span>}
    </fieldset>
  );
}

interface CheckboxItemProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const CheckboxItem = forwardRef<HTMLInputElement, CheckboxItemProps>(
  ({ label, id, className, ...props }, ref) => {
    const fieldId = id ?? props.name ?? label;
    return (
      <label
        htmlFor={fieldId}
        className={cn(
          "flex cursor-pointer items-center gap-2.5 rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm font-medium text-ink transition-colors has-[:checked]:border-ink has-[:checked]:bg-ink/5",
          className
        )}
      >
        <span className="relative flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 border-ink/25 has-[:checked]:border-ink has-[:checked]:bg-ink">
          <input
            ref={ref}
            id={fieldId}
            type="checkbox"
            className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
            {...props}
          />
          <Check className="hidden h-3 w-3 text-white peer-checked:block" strokeWidth={3} />
        </span>
        {label}
      </label>
    );
  }
);
CheckboxItem.displayName = "CheckboxItem";

export function CheckboxGrid({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2", className)} {...props} />;
}

interface QuantityItemProps<TFieldValues extends FieldValues> {
  label: string;
  name: Path<TFieldValues>;
  control: Control<TFieldValues>;
  max?: number;
}

/** A "how many of these" row — small number box with +/- steppers, replacing a plain checkbox. */
export function QuantityItem<TFieldValues extends FieldValues>({
  label,
  name,
  control,
  max = 20,
}: QuantityItemProps<TFieldValues>) {
  const { field } = useController({ name, control, defaultValue: 0 as never });
  const value = typeof field.value === "number" ? field.value : 0;

  function setValue(next: number) {
    field.onChange(Math.max(0, Math.min(max, next)));
  }

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm font-medium text-ink transition-colors",
        value > 0 && "border-ink bg-ink/5"
      )}
    >
      <span>{label}</span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setValue(value - 1)}
          disabled={value <= 0}
          aria-label={`Decrease ${label}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-ink/15 text-ink transition-colors hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          value={value}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            setValue(Number.isNaN(parsed) ? 0 : parsed);
          }}
          onFocus={(e) => e.target.select()}
          onBlur={field.onBlur}
          aria-label={label}
          className="h-7 w-11 shrink-0 rounded-md border border-ink/15 bg-white text-center text-sm text-ink focus:border-route focus:outline-none focus:ring-2 focus:ring-route/20"
        />
        <button
          type="button"
          onClick={() => setValue(value + 1)}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-ink/15 text-ink transition-colors hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function QuantityGrid({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2", className)} {...props} />;
}

/** Wraps a field/group that only appears once a parent toggle is switched on. */
export function ConditionalPanel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-lg border-l-2 border-amber bg-cargo-dim/60 p-4", className)}
      {...props}
    />
  );
}

/** Groups a per-bedroom (or similar repeated) checklist inside the inventory step. */
export function RoomBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-ink/20 bg-white p-4">
      <p className="label-eyebrow mb-3 text-[11px] text-amber-dark">{title}</p>
      {children}
    </div>
  );
}

export function InventorySectionLabel({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4
      className={cn(
        "border-b border-cargo-line pb-2 text-xs font-bold uppercase tracking-wide text-ink",
        className
      )}
      {...props}
    />
  );
}
