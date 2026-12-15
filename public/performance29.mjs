// Read-only diagnostics: do not change adaptive quality or simulation.
export function performanceSummary(f, online, now) {
 const valid=Number.isFinite(f.ms)&&f.ms>0&&f.sampled;
 const rtt=online&&Number.isFinite(f.rtt)&&Number.isFinite(f.pongAt)&&now-f.pongAt<6000?`${f.rtt} ms`:'—';
 return `${valid?Math.round(1000/f.ms):'—'} FPS · ${valid?f.ms.toFixed(1):'—'} ms · ${rtt} RTT · ${f.range?Math.round(f.range):'—'}m`;
}
