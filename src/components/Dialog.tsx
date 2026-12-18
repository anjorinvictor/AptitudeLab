import { useEffect, useRef } from 'react';

interface Props {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  actions: React.ReactNode;
}

/** Modal built on the native <dialog> element: focus trapping and Escape come for free. */
export function Dialog({ open, title, children, onClose, actions }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(460px,calc(100vw-2rem))] rounded-[12px] border border-line bg-paper p-0 text-ink shadow-[0_24px_60px_-20px_rgba(15,17,21,0.45)] backdrop:bg-[rgba(15,17,21,0.45)]"
    >
      <div className="px-5 pt-6 sm:px-7 sm:pt-7">
        <h2 id="dialog-title" className="text-[20px] font-semibold leading-snug">
          {title}
        </h2>
        <div className="mt-3 text-[15px] leading-relaxed text-ink-soft">{children}</div>
      </div>
      <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-line px-5 py-4 sm:px-7">{actions}</div>
    </dialog>
  );
}
