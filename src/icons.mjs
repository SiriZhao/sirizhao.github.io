// Compact stroke icons, rendered inline so the site works without icon fonts.
const paths = {
  down:'<path d="M12 4v16m-7-7 7 7 7-7"/>',
  up:'<path d="M12 20V4m7 7-7-7-7 7"/>',
  left:'<path d="M19 12H5m6-6-6 6 6 6"/>',
  right:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  external:'<path d="M6 18 18 6M7 6h11v11"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  plus:'<path d="M4 12h16m-8-8v16"/>',
  pause:'<path d="M8 6v12m8-12v12" stroke-width="3.4"/>',
  play:'<path d="M7 5.9c0-1 .8-1.3 1.7-.8l10 6.1c.7.4.7 1.2 0 1.6l-10 6.1c-.9.5-1.7.2-1.7-.8z" fill="currentColor" stroke-width="1"/>',
  system:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>',
  sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 1.5v2m0 17v2M1.5 12h2m17 0h2M4.5 4.5 6 6m12 12 1.5 1.5m-15 0L6 18M18 6l1.5-1.5"/>',
  moon:'<path d="M20.5 14A9 9 0 0 1 10 3.5 8.9 8.9 0 1 0 20.5 14Z"/>',
  globe:'<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.1" ry="9.4"/><path d="M3 12h18"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.3 9.39 7.87 10.91.58.11.79-.25.79-.55l-.02-2.14c-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.06 0 0 .97-.31 3.17 1.18A11 11 0 0 1 12 5.85c.98 0 1.96.13 2.88.39 2.2-1.49 3.16-1.18 3.16-1.18.64 1.6.24 2.77.12 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.42.36.78 1.05.78 2.13l-.01 3.33c0 .3.21.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>',
  menu:'<path d="M3 6.5h18M3 12h18M3 17.5h18"/>',
  drag:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  scroll:'<rect x="5.5" y="1" width="13" height="22" rx="6.5"/><path d="M12 6v4"/>',
  code:'<path d="m7 7-5 5 5 5m10 0 5-5-5-5M14 4l-4 16"/>',
  file:'<path d="M14 2H5v20h14V7Zm0 0v5h5M8 12h8m-8 4h5"/>',
  spark:'<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z"/>',
  layer:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5m-20 4 10 5 10-5"/>',
  chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M5 9H2m3 6H2m20-6h-3m3 6h-3"/>',
  orbit:'<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(-38 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(38 12 12)"/>',
  eye:'<path d="M1.6 12Q6 4.7 12 4.7T22.4 12Q18 19.3 12 19.3T1.6 12Z"/><circle cx="12" cy="12" r="3.3"/>',
  graph:'<path d="M2 18 8 9l5 5 8-10M15 4h6v6M2 22h20"/>',
  nodes:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10.5 8-4 7m7-7 4 7M8 18h8"/>',
  terminal:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/>',
  book:'<path d="M12 6Q7 2.5 2 5v14q5-2.5 10 1 5-3.5 10-1V5q-5-2.5-10 1v14"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  branch:'<circle cx="6" cy="5" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="6" cy="19" r="2.4"/><path d="M6 7.5v9m12-8C18 15 6 10 6 16"/>',
  reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1.4 7"/>',
  lock:'<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14.3v2.5"/>',
  target:'<path d="M2 9V3h6m8 0h6v6M2 15v6h6m8 0h6v-6"/><circle cx="12" cy="12" r="4"/>',
};

export function icon(name, size=20) {
  if (!paths[name]) throw new Error('Unknown icon '+name);
  return `<svg aria-hidden="true" class="icon icon-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

// The two open arcs and the cut across Siri Zhao's GitHub avatar.
export const monogram = 'M317.6 140.4C295.4 110.1 265.4 94.6 230 94.6C174 94.6 121.2 140.5 121.2 196.2C121.2 228.5 142.9 250.2 179.6 255.6C157.2 247.7 145.1 227.1 145.1 201.3C145.1 165.2 183.9 140.4 229.9 140.4H303.9L110.7 319.8H142.4C164.6 350.1 194.6 365.6 230 365.6C286 365.6 338.8 319.7 338.8 264C338.8 231.7 317.1 210 280.4 204.6C302.8 212.5 314.9 233.1 314.9 258.9C314.9 295 276.1 319.8 230.1 319.8H156.1L349.3 140.4Z';
export const mark = `<svg viewBox="89 89 282 282" aria-hidden="true" width="38" height="38" class="mark"><path d="${monogram}" fill="currentColor"/></svg>`;
export const avatar = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 460"><rect width="460" height="460" fill="#062d20"/><path fill="#e2f4df" d="${monogram}"/></svg>`;
