import { useId } from "react";
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type FieldBase = {
  label: ReactNode;
  error?: string;
  hint?: string;
  id?: string;
};

type FieldLabelProps = {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
};

export function FieldLabel({ htmlFor, children, required = false }: FieldLabelProps) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium text-brand-black">
      {children}
      {required && <span className="ml-1 text-brand-blue" aria-hidden="true">*</span>}
      {required && <span className="sr-only"> (required)</span>}
    </label>
  );
}

function fieldDescription(id: string, hint?: string, error?: string) {
  return {
    "aria-describedby": [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined,
    "aria-invalid": error ? true : undefined,
  };
}

const fieldClass = "w-full rounded-lg border border-brand-border bg-white px-3.5 py-3 text-sm text-brand-black placeholder:text-brand-grey/70 transition-colors focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15 disabled:cursor-not-allowed disabled:bg-brand-off-white disabled:text-brand-grey";

export type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & FieldBase;

export function TextInput({ label, error, hint, id: providedId, required, className = "", ...props }: TextInputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  return (
    <div>
      <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>
      <input
        {...props}
        {...fieldDescription(id, hint, error)}
        id={id}
        required={required}
        className={`${fieldClass} ${error ? "border-state-error-border focus:border-state-error-border focus:ring-state-error/15" : ""} ${className}`}
      />
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-brand-grey">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-state-error" role="alert">{error}</p>}
    </div>
  );
}

export type TextareaFieldProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & FieldBase;

export function TextareaField({ label, error, hint, id: providedId, required, className = "", ...props }: TextareaFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  return (
    <div>
      <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>
      <textarea
        {...props}
        {...fieldDescription(id, hint, error)}
        id={id}
        required={required}
        className={`${fieldClass} min-h-28 resize-y ${error ? "border-state-error-border focus:border-state-error-border focus:ring-state-error/15" : ""} ${className}`}
      />
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-brand-grey">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-state-error" role="alert">{error}</p>}
    </div>
  );
}

export type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & FieldBase & {
  options: Array<{ label: string; value: string }>;
};

export function SelectField({ label, error, hint, id: providedId, required, options, className = "", ...props }: SelectFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  return (
    <div>
      <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>
      <select
        {...props}
        {...fieldDescription(id, hint, error)}
        id={id}
        required={required}
        className={`${fieldClass} ${error ? "border-state-error-border focus:border-state-error-border focus:ring-state-error/15" : ""} ${className}`}
      >
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-brand-grey">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-state-error" role="alert">{error}</p>}
    </div>
  );
}

export type CheckboxFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "id"> & FieldBase;

export function CheckboxField({ label, error, hint, id: providedId, className = "", ...props }: CheckboxFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          {...props}
          {...fieldDescription(id, hint, error)}
          id={id}
          type="checkbox"
          className={`mt-0.5 size-4 shrink-0 rounded border-brand-border accent-brand-blue focus-visible:outline-brand-blue ${className}`}
        />
        <label htmlFor={id} className="text-sm leading-6 text-brand-black">{label}</label>
      </div>
      {hint && !error && <p id={`${id}-hint`} className="ml-7 mt-1.5 text-xs text-brand-grey">{hint}</p>}
      {error && <p id={`${id}-error`} className="ml-7 mt-1.5 text-xs font-medium text-state-error" role="alert">{error}</p>}
    </div>
  );
}
