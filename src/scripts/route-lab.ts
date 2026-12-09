import { routeLabCopy } from '../lib/copy';
import { modes, type Mode, type ModeId } from '../lib/modes';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TOTAL = 60;
const HOP_X = [80, 240, 400, 560] as const;
const BASE_Y = 42;
const DEFAULT_SEED = 20261209;

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseQuerySeed(): number | null {
  const raw = new URLSearchParams(window.location.search).get('seed');
  const n = raw && raw.trim() ? Number(raw) : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

const fmtDown = (v: number): string => `${v < 0.1 ? v.toFixed(2) : v.toFixed(1)} MB/s`;
const fmtRange = (p: [number, number], unit: string): string => (p[0] === p[1] ? `${p[0]}${unit}` : `${p[0]}–${p[1]}${unit}`);
function setMetrics(panel: HTMLElement, loss: string, rtt: string, down: string): void {
  [['loss', loss], ['rtt', rtt], ['down', down]].forEach(([k, v]) => {
    const el = panel.querySelector<HTMLElement>(`[data-metric="${k}"]`);
    if (el) el.textContent = v;
  });
}

function resetPanel(panel: HTMLElement, mode: Mode): void {
  setMetrics(panel, fmtRange(mode.lossPct, '%'), fmtRange(mode.rttMs, ' ms'), fmtRange(mode.downMBs, ' MB/s'));
  panel.querySelector<SVGGElement>('[data-lab-packets]')?.replaceChildren();
  const tally = panel.querySelector<HTMLElement>('[data-lab-tally]');
  if (tally) tally.textContent = mode.hops.some((h) => h.bad) ? 'Drops occur at congested ISP hop' : 'Clean path via Singapore relay';
}
function initLab(root: HTMLElement): void {
  if (root.dataset.js === 'true') return;
  root.dataset.js = 'true';

  const radios = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="radio"][data-mode]'));
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-mode-panel]'));
  const runBtn = root.querySelector<HTMLButtonElement>('[data-lab-run]');
  const statusEl = root.querySelector<HTMLElement>('[data-lab-status]');
  if (!radios.length || !panels.length || !runBtn) return;

  let activeMode = (radios[0].dataset.mode as ModeId) || 'commercial';
  let rafId = 0;
  let runCount = 0;
  let cancelActive: (() => void) | null = null;

  const stopAnimation = (): void => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; cancelActive?.(); }
    cancelActive = null;
    runBtn.disabled = false;
    runBtn.textContent = routeLabCopy.runLabel;
  };

  const setActiveMode = (nextMode: ModeId, focusRadio: boolean): void => {
    stopAnimation();
    activeMode = nextMode;
    radios.forEach((r) => {
      const on = r.dataset.mode === nextMode;
      r.setAttribute('aria-checked', on ? 'true' : 'false');
      r.tabIndex = on ? 0 : -1;
      if (on && focusRadio) r.focus();
    });
    panels.forEach((p) => { p.hidden = p.dataset.modePanel !== nextMode; });
    if (statusEl) statusEl.textContent = `${modes[nextMode].label} selected — press "${routeLabCopy.runLabel}".`;
  };

  radios.forEach((radio, idx) => {
    radio.addEventListener('click', () => { if (radio.dataset.mode) setActiveMode(radio.dataset.mode as ModeId, false); });
    radio.addEventListener('keydown', (e) => {
      const next: Record<string, number> = {
        ArrowRight: (idx + 1) % radios.length, ArrowDown: (idx + 1) % radios.length,
        ArrowLeft: (idx - 1 + radios.length) % radios.length, ArrowUp: (idx - 1 + radios.length) % radios.length,
        Home: 0, End: radios.length - 1,
      };
      const target = next[e.key];
      if (target === undefined) return;
      e.preventDefault();
      if (radios[target].dataset.mode) setActiveMode(radios[target].dataset.mode as ModeId, true);
    });
  });

  runBtn.addEventListener('click', () => {
    stopAnimation();
    const panel = panels.find((p) => p.dataset.modePanel === activeMode);
    if (!panel) return;

    const mode = modes[activeMode];
    const querySeed = parseQuerySeed();
    const rng = createRng(querySeed !== null ? querySeed : DEFAULT_SEED + runCount++);
    const dropProb = (mode.lossPct[0] + mode.lossPct[1]) / 200;
    const badIdx = mode.hops.findIndex((h) => h.bad);

    let droppedCount = 0;
    const packets = Array.from({ length: TOTAL }, (_, i) => {
      const dropped = badIdx >= 0 && rng() < dropProb;
      if (dropped) droppedCount++;
      return { dropped, launchMs: i * 24, laneOffset: (rng() - 0.5) * 14 };
    });
    const deliveredCount = TOTAL - droppedCount;
    const targetLoss = Math.round((droppedCount / TOTAL) * 100);
    const targetRtt = Math.round(mode.rttMs[0] + (mode.rttMs[1] - mode.rttMs[0]) * (0.35 + 0.3 * rng()));
    const targetDown = mode.downMBs[0] === mode.downMBs[1] ? mode.downMBs[0] : Number((mode.downMBs[0] + (mode.downMBs[1] - mode.downMBs[0]) * (0.4 + 0.3 * rng())).toFixed(1));
    const tallyEl = panel.querySelector<HTMLElement>('[data-lab-tally]');
    const layer = panel.querySelector<SVGGElement>('[data-lab-packets]');
    const styles = getComputedStyle(root);
    const signalColor = styles.getPropertyValue('--color-signal').trim() || 'var(--color-signal)';
    const supportColor = styles.getPropertyValue('--color-support').trim() || 'var(--color-support)';
    const finishText = `${deliveredCount}/${TOTAL} delivered, ${droppedCount} dropped (${targetLoss}% loss, ${targetRtt} ms, ${fmtDown(targetDown)}).`;
    layer?.replaceChildren();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMetrics(panel, `${targetLoss}%`, `${targetRtt} ms`, fmtDown(targetDown));
      if (tallyEl) tallyEl.textContent = `${deliveredCount} delivered · ${droppedCount} dropped`;
      if (statusEl) statusEl.textContent = `${mode.label}: ${finishText}`;
      if (layer && badIdx >= 0 && droppedCount > 0) layer.appendChild(svgEl('circle', { cx: HOP_X[badIdx], cy: BASE_Y, r: 14, fill: 'none', stroke: signalColor, 'stroke-width': 2 }));
      if (layer && deliveredCount > 0) layer.appendChild(svgEl('circle', { cx: HOP_X[3], cy: BASE_Y, r: 14, fill: 'none', stroke: supportColor, 'stroke-width': 2 }));
      return;
    }

    runBtn.disabled = true;
    runBtn.textContent = routeLabCopy.runningLabel;
    if (statusEl) statusEl.textContent = `${mode.label}: ${routeLabCopy.runningLabel}`;
    cancelActive = () => resetPanel(panel, mode);

    const [startX, endX] = [HOP_X[0], HOP_X[3]];
    const dropX = badIdx >= 0 ? HOP_X[badIdx] : endX;
    const fullTravelMs = 840, burstMs = 300;
    const totalMs = packets[TOTAL - 1].launchMs + fullTravelMs + burstMs;
    const nodes = packets.map((p) => {
      const color = p.dropped ? signalColor : supportColor;
      const dot = svgEl('circle', { cx: startX, cy: BASE_Y, r: 3.5, fill: color, opacity: 0 });
      const burst = svgEl('circle', { cx: p.dropped ? dropX : endX, cy: BASE_Y, r: 4, fill: 'none', stroke: color, 'stroke-width': 1.8, opacity: 0 });
      layer?.append(dot, burst);
      return { p, dot, burst };
    });

    const startedAt = performance.now();
    const tick = (now: number): void => {
      const elapsed = now - startedAt;
      const progress = Math.min(1, elapsed / totalMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setMetrics(panel, `${Math.round(targetLoss * eased)}%`, `${Math.round(targetRtt * eased)} ms`, fmtDown(targetDown * eased));

      let sent = 0, droppedSoFar = 0, deliveredSoFar = 0;
      for (const { p, dot, burst } of nodes) {
        const dt = elapsed - p.launchMs;
        if (dt < 0) continue;
        sent++;
        const destX = p.dropped ? dropX : endX;
        const travelMs = p.dropped ? fullTravelMs * ((dropX - startX) / (endX - startX)) : fullTravelMs;
        if (dt <= travelMs) {
          const u = dt / travelMs;
          dot.setAttribute('cx', (startX + (destX - startX) * u).toFixed(1));
          dot.setAttribute('cy', (BASE_Y + Math.sin(u * Math.PI) * p.laneOffset).toFixed(1));
          dot.setAttribute('opacity', '0.95');
        } else {
          dot.setAttribute('opacity', '0');
          if (p.dropped) droppedSoFar++;
          else deliveredSoFar++;
          const bt = dt - travelMs;
          burst.setAttribute('r', (4 + Math.min(1, bt / burstMs) * 14).toFixed(1));
          burst.setAttribute('opacity', bt <= burstMs ? (0.9 * (1 - bt / burstMs)).toFixed(2) : '0');
        }
      }

      if (tallyEl) tallyEl.textContent = `${sent}/${TOTAL} sent · ${deliveredSoFar} delivered · ${droppedSoFar} dropped`;
      if (progress < 1) { rafId = requestAnimationFrame(tick); return; }
      rafId = 0; cancelActive = null; runBtn.disabled = false; runBtn.textContent = routeLabCopy.runLabel;
      if (statusEl) statusEl.textContent = `${mode.label}: ${finishText}`;
    };
    rafId = requestAnimationFrame(tick);
  });

  setActiveMode(activeMode, false);
}

const initAll = (): void => document.querySelectorAll<HTMLElement>('[data-route-lab]').forEach(initLab);
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
  document.addEventListener('astro:after-swap', initAll);
}
