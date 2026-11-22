"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

/**
 * 네이티브 <dialog> 기반 Modal / Drawer
 * - showModal()이 포커스 트랩, Esc 닫기, 배경 inert 처리를 브라우저 레벨에서 해준다
 * - 배경(backdrop) 클릭 시 닫힘
 */
function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleClose = () => onClose();
    el.addEventListener("close", handleClose);
    return () => el.removeEventListener("close", handleClose);
  }, [onClose]);

  function onBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === ref.current) onClose();
  }

  return { ref, onBackdropClick };
}

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export function Modal({ open, onClose, title, description, children, footer, className }: DialogProps) {
  const { ref, onBackdropClick } = useDialog(open, onClose);
  return (
    <dialog
      ref={ref}
      onClick={onBackdropClick}
      className={cn(
        "m-auto w-[calc(100%-32px)] max-w-lg rounded-lg border border-border bg-surface p-0 text-primary",
        "shadow-(--shadow-overlay) backdrop:bg-(--overlay)",
        className,
      )}
    >
      <DialogHeader title={title} description={description} onClose={onClose} />
      {children && <div className="px-5 py-4">{children}</div>}
      {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
    </dialog>
  );
}

export function Drawer({ open, onClose, title, description, children, footer, className }: DialogProps) {
  const { ref, onBackdropClick } = useDialog(open, onClose);
  return (
    <dialog
      ref={ref}
      onClick={onBackdropClick}
      className={cn(
        "fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md border-l border-border bg-surface p-0 text-primary",
        "shadow-(--shadow-overlay) backdrop:bg-(--overlay)",
        "flex-col open:flex",
        className,
      )}
    >
      <DialogHeader title={title} description={description} onClose={onClose} />
      <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
    </dialog>
  );
}

function DialogHeader({ title, description, onClose }: { title: ReactNode; description?: ReactNode; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
      <div>
        <h2 className="text-card font-semibold text-heading">{title}</h2>
        {description && <p className="mt-0.5 text-small text-secondary">{description}</p>}
      </div>
      <Button variant="ghost" size="icon-sm" aria-label="닫기" onClick={onClose} className="-mt-1 -mr-2">
        <X />
      </Button>
    </div>
  );
}
