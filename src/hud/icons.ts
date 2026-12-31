// Original 16-unit pixel icons. Keep strokes aligned to the grid at small sizes.
const paths = {
  day: '<path d="M1 3h14v12H1z"/><path fill="#423632" d="M2 6h12v8H2z"/><path d="M4 1h2v4H4zm6 0h2v4h-2zM4 8h2v2H4zm3 0h2v2H7zm3 0h2v2h-2zm-6 3h2v2H4zm3 0h2v2H7z"/>',
  fuel: '<path fill="#aa3133" d="M1 4h5V2h8v2h1v11H1z"/><path fill="#ee5342" d="M2 5h11v8H2z"/><path fill="#ffa454" d="M2 5h11v1H2zm0 1h1v6H2z"/><path fill="#28222b" d="M1 2h4v2H1zm7 1h5v1H8z"/><path fill="none" stroke="#902c2b" d="M5 7l6 5m0-5l-6 5"/>',
  food: '<path fill="#abaab2" d="M2 2h12v12H2z"/><path fill="#e2d6bd" d="M3 1h10v1H3zm0 13h10v1H3zM2 4h12v8H2z"/><path fill="#54505a" d="M4 2h8v1H4zm-1 11h10v1H3z"/><path fill="#ba5032" d="M2 5h12v6H2z"/><path fill="#ffb952" d="M5 7h6v2h-1v1H6V9H5z"/>',
  kits: '<path fill="#dad0b9" d="M5 1h6v4H9V3H7v2H5z"/><path fill="#a32b30" d="M1 4h14v10H1z"/><path fill="#e54842" d="M2 4h11v9H2z"/><path fill="#fff2d0" d="M7 5h2v2h2v2H9v2H7V9H5V7h2z"/>',
  crew: '<path fill="#bb9560" d="M1 5h3v3H1zm11 0h3v3h-3zM0 10h5v4H0zm11 0h5v4h-5z"/><path d="M6 2h4v1h1v4h-1v1H6V7H5V3h1zM5 9h6v1h1v2h1v3H3v-3h1v-2h1z"/>',
  morale:
    '<path fill="#67bd8f" d="M2 2h4v1h1v1h2V3h1V2h4v1h1v6h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1V3h1z"/><path fill="#c6efaf" d="M3 4h3v1H4v2H3z"/>',
  map: '<path d="M1 4l5-2 5 2 4-2v11l-4 2-5-2-5 2z"/><path fill="#b59360" d="M6 2l5 2v11l-5-2z"/><path fill="#de4934" d="M8 1h5v1h1v4h-1v2h-1v2h-2V8H9V6H7V2h1z"/><path fill="#3c2424" d="M10 3h2v2h-2z"/>',
  supplies:
    '<path fill="#be7431" d="M1 3h14v11H1z"/><path fill="#ffca73" d="M1 3h14v2H1zm1 4h1v6H2z"/><path fill="#713f26" d="M1 6h14v1H1zm3 2h8v4H4z"/><path d="M5 9h6v1H5z"/>',
  lock: '<path d="M5 2h6v1h1v4h2v8H2V7h2V3h1zm1 2v3h4V4z" fill-rule="evenodd"/><path fill="#282526" d="M7 9h2v3H7z"/>',
  rail: '<path d="M2 1h12v2H2zm1 4h10v2H3zm1 4h8v2H4zm1 4h6v2H5z"/><path stroke="currentColor" stroke-width="2" d="M6 1L2 15M10 1l4 14"/>',
  pause: '<path d="M3 2h4v12H3zm6 0h4v12H9z"/>',
  play: '<path d="M4 1l10 7-10 7z"/>',
  speed: '<path d="M1 3l6 5-6 5h4l6-5-6-5zm7 0l6 5-6 5h3l5-5-5-5z"/>',
}
export function icon(key: keyof typeof paths) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges">' +
    paths[key] +
    '</svg>'
  )
}
