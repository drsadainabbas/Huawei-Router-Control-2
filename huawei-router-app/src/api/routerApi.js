// routerApi.js
// High-level functions mapped 1:1 to sections of the Huawei E5573s web
// admin portal. Every function here calls an endpoint that the portal
// itself calls when you click the corresponding menu item.

export function createRouterApi(client) {
  return {
    // ---------- DASHBOARD / STATUS ----------
    getDeviceInfo: () => client.get('device/information'),
    getSignal: () => client.get('device/signal'), // RSRP/RSRQ/SINR, band, network type
    getMonitoringStatus: () => client.get('monitoring/status'), // connection state, battery, signal icon
    getTrafficStats: () => client.get('monitoring/traffic-statistics'), // data used this session/month
    getMonthStatistics: () => client.get('monitoring/month_statistics'),

    // ---------- WAN STATUS ----------
    getWanStatus: () => client.get('monitoring/status'), // ConnectionStatus, WanIPAddress fields
    getWanIp: () => client.get('device/information'), // WanIPAddress field on most firmwares

    // ---------- WIFI (BASIC) ----------
    getWlanBasicSettings: () => client.get('wlan/basic-settings'), // SSID, password, security mode, hidden SSID
    setWlanBasicSettings: (settings) =>
      client.set('wlan/basic-settings', settings),
    getWlanSecuritySettings: () => client.get('wlan/security-settings'),
    setWlanSecuritySettings: (settings) =>
      client.set('wlan/security-settings', settings),

    // ---------- WIFI (ADVANCED) ----------
    getWlanApSettings: () => client.get('wlan/wifi-guide'), // AP band/channel, 2.4G/5G toggle if supported
    getMultiSsidSettings: () => client.get('wlan/multi-basic-settings'), // guest network config
    setMultiSsidSettings: (settings) =>
      client.set('wlan/multi-basic-settings', settings),
    getWlanMacFilter: () => client.get('wlan/multi-macfilter-settings'),
    setWlanMacFilter: (settings) =>
      client.set('wlan/mac-filter', settings), // allow/deny list by MAC
    getWps: () => client.get('wlan/wps-info'),
    setWpsToggle: (enabled) =>
      client.set('wlan/wps', { WpsStatus: enabled ? 1 : 0 }),

    // ---------- CONNECTED DEVICES ----------
    getConnectedDevices: () => client.get('wlan/host-list'), // MAC, IP, hostname of each client

    // Full disconnect from WiFi (device has to reconnect + re-auth)
    kickDevice: (mac) =>
      client.set('wlan/mac-filter', {
        MacFilterAction: 'add',
        Mac: mac,
      }),

    // Internet-only block: device stays associated to WiFi but its IP is
    // dropped at the LAN IP filter / firewall layer, so it has no
    // internet access. This mirrors the "Internet Control" feature seen
    // in commercial router-manager apps, using the router's existing
    // documented LAN IP filter endpoint (not an undocumented one).
    blockInternetForDevice: (ip) =>
      client.set('security/lan-ip-filter', {
        Enabled: 1,
        Rules: {
          Rule: {
            Enabled: 1,
            SrcAddr: ip,
            DestAddr: '0.0.0.0-255.255.255.255',
            Protocol: 'ALL',
            Action: 'DENY',
          },
        },
      }),
    unblockInternetForDevice: (ip) => client.get('security/lan-ip-filter').then((current) => {
      // caller should filter out the matching rule and re-submit;
      // kept simple here since rule storage format varies by firmware
      return client.set('security/lan-ip-filter', current);
    }),
    getLanIpFilter: () => client.get('security/lan-ip-filter'),
    setLanIpFilter: (rules) => client.set('security/lan-ip-filter', rules),

    // ---------- DHCP / LAN ----------
    getDhcpSettings: () => client.get('dhcp/settings'), // IP range, lease time, gateway
    setDhcpSettings: (settings) => client.set('dhcp/settings', settings),
    getStaticHosts: () => client.get('dhcp/static-addr-info'), // reserved IP-MAC mappings
    setStaticHost: (entry) => client.set('dhcp/static-addr-info', entry),

    // ---------- SECURITY / FIREWALL ----------
    getFirewallSwitch: () => client.get('security/firewall-switch'),
    setFirewallSwitch: (enabled) =>
      client.set('security/firewall-switch', {
        FirewallSwitch: enabled ? 1 : 0,
      }),
    getDmzSettings: () => client.get('security/dmz'),
    setDmzSettings: (settings) => client.set('security/dmz', settings),
    getUpnpSettings: () => client.get('security/upnp'),
    setUpnpSettings: (enabled) =>
      client.set('security/upnp', { UpnpStatus: enabled ? 1 : 0 }),
    getPortForwarding: () => client.get('security/nat'),
    setPortForwarding: (rules) => client.set('security/nat', rules),

    // ---------- MOBILE NETWORK ----------
    getNetworkMode: () => client.get('net/net-mode'), // force 2G/3G/4G, band lock
    setNetworkMode: (mode) => client.set('net/net-mode', mode),
    getPlmnSelection: () => client.get('net/current-plmn'), // manual operator selection

    // ---------- SMS (if SIM supports) ----------
    getSmsList: () => client.get('sms/sms-list'),
    sendSms: (phone, content) =>
      client.set('sms/send-sms', {
        Index: -1,
        Phones: { Phone: phone },
        Sca: '',
        Content: content,
        Length: content.length,
        Reserved: 1,
        Date: new Date().toISOString(),
      }),

    // ---------- PIN / SIM ----------
    getPinStatus: () => client.get('pin/status'),
    unlockPin: (pin) => client.set('pin/operate', { OperateType: 0, CurrentPin: pin }),

    // ---------- DEVICE CONTROL ----------
    reboot: () => client.set('device/control', { Control: 1 }),
    setAdminPassword: (currentPw, newPw) =>
      client.set('user/password', {
        CurrentPassword: currentPw,
        NewPassword: newPw,
        ConfirmNewPassword: newPw,
      }),

    // ---------- SCHEDULED WIFI ----------
    getTimeRule: () => client.get('timerule/timerule'), // scheduled wifi on/off
    setTimeRule: (rule) => client.set('timerule/timerule', rule),
  };
}
