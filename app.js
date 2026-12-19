(() => {
  'use strict';

  const STORAGE_KEY = 'trademind_demo_v1';

  const VIEW_META = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'A calm view of your mindset, rules, and daily discipline.'
    },
    checkin: {
      title: 'Pre-Trade Check-In',
      subtitle: 'Pause, assess your emotional state, and verify your process before acting.'
    },
    journal: {
      title: 'Trade Journal',
      subtitle: 'Track emotions before and after trades to build lasting self-awareness.'
    },
    insights: {
      title: 'Mindset Insights',
      subtitle: 'Supportive, pattern-based reflections drawn from your journal entries.'
    },
    assistant: {
      title: 'AI Mindset Assistant',
      subtitle: 'Scripted demo coach for emotional reflection and rule-based discipline.'
    }
  };

  const CALM_EMOTIONS = new Set(['Calm', 'Focused', 'Patient', 'Grounded', 'Satisfied', 'Neutral']);

  function toISODate(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function formatDisplayDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function shortDayLabel(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toLocaleDateString(undefined, { weekday: 'short' });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createDefaultState() {
    const today = toISODate(0);
    return {
      quickMood: 'Calm',
      chartMode: 'discipline',
      rules: [
        { id: 'r1', text: 'Complete a pre-trade check-in before the opening bell', keptToday: true },
        { id: 'r2', text: 'Define exact invalidation and risk before entering', keptToday: true },
        { id: 'r3', text: 'Maximum 2 planned setups per session — no impulse re-entries', keptToday: true },
        { id: 'r4', text: 'Step away for 15 minutes after any rule break or frustration', keptToday: false }
      ],
      checkins: [
        {
          id: 'c1',
          date: today,
          timeLabel: '09:10 AM',
          emotionalState: 8,
          focus: 8,
          confidence: 7,
          checklist: {
            clearSetup: true,
            knowRisk: true,
            followingPlan: true,
            notRecovering: true
          },
          note: 'Slept well. Waiting patiently for level confirmation.',
          pauseRecommended: false
        },
        {
          id: 'c0',
          date: toISODate(-1),
          timeLabel: '10:05 AM',
          emotionalState: 5,
          focus: 6,
          confidence: 5,
          checklist: {
            clearSetup: true,
            knowRisk: true,
            followingPlan: false,
            notRecovering: true
          },
          note: 'Felt slightly rushed after missing the first move; took a 10-min walk.',
          pauseRecommended: true
        }
      ],
      journal: [
        {
          id: 'j1',
          date: today,
          market: 'NQ Futures',
          result: 'Win',
          emotionBefore: 'Calm',
          emotionAfter: 'Grounded',
          followedPlan: 'Yes',
          reflection: 'Waited 25 minutes for my planned level instead of chasing the open. Exited at target without moving my stop.'
        },
        {
          id: 'j2',
          date: toISODate(-1),
          market: 'EUR/USD',
          result: 'No Trade / Passed',
          emotionBefore: 'Impatient',
          emotionAfter: 'Relieved',
          followedPlan: 'Yes',
          reflection: 'Noticed myself wanting action during choppy range. Pre-trade check-in reminded me there was no clear setup, so I stayed flat.'
        },
        {
          id: 'j3',
          date: toISODate(-2),
          market: 'AAPL',
          result: 'Loss',
          emotionBefore: 'FOMO',
          emotionAfter: 'Frustrated',
          followedPlan: 'No',
          reflection: 'Entered late after a fast candle because I feared missing out. Good reminder that chasing creates stress regardless of market direction.'
        },
        {
          id: 'j4',
          date: toISODate(-3),
          market: 'SPY',
          result: 'Loss',
          emotionBefore: 'Focused',
          emotionAfter: 'Neutral',
          followedPlan: 'Yes',
          reflection: 'Setup met all criteria and hit my predefined stop cleanly. Felt calm accepting the outcome because risk was small and planned.'
        },
        {
          id: 'j5',
          date: toISODate(-4),
          market: 'BTC/USD',
          result: 'Breakeven',
          emotionBefore: 'Patient',
          emotionAfter: 'Satisfied',
          followedPlan: 'Mostly',
          reflection: 'Entry was patient, though I tightened my stop slightly early when volatility picked up. Overall composed session.'
        }
      ],
      weeklyHistory: [
        { offset: -6, discipline: 74, calm: 68 },
        { offset: -5, discipline: 79, calm: 75 },
        { offset: -4, discipline: 81, calm: 78 },
        { offset: -3, discipline: 86, calm: 82 },
        { offset: -2, discipline: 64, calm: 58 },
        { offset: -1, discipline: 84, calm: 76 }
      ],
      chatStage: 'idle',
      chatMessages: createDefaultChatMessages()
    };
  }

  function createDefaultChatMessages() {
    return [
      {
        id: 'm1',
        role: 'assistant',
        boundary: false,
        time: 'Demo Coach',
        text: 'Welcome back. I’m your scripted mindset demo assistant—here to help you reflect on emotions, habits, and trading rules (never signals or financial advice). How are you feeling heading into today’s session?'
      }
    ];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return {
        quickMood: parsed.quickMood ?? '',
        chartMode: parsed.chartMode === 'calm' ? 'calm' : 'discipline',
        rules: Array.isArray(parsed.rules) ? parsed.rules : [],
        checkins: Array.isArray(parsed.checkins) ? parsed.checkins : [],
        journal: Array.isArray(parsed.journal) ? parsed.journal : [],
        weeklyHistory: Array.isArray(parsed.weeklyHistory) ? parsed.weeklyHistory : [],
        chatStage: typeof parsed.chatStage === 'string' ? parsed.chatStage : 'idle',
        chatMessages: Array.isArray(parsed.chatMessages) && parsed.chatMessages.length
          ? parsed.chatMessages
          : createDefaultChatMessages()
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState(nextState = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }

  let state = loadState();
  let currentView = 'dashboard';
  let breathInterval = null;
  let toastTimeout = null;

  // DOM References
  const navButtons = document.querySelectorAll('[data-view]');
  const views = document.querySelectorAll('.view');
  const pageTitleEl = document.getElementById('pageTitle');
  const pageSubtitleEl = document.getElementById('pageSubtitle');
  const todayDateLabel = document.getElementById('todayDateLabel');
  const toastEl = document.getElementById('toast');

  // Initialize today date display and journal date default
  todayDateLabel.textContent = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const tradeDateInput = document.getElementById('tradeDateInput');
  if (tradeDateInput) {
    tradeDateInput.value = toISODate(0);
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    currentView = viewName;

    navButtons.forEach((btn) => {
      const isMatch = btn.dataset.view === viewName;
      btn.classList.toggle('active', isMatch);
      if (btn.hasAttribute('aria-selected')) {
        btn.setAttribute('aria-selected', String(isMatch));
      }
    });

    views.forEach((v) => {
      v.classList.toggle('active', v.id === `view-${viewName}`);
    });

    pageTitleEl.textContent = VIEW_META[viewName].title;
    pageSubtitleEl.textContent = VIEW_META[viewName].subtitle;

    if (viewName === 'insights') {
      renderInsights();
    }
    if (viewName === 'dashboard') {
      renderDashboard();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Compute Daily Discipline Metrics
  function computeDisciplineMetrics() {
    const today = toISODate(0);
    const todayCheckins = state.checkins.filter((c) => c.date === today);
    const latestTodayCheckin = todayCheckins[0] || state.checkins[0] || null;

    const totalRules = state.rules.length;
    const keptRules = state.rules.filter((r) => r.keptToday).length;
    const rulesPct = totalRules > 0 ? Math.round((keptRules / totalRules) * 100) : 0;

    let checkinPct = 0;
    if (latestTodayCheckin) {
      const checks = Object.values(latestTodayCheckin.checklist || {});
      const checkedCount = checks.filter(Boolean).length;
      const avgRating = (latestTodayCheckin.emotionalState + latestTodayCheckin.focus + latestTodayCheckin.confidence) / 30;
      checkinPct = Math.round(((checkedCount / 4) * 0.6 + avgRating * 0.4) * 100);
    }

    const recentEntries = state.journal.slice(0, 5);
    let planPct = 0;
    if (recentEntries.length > 0) {
      const pts = recentEntries.reduce((acc, item) => {
        if (item.followedPlan === 'Yes') return acc + 1;
        if (item.followedPlan === 'Mostly') return acc + 0.65;
        return acc;
      }, 0);
      planPct = Math.round((pts / recentEntries.length) * 100);
    }

    const hasAnyData = totalRules > 0 || Boolean(latestTodayCheckin) || recentEntries.length > 0;
    if (!hasAnyData) {
      return { total: 0, rulesPct: 0, checkinPct: 0, planPct: 0, hasAnyData: false };
    }

    let weightSum = 0;
    let weightedTotal = 0;
    if (totalRules > 0) {
      weightedTotal += rulesPct * 0.4;
      weightSum += 0.4;
    }
    if (latestTodayCheckin) {
      weightedTotal += checkinPct * 0.35;
      weightSum += 0.35;
    }
    if (recentEntries.length > 0) {
      weightedTotal += planPct * 0.25;
      weightSum += 0.25;
    }

    const total = weightSum > 0 ? Math.round(weightedTotal / weightSum) : 0;
    return { total, rulesPct, checkinPct, planPct, hasAnyData: true };
  }

  // Dashboard Rendering
  function renderDashboard() {
    renderDashboardMindset();
    renderDisciplineScore();
    renderWeeklyChart();
    renderTradingRules();
    renderRecentJournal();
  }

  function renderDashboardMindset() {
    const container = document.getElementById('dashboardMindsetBody');
    const badge = document.getElementById('mindsetStatusBadge');
    const today = toISODate(0);
    const todayCheckin = state.checkins.find((c) => c.date === today);

    document.querySelectorAll('[data-quick-mood]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.quickMood === state.quickMood);
    });

    if (!todayCheckin) {
      badge.textContent = state.quickMood || 'Not Checked In';
      badge.className = 'status-badge neutral';
      container.innerHTML = `
        <div class="mindset-quote">
          No pre-trade check-in logged for today yet. Taking 30 seconds to check your emotional state before looking at charts sets a calm tone for the session.
        </div>
      `;
      return;
    }

    const isPaused = todayCheckin.pauseRecommended;
    badge.textContent = isPaused ? 'Pause Suggested' : (state.quickMood || 'Grounded');
    badge.className = isPaused ? 'status-badge warn' : 'status-badge';

    const noteHtml = todayCheckin.note
      ? `<div class="mindset-quote">"${escapeHtml(todayCheckin.note)}"</div>`
      : `<div class="mindset-quote">Checked in at ${escapeHtml(todayCheckin.timeLabel)}. Keep prioritizing process over outcome.</div>`;

    container.innerHTML = `
      <div class="mindset-metrics">
        <div class="mini-stat">
          <span class="mini-stat-label">Emotional Calm</span>
          <span class="mini-stat-value">${todayCheckin.emotionalState} / 10</span>
        </div>
        <div class="mini-stat">
          <span class="mini-stat-label">Mental Focus</span>
          <span class="mini-stat-value">${todayCheckin.focus} / 10</span>
        </div>
        <div class="mini-stat">
          <span class="mini-stat-label">Confidence</span>
          <span class="mini-stat-value">${todayCheckin.confidence} / 10</span>
        </div>
      </div>
      ${noteHtml}
    `;
  }

  function renderDisciplineScore() {
    const metrics = computeDisciplineMetrics();
    const ring = document.getElementById('disciplineRingFill');
    const valueEl = document.getElementById('disciplineScoreValue');
    const breakdownEl = document.getElementById('disciplineBreakdown');
    const contextLabel = document.getElementById('scoreContextLabel');

    const circumference = 314.16;
    const offset = circumference - (metrics.total / 100) * circumference;
    ring.style.strokeDashoffset = String(offset);
    ring.style.stroke = metrics.total >= 70 ? 'var(--teal-400)' : metrics.total >= 45 ? 'var(--amber-400)' : 'var(--rose-400)';

    valueEl.textContent = metrics.hasAnyData ? String(metrics.total) : '--';
    contextLabel.textContent = metrics.hasAnyData
      ? (metrics.total >= 80 ? 'Strong Rhythm' : metrics.total >= 60 ? 'Steady Process' : 'Needs Gentle Care')
      : 'No data yet';

    breakdownEl.innerHTML = `
      <div class="breakdown-row">
        <div class="breakdown-top"><span>Rules Honored Today</span><span>${metrics.rulesPct}%</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${metrics.rulesPct}%"></div></div>
      </div>
      <div class="breakdown-row">
        <div class="breakdown-top"><span>Check-In Alignment</span><span>${metrics.checkinPct}%</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${metrics.checkinPct}%"></div></div>
      </div>
      <div class="breakdown-row">
        <div class="breakdown-top"><span>Recent Plan Adherence</span><span>${metrics.planPct}%</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${metrics.planPct}%"></div></div>
      </div>
    `;
  }

  function renderWeeklyChart() {
    const container = document.getElementById('weeklyChartContainer');
    const mode = state.chartMode;

    document.querySelectorAll('[data-chart-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.chartMode === mode);
    });

    const todayMetrics = computeDisciplineMetrics();
    const todayCheckin = state.checkins.find((c) => c.date === toISODate(0));
    const todayCalm = todayCheckin ? todayCheckin.emotionalState * 10 : (todayMetrics.hasAnyData ? 75 : 0);
    const todayDiscipline = todayMetrics.hasAnyData ? todayMetrics.total : 0;

    const history = state.weeklyHistory.length
      ? state.weeklyHistory
      : [
          { offset: -6, discipline: 0, calm: 0 },
          { offset: -5, discipline: 0, calm: 0 },
          { offset: -4, discipline: 0, calm: 0 },
          { offset: -3, discipline: 0, calm: 0 },
          { offset: -2, discipline: 0, calm: 0 },
          { offset: -1, discipline: 0, calm: 0 }
        ];

    const pointsData = [
      ...history.map((item) => ({
        label: shortDayLabel(item.offset),
        value: mode === 'calm' ? item.calm : item.discipline
      })),
      {
        label: 'Today',
        value: mode === 'calm' ? todayCalm : todayDiscipline
      }
    ];

    const width = 760;
    const height = 200;
    const padX = 44;
    const padTop = 26;
    const padBottom = 34;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const coords = pointsData.map((pt, i) => {
      const x = padX + (i / (pointsData.length - 1)) * plotW;
      const clamped = Math.max(0, Math.min(100, pt.value));
      const y = padTop + plotH - (clamped / 100) * plotH;
      return { ...pt, x, y, value: clamped };
    });

    const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

    const gridLines = [25, 50, 75, 100].map((val) => {
      const y = padTop + plotH - (val / 100) * plotH;
      return `
        <line x1="${padX}" y1="${y.toFixed(1)}" x2="${width - padX}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.1)" stroke-dasharray="4 4" />
        <text x="${padX - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#6c809c" font-size="11">${val}</text>
      `;
    }).join('');

    const pointNodes = coords.map((c, idx) => {
      const isToday = idx === coords.length - 1;
      return `
        <g>
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isToday ? 6 : 4.5}" fill="${isToday ? '#5eead4' : '#14b8a6'}" stroke="#080e1c" stroke-width="2" />
          <text x="${c.x.toFixed(1)}" y="${(c.y - 11).toFixed(1)}" text-anchor="middle" fill="${isToday ? '#5eead4' : '#9eb0c7'}" font-size="11" font-weight="600">${c.value}</text>
          <text x="${c.x.toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="${isToday ? '#eef4fb' : '#6c809c'}" font-size="12" font-weight="${isToday ? '600' : '500'}">${escapeHtml(c.label)}</text>
        </g>
      `;
    }).join('');

    const avg = Math.round(pointsData.reduce((s, p) => s + p.value, 0) / pointsData.length);

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="7-day ${mode} chart">
        <defs>
          <linearGradient id="tealAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0.0" />
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaPath}" fill="url(#tealAreaGrad)" />
        <path d="${linePath}" fill="none" stroke="#2dd4bf" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" />
        ${pointNodes}
      </svg>
      <div class="chart-legend-row">
        <span>${mode === 'calm' ? 'Emotional Calmness Index (0–100)' : 'Daily Process & Discipline Score (0–100)'}</span>
        <span>7-day average: <strong style="color: var(--teal-300)">${avg}</strong></span>
      </div>
    `;
  }

  function renderTradingRules() {
    const listEl = document.getElementById('dashboardRulesList');
    const pillEl = document.getElementById('rulesProgressPill');
    const kept = state.rules.filter((r) => r.keptToday).length;
    pillEl.textContent = `${kept} / ${state.rules.length} kept`;

    if (state.rules.length === 0) {
      listEl.innerHTML = `
        <li class="empty-state" style="padding: 20px;">
          <p>No trading rules added yet. Add 2–4 simple guardrails below to keep your sessions grounded.</p>
        </li>
      `;
      return;
    }

    listEl.innerHTML = state.rules.map((rule) => `
      <li class="rule-item ${rule.keptToday ? 'kept' : ''}">
        <button type="button" class="rule-toggle" data-toggle-rule="${escapeHtml(rule.id)}" aria-pressed="${rule.keptToday}">
          <span class="rule-check" aria-hidden="true">
            ${rule.keptToday ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
          </span>
          <span class="rule-text">${escapeHtml(rule.text)}</span>
        </button>
        <button type="button" class="rule-delete" data-delete-rule="${escapeHtml(rule.id)}" title="Remove rule" aria-label="Remove rule">&times;</button>
      </li>
    `).join('');
  }

  function renderRecentJournal() {
    const container = document.getElementById('recentJournalList');
    const recent = state.journal.slice(0, 3);

    if (recent.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 24px 16px;">
          <h3>No journal entries yet</h3>
          <p>Log your first trade reflection to spot emotional patterns over time.</p>
          <button type="button" class="btn btn-secondary" data-goto="journal">Add Journal Entry</button>
        </div>
      `;
      return;
    }

    container.innerHTML = recent.map((entry) => {
      const planClass = entry.followedPlan === 'Yes' ? 'pill-teal' : entry.followedPlan === 'Mostly' ? 'pill-amber' : 'pill-rose';
      return `
        <div class="recent-item">
          <div class="recent-top">
            <div>
              <span class="recent-market">${escapeHtml(entry.market)}</span>
              <span class="recent-meta"> · ${escapeHtml(formatDisplayDate(entry.date))} · ${escapeHtml(entry.result)}</span>
            </div>
            <span class="pill ${planClass}">Plan: ${escapeHtml(entry.followedPlan)}</span>
          </div>
          <div class="recent-meta">Before: ${escapeHtml(entry.emotionBefore)} &rarr; After: ${escapeHtml(entry.emotionAfter)}</div>
          <p class="recent-reflection">${escapeHtml(entry.reflection)}</p>
        </div>
      `;
    }).join('');
  }

  // Pre-Trade Check-In Live Assessment
  function getPreTradeFormValues() {
    const emotionalState = Number(document.getElementById('emotionalStateInput').value);
    const focus = Number(document.getElementById('focusInput').value);
    const confidence = Number(document.getElementById('confidenceInput').value);

    const checkboxes = document.querySelectorAll('.checkin-checkbox');
    const checklist = {};
    checkboxes.forEach((cb) => {
      checklist[cb.name] = cb.checked;
    });

    const note = document.getElementById('checkinNoteInput').value.trim();
    return { emotionalState, focus, confidence, checklist, note };
  }

  function updatePreTradeLiveUI() {
    const { emotionalState, focus, confidence, checklist } = getPreTradeFormValues();

    document.getElementById('emotionalStateVal').textContent = `${emotionalState} / 10`;
    document.getElementById('focusVal').textContent = `${focus} / 10`;
    document.getElementById('confidenceVal').textContent = `${confidence} / 10`;

    const allChecked = Object.values(checklist).every(Boolean);
    const lowEmotion = emotionalState <= 5;
    const lowFocus = focus <= 5;
    const lowConfidence = confidence <= 4;
    const pauseRecommended = !allChecked || lowEmotion || lowFocus || lowConfidence;

    const card = document.getElementById('readinessCard');
    const icon = document.getElementById('readinessIcon');
    const eyebrow = document.getElementById('readinessEyebrow');
    const title = document.getElementById('readinessTitle');
    const copy = document.getElementById('readinessCopy');
    const breathWidget = document.getElementById('breathWidget');

    card.classList.toggle('pause-needed', pauseRecommended);
    breathWidget.hidden = !pauseRecommended;

    if (pauseRecommended) {
      icon.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/></svg>';
      eyebrow.textContent = 'Gentle Reminder';
      title.textContent = 'Consider Taking a Short Pause';

      const reasons = [];
      if (lowEmotion) reasons.push('your emotional state feels reactive or unsettled');
      if (lowFocus) reasons.push('your focus is currently low');
      if (lowConfidence) reasons.push('your confidence feels uncertain');
      if (!checklist.notRecovering) reasons.push('there is an urge to recover earlier losses');
      if (!checklist.clearSetup || !checklist.knowRisk || !checklist.followingPlan) {
        reasons.push('one or more process checklist items are not yet confirmed');
      }

      copy.textContent = `You noticed that ${reasons.join(' and ')}. Stepping away for two minutes, taking a breath, or sitting on your hands is a disciplined decision — the market will still be there when you feel clear.`;
    } else {
      stopBreathingExercise();
      icon.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
      eyebrow.textContent = 'Live Assessment';
      title.textContent = 'Calm, Clear & Process-Aligned';
      copy.textContent = 'Your mindset ratings are steady and every process guardrail is checked. Stay detached from the outcome and simply execute your plan one step at a time.';
    }

    return pauseRecommended;
  }

  function stopBreathingExercise() {
    if (breathInterval) {
      clearInterval(breathInterval);
      breathInterval = null;
    }
    const circle = document.getElementById('breathCircle');
    const prompt = document.getElementById('breathPrompt');
    const btn = document.getElementById('toggleBreathBtn');
    if (circle) circle.classList.remove('expand');
    if (prompt) prompt.textContent = 'Breathe';
    if (btn) btn.textContent = 'Start 4-4-4 Breath';
  }

  function toggleBreathingExercise() {
    const circle = document.getElementById('breathCircle');
    const prompt = document.getElementById('breathPrompt');
    const btn = document.getElementById('toggleBreathBtn');

    if (breathInterval) {
      stopBreathingExercise();
      return;
    }

    const phases = ['Inhale 4s', 'Hold 4s', 'Exhale 4s'];
    let idx = 0;

    const runPhase = () => {
      const phase = phases[idx % phases.length];
      prompt.textContent = phase;
      circle.classList.toggle('expand', idx % phases.length !== 2);
      idx += 1;
    };

    runPhase();
    btn.textContent = 'Stop Reset';
    breathInterval = setInterval(runPhase, 4000);
  }

  function renderCheckinHistory() {
    const container = document.getElementById('checkinHistoryList');
    const items = state.checkins.slice(0, 4);

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 22px 14px;">
          <p>Your saved pre-trade check-ins will appear here so you can review how your mindset evolves across sessions.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map((c) => {
      const checkedCount = Object.values(c.checklist || {}).filter(Boolean).length;
      return `
        <div class="history-item">
          <div class="history-top">
            <strong>${escapeHtml(formatDisplayDate(c.date))} · ${escapeHtml(c.timeLabel)}</strong>
            <span class="pill ${c.pauseRecommended ? 'pill-amber' : 'pill-teal'}">${c.pauseRecommended ? 'Pause Advised' : 'Aligned'}</span>
          </div>
          <div class="history-scores">
            Calm ${c.emotionalState}/10 · Focus ${c.focus}/10 · Confidence ${c.confidence}/10 · Checklist ${checkedCount}/4
          </div>
          ${c.note ? `<div style="margin-top:4px;color:var(--text-secondary);">"${escapeHtml(c.note)}"</div>` : ''}
        </div>
      `;
    }).join('');
  }

  // Trade Journal Rendering
  function renderJournalEntries() {
    const container = document.getElementById('journalEntriesContainer');
    const countPill = document.getElementById('journalCountPill');
    const searchVal = document.getElementById('journalSearchInput').value.trim().toLowerCase();
    const planFilter = document.getElementById('journalPlanFilter').value;

    const filtered = state.journal.filter((entry) => {
      const matchesPlan = planFilter === 'all' || entry.followedPlan === planFilter;
      if (!matchesPlan) return false;
      if (!searchVal) return true;
      const haystack = `${entry.market} ${entry.result} ${entry.emotionBefore} ${entry.emotionAfter} ${entry.reflection}`.toLowerCase();
      return haystack.includes(searchVal);
    });

    countPill.textContent = `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'}`;

    if (state.journal.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </div>
          <h3>Your trade journal is empty</h3>
          <p>Use the form on the left to log a reflection, or restore the sample entries to explore how TradeMind surfaces patterns.</p>
          <button type="button" class="btn btn-secondary" id="restoreFromEmptyBtn">Restore Sample Data</button>
        </div>
      `;
      return;
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No matching entries</h3>
          <p>Try clearing your search term or switching the plan-adherence filter.</p>
          <button type="button" class="btn btn-secondary" id="clearFiltersBtn">Reset Filters</button>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map((entry) => {
      const resultClass = entry.result === 'Win'
        ? 'pill-emerald'
        : entry.result === 'Loss'
          ? 'pill-rose'
          : 'pill-slate';
      const planClass = entry.followedPlan === 'Yes'
        ? 'pill-teal'
        : entry.followedPlan === 'Mostly'
          ? 'pill-amber'
          : 'pill-rose';

      return `
        <article class="journal-entry-card">
          <div class="entry-head">
            <div>
              <div class="entry-title-group">
                <span class="entry-market">${escapeHtml(entry.market)}</span>
                <span class="pill ${resultClass}">${escapeHtml(entry.result)}</span>
                <span class="pill ${planClass}">Followed Plan: ${escapeHtml(entry.followedPlan)}</span>
              </div>
              <div class="entry-date">${escapeHtml(formatDisplayDate(entry.date))}</div>
            </div>
            <button type="button" class="entry-delete-btn" data-delete-journal="${escapeHtml(entry.id)}">Remove</button>
          </div>

          <div class="entry-emotions">
            <span>Before: <span class="emotion-chip">${escapeHtml(entry.emotionBefore)}</span></span>
            <span>&rarr;</span>
            <span>After: <span class="emotion-chip">${escapeHtml(entry.emotionAfter)}</span></span>
          </div>

          <p class="entry-reflection">${escapeHtml(entry.reflection)}</p>
        </article>
      `;
    }).join('');
  }

  // Mindset Insights Rendering
  function renderInsights() {
    const container = document.getElementById('insightsContent');
    const entries = state.journal;

    if (entries.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
          </div>
          <h3>Not enough reflections for insights yet</h3>
          <p>Once you log a few entries in your Trade Journal, TradeMind will gently highlight your most frequent emotional patterns and plan adherence.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <button type="button" class="btn btn-primary" data-goto="journal">Open Trade Journal</button>
            <button type="button" class="btn btn-secondary" id="restoreInsightsDemoBtn">Restore Sample Data</button>
          </div>
        </div>
      `;
      return;
    }

    const total = entries.length;
    const yesCount = entries.filter((e) => e.followedPlan === 'Yes').length;
    const mostlyCount = entries.filter((e) => e.followedPlan === 'Mostly').length;
    const planStrictRate = Math.round((yesCount / total) * 100);
    const planCombinedRate = Math.round(((yesCount + mostlyCount * 0.5) / total) * 100);

    const beforeCounts = {};
    const afterCounts = {};
    entries.forEach((e) => {
      beforeCounts[e.emotionBefore] = (beforeCounts[e.emotionBefore] || 0) + 1;
      afterCounts[e.emotionAfter] = (afterCounts[e.emotionAfter] || 0) + 1;
    });

    const sortedBefore = Object.entries(beforeCounts).sort((a, b) => b[1] - a[1]);
    const sortedAfter = Object.entries(afterCounts).sort((a, b) => b[1] - a[1]);

    const topBefore = sortedBefore[0];
    const topAfter = sortedAfter[0];

    const calmEntries = entries.filter((e) => CALM_EMOTIONS.has(e.emotionBefore));
    const reactiveEntries = entries.filter((e) => !CALM_EMOTIONS.has(e.emotionBefore));

    const calmPlanRate = calmEntries.length
      ? Math.round((calmEntries.filter((e) => e.followedPlan === 'Yes').length / calmEntries.length) * 100)
      : null;
    const reactivePlanRate = reactiveEntries.length
      ? Math.round((reactiveEntries.filter((e) => e.followedPlan === 'Yes').length / reactiveEntries.length) * 100)
      : null;

    const avgCheckinCalm = state.checkins.length
      ? (state.checkins.reduce((s, c) => s + c.emotionalState, 0) / state.checkins.length).toFixed(1)
      : null;

    const buildBars = (sortedList) => sortedList.slice(0, 5).map(([label, count]) => {
      const pct = Math.round((count / total) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${escapeHtml(label)}</span>
            <span class="muted-label">${count} ${count === 1 ? 'entry' : 'entries'} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');

    const supportiveNotes = [];

    if (planStrictRate >= 70) {
      supportiveNotes.push({
        title: 'Strong Process Consistency',
        body: `You followed your plan completely on ${yesCount} of ${total} logged sessions (${planStrictRate}%). Honoring your rules even on losing or passed trades is how long-term steadiness is built.`
      });
    } else {
      supportiveNotes.push({
        title: 'Progress Is Built Through Awareness',
        body: `You followed your plan fully in ${planStrictRate}% of logged entries (${planCombinedRate}% including mostly on-plan trades). Noticing when you drift off-plan without self-criticism is already a meaningful step forward.`
      });
    }

    if (calmPlanRate !== null && reactivePlanRate !== null) {
      supportiveNotes.push({
        title: 'How Mindset Shapes Execution',
        body: `When entering a trade feeling calm, focused, or patient, you followed your plan ${calmPlanRate}% of the time, compared to ${reactivePlanRate}% when feeling rushed or reactive. Pausing before entries appears to support your best decisions.`
      });
    } else {
      supportiveNotes.push({
        title: 'Keep Tracking Emotional Transitions',
        body: `Your most frequent pre-trade state is "${topBefore[0]}" and post-trade state is "${topAfter[0]}". Continuing to pair before-and-after emotions helps reveal subtle triggers early.`
      });
    }

    const passedTrades = entries.filter((e) => e.result === 'No Trade / Passed').length;
    if (passedTrades > 0) {
      supportiveNotes.push({
        title: 'Patience as an Active Skill',
        body: `You consciously passed on ${passedTrades} setup${passedTrades > 1 ? 's' : ''} when conditions were unclear. Choosing not to trade when your edge isn't present protects both focus and confidence.`
      });
    } else {
      supportiveNotes.push({
        title: 'Celebrate Intentional Pauses',
        body: 'Remember you can also log "No Trade / Passed" in your journal whenever you spot FOMO or impatience and choose to stay flat. Those decisions count toward your discipline.'
      });
    }

    supportiveNotes.push({
      title: 'Gentle Next-Session Focus',
      body: avgCheckinCalm
        ? `Your average pre-trade emotional calm rating is ${avgCheckinCalm}/10. Before your next session, aim for one unhurried breath before looking at price action.`
        : 'Try pairing your next Trade Journal entry with a quick 30-second Pre-Trade Check-In to connect your preparation with your reflections.'
    });

    container.innerHTML = `
      <div class="insights-grid">
        <article class="card">
          <span class="eyebrow">Plan Adherence</span>
          <div class="kpi-value">${planStrictRate}%</div>
          <p class="kpi-caption">Fully followed plan (${yesCount} of ${total} logged trades${mostlyCount ? `, plus ${mostlyCount} mostly` : ''}).</p>
        </article>

        <article class="card">
          <span class="eyebrow">Most Common Before Trade</span>
          <div class="kpi-value">${escapeHtml(topBefore[0])}</div>
          <p class="kpi-caption">Appeared in ${topBefore[1]} of ${total} entries (${Math.round((topBefore[1] / total) * 100)}%).</p>
        </article>

        <article class="card">
          <span class="eyebrow">Most Common After Trade</span>
          <div class="kpi-value">${escapeHtml(topAfter[0])}</div>
          <p class="kpi-caption">Appeared in ${topAfter[1]} of ${total} entries (${Math.round((topAfter[1] / total) * 100)}%).</p>
        </article>

        <article class="card">
          <div class="card-header">
            <div>
              <span class="eyebrow">Pre-Trade States</span>
              <h2 class="card-title">Emotions Before Entering</h2>
            </div>
          </div>
          <div class="bar-list">${buildBars(sortedBefore)}</div>
        </article>

        <article class="card insights-wide">
          <div class="card-header">
            <div>
              <span class="eyebrow">Post-Trade States</span>
              <h2 class="card-title">Emotions After Closing or Passing</h2>
            </div>
          </div>
          <div class="bar-list">${buildBars(sortedAfter)}</div>
        </article>

        <article class="card insights-full">
          <div class="card-header">
            <div>
              <span class="eyebrow">Supportive Takeaways</span>
              <h2 class="card-title">Non-Judgmental Coaching Notes</h2>
            </div>
          </div>
          <div class="supportive-cards">
            ${supportiveNotes.map((n) => `
              <div class="insight-note">
                <h4>${escapeHtml(n.title)}</h4>
                <p>${escapeHtml(n.body)}</p>
              </div>
            `).join('')}
          </div>
        </article>
      </div>
    `;
  }

  // Event Listeners
  document.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn) {
      switchView(viewBtn.dataset.view);
      return;
    }

    const gotoBtn = e.target.closest('[data-goto]');
    if (gotoBtn) {
      switchView(gotoBtn.dataset.goto);
      return;
    }

    const moodBtn = e.target.closest('[data-quick-mood]');
    if (moodBtn) {
      state.quickMood = moodBtn.dataset.quickMood;
      saveState();
      renderDashboardMindset();
      showToast(`Today's mood tagged as ${state.quickMood}`);
      return;
    }

    const chartBtn = e.target.closest('[data-chart-mode]');
    if (chartBtn) {
      state.chartMode = chartBtn.dataset.chartMode;
      saveState();
      renderWeeklyChart();
      return;
    }

    const toggleRuleBtn = e.target.closest('[data-toggle-rule]');
    if (toggleRuleBtn) {
      const id = toggleRuleBtn.dataset.toggleRule;
      const rule = state.rules.find((r) => r.id === id);
      if (rule) {
        rule.keptToday = !rule.keptToday;
        saveState();
        renderTradingRules();
        renderDisciplineScore();
        renderWeeklyChart();
      }
      return;
    }

    const deleteRuleBtn = e.target.closest('[data-delete-rule]');
    if (deleteRuleBtn) {
      const id = deleteRuleBtn.dataset.deleteRule;
      state.rules = state.rules.filter((r) => r.id !== id);
      saveState();
      renderTradingRules();
      renderDisciplineScore();
      renderWeeklyChart();
      showToast('Trading rule removed');
      return;
    }

    const deleteJournalBtn = e.target.closest('[data-delete-journal]');
    if (deleteJournalBtn) {
      const id = deleteJournalBtn.dataset.deleteJournal;
      state.journal = state.journal.filter((j) => j.id !== id);
      saveState();
      renderJournalEntries();
      renderDashboard();
      if (currentView === 'insights') renderInsights();
      showToast('Journal entry removed');
      return;
    }

    if (e.target.id === 'restoreFromEmptyBtn' || e.target.id === 'restoreInsightsDemoBtn') {
      resetDemoData();
      return;
    }

    const demoActionBtn = e.target.closest('[data-demo-action]');
    if (demoActionBtn) {
      if (demoActionBtn.dataset.demoAction === 'reset') {
        resetDemoData();
      } else if (demoActionBtn.dataset.demoAction === 'clear') {
        clearAllData();
      }
      return;
    }

    if (e.target.id === 'clearFiltersBtn') {
      document.getElementById('journalSearchInput').value = '';
      document.getElementById('journalPlanFilter').value = 'all';
      renderJournalEntries();
      return;
    }

    const chatPromptBtn = e.target.closest('[data-chat-prompt]');
    if (chatPromptBtn) {
      submitAssistantMessage(chatPromptBtn.dataset.chatPrompt);
      return;
    }

    const guidedBtn = e.target.closest('[data-guided-flow]');
    if (guidedBtn) {
      startGuidedReflection(guidedBtn.dataset.guidedFlow);
    }
  });

  document.getElementById('quickCheckinBtn').addEventListener('click', () => {
    switchView('checkin');
  });

  document.getElementById('addRuleForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('newRuleInput');
    const text = input.value.trim();
    if (!text) return;

    state.rules.push({
      id: `r_${Date.now()}`,
      text,
      keptToday: false
    });
    input.value = '';
    saveState();
    renderTradingRules();
    renderDisciplineScore();
    renderWeeklyChart();
    showToast('Trading rule added');
  });

  // Pre-trade inputs live listener
  document.getElementById('preTradeForm').addEventListener('input', updatePreTradeLiveUI);
  document.getElementById('preTradeForm').addEventListener('change', updatePreTradeLiveUI);
  document.getElementById('toggleBreathBtn').addEventListener('click', toggleBreathingExercise);

  document.getElementById('preTradeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const values = getPreTradeFormValues();
    const pauseRecommended = updatePreTradeLiveUI();

    const now = new Date();
    const timeLabel = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

    const newCheckin = {
      id: `c_${Date.now()}`,
      date: toISODate(0),
      timeLabel,
      emotionalState: values.emotionalState,
      focus: values.focus,
      confidence: values.confidence,
      checklist: values.checklist,
      note: values.note,
      pauseRecommended
    };

    state.checkins.unshift(newCheckin);
    saveState();
    renderCheckinHistory();
    renderDashboard();

    const feedback = document.getElementById('checkinSaveFeedback');
    feedback.textContent = pauseRecommended
      ? 'Saved. Take a gentle pause whenever you need it.'
      : 'Check-in saved for today.';
    setTimeout(() => {
      feedback.textContent = '';
    }, 3500);

    showToast('Pre-trade check-in saved');
  });

  // Journal form & filters
  document.getElementById('journalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const date = document.getElementById('tradeDateInput').value || toISODate(0);
    const market = document.getElementById('tradeMarketInput').value.trim();
    const result = document.getElementById('tradeResultInput').value;
    const followedPlan = document.getElementById('followedPlanInput').value;
    const emotionBefore = document.getElementById('emotionBeforeInput').value;
    const emotionAfter = document.getElementById('emotionAfterInput').value;
    const reflection = document.getElementById('reflectionInput').value.trim();

    if (!market || !reflection) return;

    state.journal.unshift({
      id: `j_${Date.now()}`,
      date,
      market,
      result,
      emotionBefore,
      emotionAfter,
      followedPlan,
      reflection
    });

    saveState();
    e.target.reset();
    document.getElementById('tradeDateInput').value = toISODate(0);

    renderJournalEntries();
    renderDashboard();
    if (currentView === 'insights') renderInsights();

    const feedback = document.getElementById('journalSaveFeedback');
    feedback.textContent = 'Entry saved to local storage.';
    setTimeout(() => {
      feedback.textContent = '';
    }, 3000);

    showToast('Journal reflection saved');
  });

  document.getElementById('journalSearchInput').addEventListener('input', renderJournalEntries);
  document.getElementById('journalPlanFilter').addEventListener('change', renderJournalEntries);

  function resetDemoData() {
    state = createDefaultState();
    saveState();
    renderAll();
    showToast('Sample demo data restored');
  }

  function clearAllData() {
    state = {
      quickMood: '',
      chartMode: 'discipline',
      rules: [],
      checkins: [],
      journal: [],
      weeklyHistory: [],
      chatStage: 'idle',
      chatMessages: createDefaultChatMessages()
    };
    saveState();
    renderAll();
    showToast('Cleared all data to preview empty states');
  }

  // Demo controls
  document.getElementById('resetDemoBtn').addEventListener('click', resetDemoData);
  document.getElementById('clearAllBtn').addEventListener('click', clearAllData);

  // AI Mindset Assistant (Scripted Reflection Demo)
  const ADVISORY_BLOCK_PATTERN = /\b(buy|sell|short|long|signal|signals|predict|prediction|forecast|price target|target price|going up|going down|bullish|bearish|how much (should i |to )?(invest|risk|put|trade|bet)|position size|lot size|leverage|recommend|which stock|what stock|which coin|what crypto|entry price|exit price|should i trade|financial advice|ticker)\b/i;

  function renderChatMessages() {
    const container = document.getElementById('chatMessages');
    if (!container) return;

    container.innerHTML = state.chatMessages.map((msg) => `
      <div class="chat-bubble ${msg.role === 'user' ? 'user' : 'assistant'}${msg.boundary ? ' boundary' : ''}">
        <div>${escapeHtml(msg.text)}</div>
        <span class="chat-meta">${msg.role === 'user' ? 'You' : 'Demo Mindset Assistant'} · ${escapeHtml(msg.time || '')}</span>
      </div>
    `).join('');

    container.scrollTop = container.scrollHeight;
  }

  function appendChatMessage(role, text, boundary = false) {
    const nowTime = new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    state.chatMessages.push({
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      role,
      boundary,
      time: nowTime,
      text
    });
    if (state.chatMessages.length > 40) {
      state.chatMessages = state.chatMessages.slice(-40);
    }
    saveState();
    renderChatMessages();
  }

  function generateAssistantReply(userText) {
    const text = userText.trim();
    const lower = text.toLowerCase();

    // Hard boundary against financial advice, signals, predictions, and sizing
    if (ADVISORY_BLOCK_PATTERN.test(lower)) {
      state.chatStage = 'idle';
      return {
        boundary: true,
        text: 'I can’t give buy or sell signals, predict prices, recommend trades, or tell you how much to invest. I’m a demo mindset assistant here solely for reflection and discipline. What were you feeling before considering this move, and does it match your written plan?'
      };
    }

    // Multi-turn debrief continuation
    if (state.chatStage === 'debrief_emotion') {
      state.chatStage = 'debrief_plan';
      return {
        boundary: false,
        text: 'Thank you for naming that honestly. Looking back at the execution itself—did you follow your plan, including your entry criteria and stop?'
      };
    }

    if (state.chatStage === 'debrief_plan') {
      state.chatStage = 'idle';
      if (/\b(no|not|broke|didn't|didnt|chased|impulsive|revenge)\b/i.test(lower)) {
        return {
          boundary: false,
          text: 'Noticing a slip without beating yourself up is real progress. Before your next setup, what is one rule or pause habit that would help you protect your process?'
        };
      }
      return {
        boundary: false,
        text: 'Staying loyal to your plan—regardless of the outcome—is what builds lasting confidence. What helped you stay grounded during that trade?'
      };
    }

    // FOMO / urgency / chasing
    if (/\b(fomo|rush|rushed|urgent|urgency|miss out|chasing|chase|impatient|bored)\b/i.test(lower)) {
      state.chatStage = 'idle';
      return {
        boundary: false,
        text: 'That feeling of urgency is a helpful signal to slow down. Take two calm breaths away from the chart—does a valid setup exist in your written rules right now, or is it just the urge to act?'
      };
    }

    // Loss / frustration / tilt / anger
    if (/\b(loss|lost|red|frustrat|angry|upset|tilt|revenge|regret|bad trade)\b/i.test(lower)) {
      state.chatStage = 'debrief_plan';
      return {
        boundary: false,
        text: 'A tough trade can stir up frustration fast, and it’s okay to feel that. Step back for a moment: what were you feeling before this trade, and did you follow your plan?'
      };
    }

    // Trading rules / discipline / habits
    if (/\b(rule|rules|habit|habits|discipline|plan|checklist)\b/i.test(lower)) {
      state.chatStage = 'idle';
      const totalRules = state.rules.length;
      const keptRules = state.rules.filter((r) => r.keptToday).length;
      if (totalRules > 0) {
        return {
          boundary: false,
          text: `You’ve honored ${keptRules} of ${totalRules} trading rules so far today. Which rule feels easiest to uphold right now, and which one needs a gentle reminder before your next decision?`
        };
      }
      return {
        boundary: false,
        text: 'Clear, simple guardrails make discipline much lighter in the heat of the moment. What are 1 or 2 personal rules you want to commit to for your next session?'
      };
    }

    // Last trade / journal reflection
    if (/\b(last trade|recent trade|journal|reflect|reflection|debrief|review)\b/i.test(lower)) {
      state.chatStage = 'debrief_emotion';
      const latest = state.journal[0];
      if (latest) {
        return {
          boundary: false,
          text: `Looking at your recent ${latest.market} entry (logged as "${latest.emotionBefore}" beforehand and Plan: ${latest.followedPlan}), what stands out most about your mindset before entering—and did you follow your plan?`
        };
      }
      return {
        boundary: false,
        text: 'Let’s look at your most recent session together. What were you feeling before the trade, and did you follow your plan?'
      };
    }

    // Calm / win / confidence
    if (/\b(win|won|green|calm|focused|patient|good|great|confident)\b/i.test(lower)) {
      state.chatStage = 'idle';
      return {
        boundary: false,
        text: 'That steadiness is worth noting. Even after a good moment or win, staying detached helps keep overconfidence quiet—are you still sticking strictly to your checklist for whatever comes next?'
      };
    }

    // Default supportive reflection prompt
    state.chatStage = 'debrief_emotion';
    return {
      boundary: false,
      text: 'Thank you for sharing that. To anchor your awareness right now: what were you feeling before your last trade (or setup), and did you follow your plan?'
    };
  }

  function submitAssistantMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;

    appendChatMessage('user', text, false);

    const reply = generateAssistantReply(text);
    setTimeout(() => {
      appendChatMessage('assistant', reply.text, reply.boundary);
    }, 260);
  }

  function startGuidedReflection(flow) {
    const prompts = {
      debrief: {
        stage: 'debrief_emotion',
        text: 'Let’s do a quick, judgment-free post-trade debrief. What were you feeling before this trade?'
      },
      urge: {
        stage: 'idle',
        text: 'Let’s pause together before clicking anything. Notice your breathing for 10 seconds—is this urge coming from your written setup, or from boredom, FOMO, or wanting quick action?'
      },
      rules: {
        stage: 'idle',
        text: state.rules.length
          ? `You currently have ${state.rules.filter((r) => r.keptToday).length}/${state.rules.length} rules marked kept today. Which rule protects you most when markets speed up?`
          : 'Think of one guardrail that protects your calmest self—like a daily trade limit or mandatory pause after a loss. Which rule matters most to you right now?'
      },
      recovery: {
        stage: 'debrief_plan',
        text: 'One outcome never defines your skill. Taking a breath—did you follow your plan on that trade, or did emotions pull you off course?'
      }
    };

    const selected = prompts[flow];
    if (!selected) return;
    state.chatStage = selected.stage;
    appendChatMessage('assistant', selected.text, false);
  }

  document.getElementById('assistantForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('assistantInput');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    submitAssistantMessage(text);
  });

  document.getElementById('resetChatBtn').addEventListener('click', () => {
    state.chatStage = 'idle';
    state.chatMessages = createDefaultChatMessages();
    saveState();
    renderChatMessages();
    showToast('Demo assistant chat reset');
  });

  function renderAll() {
    renderDashboard();
    updatePreTradeLiveUI();
    renderCheckinHistory();
    renderJournalEntries();
    renderChatMessages();
    if (currentView === 'insights') {
      renderInsights();
    }
  }

  // Initial render
  renderAll();

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // The app remains fully usable when service workers are unavailable.
      });
    });
  }
})();
