import type { ReactNode } from "react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field-error";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

type FormFieldProps = Omit<React.ComponentProps<"input">, "className"> & {
  label: string;
  icon?: ReactNode;
  error?: string;
  hint?: string;
  containerClassName?: string;
  inputClassName?: string;
};

// Shared label + input + icon + inline error layout, used by every
// react-hook-form-driven form so they share one visual rhythm instead of
// each page hand-rolling its own field markup.
export function FormField({
  label,
  icon,
  error,
  hint,
  id,
  containerClassName,
  inputClassName,
  ...inputProps
}: FormFieldProps) {
  const fieldId = id ?? inputProps.name;
  return (
    <div className={cn("space-y-1.5", containerClassName)}>
      <Label htmlFor={fieldId}>{label}</Label>
      {icon ? (
        <InputGroup className={cn("h-9", inputClassName)}>
          <InputGroupAddon>{icon}</InputGroupAddon>
          <InputGroupInput id={fieldId} aria-invalid={!!error} {...inputProps} />
        </InputGroup>
      ) : (
        <Input id={fieldId} aria-invalid={!!error} className={cn("h-9 w-full", inputClassName)} {...inputProps} />
      )}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      <FieldError message={error} />
    </div>
  );
}
