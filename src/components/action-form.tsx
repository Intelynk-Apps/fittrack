"use client";

import { useRef, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/lib/validation";
import { toast } from "./toast";

/**
 * Formulario que llama a una server action, muestra el resultado como aviso
 * y se limpia al guardar (para registrar la siguiente entrada sin fricción).
 */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = true,
  onSuccess,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  children: ReactNode | ((pending: boolean) => ReactNode);
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
}) {
  const ref = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(async () => {
          const result = await action(formData);
          if (result.ok) {
            if (result.message) toast(result.message);
            if (resetOnSuccess) ref.current?.reset();
            onSuccess?.();
          } else {
            toast(result.error, "error");
          }
        });
      }}
    >
      {typeof children === "function" ? children(pending) : children}
    </form>
  );
}
