// One place for notification icons. Native: white silhouette small icon (res/drawable/ic_stat_softflow.xml, tinted amethyst)
// + full-colour large icon (res/drawable-*dpi/ic_notify_large.png); both kept from resource shrinking by res/raw/keep_notification_icons.xml.
// Web/PWA: full-colour app icon + monochrome badge (public/badge-96.png) for the Android status bar.
// channelId: every note goes through the high-importance 'softflow' channel (created in native.js) so it pops up heads-up and stays in the tray
export const CHANNEL_ID = 'softflow'
export const NATIVE_ICON = { smallIcon: 'ic_stat_softflow', largeIcon: 'ic_notify_large', iconColor: '#6633D1', channelId: CHANNEL_ID }
export const WEB_ICON = { icon: '/icon-192.png', badge: '/badge-96.png' }
