// The visitor's address and what the edge in front of the site says about it, from the request
// headers. In production nginx sets X-Real-IP to the peer it sees and appends that peer to
// X-Forwarded-For; the site's mirrors forward the visitor's address the same way, so the first
// X-Forwarded-For entry is the visitor. The geolocation headers come from an edge (Cloudflare,
// Vercel) when there is one: without it they are absent and nothing is shown for them.
// Works in the edge and the Node runtime: no Node module here.

type HeaderSource = Pick<Headers, 'get'>;

/** The visitor's public address as the site sees it; null when no header carries one (next dev). */
export function readClientIp(headers: HeaderSource): string | null {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || headers.get('x-real-ip') || headers.get('cf-connecting-ip') || null;
}

export type EdgeLocation = { country: string | null; region: string | null; city: string | null };

/** The country, region and city an edge in front of the site put in the headers, each null when absent. */
export function readEdgeLocation(headers: HeaderSource): EdgeLocation {
  return {
    country: headers.get('cf-ipcountry') || headers.get('x-vercel-ip-country') || null,
    region: headers.get('x-vercel-ip-country-region') || headers.get('cf-region') || null,
    city: headers.get('x-vercel-ip-city') || headers.get('cf-ipcity') || null,
  };
}
