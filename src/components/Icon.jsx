const paths = {
  Exhausts: <><rect x="4" y="18" width="26" height="12" rx="6" /><path d="M30 20l12-3v14l-12-3M10 24h14" /></>,
  Brakes: <><circle cx="24" cy="24" r="18" /><circle cx="24" cy="24" r="6" /><path d="M24 10v0M24 38v0M10 24v0M38 24v0M14 14v0M34 14v0M14 34v0M34 34v0" strokeWidth="4" /></>,
  Suspension: <path d="M24 3v7M24 38v7M15 10l18 5-18 5 18 5-18 5 18 5" />,
  'Grips & Controls': <><rect x="5" y="15" width="38" height="18" rx="9" /><path d="M16 15v18M22 15v18M28 15v18M34 15v18" /></>,
  Other: <path d="M31 5a10 10 0 0 0-9 14L6 35l7 7 16-16a10 10 0 0 0 14-9l-7 6-6-1-1-6z" />
};
export default function Icon({ name, size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] || paths.Other}
    </svg>
  );
}
