'use strict';

// ============================================================
// CONFIGURAÇÃO DOS SENSORES (espelhando o firmware ESP32)
// ============================================================
const SENSOR_CFG = {
  ambientTemp: {
    id: 'ambientTemp', label: 'Temperatura Ambiente', unit: '°C', icon: '🌡️',
    min: -10, max: 60, defaultVal: 22, step: 0.5,
    ranges: [
      { name: 'baixo',   label: 'Baixo',   threshold: 10,       color: 'blue',   led: false, buzzer: false, msg: 'Temperatura abaixo do esperado. Verificar sistema de aquecimento.' },
      { name: 'ideal',   label: 'Ideal',   threshold: 30,       color: 'green',  led: false, buzzer: false, msg: 'Temperatura ambiente dentro dos parâmetros normais de operação.' },
      { name: 'alto',    label: 'Elevado', threshold: 40,       color: 'yellow', led: true,  buzzer: false, msg: 'Temperatura elevada! Verificar ventilação e sistema de refrigeração.' },
      { name: 'critico', label: 'CRÍTICO', threshold: Infinity, color: 'red',    led: true,  buzzer: true,  msg: 'TEMPERATURA CRÍTICA! Risco de dano ao equipamento — acionar protocolo térmico!' },
    ],
  },
  humidity: {
    id: 'humidity', label: 'Umidade Relativa', unit: '%', icon: '💧',
    min: 0, max: 100, defaultVal: 55, step: 1,
    ranges: [
      { name: 'baixo',   label: 'Baixo',   threshold: 20,       color: 'blue',   led: false, buzzer: false, msg: 'Umidade baixa. Risco de descarga eletrostática em componentes.' },
      { name: 'ideal',   label: 'Ideal',   threshold: 70,       color: 'green',  led: false, buzzer: false, msg: 'Umidade relativa dentro dos limites operacionais seguros.' },
      { name: 'alto',    label: 'Elevado', threshold: 90,       color: 'yellow', led: true,  buzzer: false, msg: 'Umidade elevada! Monitorar risco de condensação e corrosão.' },
      { name: 'critico', label: 'CRÍTICO', threshold: Infinity, color: 'red',    led: true,  buzzer: true,  msg: 'UMIDADE CRÍTICA! Risco de falha em componentes elétricos — desligar imediatamente!' },
    ],
  },
  luminosity: {
    id: 'luminosity', label: 'Luminosidade', unit: 'lux', icon: '☀️',
    min: 0, max: 1500, defaultVal: 400, step: 10,
    ranges: [
      { name: 'baixo',   label: 'Baixo',   threshold: 100,      color: 'blue',   led: false, buzzer: false, msg: 'Luminosidade insuficiente. Verificar iluminação do ambiente operacional.' },
      { name: 'ideal',   label: 'Ideal',   threshold: 800,      color: 'green',  led: false, buzzer: false, msg: 'Luminosidade adequada para operação normal dos sistemas.' },
      { name: 'alto',    label: 'Elevado', threshold: 1200,     color: 'yellow', led: true,  buzzer: false, msg: 'Luminosidade intensa. Proteger sensores fotossensíveis e displays.' },
      { name: 'critico', label: 'CRÍTICO', threshold: Infinity, color: 'red',    led: true,  buzzer: true,  msg: 'LUMINOSIDADE CRÍTICA! Risco de queima de sensores — acionar cobertura de emergência!' },
    ],
  },
  gas: {
    id: 'gas', label: 'Concentração de Gás', unit: 'ppm', icon: '⚗️',
    min: 0, max: 1000, defaultVal: 50, step: 5,
    ranges: [
      { name: 'ideal',   label: 'Normal',  threshold: 200,      color: 'green',  led: false, buzzer: false, msg: 'Níveis normais de gás detectados. Ambiente seguro para operação.' },
      { name: 'alerta',  label: 'ALERTA',  threshold: 500,      color: 'yellow', led: true,  buzzer: false, msg: 'Gás detectado em nível de atenção! Identificar e isolar a possível fonte.' },
      { name: 'perigo',  label: 'PERIGO',  threshold: 800,      color: 'orange', led: true,  buzzer: true,  msg: 'VAZAMENTO DETECTADO! Alertar equipe, acionar exaustão e restringir acesso!' },
      { name: 'critico', label: 'CRÍTICO', threshold: Infinity, color: 'red',    led: true,  buzzer: true,  msg: 'NÍVEL CRÍTICO DE GÁS! EVACUAÇÃO IMEDIATA DA ÁREA! ACIONAR BOMBEIROS!' },
    ],
  },
  processTemp: {
    id: 'processTemp', label: 'Temperatura de Processo', unit: '°C', icon: '🔥',
    min: 0, max: 120, defaultVal: 35, step: 0.5,
    ranges: [
      { name: 'baixo',   label: 'Baixo',   threshold: 20,       color: 'blue',   led: false, buzzer: false, msg: 'Processo abaixo da temperatura operacional mínima prevista.' },
      { name: 'ideal',   label: 'Ideal',   threshold: 60,       color: 'green',  led: false, buzzer: false, msg: 'Temperatura de processo dentro da faixa operacional ideal.' },
      { name: 'alto',    label: 'Elevado', threshold: 80,       color: 'yellow', led: true,  buzzer: false, msg: 'Temperatura de processo elevada! Verificar sistema de refrigeração imediatamente.' },
      { name: 'critico', label: 'CRÍTICO', threshold: Infinity, color: 'red',    led: true,  buzzer: true,  msg: 'TEMPERATURA DE PROCESSO CRÍTICA! Risco de falha catastrófica — desligar processo!' },
    ],
  },
  tankLevel: {
    id: 'tankLevel', label: 'Nível do Tanque', unit: '%', icon: '🫙',
    min: 0, max: 100, defaultVal: 65, step: 1,
    isTank: true,
    ranges: [
      { name: 'critico', label: 'CRÍTICO', threshold: 10,       color: 'red',    led: true,  buzzer: true,  msg: 'TANQUE QUASE VAZIO! REABASTECIMENTO EMERGENCIAL NECESSÁRIO!' },
      { name: 'baixo',   label: 'Baixo',   threshold: 25,       color: 'yellow', led: true,  buzzer: false, msg: 'Nível baixo. Programar reabastecimento para as próximas horas.' },
      { name: 'ideal',   label: 'Ideal',   threshold: 80,       color: 'green',  led: false, buzzer: false, msg: 'Nível do tanque dentro dos parâmetros operacionais normais.' },
      { name: 'alto',    label: 'Cheio',   threshold: Infinity, color: 'blue',   led: false, buzzer: false, msg: 'Tanque com nível alto. Monitorar para prevenir transbordamento.' },
    ],
  },
};

// ============================================================
// CENÁRIOS DE SIMULAÇÃO
// ============================================================
const SCENARIOS = [
  {
    id: 'normal', emoji: '✅', name: 'Normal', colorClass: 'color-normal',
    desc: 'Sistema operando normalmente',
    values: { ambientTemp: 22, humidity: 55, luminosity: 400, gas: 50, processTemp: 35, tankLevel: 65 },
  },
  {
    id: 'gasLeak', emoji: '⚠️', name: 'Vazamento Leve', colorClass: 'color-warn',
    desc: 'Concentração leve de gás',
    values: { ambientTemp: 22, humidity: 55, luminosity: 400, gas: 350, processTemp: 35, tankLevel: 65 },
  },
  {
    id: 'gasCritical', emoji: '🚨', name: 'Gás Crítico', colorClass: 'color-danger',
    desc: 'Vazamento crítico — evacuação',
    values: { ambientTemp: 24, humidity: 60, luminosity: 400, gas: 920, processTemp: 38, tankLevel: 65 },
  },
  {
    id: 'highTemp', emoji: '🔥', name: 'Temp. Crítica', colorClass: 'color-hot',
    desc: 'Superaquecimento detectado',
    values: { ambientTemp: 47, humidity: 28, luminosity: 400, gas: 50, processTemp: 88, tankLevel: 65 },
  },
  {
    id: 'emptyTank', emoji: '🫙', name: 'Tanque Vazio', colorClass: 'color-warn',
    desc: 'Nível crítico no tanque',
    values: { ambientTemp: 22, humidity: 55, luminosity: 400, gas: 50, processTemp: 35, tankLevel: 4 },
  },
  {
    id: 'multiAlert', emoji: '💀', name: 'Multi-Alerta', colorClass: 'color-multi',
    desc: 'Falhas simultâneas críticas',
    values: { ambientTemp: 45, humidity: 93, luminosity: 1380, gas: 860, processTemp: 87, tankLevel: 7 },
  },
];

// ============================================================
// ESTADO DA APLICAÇÃO
// ============================================================
const appState = {
  sensors: {},            // { id: float }
  activeScenario: null,
  soundEnabled: true,
  autoSim: false,
  logCount: 0,
  buzzerActive: false,
  ledActive: false,
  ledBlink: false,
  globalStatus: 'normal', // normal | atencao | critico
};

// Inicializa valores padrão
Object.values(SENSOR_CFG).forEach(cfg => {
  appState.sensors[cfg.id] = cfg.defaultVal;
});

// ============================================================
// MOTOR DE ÁUDIO (Web Audio API)
// ============================================================
const AudioEngine = (() => {
  let ctx = null;
  let alarmInterval = null;
  let enabled = true;

  function ensureCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, duration, type = 'square', gain = 0.25, startDelay = 0) {
    if (!enabled || !ctx) return;
    try {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.connect(vol);
      vol.connect(ctx.destination);
      osc.type = type;
      osc.frequency.value = freq;
      vol.gain.setValueAtTime(gain, ctx.currentTime + startDelay);
      vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startDelay + duration);
      osc.start(ctx.currentTime + startDelay);
      osc.stop(ctx.currentTime + startDelay + duration + 0.01);
    } catch (_) {}
  }

  function beepAlert() {
    ensureCtx();
    tone(660, 0.12, 'sine', 0.2);
  }

  function beepDanger() {
    ensureCtx();
    tone(880, 0.15, 'square', 0.25);
    tone(660, 0.15, 'square', 0.2, 0.2);
  }

  function beepCritical() {
    ensureCtx();
    [0, 0.18, 0.36, 0.54, 0.72].forEach((t, i) => {
      tone(i % 2 === 0 ? 1000 : 750, 0.14, 'square', 0.3, t);
    });
  }

  function startAlarm(level) {
    stopAlarm();
    if (!enabled) return;
    ensureCtx();
    const interval = level === 'critico' ? 1000 : 2200;
    const fn = level === 'critico' ? beepCritical : (level === 'perigo' ? beepDanger : beepAlert);
    fn();
    alarmInterval = setInterval(fn, interval);
  }

  function stopAlarm() {
    if (alarmInterval) { clearInterval(alarmInterval); alarmInterval = null; }
  }

  return { startAlarm, stopAlarm, beepAlert, beepDanger, beepCritical, setEnabled: v => { enabled = v; if (!v) stopAlarm(); }, ensureCtx };
})();

// ============================================================
// LÓGICA DE ESTADOS (espelho do firmware)
// ============================================================
function getState(sensorId, value) {
  const cfg = SENSOR_CFG[sensorId];
  for (const range of cfg.ranges) {
    if (value < range.threshold) return range;
  }
  return cfg.ranges[cfg.ranges.length - 1];
}

function computeActuators() {
  let led = false, ledBlink = false, buzzer = false, buzzerCrit = false;
  Object.values(SENSOR_CFG).forEach(cfg => {
    const st = getState(cfg.id, appState.sensors[cfg.id]);
    if (st.led) led = true;
    if (st.buzzer) buzzer = true;
    if (st.name === 'critico' && st.led) ledBlink = true;
    if (st.name === 'critico' && st.buzzer) buzzerCrit = true;
  });
  return { led, ledBlink: led && ledBlink, buzzer, buzzerCrit: buzzer && buzzerCrit };
}

function computeGlobalStatus() {
  let worst = 0; // 0=normal,1=atencao,2=critico
  Object.values(SENSOR_CFG).forEach(cfg => {
    const st = getState(cfg.id, appState.sensors[cfg.id]);
    if (st.name === 'critico' || st.name === 'perigo') worst = Math.max(worst, 2);
    else if (st.name === 'alto' || st.name === 'alerta' || st.name === 'baixo') worst = Math.max(worst, 1);
  });
  return worst === 2 ? 'critico' : worst === 1 ? 'atencao' : 'normal';
}

function getActiveAlerts() {
  const alerts = [];
  Object.values(SENSOR_CFG).forEach(cfg => {
    const st = getState(cfg.id, appState.sensors[cfg.id]);
    if (st.name !== 'ideal' && st.name !== 'normal') {
      alerts.push({ sensor: cfg.label, state: st });
    }
  });
  return alerts;
}

// ============================================================
// CONSTRUÇÃO DO DOM
// ============================================================
function buildSensorCard(cfg) {
  const card = document.createElement('div');
  card.className = 'sensor-card';
  card.id = `card-${cfg.id}`;
  card.setAttribute('data-state', 'ideal');

  const hasTank = cfg.isTank;
  const pct = valueToPct(cfg.id, cfg.defaultVal);

  card.innerHTML = `
    <div class="card-top">
      <div class="card-icon-name">
        <span class="sensor-icon-em">${cfg.icon}</span>
        <span class="sensor-name-text">${cfg.label}</span>
      </div>
      <span class="status-badge badge-ideal" id="badge-${cfg.id}">Ideal</span>
    </div>

    <div class="value-display">
      <span class="sensor-value" id="val-${cfg.id}">${fmt(cfg.defaultVal)}</span>
      <span class="sensor-unit">${cfg.unit}</span>
    </div>

    ${hasTank ? `
    <div class="tank-visual">
      <div class="tank-container">
        <div class="tank-fill" id="tankfill-${cfg.id}" style="height:${pct}%"></div>
      </div>
      <div class="progress-wrap" style="flex:1">
        <div class="progress-track">
          <div class="progress-fill" id="fill-${cfg.id}" style="width:${pct}%"></div>
        </div>
        <div class="progress-range-labels"><span>${cfg.min}${cfg.unit}</span><span>${cfg.max}${cfg.unit}</span></div>
      </div>
    </div>` : `
    <div class="progress-wrap">
      <div class="progress-track">
        <div class="progress-fill" id="fill-${cfg.id}" style="width:${pct}%"></div>
      </div>
      <div class="progress-range-labels"><span>${cfg.min}${cfg.unit}</span><span>${cfg.max}${cfg.unit}</span></div>
    </div>`}

    <div class="sensor-msg" id="msg-${cfg.id}">Temperatura ambiente dentro dos parâmetros normais de operação.</div>

    <div class="slider-control">
      <div class="slider-label-row">
        <span class="slider-label-text">Controle Manual</span>
        <span class="slider-current" id="sliderlabel-${cfg.id}">${fmt(cfg.defaultVal)} ${cfg.unit}</span>
      </div>
      <input type="range" id="slider-${cfg.id}"
             min="${cfg.min}" max="${cfg.max}" step="${cfg.step}" value="${cfg.defaultVal}"
             oninput="handleSlider('${cfg.id}', parseFloat(this.value))">
    </div>
  `;
  return card;
}

function buildScenarioBtn(sc) {
  const btn = document.createElement('button');
  btn.className = `scenario-btn ${sc.colorClass}`;
  btn.id = `scenario-${sc.id}`;
  btn.onclick = () => applyScenario(sc.id);
  btn.innerHTML = `
    <span class="scenario-emoji">${sc.emoji}</span>
    <span class="scenario-name">${sc.name}</span>
    <span class="scenario-desc">${sc.desc}</span>
  `;
  return btn;
}

function initDOM() {
  const grid = document.getElementById('sensorsGrid');
  Object.values(SENSOR_CFG).forEach(cfg => grid.appendChild(buildSensorCard(cfg)));

  const sgrid = document.getElementById('scenariosGrid');
  SCENARIOS.forEach(sc => sgrid.appendChild(buildScenarioBtn(sc)));
}

// ============================================================
// UTILITÁRIOS
// ============================================================
function fmt(v) {
  return Number.isInteger(v) || Math.abs(v) >= 100
    ? Math.round(v).toString()
    : parseFloat(v.toFixed(1)).toString();
}

function valueToPct(id, value) {
  const cfg = SENSOR_CFG[id];
  return Math.max(0, Math.min(100, ((value - cfg.min) / (cfg.max - cfg.min)) * 100));
}

function stateToColor(stateName) {
  const map = { ideal: 'green', normal: 'green', baixo: 'blue', alto: 'yellow', alerta: 'yellow', perigo: 'orange', critico: 'red' };
  return map[stateName] || 'green';
}

function badgeClass(stateName) {
  return `badge-${stateName}`;
}

// ============================================================
// ATUALIZAÇÃO DO DOM
// ============================================================
function updateSensorCard(id, value, prevState) {
  const cfg = SENSOR_CFG[id];
  const st = getState(id, value);
  const pct = valueToPct(id, value);

  const card    = document.getElementById(`card-${id}`);
  const valEl   = document.getElementById(`val-${id}`);
  const fillEl  = document.getElementById(`fill-${id}`);
  const badgeEl = document.getElementById(`badge-${id}`);
  const msgEl   = document.getElementById(`msg-${id}`);
  const lblEl   = document.getElementById(`sliderlabel-${id}`);
  const tankEl  = document.getElementById(`tankfill-${id}`);

  if (!card) return;

  // Data-state drives CSS
  card.setAttribute('data-state', st.name);
  valEl.textContent = fmt(value);
  lblEl.textContent = `${fmt(value)} ${cfg.unit}`;
  msgEl.textContent = st.msg;

  // Progress/tank fill
  fillEl.style.width = `${pct}%`;
  if (tankEl) tankEl.style.height = `${pct}%`;

  // Badge
  badgeEl.className = `status-badge ${badgeClass(st.name)}`;
  badgeEl.textContent = st.label;

  // Trigger animation if state worsened
  if (prevState && prevState !== st.name) {
    const severity = ['ideal','normal','baixo','alto','alerta','perigo','critico'];
    const prevIdx = severity.indexOf(prevState);
    const curIdx  = severity.indexOf(st.name);
    if (curIdx > prevIdx) {
      if (st.name === 'critico') {
        triggerCardAnim(card, id === 'gas' ? 'anim-glitch' : 'anim-shake');
      }
    }
  }
}

function triggerCardAnim(card, animClass) {
  card.classList.remove('anim-glitch', 'anim-shake');
  void card.offsetWidth; // reflow
  card.classList.add(animClass);
  setTimeout(() => card.classList.remove(animClass), 1200);
}

function updateActuatorsDOM(actuators) {
  const ledWidget    = document.getElementById('ledWidget');
  const buzzerWidget = document.getElementById('buzzerWidget');
  const ledText      = document.getElementById('ledStateText');
  const buzText      = document.getElementById('buzzerStateText');

  // LED
  ledWidget.classList.remove('led-off', 'led-on', 'led-blink');
  if (actuators.ledBlink) {
    ledWidget.classList.add('led-blink');
    ledText.textContent = 'PISCANDO';
  } else if (actuators.led) {
    ledWidget.classList.add('led-on');
    ledText.textContent = 'LIGADO';
  } else {
    ledWidget.classList.add('led-off');
    ledText.textContent = 'DESLIGADO';
  }

  // Buzzer
  buzzerWidget.classList.remove('buzzer-off', 'buzzer-on', 'buzzer-crit');
  if (actuators.buzzerCrit) {
    buzzerWidget.classList.add('buzzer-crit');
    buzText.textContent = 'ALARME CRÍTICO';
  } else if (actuators.buzzer) {
    buzzerWidget.classList.add('buzzer-on');
    buzText.textContent = 'ALERTA ATIVO';
  } else {
    buzzerWidget.classList.add('buzzer-off');
    buzText.textContent = 'SILENCIOSO';
  }
}

function updateAlertsDOM() {
  const container = document.getElementById('alertsContainer');
  const alerts = getActiveAlerts();
  if (alerts.length === 0) {
    container.innerHTML = '<div class="no-alerts">✓ Nenhum alerta ativo</div>';
  } else {
    container.innerHTML = alerts.map(a => `
      <div class="alert-item lvl-${a.state.name}">
        <span>${a.sensor}</span>
        <strong>${a.state.label}</strong>
      </div>
    `).join('');
  }
}

function updateGlobalStatusDOM(status) {
  const widget  = document.getElementById('globalStatusWidget');
  const valEl   = document.getElementById('statusVal');
  const descEl  = document.getElementById('statusDesc');
  const ringFill = document.getElementById('statusRingFill');

  widget.classList.remove('status-normal', 'status-atencao', 'status-critico');
  widget.classList.add(`status-${status}`);

  const labels = { normal: 'NORMAL', atencao: 'ATENÇÃO', critico: 'CRÍTICO' };
  const descs  = { normal: 'Todos os sensores OK', atencao: 'Verificar alertas', critico: 'AÇÃO NECESSÁRIA!' };
  valEl.textContent  = labels[status];
  descEl.textContent = descs[status];

  // Ring fill: full=normal, partial=warning, critical pulsing
  const offsets = { normal: 0, atencao: 82, critico: 0 };
  ringFill.style.strokeDashoffset = offsets[status];
}

function updateCriticalOverlay(status, gasState) {
  const overlay = document.getElementById('criticalOverlay');
  overlay.classList.remove('mode-red', 'mode-gas');
  if (status === 'critico') {
    const isGasCrit = gasState && (gasState.name === 'critico' || gasState.name === 'perigo');
    overlay.classList.add(isGasCrit ? 'mode-gas' : 'mode-red');
  }
}

// ============================================================
// MASTER UPDATE — chamado sempre que valores mudam
// ============================================================
let prevStates = {};

function updateAll(triggerSource) {
  // Snapshot de estados anteriores
  const oldStates = { ...prevStates };

  // Atualiza cada card
  Object.keys(appState.sensors).forEach(id => {
    const val = appState.sensors[id];
    const st  = getState(id, val);
    updateSensorCard(id, val, oldStates[id]);
    prevStates[id] = st.name;
  });

  // Atuadores
  const actuators = computeActuators();
  const prevLed     = appState.ledActive;
  const prevBuzzer  = appState.buzzerActive;
  appState.ledActive   = actuators.led;
  appState.ledBlink    = actuators.ledBlink;
  appState.buzzerActive = actuators.buzzer;
  updateActuatorsDOM(actuators);

  // Áudio
  if (actuators.buzzer !== prevBuzzer || (actuators.buzzer && actuators.buzzerCrit !== appState.buzzerCrit)) {
    appState.buzzerCrit = actuators.buzzerCrit;
    if (actuators.buzzer) {
      const level = actuators.buzzerCrit ? 'critico' : 'perigo';
      AudioEngine.startAlarm(level);
    } else {
      AudioEngine.stopAlarm();
    }
  } else if (!actuators.buzzer) {
    AudioEngine.stopAlarm();
  }

  // Alertas
  updateAlertsDOM();

  // Status global
  const status = computeGlobalStatus();
  appState.globalStatus = status;
  updateGlobalStatusDOM(status);

  // Overlay
  const gasState = getState('gas', appState.sensors['gas']);
  updateCriticalOverlay(status, gasState);

  // Log (a cada mudança relevante ou disparo periódico)
  if (triggerSource === 'init' || triggerSource === 'scenario') {
    addCloudLog();
  }
}

// ============================================================
// INTERAÇÕES
// ============================================================
function handleSlider(id, value) {
  AudioEngine.ensureCtx();
  appState.sensors[id] = value;
  document.getElementById(`slider-${id}`).value = value;
  appState.activeScenario = null;
  document.querySelectorAll('.scenario-btn').forEach(b => b.classList.remove('active'));
  updateAll('slider');
}

function applyScenario(id) {
  AudioEngine.ensureCtx();
  const sc = SCENARIOS.find(s => s.id === id);
  if (!sc) return;

  // Atualiza botão ativo
  document.querySelectorAll('.scenario-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`scenario-${id}`).classList.add('active');
  appState.activeScenario = id;

  // Animação de transição suave; adiciona log ao final
  const entries = Object.entries(sc.values);
  entries.forEach(([sensorId, target]) => {
    animateValue(sensorId, appState.sensors[sensorId], target, 700);
  });
  setTimeout(addCloudLog, 750);
}

function animateValue(id, from, to, duration) {
  const start = performance.now();
  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    const cur = from + (to - from) * ease;
    appState.sensors[id] = cur;
    document.getElementById(`slider-${id}`).value = cur;
    updateAll('anim');
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function toggleAutoSim(enabled) {
  appState.autoSim = enabled;
}

function setSoundEnabled(enabled) {
  appState.soundEnabled = enabled;
  AudioEngine.setEnabled(enabled);
  if (!enabled) AudioEngine.stopAlarm();
}

// ============================================================
// CLOUD LOG
// ============================================================
function addCloudLog() {
  const terminal = document.getElementById('logTerminal');
  const now = new Date();
  const ts = now.toTimeString().slice(0, 8);

  const payload = {};
  Object.values(SENSOR_CFG).forEach(cfg => {
    const val = appState.sensors[cfg.id];
    const st  = getState(cfg.id, val);
    payload[cfg.id] = { value: parseFloat(fmt(val)), unit: cfg.unit, status: st.name };
  });
  payload.timestamp = now.toISOString();
  payload.deviceId  = 'ESP32-WOKWI-001';
  payload.globalStatus = appState.globalStatus;

  const json = JSON.stringify(payload, null, 2);
  const lines = json.split('\n');
  const isAlert = appState.globalStatus !== 'normal';

  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.innerHTML = `<span class="ts">[${ts}]</span> <span class="label">POST /api/v1/telemetry HTTP/1.1</span>\n` +
    lines.map(line => {
      if (line.includes('"critico"') || line.includes('"perigo"')) {
        return `<span class="val-crit">${escHtml(line)}</span>`;
      } else if (line.includes('"alerta"') || line.includes('"alto"') || line.includes('"baixo"')) {
        return `<span class="val-warn">${escHtml(line)}</span>`;
      } else if (line.includes('"ideal"') || line.includes('"normal"')) {
        return `<span class="val-ok">${escHtml(line)}</span>`;
      }
      return escHtml(line);
    }).join('\n');

  terminal.appendChild(entry);
  terminal.scrollTop = terminal.scrollHeight;

  appState.logCount++;
  document.getElementById('logCount').textContent = `${appState.logCount} pacote${appState.logCount !== 1 ? 's' : ''} enviado${appState.logCount !== 1 ? 's' : ''}`;

  // Cloud dot color
  const dot = document.getElementById('cloudDot');
  const lbl = document.getElementById('cloudLabel');
  dot.style.background = isAlert ? 'var(--yellow)' : 'var(--green)';
  lbl.textContent = isAlert ? 'Alerta transmitido' : 'Dados enviados';
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function clearLog() {
  document.getElementById('logTerminal').innerHTML =
    '<div class="log-welcome"><span class="prompt">$</span> Log limpo. Aguardando próxima transmissão...</div>';
  appState.logCount = 0;
  document.getElementById('logCount').textContent = '0 pacotes enviados';
}

// ============================================================
// AUTO-SIMULAÇÃO (deriva suave dos valores)
// ============================================================
const AUTO_SIM_DRIFT = {
  ambientTemp: { speed: 0.3, dir: 1 },
  humidity:    { speed: 0.5, dir: 1 },
  luminosity:  { speed: 8,   dir: 1 },
  gas:         { speed: 3,   dir: 1 },
  processTemp: { speed: 0.4, dir: 1 },
  tankLevel:   { speed: 0.2, dir: -1 },
};

function autoSimStep() {
  if (!appState.autoSim) return;
  Object.values(SENSOR_CFG).forEach(cfg => {
    const drift = AUTO_SIM_DRIFT[cfg.id];
    const cur   = appState.sensors[cfg.id];
    const noise = (Math.random() - 0.5) * drift.speed * 2;
    let next    = cur + drift.dir * drift.speed * 0.3 + noise;

    if (next >= cfg.max * 0.95) drift.dir = -1;
    if (next <= cfg.min + (cfg.max - cfg.min) * 0.05) drift.dir = 1;
    next = Math.max(cfg.min, Math.min(cfg.max, next));
    appState.sensors[cfg.id] = next;
    document.getElementById(`slider-${cfg.id}`).value = next;
  });
  updateAll('autosim');
}

// ============================================================
// RELÓGIO
// ============================================================
function updateClock() {
  const now  = new Date();
  const time = now.toTimeString().slice(0, 8);
  const date = now.toLocaleDateString('pt-BR');
  document.getElementById('clockTime').textContent = time;
  document.getElementById('clockDate').textContent = date;
}

// ============================================================
// LOOP PERIÓDICO
// ============================================================
let logTimer = 0;
function tick() {
  updateClock();
  autoSimStep();
  logTimer++;
  if (logTimer >= 10) { // a cada ~5s (500ms * 10)
    logTimer = 0;
    addCloudLog();
  }
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================
function init() {
  initDOM();
  prevStates = {};
  Object.values(SENSOR_CFG).forEach(cfg => {
    prevStates[cfg.id] = 'ideal';
  });
  updateAll('anim');
  applyScenario('normal');
  updateClock();
  setInterval(tick, 500);
}

document.addEventListener('DOMContentLoaded', init);
