// GPX ↔ coordinate helpers for rendering tracks on the map.
// GPX is just XML; a route is a polyline, so no map SDK needs native GPX support.

/**
 * Extract track points from a GPX 1.0/1.1 document as [lng, lat] tuples,
 * ready to pass to `MapView`'s `gpxTrack` prop.
 *
 * ponytail: regex-based (no XML dep) and assumes the standard
 * `<trkpt lat="…" lon="…">` attribute order. Swap in a real XML parser if you
 * hit files with reordered/extra attributes or namespaced `<rtept>`.
 */
export function parseGPX(xml: string): [number, number][] {
  const points: [number, number][] = [];
  const tags = /<(?:trkpt|wpt|rtept)\b([^>]*)>/g;
  const attr = (attrs: string, key: string) =>
    attrs.match(new RegExp(`\\b${key}\\s*=\\s*["']([-\\d.]+)["']`))?.[1];

  let m: RegExpExecArray | null;
  while ((m = tags.exec(xml))) {
    const lat = attr(m[1], 'lat');
    const lon = attr(m[1], 'lon');
    if (lat && lon) points.push([parseFloat(lon), parseFloat(lat)]);
  }
  return points;
}
