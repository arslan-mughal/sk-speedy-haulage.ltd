import { forwardRef } from "react";
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import type { FieldValues, Path, UseFormRegister } from "react-hook-form";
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
