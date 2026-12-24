import type { TravelMode } from './types'

export const ROUTING_BASE: Record<TravelMode, string> = {
  driving: process.env.NEXT_PUBLIC_ROUTING_CAR_URL ?? 'https://routing.openstreetmap.de/routed-car',
  walking: process.env.NEXT_PUBLIC_ROUTING_FOOT_URL ?? 'https://routing.openstreetmap.de/routed-foot',
  transit: process.env.NEXT_PUBLIC_ROUTING_CAR_URL ?? 'https://routing.openstreetmap.de/routed-car',
}

export const MODE_META: Record<TravelMode, { label: string; emoji: string }> = {
  driving: { label: 'Araç', emoji: '🚗' },
  walking: { label: 'Yürüyüş', emoji: '🚶' },
  transit: { label: 'Toplu T.', emoji: '🚆' },
}

export const ROUTE_THEME = {
  main: '#ff6b4a',
  casing: '#7c2210',
  approx: '#64748b',
}

export const ROUTE_CSS = `
@keyframes route-flow-anim { to { stroke-dashoffset: -32; } }
.route-flow { animation: route-flow-anim 1.4s linear infinite; }
@keyframes user-ping-anim { 75%, 100% { transform: scale(2.4); opacity: 0; } }
.user-ping-ring { animation: user-ping-anim 1.6s cubic-bezier(0, 0, 0.2, 1) infinite; }
.route-leg-label { background: transparent !important; border: none !important; pointer-events: none; }
.route-leg-label > div {
  display: inline-block;
  transform: translate(-50%, -50%);
  white-space: nowrap;
  padding: 3px 9px;
  border-radius: 9999px;
  background: rgba(11, 15, 25, 0.94);
  color: #f8fafc;
  border: 1px solid rgba(255, 107, 74, 0.6);
  font: 700 11px/1.2 system-ui, sans-serif;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
}
.route-leg-label.is-approx > div { border-color: rgba(148, 163, 184, 0.6); color: #cbd5e1; }
.route-arrow { background: transparent !important; border: none !important; pointer-events: none; }
.route-tooltip {
  background: #0b0f19; color: #f8fafc; border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 10px; font: 600 12px system-ui, sans-serif; box-shadow: 0 8px 24px rgba(0,0,0,.5);
}
.route-tooltip::before { display: none; }
@media (prefers-reduced-motion: reduce) {
  .route-flow, .user-ping-ring { animation: none; }
}
`
