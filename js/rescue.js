// Night Shift: Room 3 v2.0 — Free-Form Pathophysiology Rescue Engine + 3 Tactile Micro-Mechanics!
// ZERO spoiler step hints!
// Includes: 1) 110 BPM Rhythm CPR Bar  2) Precision 185-220J Defibrillator Charge-Release
//           3) High-Risk IV Drip Speed Control Gauge  4) Dynamic Living Patient Reactions & Blood Vial Color!

import { sound } from './audio.js';

export function mountRescueStage(rootEl, nightCase, { onComplete, onFail, onNotice, onQuitTitle, timePenalty = 0 }) {
  const cfg = nightCase.rescue;
  const s = { ...cfg.initialState };
  let remaining = Math.max(24, cfg.durationSec - timePenalty);
  let mistakes = 0;
  let usedOnceTools = new Set();
  let stabilized = false;
  let lastLog = '';
  let showMiaTip = false;
  let activeMicro = null; // null | { type: 'cpr'|'defib'|'drip', tool, ... }
  let rafId = null;
  let lastTs = performance.now();
  let beatAccum = 0;
  let ecgPhase = 0;
  let ecgHistory = [];

  // Shuffle tool tray once per rescue so traps & key tools mix naturally
  const shuffledTools = cfg.tools.map((t) => ({ ...t })).sort(() => Math.random() - 0.5);

  function cleanup() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  }

  function triggerShockFlash() {
    const shell = rootEl.querySelector('#rescue-shell');
    if (!shell) return;
    shell.classList.remove('shock-flash');
    void shell.offsetWidth;
    shell.classList.add('shock-flash');
  }

  function triggerShake() {
    const shell = rootEl.querySelector('#rescue-shell');
    if (!shell) return;
    shell.classList.remove('screen-shake');
    void shell.offsetWidth;
    shell.classList.add('screen-shake');
  }

  function applyToolOutcome(tool, payload) {
    activeMicro = null;
    const res = tool.onExecute(s, payload);
    if (!tool.repeatable) usedOnceTools.add(tool.id);

    if (res.penaltyTime) {
      mistakes += 1;
      remaining = Math.max(2, remaining - res.penaltyTime);
      triggerShake();
      sound.playPenalty();
    } else if (res.bonusTime) {
      remaining = Math.min(cfg.durationSec, remaining + res.bonusTime);
    }

    if (res.flash) triggerShockFlash();
    if (res.log) {
      lastLog = res.log;
      onNotice?.(res.log, res.kind || 'info');
    }

    if (cfg.isStabilized(s)) {
      stabilized = true;
      s.rhythm = 'normal';
      s.patientEmotion = 'normal';
      sound.playStabilized();
      onNotice?.('✓ 抢救成功！患者所有高危生命指标已彻底稳住！', 'ok');
    }
    renderLayout();
  }

  /* ========================================================================
     Micro-Mechanic Launchers & Keyboard Controls
     ======================================================================== */
  function startMicro(tool) {
    if (stabilized) return;
    if (tool.mechanic === 'instant') {
      sound.playClick();
      applyToolOutcome(tool, null);
      return;
    }
    sound.playClick();
    if (tool.mechanic === 'cpr') {
      activeMicro = {
        type: 'cpr',
        tool,
        pos: 0,
        dir: 1,
        hits: 0,
        perfects: 0,
        totalBeats: 4,
        lastJudge: '跟着 110 BPM 节奏按【空格】或点击按压！'
      };
    } else if (tool.mechanic === 'defib') {
      activeMicro = {
        type: 'defib',
        tool,
        joules: 0,
        charging: false,
        sfxAccum: 0
      };
    } else if (tool.mechanic === 'drip') {
      activeMicro = {
        type: 'drip',
        tool,
        pressure: 22, // 0..100; Green Safe Zone = 38..72; Red Danger Zone > 75
        progress: 0,  // 0..100
        pushing: false,
        overspeedHits: 0,
        sfxAccum: 0,
        liveNote: '按住下方按钮（或长按空格）推注，将压力稳控在绿色区！'
      };
    }
    renderLayout();
  }

  function handleCprHit() {
    if (!activeMicro || activeMicro.type !== 'cpr') return;
    const inSweet = activeMicro.pos >= 37 && activeMicro.pos <= 63;
    activeMicro.hits += 1;
    if (inSweet) {
      activeMicro.perfects += 1;
      activeMicro.lastJudge = `✨ PERFECT! 精准胸外按压 (${activeMicro.hits}/${activeMicro.totalBeats})`;
      sound.playCprThump(true);
    } else {
      activeMicro.lastJudge = `偏移！略微偏离 110 BPM 节拍 (${activeMicro.hits}/${activeMicro.totalBeats})`;
      sound.playCprThump(false);
    }
    const judgeEl = rootEl.querySelector('#micro-cpr-judge');
    if (judgeEl) judgeEl.textContent = activeMicro.lastJudge;

    if (activeMicro.hits >= activeMicro.totalBeats) {
      applyToolOutcome(activeMicro.tool, activeMicro.perfects);
    }
  }

  function toggleDefibChargeOrShock() {
    if (!activeMicro || activeMicro.type !== 'defib') return;
    if (!activeMicro.charging) {
      activeMicro.charging = true;
      const btn = rootEl.querySelector('#micro-defib-btn');
      if (btn) btn.textContent = '⚡ 正在蓄能……到达 185–220J 黄金区立刻点击放电！';
      btn?.classList.add('charging');
    } else {
      const finalJ = Math.round(activeMicro.joules);
      sound.playDefibShock();
      applyToolOutcome(activeMicro.tool, finalJ);
    }
  }

  function onKeyDown(e) {
    if (!activeMicro) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (activeMicro.type === 'cpr' && !e.repeat) handleCprHit();
      else if (activeMicro.type === 'defib' && !e.repeat) toggleDefibChargeOrShock();
      else if (activeMicro.type === 'drip') activeMicro.pushing = true;
    } else if (e.key === 'Escape') {
      activeMicro = null;
      renderLayout();
    }
  }

  function onKeyUp(e) {
    if (activeMicro && activeMicro.type === 'drip' && e.code === 'Space') {
      activeMicro.pushing = false;
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  /* ========================================================================
     Render Main Rescue Bay
     ======================================================================== */
  function renderLayout() {
    const statusText = cfg.statusReadout(s);
    rootEl.innerHTML = `
      <div class="cinema-shell rescue-shell ${stabilized ? 'is-stable' : ''}" id="rescue-shell" style="background-image:url('${nightCase.rescueBackdrop}')">
        <header class="cinema-header">
          <div class="header-left">
            <span class="night-badge">${stabilized ? '✓ 生命体征恢复平稳' : '🚨 CODE RED · 自由临床抢救'}</span>
            <span class="case-heading">${nightCase.nightLabel} · ${cfg.title}</span>
          </div>
          <div class="header-right">
            ${!stabilized ? `<button class="hud-mini-btn" id="btn-ask-mia">📞 ${showMiaTip ? '收起米娅提示' : '询问米娅思路'}</button>` : ''}
            <button class="hud-mini-btn" id="rescue-back-title">返回标题</button>
          </div>
        </header>

        <div class="rescue-layout">
          <!-- Live Hospital Bedside ECG Telemetry Monitor -->
          <div class="ecg-monitor">
            <canvas id="rescue-ecg-canvas" width="520" height="94"></canvas>
            <div class="vitals-readout-grid">
              <div class="vital-box hr ${s.rhythm === 'vf' || s.hr > 130 || s.hr < 50 ? 'danger' : ''}">
                <span>HR 心率 (bpm)</span>
                <strong id="val-hr">${s.rhythm === 'vf' ? 'VF!!' : Math.round(s.hr)}</strong>
              </div>
              <div class="vital-box bp ${s.bpSys < 80 || s.bpSys > 180 ? 'danger' : ''}">
                <span>NIBP 血压 (mmHg)</span>
                <strong id="val-bp">${Math.round(s.bpSys)}/${Math.round(s.bpDia)}</strong>
              </div>
              <div class="vital-box spo2 ${s.spo2 < 90 ? 'danger' : ''}">
                <span>SpO2 血氧饱和度</span>
                <strong id="val-spo2">${Math.round(s.spo2)}%</strong>
              </div>
              <div class="vital-box ${s.extraDanger ? 'hr danger' : 'status'}">
                <span>${s.extraMetricLabel}</span>
                <strong id="val-extra">${typeof s.extraMetricVal === 'number' ? (Number.isInteger(s.extraMetricVal) ? s.extraMetricVal : s.extraMetricVal.toFixed(1)) : s.extraMetricVal}${s.extraMetricUnit || ''}</strong>
              </div>
            </div>
            <div class="rescue-clock-box">
              <small>${stabilized ? '已脱离危险' : '黄金窗口'}</small>
              <strong id="val-timer">${stabilized ? 'SAFE' : `${Math.ceil(remaining)}s`}</strong>
            </div>
          </div>

          <div class="rescue-middle">
            <!-- Left: Living Reactive Patient Portrait + Live Reaction Speech + Optional Blood Vial! -->
            <div class="rescue-patient-pane">
              ${s.bloodHex ? `
                <div class="blood-vial-badge">
                  <span class="blood-vial-tube" style="background:${s.bloodHex};"></span>
                  <span>动脉血色：<strong>${s.bloodHex === '#4b2a22' ? '巧克力褐色（中毒！）' : '鲜动脉红（已还原）'}</strong></span>
                </div>
              ` : ''}
              <img src="${nightCase.portrait}" alt="${nightCase.speakerName}" class="actor-sprite emotion-${s.patientEmotion || 'collapse'}" />
              <div class="patient-reaction-bubble">
                <div style="font-size:0.74rem;color:var(--amber-bright);font-weight:800;margin-bottom:3px;">
                  ${nightCase.speakerName} · ${s.conscious}
                </div>
                <div id="patient-live-quote">${s.patientQuote}</div>
              </div>
            </div>

            <!-- Right: Telemetry Readout + Active Tactile Micro-Mechanic OR Tool Tray -->
            <div class="rescue-desk-pane">
              <div class="rescue-directive ${stabilized ? 'ok' : ''}">
                <div class="rescue-step-tag">${stabilized ? '✓ STABILIZED · 抢救成功' : 'LIVE BEDSIDE TELEMETRY · 实时病情研判（无剧本限序，自主抢救！）'}</div>
                <p>${statusText}</p>
                ${showMiaTip && !stabilized ? `<div style="margin-top:8px;padding:7px 10px;background:rgba(88,216,245,0.12);border-left:3px solid #58d8f5;font-size:0.84rem;color:#c8f1ff;">${cfg.miaTip}</div>` : ''}
                ${lastLog ? `<div class="rescue-log">${lastLog}</div>` : ''}
              </div>

              ${stabilized ? `
                <div style="display:flex;justify-content:flex-end;margin-top:auto;">
                  <button class="btn-cinema-primary" id="rescue-proceed-moral">进入结案盖章抉择 →</button>
                </div>
              ` : activeMicro ? renderMicroPanel() : `
                <div class="tool-tray" id="rescue-tool-tray">
                  ${shuffledTools.map((tool) => {
                    const isDone = usedOnceTools.has(tool.id);
                    return `
                      <button class="equip-btn ${isDone ? 'used' : ''}" data-tool-id="${tool.id}" ${isDone ? 'disabled' : ''}>
                        <strong>${tool.name}</strong>
                        <span class="equip-tag">${isDone ? '✓ 已就位' : tool.tag}</span>
                        <small>${tool.desc}</small>
                      </button>
                    `;
                  }).join('')}
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    rootEl.querySelector('#rescue-back-title')?.addEventListener('click', () => { cleanup(); onQuitTitle?.(); });
    rootEl.querySelector('#btn-ask-mia')?.addEventListener('click', () => { sound.playClick(); showMiaTip = !showMiaTip; renderLayout(); });
    rootEl.querySelector('#rescue-proceed-moral')?.addEventListener('click', () => {
      sound.playClick();
      cleanup();
      onComplete?.({ perfect: mistakes === 0, mistakes, remaining: Math.ceil(remaining) });
    });

    rootEl.querySelectorAll('[data-tool-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tool = cfg.tools.find((t) => t.id === btn.dataset.toolId);
        if (tool) startMicro(tool);
      });
    });

    // Bind Micro-Mechanic Controls
    rootEl.querySelector('#micro-cancel')?.addEventListener('click', () => {
      sound.playClick();
      activeMicro = null;
      renderLayout();
    });

    if (activeMicro?.type === 'cpr') {
      rootEl.querySelector('#micro-cpr-btn')?.addEventListener('click', handleCprHit);
    } else if (activeMicro?.type === 'defib') {
      const dBtn = rootEl.querySelector('#micro-defib-btn');
      dBtn?.addEventListener('click', toggleDefibChargeOrShock);
    } else if (activeMicro?.type === 'drip') {
      const pBtn = rootEl.querySelector('#micro-drip-btn');
      const setPush = (v) => { if (activeMicro?.type === 'drip') activeMicro.pushing = v; };
      pBtn?.addEventListener('pointerdown', (e) => { e.preventDefault(); setPush(true); });
      pBtn?.addEventListener('pointerup', () => setPush(false));
      pBtn?.addEventListener('pointerleave', () => setPush(false));
      pBtn?.addEventListener('pointercancel', () => setPush(false));
    }
  }

  function renderMicroPanel() {
    if (activeMicro.type === 'cpr') {
      return `
        <div class="micro-stage">
          <div class="micro-head">
            <strong>💓 胸外按压 CPR · 110 BPM 精准节奏</strong>
            <button class="hud-mini-btn" id="micro-cancel">取消 [ESC]</button>
          </div>
          <p class="micro-sub" id="micro-cpr-judge">${activeMicro.lastJudge}</p>
          <div class="rhythm-track">
            <div class="rhythm-sweet">110 BPM 黄金区</div>
            <div class="rhythm-cursor" id="micro-cpr-cursor" style="left:${activeMicro.pos}%;"></div>
          </div>
          <button class="btn-cinema-primary" style="width:100%;" id="micro-cpr-btn">💓 踩中绿色区按压胸口！（或敲 Space 键）</button>
        </div>
      `;
    }
    if (activeMicro.type === 'defib') {
      return `
        <div class="micro-stage">
          <div class="micro-head">
            <strong>⚡ 双向波除颤仪 · 精准 200J 蓄能放电</strong>
            <button class="hud-mini-btn" id="micro-cancel">取消 [ESC]</button>
          </div>
          <p class="micro-sub">点击一次开始蓄能，等电压冲入 <strong>185J – 220J 黄金区</strong> 时立刻再次点击（或敲 Space）完成 200J 精准电击！</p>
          <div class="defib-meter">
            <div class="defib-gold-zone">185–220J</div>
            <div class="defib-fill" id="micro-defib-fill" style="width:${(activeMicro.joules / 260) * 100}%;"></div>
          </div>
          <div class="defib-readout"><span id="micro-defib-val">${Math.round(activeMicro.joules)}</span> J</div>
          <button class="btn-cinema-primary ${activeMicro.charging ? 'charging' : ''}" style="width:100%;" id="micro-defib-btn">
            ${activeMicro.charging ? '⚡ 蓄能中……到达黄金区立刻点击放电！' : '⚡ 点击开始 200J 电容蓄能（或按 Space）'}
          </button>
        </div>
      `;
    }
    if (activeMicro.type === 'drip') {
      return `
        <div class="micro-stage">
          <div class="micro-head">
            <strong>💉 ${activeMicro.tool.dripTitle || '静脉控速推注'}</strong>
            <button class="hud-mini-btn" id="micro-cancel">取消 [ESC]</button>
          </div>
          <p class="micro-sub" id="micro-drip-note">${activeMicro.tool.dripWarning}</p>
          <div class="drip-gauge">
            <div class="drip-safe-zone">安全流速区</div>
            <div class="drip-danger-zone">过快危险!</div>
            <div class="drip-needle" id="micro-drip-needle" style="left:${activeMicro.pressure}%;"></div>
          </div>
          <div class="drip-prog-wrap">
            <span>推注完成度：<strong id="micro-drip-pct">${Math.round(activeMicro.progress)}%</strong></span>
            <div class="drip-prog-bar"><div class="drip-prog-fill" id="micro-drip-fill" style="width:${activeMicro.progress}%;"></div></div>
          </div>
          <button class="btn-cinema-primary" style="width:100%;" id="micro-drip-btn">💉 按住推注针筒（松手减速 · 亦可长按 Space）</button>
        </div>
      `;
    }
    return '';
  }

  function sampleEcgWave(phase, rhythm) {
    if (rhythm === 'vf') {
      return Math.sin(phase * 11.3) * 0.55 + Math.cos(phase * 19.7) * 0.35 + Math.sin(phase * 7.1) * 0.25;
    }
    const p = phase % 1;
    if (p > 0.12 && p < 0.2) return Math.sin(((p - 0.12) / 0.08) * Math.PI) * 0.18;
    if (p >= 0.26 && p < 0.29) return -0.18;
    if (p >= 0.29 && p < 0.33) return 0.96;
    if (p >= 0.33 && p < 0.37) return -0.34;
    if (p >= 0.48 && p < 0.62) return Math.sin(((p - 0.48) / 0.14) * Math.PI) * 0.28;
    return 0;
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!stabilized) {
      remaining -= dt;
      // Continuous live pathophysiology drift
      if (s.rhythm === 'vf') {
        s.bpSys = Math.max(42, s.bpSys - dt * 0.55);
        s.spo2 = Math.max(66, s.spo2 - dt * 0.45);
      } else if (s.respDepression) {
        s.spo2 = Math.max(58, s.spo2 - dt * 0.85);
      } else if (s.iatrogenicBleed) {
        s.bpSys = Math.max(44, s.bpSys - dt * 0.75);
      }

      const timerEl = rootEl.querySelector('#val-timer');
      if (timerEl) timerEl.textContent = `${Math.max(0, Math.ceil(remaining))}s`;
      const spo2El = rootEl.querySelector('#val-spo2');
      if (spo2El) spo2El.textContent = `${Math.round(s.spo2)}%`;
      const bpEl = rootEl.querySelector('#val-bp');
      if (bpEl) bpEl.textContent = `${Math.round(s.bpSys)}/${Math.round(s.bpDia)}`;

      if (remaining <= 0) {
        cleanup();
        sound.playEcgBeep(68, true);
        onFail?.();
        return;
      }
    }

    // Update Active Micro-Mechanic Physics at 60 FPS!
    if (activeMicro) {
      if (activeMicro.type === 'cpr') {
        activeMicro.pos += activeMicro.dir * dt * 135;
        if (activeMicro.pos >= 98) { activeMicro.pos = 98; activeMicro.dir = -1; }
        if (activeMicro.pos <= 2) { activeMicro.pos = 2; activeMicro.dir = 1; }
        const cur = rootEl.querySelector('#micro-cpr-cursor');
        if (cur) cur.style.left = `${activeMicro.pos}%`;
      } else if (activeMicro.type === 'defib' && activeMicro.charging) {
        activeMicro.joules += dt * 128;
        activeMicro.sfxAccum += dt;
        if (activeMicro.sfxAccum >= 0.085) {
          activeMicro.sfxAccum = 0;
          sound.playDefibChargeStep(activeMicro.joules);
        }
        const fill = rootEl.querySelector('#micro-defib-fill');
        const val = rootEl.querySelector('#micro-defib-val');
        if (fill) fill.style.width = `${Math.min(100, (activeMicro.joules / 260) * 100)}%`;
        if (val) val.textContent = String(Math.round(activeMicro.joules));
        if (activeMicro.joules >= 258) {
          sound.playPenalty();
          applyToolOutcome(activeMicro.tool, 260);
        }
      } else if (activeMicro.type === 'drip') {
        if (activeMicro.pushing) activeMicro.pressure = Math.min(98, activeMicro.pressure + dt * 62);
        else activeMicro.pressure = Math.max(10, activeMicro.pressure - dt * 44);

        const inSafe = activeMicro.pressure >= 36 && activeMicro.pressure <= 74;
        const inRed = activeMicro.pressure > 75;
        if (inSafe) {
          activeMicro.progress = Math.min(100, activeMicro.progress + dt * 36);
        } else if (inRed) {
          activeMicro.progress = Math.min(100, activeMicro.progress + dt * 20);
        }

        activeMicro.sfxAccum += dt;
        if (activeMicro.sfxAccum >= 0.28) {
          activeMicro.sfxAccum = 0;
          if (inRed) {
            activeMicro.overspeedHits += 1;
            sound.playDripTick(true);
            const noteEl = rootEl.querySelector('#micro-drip-note');
            if (noteEl) noteEl.textContent = '⚠️ 推注过快！患者手臂剧痛抽搐、心率飙升——快松手降速！';
            const qEl = rootEl.querySelector('#patient-live-quote');
            if (qEl) qEl.textContent = '“嘶——！！手臂血管好胀好痛……胸口突然发紧！！”';
          } else if (inSafe) {
            sound.playDripTick(false);
            const noteEl = rootEl.querySelector('#micro-drip-note');
            if (noteEl) noteEl.textContent = '✓ 流速平稳安全！稳稳保持在绿色区间！';
          }
        }

        const needle = rootEl.querySelector('#micro-drip-needle');
        const fill = rootEl.querySelector('#micro-drip-fill');
        const pct = rootEl.querySelector('#micro-drip-pct');
        if (needle) needle.style.left = `${activeMicro.pressure}%`;
        if (fill) fill.style.width = `${activeMicro.progress}%`;
        if (pct) pct.textContent = `${Math.round(activeMicro.progress)}%`;

        if (activeMicro.progress >= 100) {
          applyToolOutcome(activeMicro.tool, { overspeedHits: activeMicro.overspeedHits });
        }
      }
    }

    // Audio Beat Sync
    const bpm = s.rhythm === 'vf' ? 148 : Math.max(38, Math.min(170, s.hr));
    beatAccum += dt;
    if (beatAccum >= 60 / bpm) {
      beatAccum = 0;
      sound.playEcgBeep(s.spo2, s.rhythm === 'vf');
    }

    // Real-Time ECG Oscilloscope Canvas
    const cnv = rootEl.querySelector('#rescue-ecg-canvas');
    if (cnv) {
      const g = cnv.getContext('2d');
      const w = cnv.width;
      const h = cnv.height;
      const speed = s.rhythm === 'vf' ? 1.85 : (bpm / 60);
      ecgPhase += dt * speed;
      ecgHistory.push(sampleEcgWave(ecgPhase, s.rhythm));
      if (ecgHistory.length > 180) ecgHistory.shift();

      g.fillStyle = '#040c10';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(47, 230, 139, 0.09)';
      g.lineWidth = 1;
      for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y < h; y += 23) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }

      const lineColor = s.rhythm === 'vf' ? '#ff595e' : (s.rhythm === 'brady' ? '#ffd166' : '#2fe68b');
      g.strokeStyle = lineColor;
      g.lineWidth = 2.2;
      g.shadowBlur = 10;
      g.shadowColor = lineColor;
      g.beginPath();
      const stepX = w / 179;
      const midY = h * 0.58;
      const amp = h * 0.4;
      for (let i = 0; i < ecgHistory.length; i++) {
        const px = i * stepX;
        const py = midY - ecgHistory[i] * amp;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
      g.shadowBlur = 0;
    }

    rafId = requestAnimationFrame(tick);
  }

  sound.playHeartbeat();
  onNotice?.(cfg.alertBanner, 'danger');
  renderLayout();
  rafId = requestAnimationFrame(tick);

  return cleanup;
}
