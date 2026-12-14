#!/bin/sh
# Duality VPN on an OpenWrt router.
#
#   wget -qO /tmp/duality.sh https://dualityvpn.io/router.sh && sh /tmp/duality.sh
#
# Installs podkop (an open-source OpenWrt package built on sing-box), gives it the servers of
# the user's Duality subscription and sends all traffic of the home network through them.
# The servers are refreshed from the subscription every 6 hours.
#
#   duality-router install [subscription URL]   set up (asks for the URL when none is given)
#   duality-router update                       refresh the servers from the subscription
#   duality-router status                       the current state
#   duality-router remove                       stop routing through Duality (podkop stays)
#
# Needs OpenWrt 24.10 or newer. Keeps the subscription URL in /etc/duality-router/subscription,
# readable by root only.

set -eu

VERSION="1.0.0"
SELF="/usr/bin/duality-router"
CONF_DIR="/etc/duality-router"
SUBSCRIPTION_FILE="$CONF_DIR/subscription"
CRON_FILE="/etc/crontabs/root"
CRON_LINE="17 */6 * * * $SELF update >/dev/null 2>&1"
PODKOP_INSTALLER="https://raw.githubusercontent.com/itdoginfo/podkop/refs/heads/main/install.sh"
USER_AGENT="duality-router/$VERSION (OpenWrt)"
LINK_SCHEMES="trojan|vless|vmess|ss|hysteria2"

say() { printf '%s\n' "$*"; }
fail() { printf 'Error: %s\n' "$*" >&2; exit 1; }

need_root() {
	[ "$(id -u)" = "0" ] || fail "run this as root"
}

check_openwrt() {
	[ -f /etc/openwrt_release ] || fail "this is not OpenWrt"
	. /etc/openwrt_release
	major="${DISTRIB_RELEASE%%.*}"
	case "$major" in
		''|*[!0-9]*) ;;  # a snapshot: no number to compare
		*) [ "$major" -ge 24 ] || fail "OpenWrt $DISTRIB_RELEASE is too old, 24.10 or newer is needed" ;;
	esac
}

pkg_installed() {
	if command -v apk >/dev/null 2>&1; then
		apk info -e "$1" >/dev/null 2>&1
	else
		opkg list-installed 2>/dev/null | grep -q "^$1 "
	fi
}

pkg_install() {
	if command -v apk >/dev/null 2>&1; then
		apk update >/dev/null && apk add "$@"
	else
		opkg update >/dev/null && opkg install "$@"
	fi
}

install_podkop() {
	if pkg_installed podkop; then
		say "podkop is installed."
		return
	fi
	say "Installing podkop..."
	# Newer OpenWrt has it in its own package feeds; older releases take it from the podkop project.
	if pkg_install podkop luci-app-podkop >/dev/null 2>&1; then
		return
	fi
	installer="$(mktemp)"
	wget -qO "$installer" "$PODKOP_INSTALLER" || fail "could not download the podkop installer"
	# The installer only asks whether to add its Russian interface.
	echo n | sh "$installer" || fail "podkop was not installed"
	rm -f "$installer"
	pkg_installed podkop || fail "podkop was not installed"
}

ensure_base64() {
	command -v base64 >/dev/null 2>&1 || pkg_install coreutils-base64 >/dev/null \
		|| fail "base64 is missing and could not be installed"
}

valid_subscription() {
	case "$1" in
		https://*/v1/sub/*) return 0 ;;
		*) return 1 ;;
	esac
}

ask_subscription() {
	say "Paste your Duality VPN subscription link:"
	read -r url </dev/tty || fail "no link was entered"
	printf '%s' "$url" | tr -d ' \r'
}

save_subscription() {
	mkdir -p "$CONF_DIR"
	chmod 700 "$CONF_DIR"
	( umask 077; printf '%s\n' "$1" >"$SUBSCRIPTION_FILE" )
}

# The server links of the subscription, one per line, on stdout.
fetch_links() {
	url="$(head -n 1 "$SUBSCRIPTION_FILE")"
	base="${url%%\?*}"
	body="$(wget -qO- -U "$USER_AGENT" "$base?format=links")" || return 1
	# The list is base64; an answer that already holds links is taken as is.
	if ! printf '%s' "$body" | grep -Eq "^($LINK_SCHEMES)://"; then
		body="$(printf '%s' "$body" | tr -d '\r\n ' | base64 -d 2>/dev/null)" || return 1
	fi
	printf '%s\n' "$body" | tr -d '\r' | grep -E "^($LINK_SCHEMES)://"
}

lan_subnet() {
	cidr="$(ip -4 -o addr show dev br-lan 2>/dev/null | awk '{print $4; exit}')"
	[ -n "$cidr" ] || fail "the home network (br-lan) has no IPv4 address"
	eval "$(ipcalc.sh "$cidr")"
	printf '%s/%s\n' "$NETWORK" "$PREFIX"
}

apply_links() {
	links="$1"
	uci set podkop.main.connection_type='proxy'
	uci set podkop.main.proxy_config_type='urltest'
	uci -q delete podkop.main.urltest_proxy_links || true
	printf '%s\n' "$links" | while read -r link; do
		[ -n "$link" ] && uci add_list podkop.main.urltest_proxy_links="$link"
	done
	uci commit podkop
}

configure_routing() {
	subnet="$(lan_subnet)"
	# Every device of the home network goes through the VPN: no domain or country lists.
	uci -q delete podkop.main.community_lists || true
	uci -q delete podkop.main.user_domains || true
	uci -q delete podkop.main.user_subnets || true
	uci -q delete podkop.main.fully_routed_ips || true
	uci add_list podkop.main.fully_routed_ips="$subnet"
	# DNS over HTTPS instead of the plain DNS podkop starts with.
	uci set podkop.settings.dns_type='doh'
	uci set podkop.settings.dns_server='1.1.1.1'
	uci set podkop.settings.bootstrap_dns_server='1.1.1.1'
	uci commit podkop
	say "All traffic of $subnet goes through Duality VPN."
}

add_cron() {
	touch "$CRON_FILE"
	grep -qF "$SELF update" "$CRON_FILE" || printf '%s\n' "$CRON_LINE" >>"$CRON_FILE"
	/etc/init.d/cron enable >/dev/null 2>&1 || true
	/etc/init.d/cron restart >/dev/null 2>&1 || true
}

remove_cron() {
	[ -f "$CRON_FILE" ] || return 0
	grep -vF "$SELF update" "$CRON_FILE" >"$CRON_FILE.new" || true
	mv "$CRON_FILE.new" "$CRON_FILE"
	/etc/init.d/cron restart >/dev/null 2>&1 || true
}

restart_podkop() {
	/etc/init.d/podkop enable >/dev/null 2>&1 || true
	/etc/init.d/podkop restart >/dev/null 2>&1 || fail "podkop did not start: see 'logread -e podkop'"
}

count_lines() { printf '%s\n' "$1" | grep -c . || true; }

cmd_update() {
	[ -f "$SUBSCRIPTION_FILE" ] || fail "not set up yet: run 'duality-router install'"
	links="$(fetch_links)" || { logger -t duality-router "subscription not reachable, servers kept"; fail "the subscription could not be read, the servers are kept"; }
	[ -n "$links" ] || fail "the subscription has no servers (is the subscription active?)"
	current="$(uci -q get podkop.main.urltest_proxy_links | tr ' ' '\n' || true)"
	if [ "$links" = "$current" ]; then
		say "The servers are up to date."
		return
	fi
	apply_links "$links"
	restart_podkop
	logger -t duality-router "servers updated: $(count_lines "$links")"
	say "Servers updated: $(count_lines "$links")."
}

cmd_install() {
	need_root
	check_openwrt
	url="${1:-}"
	[ -n "$url" ] || url="$(ask_subscription)"
	valid_subscription "$url" || fail "this is not a Duality VPN subscription link"
	install_podkop
	ensure_base64
	save_subscription "$url"
	links="$(fetch_links)" || fail "the subscription could not be read: check the link and the internet connection"
	[ -n "$links" ] || fail "the subscription has no servers (is the subscription active?)"
	cp "$0" "$SELF" 2>/dev/null || true
	chmod 755 "$SELF"
	apply_links "$links"
	configure_routing
	add_cron
	restart_podkop
	say "Done: $(count_lines "$links") servers, the fastest is chosen automatically."
	say "Check it from a device of this network: open https://dualityvpn.io"
}

cmd_status() {
	if [ -f "$SUBSCRIPTION_FILE" ]; then say "Set up: yes"; else say "Set up: no"; fi
	say "Servers: $(uci -q get podkop.main.urltest_proxy_links | wc -w)"
	say "Routed: $(uci -q get podkop.main.fully_routed_ips || echo none)"
	if pidof sing-box >/dev/null 2>&1; then say "Running: yes"; else say "Running: no"; fi
}

cmd_remove() {
	need_root
	remove_cron
	uci -q delete podkop.main.urltest_proxy_links || true
	uci -q delete podkop.main.fully_routed_ips || true
	uci commit podkop
	/etc/init.d/podkop stop >/dev/null 2>&1 || true
	/etc/init.d/podkop disable >/dev/null 2>&1 || true
	rm -rf "$CONF_DIR"
	rm -f "$SELF"
	say "Duality VPN is removed from this router. podkop stays installed and off."
}

case "${1:-install}" in
	install) shift 2>/dev/null || true; cmd_install "${1:-}" ;;
	update) cmd_update ;;
	status) cmd_status ;;
	remove) cmd_remove ;;
	version) say "$VERSION" ;;
	*) fail "unknown command: $1 (install, update, status, remove)" ;;
esac
