"use client";

export function resetToolLocation(makeControlId: string) {
  // Replace the current result URL rather than adding a new history entry.
  window.history.replaceState(window.history.state, "", window.location.pathname);
  const makeControl = document.getElementById(makeControlId);
  makeControl?.focus({ preventScroll: true });
  makeControl?.scrollIntoView({ block: "center" });
}

export default function StartNewToolButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 w-fit rounded-xl border border-white/20 px-4 py-2 text-sm font-bold text-white/80 transition hover:border-red-400/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
    >
      {children}
    </button>
  );
}
