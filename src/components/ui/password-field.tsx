"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

type PasswordFieldProps = Omit<React.ComponentProps<"input">, "type" | "className"> & {
  label: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
};

export function PasswordField({ label, error, hint, id, containerClassName, ...inputProps }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const fieldId = id ?? inputProps.name;

  return (
    <div className={cn("space-y-1.5", containerClassName)}>
      <Label htmlFor={fieldId}>{label}</Label>
      <InputGroup className="h-9">
        <InputGroupAddon>
          <Lock className="size-4" />
        </InputGroupAddon>
        <InputGroupInput id={fieldId} type={visible ? "text" : "password"} aria-invalid={!!error} {...inputProps} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="button"
            size="icon-xs"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      <FieldError message={error} />
    </div>
  );
}
