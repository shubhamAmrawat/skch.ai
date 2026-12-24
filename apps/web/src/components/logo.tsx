export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold">
      <span aria-hidden="true" className="bg-sun grid size-7 place-items-center rounded-lg">
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor">
          <path
            d="M3 14 7 6l5 8 5-9"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      sktch.ai
    </span>
  );
}
