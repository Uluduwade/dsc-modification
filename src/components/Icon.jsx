const paths = {
  Exhausts: <><path d="M4 29 13 24l4-7 21-5 5 3v10L22 33l-7-2-7 3-4-2z" /><path d="m17 17 5 16M38 12v15M7 29l8 2M24 19l9-2" /><circle cx="40" cy="19" r="1.5" /></>,
  Brakes: <><circle cx="24" cy="24" r="19" /><circle cx="24" cy="24" r="8" /><circle cx="24" cy="24" r="2" /><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4" /><path d="M36 15h5l3 4v10l-3 4h-5" /></>,
  Suspension: <><path d="M24 3v6M24 39v6M19 8h10v4H19zM19 36h10v4H19zM24 12v24" /><path d="m17 15 14 4-14 4 14 4-14 4 14 4" /><circle cx="24" cy="4" r="2" /><circle cx="24" cy="44" r="2" /></>,
  'Grips & Controls': <><path d="M5 20h5v8H5zM10 16h24l4 4v8l-4 4H10zM38 21h5v6h-5z" /><path d="m15 17-3 13m9-13-3 14m9-14-3 14m9-14-3 14M38 20l4-6" /></>,
  Lighting: <><path d="M24 5a11 11 0 0 0-7 19c2 2 3 4 3 7h8c0-3 1-5 3-7a11 11 0 0 0-7-19zM20 35h8M22 39h4M24 1v2M7 8l3 3M41 8l-3 3M4 21h4M40 21h4" /><path d="m20 17 3 3 5-6" /></>,
  Mirrors: <><path d="M24 23 10 39M9 37l3 3M20 25l3 3" /><path d="M23 9c4-4 11-5 16-1s6 9 2 13-12 5-17 1-5-9-1-13z" /><path d="M26 11c3-2 7-2 10-1" /></>,
  Footrests: <><path d="M7 18h7v12H7zM14 16h21l6 4v8l-6 4H14zM41 21h3v6h-3z" /><path d="M19 18v12m5-12v12m5-12v12m5-12v12M8 30l-3 6h9l3-4" /></>,
  Horns: <><circle cx="23" cy="25" r="15" /><circle cx="23" cy="25" r="9" /><circle cx="23" cy="25" r="3" /><path d="M18 10V5h10v5M23 1v4M38 18l4-3M40 25h5M38 32l4 3" /></>,
  'Number Plate Accessories': <><rect x="5" y="11" width="38" height="26" rx="2" /><path d="M5 17h38M11 14h.1M37 14h.1M11 32h.1M37 32h.1M13 23h4l-4 7h4M21 30v-7l4 7v-7M30 23h5M30 26h4M30 30h5" /></>,
  Windshields: <><path d="M12 8Q24 3 36 8l-2 21q-.5 6-4 10H18q-3.5-4-4-10z" /><path d="M17 13q7-2 14 0M18 33h.1M30 33h.1M10 41h28" /></>,
  'Decals & Stickers': <><path d="M7 7h34v24L31 41H7z" /><path d="M31 41V31h10M14 15h20M14 21h14M14 27h10" /></>,
  'Performance Parts': <><path d="M12 18h5l3-5h10l3 5h5v5h4v12h-4v4H13v-4H8V23h4zM17 10h16M20 7h10" /><circle cx="25" cy="29" r="6" /><path d="M25 23v12M19 29h12M8 26H5v6h3" /></>,
  'Air Filters': <><path d="M13 9h22l4 8-3 21H12L9 17zM9 17h30M12 38h24M16 9V5h16v4" /><path d="M15 20l1 14m4-14v14m4-14v14m4-14v14m4-14-1 14" /></>,
  'Hand Guards': <><path d="M7 23h21l5-8h8l-3 15-9 5H13L7 29zM11 23v6m5-6v6m5-6v6m5-6v6" /><path d="M5 20h6M31 16l3-5h7M40 17l3-2" /></>,
  Other: <><path d="M30 6a10 10 0 0 0-9 13L6 34a5 5 0 0 0 7 7l15-15a10 10 0 0 0 14-9l-7 5-5-2-1-5z" /><circle cx="10" cy="37" r="1.5" /></>
};
export default function Icon({ name, size = 44 }) {
  const key = Object.keys(paths).find(category => category.toLowerCase() === String(name || '').trim().toLowerCase());
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[key] || paths.Other}
    </svg>
  );
}
