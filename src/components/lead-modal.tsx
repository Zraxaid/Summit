"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import { LeadForm } from "@/components/lead-form";
import { formCopy } from "@/lib/recruiting-content";

function getFocusableElements(container: HTMLElement | null) {
  if (!container) return [];
  const selector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "textarea:not([disabled])",
    "select:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
  ].join(",");
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (element) =>
      !element.hasAttribute("hidden") &&
      element.getAttribute("aria-hidden") !== "true" &&
      !element.closest("[hidden]"),
  );
}

/**
 * Accessible application dialog: labelled, focus-trapped, closes on Escape,
 * close button or backdrop click, and returns focus to the trigger.
 */
export function LeadModal({
  isOpen,
  onClose,
  returnFocusTarget,
  recruiterSlug = null,
}: {
  isOpen: boolean;
  onClose: () => void;
  returnFocusTarget: HTMLElement | null;
  recruiterSlug?: string | null;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = getFocusableElements(dialogRef.current);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = active ? dialogRef.current?.contains(active) : false;

      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      returnFocusTarget?.focus();
    };
  }, [isOpen, onClose, returnFocusTarget]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        ref={dialogRef}
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <p className="eyebrow">Summit Impact Group</p>
            <h2 id={titleId}>{formCopy.modalTitle}</h2>
            <p id={descriptionId} className="muted">
              {formCopy.modalIntro}
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={formCopy.closeLabel}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <LeadForm recruiterSlug={recruiterSlug} autoFocus successHeadingLevel="h3" />
      </div>
    </div>
  );
}
