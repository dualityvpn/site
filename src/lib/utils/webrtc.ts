// The addresses a browser shows over WebRTC: the IP leak test and the "What is my IP" tool. Browser only.
//
// The page opens a WebRTC peer connection and asks a public STUN server (Google's) for its
// candidate addresses. They can reveal local network addresses and a public address of each
// address family the device can reach the STUN server over (an IPv6 one the site, reachable over
// IPv4 only, cannot see itself).

export function detectWebRtcIps(timeoutMs = 1500): Promise<string[]> {
  return new Promise((resolve) => {
    const ips = new Set<string>();
    const RTCPeer =
      (typeof window !== 'undefined' &&
        ((window as unknown as { RTCPeerConnection?: typeof RTCPeerConnection }).RTCPeerConnection ||
          (
            window as unknown as {
              webkitRTCPeerConnection?: typeof RTCPeerConnection;
            }
          ).webkitRTCPeerConnection)) ||
      null;

    if (!RTCPeer) {
      resolve([]);
      return;
    }

    const pc = new RTCPeer({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    pc.createDataChannel('');

    pc.onicecandidate = (e) => {
      if (!e.candidate || !e.candidate.candidate) return;
      const address = candidateAddress(e.candidate.candidate);
      if (address) ips.add(address);
    };

    pc.createOffer()
      .then((offer) => pc.setLocalDescription(offer))
      .catch(() => {});

    setTimeout(() => {
      try {
        pc.close();
      } catch {
        // Already closed: there is nothing to release.
      }
      resolve(Array.from(ips));
    }, timeoutMs);
  });
}

// An ICE candidate line is "candidate:<foundation> <component> <protocol> <priority> <address>
// <port> typ <type> ...". The address is the fifth field. It is an IP address, or an mDNS name
// ending in ".local" when the browser hides the local address; a name is not an address to report.
function candidateAddress(candidate: string): string | null {
  const address = candidate.trim().split(/\s+/)[4];
  if (!address) return null;
  const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(address);
  const isIpv6 = address.includes(':') && /^[0-9a-fA-F:.]+$/.test(address);
  return isIpv4 || isIpv6 ? address : null;
}

// Several probes at once, each on its own connection. A leak past a VPN shows the same address
// in every probe: the one the internet provider gives. A VPN that spreads connections over
// several servers shows more than one.
export const WEBRTC_PROBES = 5;

export async function detectWebRtcIpsRepeated(): Promise<string[]> {
  const results = await Promise.all(Array.from({ length: WEBRTC_PROBES }, () => detectWebRtcIps()));
  return Array.from(new Set(results.flat()));
}

// Addresses that are never public: private and link-local ranges, loopback, carrier-grade NAT,
// and 198.18.0.0/15, which VPN apps commonly give to their own tunnel interface.
export function isPrivateIp(ip: string): boolean {
  return (
    /^10\./.test(ip) ||
    /^192\.168\./.test(ip) ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(ip) ||
    /^169\.254\./.test(ip) ||
    /^127\./.test(ip) ||
    /^0\./.test(ip) ||
    /^100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\./.test(ip) ||
    /^198\.1[89]\./.test(ip) ||
    /^f[cd][0-9a-f]{2}:/i.test(ip) ||
    /^fe[89ab][0-9a-f]:/i.test(ip) ||
    ip === '::1' ||
    ip === '::'
  );
}
