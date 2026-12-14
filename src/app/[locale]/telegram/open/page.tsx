import VpnClientBridge from '@/components/VpnClientBridge/VpnClientBridge';

// Opened in the browser by the Mini App's "Open in…" buttons: hands the import
// link to the VPN client's own URL scheme (Telegram opens only http(s) links).
export default function TelegramOpenPage() {
  return <VpnClientBridge />;
}
