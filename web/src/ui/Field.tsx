import { useId, type ComponentProps, type ReactNode } from "react";

type FieldProps = Omit<ComponentProps<"input">, "id" | "aria-invalid" | "aria-describedby" | "prefix"> & {
  label: string;
  hint?: ReactNode;
  error?: string | undefined;
  prefix?: ReactNode;
  mono?: boolean;
  large?: boolean;
  className?: string;
};

/** The one text field: a label, the input (with an optional fixed prefix), and a note below that keeps its height whether it holds the hint or the error. */
export function Field({ label, hint, error, prefix, mono = false, large = false, className = "", ...input }: FieldProps) {
  const id = useId();
  const type = `${mono ? "font-mono!" : ""} ${large ? "text-lead! tracking-(--track-code) uppercase" : ""}`;
  const shared = { id, "aria-invalid": error ? true : undefined, "aria-describedby": `${id}-note` } as const;
  return (
    <div className={`k-field text-start ${className}`}>
      <label htmlFor={id} className="k-field-label">
        {label}
      </label>
      {prefix ? (
        <div className="k-input flex items-center gap-0.5 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-1 has-[input:focus-visible]:outline-(--ring)" data-invalid={error ? "" : undefined}>
          <span aria-hidden="true" className="shrink-0 font-mono text-small text-muted select-none" translate="no">
            {prefix}
          </span>
          <input {...shared} {...input} className={`h-full min-w-0 flex-1 border-0 bg-transparent text-fg outline-none placeholder:text-muted ${type}`} />
        </div>
      ) : (
        <input {...shared} {...input} className={`k-input ${type}`} />
      )}
      <p id={`${id}-note`} className={`min-h-5 ${error ? "k-field-error" : "k-field-note"}`}>
        {error ?? hint}
      </p>
    </div>
  );
}
