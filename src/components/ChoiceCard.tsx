import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Small print under the description. */
  note?: string;
  /** Right-hand column: a strong first line and a quieter second one. */
  meta: [string, string];
  onClick: () => void;
}

/** A large button for choosing a test or a subject. */
export function ChoiceCard({ icon: Icon, title, description, note, meta, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group grid w-full grid-cols-[auto_1fr] items-start gap-x-4 gap-y-2 rounded-[8px] border border-line bg-paper p-4 text-left transition-colors hover:border-ink sm:grid-cols-[auto_1fr_auto] sm:gap-5 sm:p-5"
    >
      <span className="flex size-11 items-center justify-center rounded-[8px] border border-line text-ink transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-white">
        <Icon className="size-5" strokeWidth={1.8} aria-hidden />
      </span>
      <span>
        <span className="block text-[17px] font-semibold text-ink">{title}</span>
        <span className="mt-1 block text-[14.5px] leading-relaxed text-ink-soft">{description}</span>
        {note && <span className="mt-2 block text-[13px] text-muted">{note}</span>}
      </span>
      <span className="tabular col-start-2 text-[13px] leading-5 text-muted sm:col-start-3 sm:row-start-1 sm:text-right">
        <span className="font-semibold text-ink sm:block">{meta[0]}</span>
        <span className="sm:hidden">, </span>
        {meta[1]}
      </span>
    </button>
  );
}
