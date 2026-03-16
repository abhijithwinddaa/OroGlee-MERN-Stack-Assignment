import { memo } from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
}

function SectionHeadingComponent({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-teal">
        {eyebrow}
      </p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight text-ink sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
        {description}
      </p>
    </div>
  );
}

export const SectionHeading = memo(SectionHeadingComponent);
