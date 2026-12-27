// Night Shift: Room 3 v3.0 — Endless Dual-Bed ER Crisis Mode (无尽双床极限急诊夜班!)
// Juggle TWO simultaneous live-ECG hospital beds in real time (Hotkeys [1] / [2] to switch beds!),
// execute CPR time-buys, 200J Defibrillation, specific antidotes & oxygen, build Rescue Combos & beat High Score!

import { sound } from './audio.js';

const ENDLESS_HIGH_KEY = 'nightshift_endless_best_v1';

const ENDLESS_TEMPLATES = [
  {
    id: 'vf-arrest',
    name: '突发室颤心跳骤停',
    patientName: '张先生 · 54岁',
    portrait: 'assets/portraits/patient_m.png',
    duration: 28,
    rhythm: 'vf',
    hr: 174, bpSys: 62, bpDia: 36, spo2: 82,
    clue: '监护仪室颤乱波无脉！急需【⚡ 200J 除颤】转复并【💨 纯氧通气】！',
    needs: ['defib', 'o2']
  },
  {
    id: 'anaphylaxis',
    name: '严重过敏性休克（喉头水肿）',
    patientName: '周女士 · 29岁',
    portrait: 'assets/portraits/patient_f.png',
    duration: 26,
    rhythm: 'tachy',
    hr: 138, bpSys: 72, bpDia: 44, spo2: 86,
    clue: '误食海鲜全身风团、吸气喘鸣休克！急需【💉 肾上腺素】+【💨 纯氧通气】！',
    needs: ['epi', 'o2']
  },
  {
    id: 'hypoglycemia',
    name: '极重度低血糖昏迷（血糖 1.7）',
    patientName: '李大爷 · 68岁',
    portrait: 'assets/portraits/dean.png',
    duration: 26,
    rhythm: 'tachy',
    hr: 118, bpSys: 102, bpDia: 62, spo2: 95,
    clue: '大汗淋漓意识丧失，指尖血糖仅 1.7！急需【🍬 50%高糖静推】！',
    needs: ['d50']
  },
  {
    id: 'nitrite',
    name: '急性亚硝酸盐中毒（巧克力血）',
    patientName: '王师傅 · 51岁',
    portrait: 'assets/portraits/patient_m.png',
    duration: 28,
    rhythm: 'tachy',
    hr: 132, bpSys: 88, bpDia: 54, spo2: 78,
    clue: '口唇黑紫、吸纯氧血氧卡死 78%！急需【💎 亚甲蓝解毒】+【💨 纯氧通气】！',
    needs: ['blue', 'o2']
  },
  {
    id: 'hyperk',
    name: '高钾危象（血钾 7.1 · 尖刺T波）',
    patientName: '赵女士 · 61岁',
    portrait: 'assets/portraits/patient_f.png',
    duration: 27,
    rhythm: 'brady',
    hr: 48, bpSys: 84, bpDia: 50, spo2: 92,
    clue: '肾衰漏透析，血钾飙至 7.1 随时骤停！急需【🧪 钙剂护心+降钾】！',
    needs: ['calcium']
  },
  {
    id: 'herniation',
    name: '急性脑疝危象（INR 4.6 · 瞳孔散大）',
    patientName: '孙先生 · 64岁',
    portrait: 'assets/portraits/he.png',
    duration: 30,
    rhythm: 'brady',
    hr: 45, bpSys: 196, bpDia: 110, spo2: 88,
    clue: '左瞳散大 5mm + 华法林过量！急需【💧 甘露醇+逆转凝血】+【💨 纯氧通气】！',
    needs: ['mannitol', 'o2']
  }
];

const ENDLESS_TOOLS = [
  { id: 'cpr',      name: '💓 快速 CPR 续命',   tag: '当前床 +6s',     desc: '紧急按压抬血压，为双床调度争取 +6 秒！' },
  { id: 'defib',    name: '⚡ 200J 除颤电击',   tag: '室颤急救',       desc: '终止心室颤动乱波，恢复自主窦性心律' },
  { id: 'epi',      name: '💉 肌注肾上腺素',    tag: '过敏休克首选',   desc: '瞬间逆转喉头水肿与过敏性休克血压崩盘' },
  { id: 'd50',      name: '🍬 50% 高糖静推',    tag: '低血糖昏迷',     desc: '秒速拉升极低血糖，唤醒低血糖昏迷患者' },
  { id: 'blue',     name: '💎 亚甲蓝解毒针',    tag: '巧克力血特效',   desc: '还原亚硝酸盐中毒高铁血红蛋白' },
  { id: 'calcium',  name: '🧪 葡萄糖酸钙护心',  tag: '高钾急救首选',   desc: '立刻稳定心肌细胞膜，预防高钾室颤' },
  { id: 'mannitol', name: '💧 甘露醇 + 逆转凝血', tag: '脑疝 & 抗凝',   desc: '降颅压并逆转华法林高危出血' },
  { id: 'o2',       name: '💨 高流量纯氧通气',  tag: '气道氧合',       desc: '拉升 SpO2 血氧饱和度保护心脑' }
];

export function getEndlessBest() {
  try { return Number(localStorage.getItem(ENDLESS_HIGH_KEY) || 0); } catch { return 0; }
}

export function mountEndlessShift(rootEl, { onQuitTitle, onNotice }) {
  let score = 0;
  let savedCount = 0;
  let combo = 0;
  let maxCombo = 0;
  let shields = 3;
  let activeBedIdx = 0;
  let gameOver = false;
  let lastTemplateId = null;
  let rafId = null;
  let lastTs = performance.now();
  let spawnTimer = 5.5;
  let beatAccum = 0;
  let ecgPhase = [0, 0];
  let ecgHist = [[], []];

  const beds = [null, null];

  function spawnPatient(slotIdx) {
    const candidates = ENDLESS_TEMPLATES.filter((t) => t.id !== lastTemplateId);
    const tpl = candidates[Math.floor(Math.random() * candidates.length)];
    lastTemplateId = tpl.id;
    // Slight difficulty ramp as you save more patients
    const dur = Math.max(17, tpl.duration - Math.floor(savedCount / 3) * 1.5);
    beds[slotIdx] = {
      ...tpl,
      remaining: dur,
      maxDuration: dur,
      doneNeeds: new Set(),
      cprUsed: false,
      quote: '“大夫……快救救我……”',
      flashOk: false
    };
    ecgHist[slotIdx] = [];
    sound.playHeartbeat();
    onNotice?.(`🚑 ${slotIdx + 1} 号床新进危重患者：${tpl.name}！`, 'danger');
  }

  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    window.removeEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (gameOver) return;
    if (e.key === '1') { activeBedIdx = 0; sound.playClick(); render(); }
    else if (e.key === '2') { activeBedIdx = 1; sound.playClick(); render(); }
  }
  window.addEventListener('keydown', onKey);

  function handleBedAction(toolId) {
    if (gameOver) return;
    const bed = beds[activeBedIdx];
    if (!bed) {
      sound.playPenalty();
      onNotice?.(`当前 ${activeBedIdx + 1} 号床空置！按 [1] / [2] 切换到有病人的抢救床！`, 'info');
      return;
    }

    if (toolId === 'cpr') {
      if (bed.cprUsed) {
        sound.playPenalty();
        onNotice?.('本床位已做过一次紧急 CPR 续命，请立刻实施针对性急救！', 'info');
        return;
      }
      bed.cprUsed = true;
      bed.remaining = Math.min(bed.maxDuration, bed.remaining + 6);
      bed.bpSys = Math.min(105, bed.bpSys + 12);
      bed.quote = '（有力胸外按压稳住了血压，争取到 +6 秒！）';
      sound.playCprThump(true);
      onNotice?.(`💓 ${activeBedIdx + 1} 号床 CPR 续命成功（+6s）！`, 'ok');
      render();
      return;
    }

    if (bed.needs.includes(toolId)) {
      if (bed.doneNeeds.has(toolId)) {
        sound.playClick();
        onNotice?.('此项急救已在当前床位执行完毕！', 'info');
        return;
      }
      bed.doneNeeds.add(toolId);
      if (toolId === 'defib') {
        sound.playDefibShock();
        bed.rhythm = 'normal';
        bed.hr = 94;
      } else {
        sound.playClick();
      }
      if (toolId === 'o2') bed.spo2 = 98;
      else {
        bed.rhythm = 'normal';
        bed.hr = 88;
        bed.bpSys = 114;
        bed.bpDia = 70;
      }
      bed.quote = '“好多了……喘上气了……”';

      // Check if ALL needs on this bed are complete!
      const allDone = bed.needs.every((n) => bed.doneNeeds.has(n));
      if (allDone) {
        savedCount += 1;
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        const pts = 150 * combo;
        score += pts;
        const best = getEndlessBest();
        if (score > best) {
          try { localStorage.setItem(ENDLESS_HIGH_KEY, String(score)); } catch {}
        }
        sound.playStabilized();
        onNotice?.(`🏆 ${activeBedIdx + 1} 号床抢救成功！连击 ×${combo} · +${pts} 分！`, 'ok');
        beds[activeBedIdx] = null;
        // Auto-focus other bed if occupied!
        const other = activeBedIdx === 0 ? 1 : 0;
        if (beds[other]) activeBedIdx = other;
        else spawnPatient(activeBedIdx);
      }
      render();
    } else {
      // Wrong drug for this bed -> penalty!
      bed.remaining = Math.max(1.5, bed.remaining - 4);
      bed.spo2 = Math.max(66, bed.spo2 - 4);
      combo = 0;
      bed.quote = '“不对……更难受了……！”（用药不对症，-4s！）';
      sound.playPenalty();
      onNotice?.(`⚠️ 用药不对症！${activeBedIdx + 1} 号床病情恶化（-4s，连击清零）！`, 'danger');
      render();
    }
  }

  function render() {
    if (gameOver) {
      const best = getEndlessBest();
      rootEl.innerHTML = `
        <div class="cinema-shell" style="background-image:url('assets/scenes/er.jpg')">
          <header class="cinema-header">
            <div class="header-left">
              <span class="night-badge">SHIFT OVER · 夜班结束</span>
              <span class="case-heading">无尽双床急诊夜班 · 战绩结算</span>
            </div>
          </header>
          <div class="ending-stage">
            <div class="ending-card">
              <div style="font-family:var(--font-mono);color:var(--amber);letter-spacing:0.2em;margin-bottom:8px;">ENDLESS ER REPORT</div>
              <h1 style="margin:0 0 18px;font-family:var(--font-serif);font-size:2.3rem;color:#fff8ea;">今夜累计抢救 ${savedCount} 位危重患者</h1>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:26px;">
                <div class="vital-box bp"><span>本局总分</span><strong>${score}</strong></div>
                <div class="vital-box hr"><span>最高连击</span><strong>×${maxCombo}</strong></div>
                <div class="vital-box spo2"><span>历史最高纪录</span><strong>${best}</strong></div>
              </div>
              <div style="display:flex;justify-content:center;gap:14px;">
                <button class="btn-cinema-primary" id="endless-retry">再来一班夜班挑战 →</button>
                <button class="btn-cinema-ghost" id="endless-home">返回标题画面</button>
              </div>
            </div>
          </div>
        </div>
      `;
      rootEl.querySelector('#endless-retry')?.addEventListener('click', () => {
        cleanup();
        mountEndlessShift(rootEl, { onQuitTitle, onNotice });
      });
      rootEl.querySelector('#endless-home')?.addEventListener('click', () => { cleanup(); onQuitTitle?.(); });
      return;
    }

    rootEl.innerHTML = `
      <div class="cinema-shell rescue-shell" style="background-image:url('assets/scenes/er.jpg')">
        <header class="cinema-header">
          <div class="header-left">
            <span class="night-badge">🚨 无尽双床夜班</span>
            <span class="case-heading">已救治 ${savedCount} 人 · 连击 ×${combo} · 总分 ${score}</span>
          </div>
          <div class="header-right">
            <div class="trust-meter">
              <span>抢救防线</span>
              <div class="trust-pips">
                ${Array.from({ length: 3 }, (_, i) => `<span class="trust-pip ${i < shields ? (shields === 1 ? 'warn' : 'on') : ''}"></span>`).join('')}
              </div>
            </div>
            <span style="font-family:var(--font-mono);font-size:0.76rem;color:#ffd982;">最高 ${getEndlessBest()}</span>
            <button class="hud-mini-btn" id="endless-quit">结束值班</button>
          </div>
        </header>

        <div class="endless-layout">
          <!-- TWO SIMULTANEOUS LIVE-ECG BEDS -->
          <div class="dual-beds-grid">
            ${[0, 1].map((idx) => {
              const b = beds[idx];
              const isFocus = activeBedIdx === idx;
              if (!b) {
                return `
                  <div class="bed-card empty ${isFocus ? 'is-focus' : ''}" data-select-bed="${idx}">
                    <div class="bed-top">
                      <strong>${idx + 1} 号抢救床 [快捷键 ${idx + 1}]</strong>
                      <span class="bed-pill ok">待命清空</span>
                    </div>
                    <div style="margin:auto;text-align:center;color:#7fa0b5;font-size:0.9rem;">
                      🚑 救护车正在赶来……专心处理另一张危重病床！
                    </div>
                  </div>
                `;
              }
              return `
                <div class="bed-card ${isFocus ? 'is-focus' : ''} ${b.remaining < 10 ? 'is-critical' : ''}" data-select-bed="${idx}">
                  <div class="bed-top">
                    <div>
                      <strong>${idx + 1} 号床 · ${b.name}</strong>
                      <span style="font-size:0.74rem;color:#9eb9ca;margin-left:6px;">${b.patientName}</span>
                    </div>
                    <span class="bed-timer" id="bed-timer-${idx}">${Math.ceil(b.remaining)}s</span>
                  </div>

                  <div class="bed-mid">
                    <img src="${b.portrait}" alt="${b.patientName}" class="bed-mini-sprite" />
                    <div class="bed-monitor-col">
                      <canvas id="bed-ecg-${idx}" class="bed-ecg-canvas" width="290" height="58"></canvas>
                      <div class="bed-vitals-row">
                        <span>HR <strong>${b.rhythm === 'vf' ? 'VF!!' : b.hr}</strong></span>
                        <span>BP <strong>${b.bpSys}/${b.bpDia}</strong></span>
                        <span>SpO2 <strong>${Math.round(b.spo2)}%</strong></span>
                        <span>进度 <strong>${b.doneNeeds.size}/${b.needs.length}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div class="bed-clue">${b.clue}</div>
                  <div class="bed-quote">${b.quote}</div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Shared Bottom Tactile Emergency Equipment Deck (Acts on Focused Bed!) -->
          <div class="endless-deck-wrap">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong style="font-family:var(--font-serif);color:var(--amber-bright);">
                当前操作目标：👉 ${activeBedIdx + 1} 号抢救床（点击上方病床或按键盘 [1] / [2] 秒切床位！）
              </strong>
              <span style="font-size:0.78rem;color:#9eb9ca;">看清当前床位主诉与波形，迅速给药或 CPR 续命</span>
            </div>
            <div class="tool-tray" style="grid-template-columns:repeat(4,1fr);">
              ${ENDLESS_TOOLS.map((t) => `
                <button class="equip-btn" data-endless-tool="${t.id}">
                  <strong>${t.name}</strong>
                  <span class="equip-tag">${t.tag}</span>
                  <small>${t.desc}</small>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    rootEl.querySelector('#endless-quit')?.addEventListener('click', () => { cleanup(); onQuitTitle?.(); });
    rootEl.querySelectorAll('[data-select-bed]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.selectBed);
        if (activeBedIdx !== idx) {
          activeBedIdx = idx;
          sound.playClick();
          render();
        }
      });
    });
    rootEl.querySelectorAll('[data-endless-tool]').forEach((btn) => {
      btn.addEventListener('click', () => handleBedAction(btn.dataset.endlessTool));
    });
  }

  function sampleWave(phase, rhythm) {
    if (rhythm === 'vf') return Math.sin(phase * 11.3) * 0.55 + Math.cos(phase * 19.7) * 0.35;
    const p = phase % 1;
    if (p >= 0.28 && p < 0.33) return 0.94;
    if (p >= 0.33 && p < 0.37) return -0.32;
    if (p >= 0.48 && p < 0.62) return Math.sin(((p - 0.48) / 0.14) * Math.PI) * 0.25;
    return 0;
  }

  function tick(now) {
    if (gameOver) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    // Spawn second bed periodically so BOTH beds stay intense!
    const emptyIdx = beds.findIndex((b) => b === null);
    if (emptyIdx !== -1) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnPatient(emptyIdx);
        spawnTimer = Math.max(3.2, 6.2 - savedCount * 0.25);
        render();
      }
    }

    // Countdown active beds
    let needRerender = false;
    for (let i = 0; i < 2; i++) {
      const b = beds[i];
      if (!b) continue;
      b.remaining -= dt;
      const tEl = rootEl.querySelector(`#bed-timer-${i}`);
      if (tEl) tEl.textContent = `${Math.max(0, Math.ceil(b.remaining))}s`;

      // Draw ECG
      const cnv = rootEl.querySelector(`#bed-ecg-${i}`);
      if (cnv) {
        const g = cnv.getContext('2d');
        ecgPhase[i] += dt * (b.rhythm === 'vf' ? 1.8 : b.hr / 60);
        ecgHist[i].push(sampleWave(ecgPhase[i], b.rhythm));
        if (ecgHist[i].length > 100) ecgHist[i].shift();
        g.fillStyle = '#040c10';
        g.fillRect(0, 0, cnv.width, cnv.height);
        const col = b.rhythm === 'vf' ? '#ff595e' : (b.rhythm === 'brady' ? '#ffd166' : '#2fe68b');
        g.strokeStyle = col;
        g.lineWidth = 2;
        g.beginPath();
        const stepX = cnv.width / 99;
        for (let k = 0; k < ecgHist[i].length; k++) {
          const py = cnv.height * 0.6 - ecgHist[i][k] * (cnv.height * 0.42);
          if (k === 0) g.moveTo(0, py);
          else g.lineTo(k * stepX, py);
        }
        g.stroke();
      }

      if (b.remaining <= 0) {
        shields -= 1;
        combo = 0;
        beds[i] = null;
        sound.playEcgBeep(68, true);
        onNotice?.(`💔 ${i + 1} 号床抢救超时！医院防线 -1（剩余 ${shields} 盾）`, 'danger');
        if (shields <= 0) {
          gameOver = true;
          render();
          return;
        }
        needRerender = true;
      }
    }
    if (needRerender) render();

    // Subtle ECG beep for active bed
    const focusBed = beds[activeBedIdx];
    if (focusBed) {
      beatAccum += dt;
      if (beatAccum >= 60 / Math.max(45, focusBed.hr)) {
        beatAccum = 0;
        sound.playEcgBeep(focusBed.spo2, focusBed.rhythm === 'vf');
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  spawnPatient(0);
  render();
  rafId = requestAnimationFrame(tick);
  return cleanup;
}
