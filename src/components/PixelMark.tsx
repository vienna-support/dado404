/** Compact brand mark: a 3×3 pixel cluster mid-dissolve. */
export function PixelMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <rect x="16" y="0" width="7" height="7" fill="#F2F0EA" />
      <rect x="16" y="8" width="7" height="7" fill="#F2F0EA" />
      <rect x="8" y="8" width="7" height="7" fill="#FF591F" />
      <rect x="16" y="16" width="7" height="7" fill="#FF591F" />
      <rect x="8" y="16" width="7" height="7" fill="#F2F0EA" opacity="0.45" />
      <rect x="2" y="18" width="4" height="4" fill="#F2F0EA" opacity="0.3" />
      <rect x="10" y="2" width="3" height="3" fill="#FF591F" opacity="0.6" />
    </svg>
  );
}
