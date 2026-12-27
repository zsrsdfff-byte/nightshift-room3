// Night Shift: Room 3 — Main Cinema Thriller Controller
// Flow: Title Screen -> Intro Handover -> Investigation (Press + Manila Folder + Confront Slash!)
//       -> Live 60FPS ECG Crisis Rescue -> Moral Choice Rubber Stamp -> Next Night / 3 Cinema Endings!

import { NIGHT_CASES, buildDeskEcho, evaluateEnding } from './cases.js';
import { mountRescueStage } from './rescue.js';
import { mountEndlessShift, getEndlessBest } from './endless.js';
import { sound } from './audio.js';

const SAVE_KEY = 'nightshift_room3_save_v1';

const appEl = document.getElementById('app');
const cutinEl = document.getElementById('cutin-layer');
const noticeEl = document.getElementById('notice-layer');

let state = loadSave();
let rescueCleanup = null;

function defaultState() {
  return {
    unlockedNight: 0,
    truthScore: 0,
    perfectRescues: 0,
    choices: {},
    nightRecords: {}
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
  } catch {
    return defaultState();
  }
}

function persistSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
}

function showNotice(msg, kind = 'info') {
  const pill = document.createElement('div');
  pill.className = `notice-pill ${kind}`;
  pill.textContent = msg;
  noticeEl.innerHTML = '';
  noticeEl.appendChild(pill);
  setTimeout(() => {
    if (pill.parentNode) pill.remove();
  }, 3600);
}

function playSlashCutin(text, duration = 1250) {
  return new Promise((resolve) => {
    sound.playConfrontSlash();
    cutinEl.innerHTML = `
      <div class="cutin-ribbon">
        <span>CONTRADICTION EXPOSED · 逻辑戳穿</span>
        <strong>「${text}」</strong>
      </div>
    `;
    cutinEl.hidden = false;
    appEl.classList.add('screen-shake');
    setTimeout(() => {
      appEl.classList.remove('screen-shake');
    }, 360);
    setTimeout(() => {
      cutinEl.hidden = true;
      cutinEl.innerHTML = '';
      resolve();
    }, duration);
  });
}

/* ==========================================================================
   Ambient Raindrop Canvas (Always Gentle Midnight Cinema Vibe)
   ========================================================================== */
function startRainCanvas() {
  const cnv = document.getElementById('rain-canvas');
  if (!cnv) return;
  const ctx = cnv.getContext('2d');
  let w = 0, h = 0;
  const drops = Array.from({ length: 85 }, () => ({
    x: Math.random() * 1600,
    y: Math.random() * 900,
    len: 12 + Math.random() * 18,
    spd: 5 + Math.random() * 5
  }));

  function resize() {
    w = cnv.width = window.innerWidth;
    h = cnv.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(182, 218, 240, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const d of drops) {
      d.x -= 1.1;
      d.y += d.spd;
      if (d.y > h) { d.y = -20; d.x = Math.random() * (w + 140); }
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 2.2, d.y + d.len);
    }
    ctx.stroke();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ==========================================================================
   Screen 1: Atmospheric Title Screen
   ========================================================================== */
let titleEcgRaf = null;
function renderTitleScreen() {
  if (rescueCleanup) { rescueCleanup(); rescueCleanup = null; }
  if (titleEcgRaf) { cancelAnimationFrame(titleEcgRaf); titleEcgRaf = null; }

  appEl.innerHTML = `
    <div class="title-screen">
      <div class="title-top-meta">
        <span>CITY GENERAL HOSPITAL · ER ROOM 03</span>
        <button class="hud-mini-btn" id="btn-rain-toggle">${sound.rainOn ? '🌧️ 雨声环境音: 开' : '🌧️ 开启雨夜环境音'}</button>
      </div>

      <div class="title-hero">
        <div class="title-kicker">MIDNIGHT MEDICAL THRILLER · 临床侦探 × 实时抢救</div>
        <h1 class="title-main">深夜值班：三号诊室</h1>
        <p class="title-sub-en">NIGHT SHIFT : ROOM 3</p>
        <canvas class="title-ecg-strip" id="title-ecg" width="520" height="46"></canvas>
        <p class="title-lead">
          凌晨零点的暴雨夜，推开三号诊室门的每一个病人，都在隐瞒着足以致命的真相。<br/>
          追问口供、翻查病历与随身物证、拍桌戳穿谎言——并在监护仪拉响警报的黄金 40 秒内，亲手把他们从死神手里抢回来。
        </p>
        <div class="title-actions">
          <button class="btn-cinema-primary" id="btn-start-night">开始今夜值班 →</button>
          <button class="btn-cinema-ghost" style="border-color:rgba(230,57,70,0.72);color:#ffaaaa;" id="btn-start-endless">
            🚨 无尽双床夜班${getEndlessBest() > 0 ? ` (最高 ${getEndlessBest()})` : ''}
          </button>
          <button class="btn-cinema-ghost" id="btn-reset-run">重置进度重玩</button>
        </div>
      </div>

      <div class="chapter-strip">
        ${NIGHT_CASES.map((c, idx) => `
          <button class="chapter-chip" data-jump-night="${idx}">
            <small>${c.nightLabel}</small>
            <strong>${c.title}</strong>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  // Animate subtle green heartbeat across the title screen!
  const cnv = document.getElementById('title-ecg');
  if (cnv) {
    const g = cnv.getContext('2d');
    let t = 0;
    const drawTitleEcg = () => {
      t += 0.018;
      g.clearRect(0, 0, cnv.width, cnv.height);
      g.strokeStyle = 'rgba(47, 230, 139, 0.85)';
      g.lineWidth = 2;
      g.shadowBlur = 10;
      g.shadowColor = '#2fe68b';
      g.beginPath();
      for (let x = 0; x < cnv.width; x += 2) {
        const p = ((x / 170) - t) % 1;
        const pos = p < 0 ? p + 1 : p;
        let y = 26;
        if (pos > 0.44 && pos < 0.47) y = 32;
        else if (pos >= 0.47 && pos < 0.50) y = 5;
        else if (pos >= 0.50 && pos < 0.53) y = 40;
        else if (pos >= 0.62 && pos < 0.72) y = 26 - Math.sin(((pos - 0.62) / 0.1) * Math.PI) * 7;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      g.shadowBlur = 0;
      titleEcgRaf = requestAnimationFrame(drawTitleEcg);
    };
    titleEcgRaf = requestAnimationFrame(drawTitleEcg);
  }

  document.getElementById('btn-rain-toggle').addEventListener('click', () => {
    const on = sound.toggleRain();
    sound.playClick();
    document.getElementById('btn-rain-toggle').textContent = on ? '🌧️ 雨声环境音: 开' : '🌧️ 开启雨夜环境音';
  });

  document.getElementById('btn-start-night').addEventListener('click', () => {
    sound.unlock();
    sound.toggleRain(true);
    sound.playClick();
    if (titleEcgRaf) { cancelAnimationFrame(titleEcgRaf); titleEcgRaf = null; }
    startNight(Math.min(state.unlockedNight, NIGHT_CASES.length - 1));
  });

  document.getElementById('btn-start-endless').addEventListener('click', () => {
    sound.unlock();
    sound.toggleRain(true);
    sound.playClick();
    if (titleEcgRaf) { cancelAnimationFrame(titleEcgRaf); titleEcgRaf = null; }
    rescueCleanup = mountEndlessShift(appEl, { onQuitTitle: renderTitleScreen, onNotice: showNotice });
  });

  document.getElementById('btn-reset-run').addEventListener('click', () => {
    sound.playClick();
    state = defaultState();
    persistSave();
    showNotice('已重置全部三夜进度，可从第一夜重新开启！', 'ok');
  });

  document.querySelectorAll('[data-jump-night]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.unlock();
      sound.toggleRain(true);
      sound.playClick();
      if (titleEcgRaf) { cancelAnimationFrame(titleEcgRaf); titleEcgRaf = null; }
      startNight(Number(btn.dataset.jumpNight));
    });
  });
}

/* ==========================================================================
   Screen 2: Night Case Intro -> Investigation Desk -> Live Rescue -> Moral Stamp
   ========================================================================== */
function startNight(nightIdx, skipEcho = false) {
  const c = NIGHT_CASES[nightIdx];
  if (!c) {
    renderEndingScreen();
    return;
  }

  // Phase 2: Before Night 2 & Night 3, show Cross-Night Desk Echo (Handwritten Letter + QC Report!)
  if (!skipEcho && nightIdx > 0) {
    const prevId = NIGHT_CASES[nightIdx - 1].id;
    const echo = buildDeskEcho(prevId, state);
    if (echo) {
      renderDeskEchoScreen(nightIdx, echo);
      return;
    }
  }

  let introStep = 0;

  function renderIntro() {
    const beat = c.introBeats[introStep];
    appEl.innerHTML = `
      <div class="cinema-shell" style="background-image:url('${c.backdrop}')">
        <header class="cinema-header">
          <div class="header-left">
            <span class="night-badge">${c.nightLabel}</span>
            <span class="case-heading">${c.title}</span>
          </div>
          <div class="header-right">
            <button class="hud-mini-btn" id="intro-mute">${sound.muted ? '🔇 静音' : '🔊 声景: 开'}</button>
            <button class="hud-mini-btn" id="intro-title">返回标题</button>
          </div>
        </header>

        <div class="intro-stage">
          <div class="intro-portrait-center">
            <img src="${beat.portrait}" alt="${beat.speaker}" class="actor-sprite emotion-${beat.emotion || 'normal'}" />
          </div>
          <div class="film-dialogue-box">
            <div class="film-speaker">${beat.speaker}</div>
            <p class="film-text">${beat.text}</p>
            <div class="film-footer">
              <span>${c.subtitle}</span>
              <button class="btn-cinema-primary" style="padding:10px 24px;font-size:0.94rem;" id="intro-next">
                ${introStep < c.introBeats.length - 1 ? '继续听取交班 →' : '打开三号诊室病历开始侦查 →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('intro-mute').addEventListener('click', () => {
      sound.setMuted(!sound.muted);
      renderIntro();
    });
    document.getElementById('intro-title').addEventListener('click', () => { sound.playClick(); renderTitleScreen(); });
    document.getElementById('intro-next').addEventListener('click', () => {
      sound.playPaperFlip();
      if (introStep < c.introBeats.length - 1) {
        introStep += 1;
        renderIntro();
      } else {
        runInvestigation(nightIdx);
      }
    });
  }

  renderIntro();
}

function renderDeskEchoScreen(nightIdx, echo) {
  sound.playPaperFlip();
  const c = NIGHT_CASES[nightIdx];
  appEl.innerHTML = `
    <div class="cinema-shell" style="background-image:url('${c.backdrop}')">
      <header class="cinema-header">
        <div class="header-left">
          <span class="night-badge">📬 跨夜因果回响</span>
          <span class="case-heading">${echo.heading}</span>
        </div>
        <div class="header-right">
          <button class="hud-mini-btn" id="echo-title">返回标题</button>
        </div>
      </header>

      <div class="echo-stage">
        <div class="echo-panel">
          <div class="echo-letter-paper">
            <div class="echo-letter-head">
              <strong>${echo.letter.sender}</strong>
              <span class="echo-letter-stamp">${echo.letter.stamp}</span>
            </div>
            <p class="echo-letter-body">${echo.letter.text}</p>
          </div>

          <div class="echo-qc-strip">
            <strong>📋 急诊科质控复盘</strong>
            <p>${echo.qc}</p>
          </div>

          <div style="display:flex;justify-content:flex-end;margin-top:8px;">
            <button class="btn-cinema-primary" id="echo-continue">收好便条 · 开启 ${c.nightLabel}《${c.title}》→</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('echo-title').addEventListener('click', () => { sound.playClick(); renderTitleScreen(); });
  document.getElementById('echo-continue').addEventListener('click', () => {
    sound.playPaperFlip();
    startNight(nightIdx, true);
  });
}

function runInvestigation(nightIdx) {
  const c = NIGHT_CASES[nightIdx];
  let stmtIdx = 0;
  let folderTab = 'labs'; // labs | items | rules
  let selectedEvidenceId = null;
  let trust = 5;
  let consultTime = 40; // 40-minute clinical consultation budget!
  let orderedLabIds = new Set();
  let extraLabResults = [];
  let unnecessaryOrders = 0;
  let stageBroken = 0; // Needs stage 1 & stage 2 broken to trigger rescue climax!
  let pressedIds = new Set();
  let brokenStmtIds = new Set();
  let unlockedEvidence = new Set(c.evidence.filter((e) => e.unlocked).map((e) => e.id));
  let actorEmotion = 'guarded';
  let actorMoodLabel = '神情戒备 · 似乎有所隐瞒';
  let activeConfrontBeat = null;
  let activeExamTool = null; // null | 'stethoscope' | 'penlight'
  let doneExams = new Set();
  let lastExamReport = null;
  let peeledEvidence = new Set();
  let penlightFlash = false;

  function renderDesk() {
    const stmt = c.statements[stmtIdx];
    const isPressed = pressedIds.has(stmt.id);
    const armedEv = c.evidence.find((e) => e.id === selectedEvidenceId);
    const visibleEvidence = c.evidence.filter((e) => unlockedEvidence.has(e.id) && e.tab === folderTab);

    appEl.innerHTML = `
      <div class="cinema-shell" id="desk-shell" style="background-image:url('${c.backdrop}')">
        <header class="cinema-header">
          <div class="header-left">
            <span class="night-badge">${c.nightLabel}</span>
            <span class="case-heading">${c.title} · 临床侦查 (${stageBroken}/2 破绽)</span>
          </div>
          <div class="header-right">
            <span class="consult-clock-pill ${consultTime <= 10 ? 'danger' : ''}">⏱ 诊室时间 ${consultTime}m</span>
            <div class="trust-meter">
              <span>患者信任 / 冷静值</span>
              <div class="trust-pips">
                ${Array.from({ length: 5 }, (_, i) => `<span class="trust-pip ${i < trust ? (trust <= 2 ? 'warn' : 'on') : ''}"></span>`).join('')}
              </div>
            </div>
            <button class="hud-mini-btn" id="desk-mute">${sound.muted ? '🔇' : '🔊'}</button>
            <button class="hud-mini-btn" id="desk-title">标题</button>
          </div>
        </header>

        <div class="desk-split">
          <!-- LEFT: Living Character Stage + Hands-On Physical Exam Tools + Testimony Deck -->
          <div class="stage-col">
            <div class="stage-actor-wrap">
              <div class="emotion-tag ${actorEmotion === 'nervous' || actorEmotion === 'pale' ? 'sweat' : actorEmotion === 'shock' || actorEmotion === 'collapse' ? 'danger' : ''}">
                ${actorMoodLabel}
              </div>

              <!-- Hands-On Clinical Exam Tool Bar (Stethoscope + Penlight!) -->
              ${!activeConfrontBeat && c.physicalExam ? `
                <div class="exam-dock">
                  <button class="exam-tool-btn ${activeExamTool === 'stethoscope' ? 'active' : ''} ${doneExams.has('stethoscope') ? 'done' : ''}" id="tool-exam-steth" title="拿起听诊器点击患者胸口听诊">
                    🩺 听诊器${doneExams.has('stethoscope') ? ' ✓' : ''}
                  </button>
                  <button class="exam-tool-btn ${activeExamTool === 'penlight' ? 'active' : ''} ${doneExams.has('penlight') ? 'done' : ''}" id="tool-exam-light" title="拿起瞳孔手电筒照射患者眼睑/口唇">
                    🔦 手电筒${doneExams.has('penlight') ? ' ✓' : ''}
                  </button>
                </div>
              ` : ''}

              ${penlightFlash ? '<div class="penlight-beam"></div>' : ''}

              <img src="${c.portrait}" alt="${c.speakerName}" class="actor-sprite emotion-${actorEmotion}" />

              <!-- Interactive Portrait Body Hotspots when an Exam Tool is Active! -->
              ${activeExamTool === 'penlight' ? `
                <button class="exam-hotspot hotspot-face" id="btn-do-penlight">
                  🔦 点击检查：${c.physicalExam.penlight.zoneLabel}
                </button>
              ` : activeExamTool === 'stethoscope' ? `
                <button class="exam-hotspot hotspot-chest" id="btn-do-steth">
                  🩺 点击听诊：${c.physicalExam.stethoscope.zoneLabel}
                </button>
              ` : ''}

              ${lastExamReport ? `
                <div class="exam-finding-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                    <strong style="color:#ffd982;">${lastExamReport.findingTitle}</strong>
                    <button style="border:none;background:transparent;color:#9cb8c9;cursor:pointer;font-weight:800;" id="btn-close-exam">✕</button>
                  </div>
                  <div style="font-size:0.82rem;color:#e4f0f7;line-height:1.5;">${lastExamReport.findingText}</div>
                  <div style="font-size:0.78rem;color:#9ce6ff;margin-top:4px;">${lastExamReport.patientReply}</div>
                </div>
              ` : ''}
            </div>

            ${activeConfrontBeat ? `
              <div class="testimony-deck" style="border-color:var(--crimson);">
                <div class="testimony-top" style="background:rgba(116,18,26,0.92);">
                  <strong style="color:#fff4f4;font-family:var(--font-serif);">${activeConfrontBeat.speaker}</strong>
                  <span style="font-family:var(--font-mono);font-size:0.74rem;color:#ffd982;">破绽戳穿！</span>
                </div>
                <div class="testimony-body">
                  <p class="testimony-quote">${activeConfrontBeat.text}</p>
                </div>
                <div class="testimony-actions" style="justify-content:flex-end;">
                  <button class="btn-cinema-primary" style="padding:9px 22px;font-size:0.92rem;" id="btn-confront-next">
                    ${activeConfrontBeat.nextLabel}
                  </button>
                </div>
              </div>
            ` : `
              <div class="testimony-deck">
                <div class="testimony-top">
                  <div>
                    <strong style="font-family:var(--font-serif);color:var(--amber-bright);">${c.speakerName}</strong>
                    <span style="font-size:0.76rem;color:#99b3c4;margin-left:8px;">${c.speakerRole}</span>
                  </div>
                  <div class="stmt-dots">
                    ${c.statements.map((s, idx) => `
                      <button class="stmt-dot ${idx === stmtIdx ? 'active' : ''} ${brokenStmtIds.has(s.id) ? 'broken' : ''}" data-stmt-idx="${idx}">
                        证言 ${idx + 1}${brokenStmtIds.has(s.id) ? ' ✓' : ''}
                      </button>
                    `).join('')}
                  </div>
                </div>

                <div class="testimony-body">
                  <p class="testimony-quote">${stmt.text}</p>
                  ${isPressed ? `<div class="press-reveal"><strong>🔍 追问破绽：</strong>${stmt.pressReply}</div>` : ''}
                </div>

                <div class="testimony-actions">
                  <div class="nav-arrows">
                    <button class="tactile-btn" id="btn-prev-stmt" ${stmtIdx === 0 ? 'disabled' : ''}>◀ 上一句</button>
                    <button class="tactile-btn" id="btn-next-stmt" ${stmtIdx === c.statements.length - 1 ? 'disabled' : ''}>下一句 ▶</button>
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button class="tactile-btn press-btn" id="btn-press">🔍 追问细节</button>
                    <button class="tactile-btn confront-btn ${armedEv ? 'armed' : ''}" id="btn-confront">
                      ⚡ ${armedEv ? `用「${armedEv.title.slice(0, 10)}…」指证！` : '先在右侧选物证再指证'}
                    </button>
                  </div>
                </div>
              </div>
            `}
          </div>

          <!-- RIGHT: Physical Steel-Clip Manila Medical Folder -->
          <div class="folder-col">
            <div class="folder-clip-bar">
              <div class="folder-steel-clip"></div>
              <span class="folder-title">CASE FILE · 三号诊室实体病历夹</span>
              <span class="folder-sub">点击物证即可举起指证</span>
            </div>

            <div class="folder-tabs">
              <button class="folder-tab ${folderTab === 'labs' ? 'active' : ''}" data-ftab="labs">🩸 检验与影像</button>
              <button class="folder-tab ${folderTab === 'items' ? 'active' : ''}" data-ftab="items">📦 随身物证</button>
              <button class="folder-tab ${folderTab === 'rules' ? 'active' : ''}" data-ftab="rules">📕 值班红皮卡</button>
            </div>

            <div class="folder-body">
              ${armedEv ? `
                <div class="armed-banner">
                  <span>🔴 已红笔圈选物证：${armedEv.title}</span>
                  <button style="border:none;background:transparent;color:#8f1620;font-weight:900;cursor:pointer;" id="btn-unarm">取消</button>
                </div>
              ` : ''}

              ${folderTab === 'rules' ? `
                ${c.ruleHints.map((r) => `
                  <div class="rule-card">
                    <small>${r.code}</small>
                    <p>${r.text}</p>
                  </div>
                `).join('')}
              ` : `
                ${visibleEvidence.map((ev) => {
                  const isConcealed = ev.peelable && !peeledEvidence.has(ev.id);
                  return `
                    <div class="evidence-sheet ${selectedEvidenceId === ev.id ? 'selected' : ''}" data-ev-id="${ev.id}" role="button" tabindex="0">
                      <div class="ev-head">
                        <strong>${ev.title}</strong>
                        <span class="ev-badge">${isConcealed ? '⚠️ 表面被遮挡' : ev.badge}</span>
                      </div>
                      <p class="ev-summary">${isConcealed ? ev.concealedSummary : ev.summary}</p>
                      ${isConcealed ? `
                        <button class="peel-cover-btn" data-peel-id="${ev.id}">${ev.peelBtnLabel}</button>
                      ` : `<p class="ev-detail">${ev.detail}</p>`}
                    </div>
                  `;
                }).join('')}

                ${folderTab === 'labs' && extraLabResults.length > 0 ? extraLabResults.map((r) => `
                  <div class="rule-card" style="border-left-color:#5b7485;background:#f7f4ec;">
                    <small style="color:#486070;">辅助回报 · ${r.name}</small>
                    <p>${r.text}</p>
                  </div>
                `).join('') : ''}

                ${folderTab === 'labs' && Array.isArray(c.labOrders) ? `
                  <div class="order-box">
                    <div class="order-box-head">
                      <strong>🧪 开具急诊检验申请单（每项耗时 10 分钟）</strong>
                      <span>精准开单拿 S 级评价</span>
                    </div>
                    <div class="order-btn-list">
                      ${c.labOrders.map((ord) => {
                        const done = orderedLabIds.has(ord.id);
                        return `
                          <button class="order-btn ${done ? 'done' : ''}" data-order-id="${ord.id}" ${done ? 'disabled' : ''}>
                            <span>${ord.name}</span>
                            <small>${done ? '✓ 已出报告' : `-${ord.costMin}m`}</small>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                ` : ''}
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('desk-mute').addEventListener('click', () => { sound.setMuted(!sound.muted); renderDesk(); });
    document.getElementById('desk-title').addEventListener('click', () => { sound.playClick(); renderTitleScreen(); });

    document.querySelectorAll('[data-ftab]').forEach((b) => {
      b.addEventListener('click', () => {
        sound.playPaperFlip();
        folderTab = b.dataset.ftab;
        renderDesk();
      });
    });

    document.getElementById('btn-unarm')?.addEventListener('click', () => {
      sound.playClick();
      selectedEvidenceId = null;
      renderDesk();
    });

    // Hands-On Physical Exam Tools
    document.getElementById('tool-exam-steth')?.addEventListener('click', () => {
      sound.playClick();
      activeExamTool = activeExamTool === 'stethoscope' ? null : 'stethoscope';
      renderDesk();
    });
    document.getElementById('tool-exam-light')?.addEventListener('click', () => {
      sound.playPenlightClick();
      activeExamTool = activeExamTool === 'penlight' ? null : 'penlight';
      renderDesk();
    });
    document.getElementById('btn-do-steth')?.addEventListener('click', () => {
      const ex = c.physicalExam.stethoscope;
      sound.playAuscultation(ex.audio);
      doneExams.add('stethoscope');
      activeExamTool = null;
      lastExamReport = ex;
      actorEmotion = ex.patientEmotion || 'nervous';
      actorMoodLabel = ex.findingTitle;
      showNotice(`🩺 ${ex.findingTitle}`, 'ok');
      renderDesk();
    });
    document.getElementById('btn-do-penlight')?.addEventListener('click', () => {
      const ex = c.physicalExam.penlight;
      sound.playPenlightClick();
      doneExams.add('penlight');
      activeExamTool = null;
      penlightFlash = true;
      lastExamReport = ex;
      actorEmotion = ex.patientEmotion || 'pale';
      actorMoodLabel = ex.findingTitle;
      showNotice(`🔦 ${ex.findingTitle}`, 'ok');
      renderDesk();
      setTimeout(() => { penlightFlash = false; renderDesk(); }, 650);
    });
    document.getElementById('btn-close-exam')?.addEventListener('click', () => {
      sound.playClick();
      lastExamReport = null;
      renderDesk();
    });

    // Peel Concealed Sticker / Post-It on Evidence Sheet!
    document.querySelectorAll('[data-peel-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.peelId;
        sound.playStickerPeel();
        peeledEvidence.add(id);
        selectedEvidenceId = id;
        showNotice('🔍 撕开遮挡物——藏在下面的致命真相彻底曝光！已自动举起此物证！', 'ok');
        renderDesk();
      });
    });

    // Autonomous Lab / Imaging Order Slip (Time Budget Strategy!)
    document.querySelectorAll('[data-order-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = (c.labOrders || []).find((o) => o.id === btn.dataset.orderId);
        if (!ord || orderedLabIds.has(ord.id)) return;
        sound.playStamp();
        orderedLabIds.add(ord.id);
        consultTime = Math.max(0, consultTime - ord.costMin);

        if (ord.isKey && ord.unlocksEvidenceId) {
          unlockedEvidence.add(ord.unlocksEvidenceId);
          selectedEvidenceId = ord.unlocksEvidenceId;
          showNotice(`🧪 ${ord.resultSummary}`, 'ok');
        } else {
          unnecessaryOrders += 1;
          extraLabResults.push({ name: ord.name, text: ord.resultSummary });
          showNotice(`📋 ${ord.resultSummary}`, 'info');
        }

        if (consultTime <= 0 && stageBroken < 2) {
          showNotice('⏱ 诊室耗时过久！患者在等待检查期间突然病情恶化休克（抢救黄金窗 -8 秒）！', 'danger');
          setTimeout(() => {
            launchLiveRescue(nightIdx, { timePenalty: 8, rank: 'B' });
          }, 1200);
          return;
        }
        renderDesk();
      });
    });

    document.querySelectorAll('[data-ev-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPaperFlip();
        selectedEvidenceId = selectedEvidenceId === btn.dataset.evId ? null : btn.dataset.evId;
        renderDesk();
      });
    });

    if (activeConfrontBeat) {
      document.getElementById('btn-confront-next')?.addEventListener('click', () => {
        sound.playClick();
        activeConfrontBeat.onNext();
      });
      return;
    }

    document.querySelectorAll('[data-stmt-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        sound.playClick();
        stmtIdx = Number(b.dataset.stmtIdx);
        renderDesk();
      });
    });

    document.getElementById('btn-prev-stmt')?.addEventListener('click', () => {
      if (stmtIdx > 0) { sound.playClick(); stmtIdx -= 1; renderDesk(); }
    });
    document.getElementById('btn-next-stmt')?.addEventListener('click', () => {
      if (stmtIdx < c.statements.length - 1) { sound.playClick(); stmtIdx += 1; renderDesk(); }
    });

    // PRESS (追问细节 — unlocks hidden testimony & evidence!)
    document.getElementById('btn-press')?.addEventListener('click', () => {
      sound.playClick();
      pressedIds.add(stmt.id);
      actorEmotion = stmt.pressEmotion || 'nervous';
      actorMoodLabel = '眼神闪躲 · 吐露了隐藏细节！';
      if (stmt.unlockEvidence && !unlockedEvidence.has(stmt.unlockEvidence)) {
        unlockedEvidence.add(stmt.unlockEvidence);
        const unlockedObj = c.evidence.find((e) => e.id === stmt.unlockEvidence);
        if (unlockedObj) folderTab = unlockedObj.tab;
        sound.playPaperFlip();
        showNotice(`🔎 ${stmt.unlockNotice}`, 'ok');
      }
      renderDesk();
    });

    // CONFRONT (拍桌指证矛盾!)
    document.getElementById('btn-confront')?.addEventListener('click', async () => {
      if (!selectedEvidenceId) {
        sound.playPenalty();
        showNotice('请先在右侧病历夹里点击选中一份矛盾的检验单或物证，再拍桌指证！', 'info');
        return;
      }
      const rule = stmt.contradiction;
      if (rule && !brokenStmtIds.has(stmt.id) && rule.evidenceId === selectedEvidenceId) {
        if (rule.requiresPeeled && !peeledEvidence.has(rule.evidenceId)) {
          sound.playPenalty();
          showNotice(`🔍 ${rule.unpeeledHint}`, 'info');
          return;
        }
        // BINGO! Dramatic slash cut-in!
        await playSlashCutin(rule.cutinText);
        brokenStmtIds.add(stmt.id);
        stageBroken += 1;
        selectedEvidenceId = null;
        actorEmotion = rule.npcEmotion || 'shock';
        actorMoodLabel = stageBroken >= 2 ? '心理防线彻底崩溃！' : '脸色剧变 · 谎言被当场拆穿！';

        activeConfrontBeat = {
          speaker: '你（三号诊室值班医生）',
          text: rule.rebuttalDoctor,
          nextLabel: '听对方反应 →',
          onNext: () => {
            activeConfrontBeat = {
              speaker: c.speakerName,
              text: rule.npcReaction,
              nextLabel: stageBroken >= 2 ? '🚨 病情突发恶化 — 立刻抢救！' : '继续深挖下一个破绽 →',
              onNext: () => {
                activeConfrontBeat = null;
                if (stageBroken >= 2) {
                  const rank = unnecessaryOrders === 0 ? 'S' : unnecessaryOrders === 1 ? 'A' : 'B';
                  launchLiveRescue(nightIdx, { timePenalty: 0, rank });
                } else {
                  // Advance automatically to next unbroken statement
                  const nextUnbroken = c.statements.findIndex((s) => !brokenStmtIds.has(s.id) && s.id !== stmt.id);
                  if (nextUnbroken >= 0) stmtIdx = nextUnbroken;
                  renderDesk();
                }
              }
            };
            renderDesk();
          }
        };
        renderDesk();
      } else {
        // Wrong confrontation -> loses 1 Trust Pip + screen shake!
        trust -= 1;
        sound.playPenalty();
        const shell = document.getElementById('desk-shell');
        shell?.classList.remove('screen-shake');
        void shell?.offsetWidth;
        shell?.classList.add('screen-shake');
        if (trust <= 0) {
          showNotice('患者彻底失去信任拒绝配合……重新整理思路再查一遍本夜卷宗！', 'danger');
          setTimeout(() => runInvestigation(nightIdx), 1500);
          return;
        }
        showNotice('这份物证和当前这句证言没有直接矛盾（信任值 -1）！换一句台词或先点【追问细节】挖线索。', 'danger');
        renderDesk();
      }
    });
  }

  renderDesk();
}

function launchLiveRescue(nightIdx, { timePenalty = 0, rank = 'A' } = {}) {
  const c = NIGHT_CASES[nightIdx];
  if (rescueCleanup) { rescueCleanup(); rescueCleanup = null; }
  rescueCleanup = mountRescueStage(appEl, c, {
    timePenalty,
    onNotice: showNotice,
    onQuitTitle: renderTitleScreen,
    onFail: () => {
      showNotice('黄金窗口超时！患者紧急转入 ICU 重症监护——立刻重试本次抢救！', 'danger');
      setTimeout(() => launchLiveRescue(nightIdx, { timePenalty: 0, rank }), 1600);
    },
    onComplete: ({ perfect, mistakes = 0 }) => {
      if (perfect) state.perfectRescues = (state.perfectRescues || 0) + 1;
      if (!state.nightRecords) state.nightRecords = {};
      state.nightRecords[c.id] = { rank, mistakes };
      persistSave();
      renderMoralChoice(nightIdx);
    }
  });
}

function renderMoralChoice(nightIdx) {
  const c = NIGHT_CASES[nightIdx];
  const mc = c.moralChoice;
  let chosenOption = null;

  function draw() {
    appEl.innerHTML = `
      <div class="cinema-shell" style="background-image:url('${c.backdrop}')">
        <header class="cinema-header">
          <div class="header-left">
            <span class="night-badge">${c.nightLabel} · 结案盖章</span>
            <span class="case-heading">${c.title}</span>
          </div>
          <div class="header-right">
            <button class="hud-mini-btn" id="moral-title">返回标题</button>
          </div>
        </header>

        <div class="moral-stage">
          <div class="moral-grid">
            <div style="display:flex;justify-content:center;">
              <img src="${mc.portrait}" alt="${mc.speaker}" class="actor-sprite emotion-pale" />
            </div>

            <div class="moral-card">
              <div class="film-speaker">${mc.speaker}</div>
              <p class="film-text" style="font-size:1.06rem;">${mc.prompt}</p>

              ${!chosenOption ? `
                <div class="moral-options">
                  ${mc.options.map((opt, i) => `
                    <button class="stamp-choice-btn" data-moral-idx="${i}">
                      <span class="rubber-stamp">${opt.stamp}</span>
                      <strong style="font-family:var(--font-serif);font-size:0.98rem;color:#fff7e3;">${opt.title}</strong>
                      <small style="font-size:0.82rem;line-height:1.55;color:#b2cada;">${opt.desc}</small>
                    </button>
                  `).join('')}
                </div>
              ` : `
                <div style="margin-top:20px;padding:18px 20px;background:rgba(20,34,48,0.88);border-left:4px solid var(--amber);border-radius:4px;">
                  <div class="rubber-stamp slammed">${chosenOption.stamp}</div>
                  <p style="margin:14px 0 18px;font-family:var(--font-serif);font-size:1rem;line-height:1.72;color:#f3f8fc;">
                    ${chosenOption.aftermath}
                  </p>
                  <button class="btn-cinema-primary" id="btn-next-night">
                    ${nightIdx < NIGHT_CASES.length - 1 ? `进入下一夜值班 (${NIGHT_CASES[nightIdx + 1].nightLabel}) →` : '迎来黎明 · 查看最终结局 →'}
                  </button>
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('moral-title').addEventListener('click', () => { sound.playClick(); renderTitleScreen(); });

    document.querySelectorAll('[data-moral-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const opt = mc.options[Number(btn.dataset.moralIdx)];
        sound.playStamp();
        chosenOption = opt;
        state.choices[c.id] = opt.id;
        state.truthScore = Object.values(state.choices).filter((v) => v === 'truth').length;
        state.unlockedNight = Math.max(state.unlockedNight, nightIdx + 1);
        persistSave();
        draw();
      });
    });

    document.getElementById('btn-next-night')?.addEventListener('click', () => {
      sound.playClick();
      if (nightIdx < NIGHT_CASES.length - 1) startNight(nightIdx + 1);
      else renderEndingScreen();
    });
  }

  draw();
}

function renderEndingScreen() {
  const end = evaluateEnding(state);
  sound.playStabilized();
  appEl.innerHTML = `
    <div class="cinema-shell" style="background-image:url('assets/scenes/ward.jpg')">
      <header class="cinema-header">
        <div class="header-left">
          <span class="night-badge">DAWN · 06:00 交班</span>
          <span class="case-heading">深夜值班：三号诊室 · 终章结算</span>
        </div>
      </header>

      <div class="ending-stage">
        <div class="ending-card">
          <div style="font-family:var(--font-mono);font-size:0.84rem;letter-spacing:0.22em;color:${end.accent};margin-bottom:10px;">
            ${end.code}
          </div>
          <h1 style="margin:0 0 12px;font-family:var(--font-serif);font-size:2.4rem;color:#fff8ea;">${end.title}</h1>
          <p style="margin:0 0 22px;font-family:var(--font-serif);font-style:italic;font-size:1.08rem;color:${end.accent};">
            ${end.quote}
          </p>
          <p style="margin:0 auto 26px;max-width:600px;font-size:0.98rem;line-height:1.85;color:#d6e5f0;text-align:left;">
            ${end.body}
          </p>

          <div style="display:flex;justify-content:center;gap:18px;margin-bottom:28px;font-family:var(--font-mono);font-size:0.86rem;color:#a9c4d6;">
            <span>坚持真相：${state.truthScore} / 3 夜</span>
            <span>·</span>
            <span>零失误抢救：${state.perfectRescues} / 3 次</span>
          </div>

          <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;">
            <button class="btn-cinema-primary" id="end-endless">🚨 解锁挑战：无尽双床急诊夜班 →</button>
            <button class="btn-cinema-ghost" id="end-replay">重新值班 · 探索其他结局</button>
            <button class="btn-cinema-ghost" id="end-title">返回标题画面</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('end-endless').addEventListener('click', () => {
    sound.playClick();
    rescueCleanup = mountEndlessShift(appEl, { onQuitTitle: renderTitleScreen, onNotice: showNotice });
  });
  document.getElementById('end-replay').addEventListener('click', () => {
    sound.playClick();
    state = defaultState();
    persistSave();
    startNight(0);
  });
  document.getElementById('end-title').addEventListener('click', () => {
    sound.playClick();
    renderTitleScreen();
  });
}

startRainCanvas();
renderTitleScreen();
