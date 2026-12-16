/**
 * 循環作動薬 疾患別投与プロトコル & γ⇔mL/hr 計算エンジン
 */
(function () {
  'use strict';

  const STORAGE_KEY_MIXES = 'vasoactive_custom_mixes_v1';

  // =========================================================================
  // Application State
  // =========================================================================
  const DEFAULT_PATIENT = {
    weight: 60,
    sbp: 84,
    dbp: 48,
    hr: 105,
    lvef: 'preserved', // 'preserved' | 'reduced' | 'unknown'
    route: 'piv',      // 'piv' | 'cvc'
    renal: 'normal',   // 'normal' | 'moderate' | 'severe'
    flags: {
      asthma: false,
      betaBlocker: false,
      pde5: false,
      rvInfarct: false,
      qtProlonged: false,
      wpw: false,
      tbi: false,
      pregnant: false
    }
  };

  const state = {
    activeTab: 'protocol',       // 'protocol' | 'catalog' | 'settings'
    selectedGroup: 'shock',
    selectedDiseaseId: 'septic_shock',
    catalogCategory: 'all',
    catalogQuery: '',
    modalDrugId: null,
    modalDoseVal: null,
    patient: clonePatient(DEFAULT_PATIENT),
    // drugId -> { mode: 'preset', presetIndex: 0 } | { mode: 'custom', amount: X, volume: Y }
    customMixes: loadCustomMixes()
  };

  function clonePatient(src) {
    return {
      weight: src.weight,
      sbp: src.sbp,
      dbp: src.dbp,
      hr: src.hr,
      lvef: src.lvef,
      route: src.route,
      renal: src.renal,
      flags: Object.assign({
        asthma: false,
        betaBlocker: false,
        pde5: false,
        rvInfarct: false,
        qtProlonged: false,
        wpw: false,
        tbi: false,
        pregnant: false
      }, src.flags || {})
    };
  }

  function loadCustomMixes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MIXES);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore storage errors */ }
    return {};
  }

  function saveCustomMixes() {
    try {
      localStorage.setItem(STORAGE_KEY_MIXES, JSON.stringify(state.customMixes));
    } catch (e) { /* ignore */ }
  }

  // =========================================================================
  // Math & Formulation Engine
  // =========================================================================
  function getActiveMix(drugId) {
    const drug = window.DRUG_DATABASE[drugId];
    const saved = state.customMixes[drugId];
    if (saved && saved.mode === 'custom' && saved.amount > 0 && saved.volume > 0) {
      const conc = saved.amount / saved.volume;
      return {
        mode: 'custom',
        presetIndex: -1,
        amount: saved.amount,
        volume: saved.volume,
        conc,
        label: `カスタム ${saved.amount}${drug.amountUnit} / ${saved.volume}mL (${formatConc(conc)} ${drug.amountUnit}/mL)`
      };
    }
    const idx = saved && typeof saved.presetIndex === 'number' && drug.mixPresets[saved.presetIndex]
      ? saved.presetIndex
      : (drug.defaultMixIndex || 0);
    const preset = drug.mixPresets[idx] || drug.mixPresets[0];
    const conc = preset.amount / preset.volume;
    return {
      mode: 'preset',
      presetIndex: idx,
      amount: preset.amount,
      volume: preset.volume,
      conc,
      label: preset.label,
      concNote: preset.concNote
    };
  }

  function doseToRate(drug, dose, weight, mix) {
    if (!drug || drug.doseUnit === 'bolus' || !mix || mix.conc <= 0 || dose < 0) return null;
    const C = mix.conc; // mg/mL (or U/mL or g/mL)
    switch (drug.doseUnit) {
      case 'gamma':     return (dose * weight * 0.06) / C;
      case 'ug_min':    return (dose * 0.06) / C;
      case 'u_min':     return (dose * 60) / C;
      case 'mg_hr':     return dose / C;
      case 'mg_min':    return (dose * 60) / C;
      case 'mg_kg_hr':  return (dose * weight) / C;
      case 'g_hr':      return dose / C;
      default:          return null;
    }
  }

  function rateToDose(drug, rateMlHr, weight, mix) {
    if (!drug || drug.doseUnit === 'bolus' || !mix || mix.conc <= 0 || rateMlHr < 0) return null;
    const C = mix.conc;
    switch (drug.doseUnit) {
      case 'gamma':     return weight > 0 ? (rateMlHr * C) / (weight * 0.06) : 0;
      case 'ug_min':    return (rateMlHr * C) / 0.06;
      case 'u_min':     return (rateMlHr * C) / 60;
      case 'mg_hr':     return rateMlHr * C;
      case 'mg_min':    return (rateMlHr * C) / 60;
      case 'mg_kg_hr':  return weight > 0 ? (rateMlHr * C) / weight : 0;
      case 'g_hr':      return rateMlHr * C;
      default:          return null;
    }
  }

  function formatConc(val) {
    if (val >= 10) return Number(val.toFixed(1)).toString();
    if (val >= 1) return Number(val.toFixed(2)).toString();
    if (val >= 0.05) return Number(val.toFixed(3)).toString();
    return Number(val.toFixed(4)).toString();
  }

  function formatRate(val) {
    if (val === null || !isFinite(val)) return '—';
    if (val === 0) return '0.0';
    if (val < 1) return val.toFixed(2);
    if (val < 100) return val.toFixed(1);
    return Math.round(val).toString();
  }

  function formatDose(val, unit) {
    if (val === null || !isFinite(val)) return '—';
    if (unit === 'gamma') {
      if (val < 0.05) return Number(val.toFixed(4)).toString();
      if (val < 1) return Number(val.toFixed(3)).toString();
      return Number(val.toFixed(2)).toString();
    }
    if (unit === 'u_min') return Number(val.toFixed(3)).toString();
    return Number(val.toFixed(2)).toString();
  }

  function shortUnit(unit) {
    switch (unit) {
      case 'gamma': return 'γ';
      case 'ug_min': return 'µg/min';
      case 'u_min': return 'U/min';
      case 'mg_hr': return 'mg/hr';
      case 'mg_min': return 'mg/min';
      case 'mg_kg_hr': return 'mg/kg/hr';
      case 'g_hr': return 'g/hr';
      default: return '';
    }
  }

  function getSecondaryConversionText(drug, dose, weight) {
    if (drug.doseUnit === 'gamma') {
      const mgPerHr = dose * weight * 0.06;
      const ugPerMin = dose * weight;
      return `${mgPerHr < 1 ? mgPerHr.toFixed(2) : mgPerHr.toFixed(1)} mg/hr (${Math.round(ugPerMin)} µg/min)`;
    }
    if (drug.doseUnit === 'mg_min') {
      return `${(dose * 60).toFixed(0)} mg/hr`;
    }
    if (drug.doseUnit === 'mg_kg_hr') {
      return `${(dose * weight).toFixed(1)} mg/hr`;
    }
    if (drug.doseUnit === 'u_min') {
      return `${(dose * 60).toFixed(2)} U/hr`;
    }
    if (drug.doseUnit === 'mg_hr') {
      return `${(dose / 60).toFixed(2)} mg/min`;
    }
    return '';
  }

  function getPatientWithDerived() {
    const p = state.patient;
    const weight = Math.max(20, Math.min(250, Number(p.weight) || 60));
    const sbp = Math.max(30, Math.min(300, Number(p.sbp) || 100));
    const dbp = Math.max(15, Math.min(200, Number(p.dbp) || 60));
    const hr = Math.max(15, Math.min(280, Number(p.hr) || 80));
    const map = Math.round((sbp + 2 * dbp) / 3);
    const pp = sbp - dbp;
    const si = sbp > 0 ? hr / sbp : 0;
    return Object.assign({}, p, { weight, sbp, dbp, hr, map, pp, si });
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // =========================================================================
  // Rendering: Patient Metrics & Controls
  // =========================================================================
  function renderPresets() {
    const container = document.getElementById('presetChips');
    container.innerHTML = window.PATIENT_PRESETS.map(pr =>
      `<button type="button" class="preset-chip" data-preset="${esc(pr.id)}">${esc(pr.label)}</button>`
    ).join('');
  }

  function syncPatientInputsFromState() {
    const p = state.patient;
    document.getElementById('inputWeight').value = p.weight;
    document.getElementById('inputSbp').value = p.sbp;
    document.getElementById('inputDbp').value = p.dbp;
    document.getElementById('inputHr').value = p.hr;

    document.querySelectorAll('.segmented-control').forEach(seg => {
      const field = seg.dataset.field;
      seg.querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.val === p[field]);
      });
    });

    document.querySelectorAll('#flagsGrid .flag-chip').forEach(chip => {
      const flag = chip.dataset.flag;
      chip.classList.toggle('active', !!p.flags[flag]);
    });
  }

  function renderHemodynamics() {
    const p = getPatientWithDerived();
    document.getElementById('valMap').innerHTML = `${p.map} <small>mmHg</small>`;
    document.getElementById('valPp').innerHTML = `${p.pp} <small>mmHg</small>`;
    document.getElementById('valSi').textContent = p.si.toFixed(2);

    const cellMap = document.getElementById('cellMap');
    cellMap.className = 'hemo-cell ' + (p.map < 65 ? 'danger' : p.map >= 120 ? 'warn' : 'ok');

    const cellSi = document.getElementById('cellSi');
    cellSi.className = 'hemo-cell ' + (p.si >= 1.0 ? 'danger' : p.si >= 0.8 ? 'warn' : 'ok');

    const cellPp = document.getElementById('cellPp');
    cellPp.className = 'hemo-cell ' + (p.pp < 25 ? 'warn' : '');

    const tag = document.getElementById('hemoStatusTag');
    if (p.map < 65 || p.sbp < 90) {
      tag.textContent = '低血圧 / ショック域';
      tag.style.color = '#dc2626';
    } else if (p.sbp >= 180 || p.dbp >= 120) {
      tag.textContent = '高血圧緊急症域';
      tag.style.color = '#d97706';
    } else if (p.hr >= 130) {
      tag.textContent = '著明頻脈';
      tag.style.color = '#7c3aed';
    } else if (p.hr < 50) {
      tag.textContent = '徐脈';
      tag.style.color = '#7c3aed';
    } else {
      tag.textContent = 'バイタル入力反映中';
      tag.style.color = '#16a34a';
    }

    // Compact nav bar summary for smaller screens
    const navSum = document.getElementById('navPatientSummary');
    navSum.textContent = `${p.weight}kg | BP ${p.sbp}/${p.dbp} (MAP ${p.map}) | HR ${p.hr}`;
  }

  // =========================================================================
  // Rendering: TAB 1 - Disease Protocols
  // =========================================================================
  function renderDiseaseSelector() {
    const groupTabs = document.getElementById('diseaseGroupTabs');
    const allGroups = [{ id: 'all', label: '全疾患', icon: '🏥' }].concat(window.DISEASE_GROUPS);
    groupTabs.innerHTML = allGroups.map(g => {
      const count = g.id === 'all'
        ? window.DISEASE_PROTOCOLS.length
        : window.DISEASE_PROTOCOLS.filter(d => d.group === g.id).length;
      return `<button type="button" class="group-tab ${state.selectedGroup === g.id ? 'active' : ''}" data-group="${esc(g.id)}">
        <span>${g.icon}</span> ${esc(g.label)} <span style="opacity:.75;font-size:.72rem;">(${count})</span>
      </button>`;
    }).join('');

    const visibleDiseases = state.selectedGroup === 'all'
      ? window.DISEASE_PROTOCOLS
      : window.DISEASE_PROTOCOLS.filter(d => d.group === state.selectedGroup);

    const pillGrid = document.getElementById('diseasePillGrid');
    pillGrid.innerHTML = visibleDiseases.map(d => `
      <button type="button" class="disease-btn ${state.selectedDiseaseId === d.id ? 'active' : ''}" data-disease="${esc(d.id)}">
        <span class="disease-btn-name">${esc(d.name)}</span>
        <span class="disease-btn-sub">${esc(d.subtitle)}</span>
      </button>
    `).join('');
  }

  function renderMixOptionsHtml(drugId, mix) {
    const drug = window.DRUG_DATABASE[drugId];
    let opts = drug.mixPresets.map((pr, idx) =>
      `<option value="preset:${idx}" ${mix.mode === 'preset' && mix.presetIndex === idx ? 'selected' : ''}>${esc(pr.label)}</option>`
    ).join('');
    if (mix.mode === 'custom') {
      opts += `<option value="custom" selected>${esc(mix.label)}</option>`;
    }
    return opts;
  }

  function renderProtocolDrugCard(item, p) {
    const drug = window.DRUG_DATABASE[item.drugId];
    const mix = getActiveMix(item.drugId);
    const isInfusion = drug.doseUnit !== 'bolus';
    const uShort = shortUnit(drug.doseUnit);

    let calcHtml = '';
    if (item.priority === 'avoid') {
      calcHtml = `
        <div class="calc-dosing-box">
          <div style="font-size:.82rem; font-weight:800; color:#991b1b;">⛔ この病態・患者背景では原則回避／禁忌</div>
          <div style="font-size:.76rem; color:#7f1d1d;">${esc(item.dynamicWarn || item.note)}</div>
        </div>`;
    } else {
      let bolusHtml = item.bolusText
        ? `<div class="bolus-highlight-bar">💉 初期/単回：${esc(item.bolusText)}</div>`
        : '';

      let infusionHtml = '';
      if (isInfusion) {
        const startDose = item.customStart != null ? item.customStart : drug.dosing.start;
        const rangeMin = item.customRange ? item.customRange[0] : drug.dosing.usualMin;
        const rangeMax = item.customRange ? item.customRange[1] : drug.dosing.usualMax;

        const startRate = doseToRate(drug, startDose, p.weight, mix);
        const minRate = doseToRate(drug, rangeMin, p.weight, mix);
        const maxRate = doseToRate(drug, rangeMax, p.weight, mix);

        const secStart = getSecondaryConversionText(drug, startDose, p.weight);

        infusionHtml = `
          <div class="mix-selector-row">
            <label>希釈組成:</label>
            <select class="mix-select" data-mix-drug="${esc(drug.id)}" aria-label="${esc(drug.nameJa)}の希釈組成">
              ${renderMixOptionsHtml(drug.id, mix)}
            </select>
          </div>
          <div class="rate-highlight-grid">
            <div class="rate-tile">
              <div class="rate-tile-label">開始目安（${p.weight}kg換算）</div>
              <div class="rate-tile-main">${formatRate(startRate)} mL/hr</div>
              <div class="rate-tile-sub">${formatDose(startDose, drug.doseUnit)} ${uShort}${secStart ? ` · ${secStart}` : ''}</div>
            </div>
            <div class="rate-tile">
              <div class="rate-tile-label">通常調整レンジ</div>
              <div class="rate-tile-main">${formatRate(minRate)}〜${formatRate(maxRate)} mL/hr</div>
              <div class="rate-tile-sub">${formatDose(rangeMin, drug.doseUnit)}〜${formatDose(rangeMax, drug.doseUnit)} ${uShort}</div>
            </div>
          </div>`;
      }

      const warnHtml = item.dynamicWarn
        ? `<div class="dynamic-warn-bar">⚠️ ${esc(item.dynamicWarn)}</div>`
        : '';

      calcHtml = `<div class="calc-dosing-box">${bolusHtml}${infusionHtml}${warnHtml}</div>`;
    }

    return `
      <article class="p-drug-card prio-${esc(item.priority)}">
        <div class="p-drug-top">
          <div class="drug-title-wrap">
            <div class="drug-abbr-line">
              <span class="drug-abbr">${esc(drug.abbr)}</span>
              <span class="drug-name-ja">${esc(drug.nameJa)}</span>
            </div>
            <div class="drug-brand-sub">${esc(drug.brandJa)}</div>
          </div>
          <span class="prio-badge prio-${esc(item.priority)}">${esc(item.badgeText)}</span>
        </div>
        <p class="p-drug-indication">${esc(item.indication)}</p>
        ${calcHtml}
        <p class="p-drug-note"><strong>調整・注意：</strong>${esc(item.note)}</p>
        <div class="p-drug-footer">
          <div class="receptor-pills">
            ${drug.receptors.map(r => `<span class="receptor-pill">${esc(r)}</span>`).join('')}
          </div>
          <button type="button" class="btn-detail-sm" data-open-modal="${esc(drug.id)}">
            ${isInfusion ? 'γ⇔mL/hr計算・詳細 ▸' : '詳細・注意点 ▸'}
          </button>
        </div>
      </article>
    `;
  }

  function renderProtocolOutput() {
    const p = getPatientWithDerived();
    const proto = window.DISEASE_PROTOCOLS.find(d => d.id === state.selectedDiseaseId) || window.DISEASE_PROTOCOLS[0];
    const evalResult = proto.evaluate(p);

    const alertsHtml = evalResult.alerts.length
      ? `<div class="alerts-stack">
          ${evalResult.alerts.map(a => `
            <div class="clinical-alert level-${esc(a.level)}">
              <span class="alert-icon-badge">${a.level === 'danger' ? '🚨' : a.level === 'warning' ? '⚠️' : 'ℹ️'}</span>
              <div class="alert-body">
                <strong>${esc(a.title)}</strong>
                <p>${esc(a.body)}</p>
              </div>
            </div>
          `).join('')}
        </div>`
      : '';

    const stepsHtml = evalResult.steps.map(step => `
      <section class="step-section">
        <h3 class="step-heading">${esc(step.stepTitle)}</h3>
        <div class="protocol-drugs-grid">
          ${step.drugs.map(item => renderProtocolDrugCard(item, p)).join('')}
        </div>
      </section>
    `).join('');

    const checklistHtml = `
      <section class="checklist-box">
        <h3>✅ 同時並行で進める必須管理・チェックリスト</h3>
        <ul class="checklist-items">
          ${evalResult.supportChecklist.map((text, idx) => `
            <li>
              <input type="checkbox" id="chk_${esc(proto.id)}_${idx}" />
              <label for="chk_${esc(proto.id)}_${idx}">${esc(text)}</label>
            </li>
          `).join('')}
        </ul>
      </section>
    `;

    const ev = window.PROTOCOL_EVIDENCE && window.PROTOCOL_EVIDENCE[proto.id];
    const evidenceHtml = ev ? `
      <section id="protocolEvidenceSection" class="evidence-box">
        <div class="evidence-header">
          <h3>📚 根拠ガイドライン・主要エビデンス（RCT）</h3>
          <span style="font-size:.72rem;color:var(--text-muted);font-weight:600;">リンクから PubMed で原著・関連文献を確認できます</span>
        </div>

        <div>
          <div class="evidence-sub-kicker">参照ガイドライン</div>
          <div class="evidence-list">
            ${ev.guidelines.map(g => `
              <div class="evidence-item">
                <div class="evidence-item-top">
                  <div class="evidence-title-row">
                    <span class="evidence-name">${esc(g.name)}</span>
                    <span class="evidence-org">${esc(g.org)}</span>
                  </div>
                  <a class="evidence-link" href="${esc(g.searchUrl)}" target="_blank" rel="noopener noreferrer">PubMedで確認 ↗</a>
                </div>
                <span class="evidence-grade">推奨：${esc(g.grade)}</span>
                <p class="evidence-desc">${esc(g.keyRec)}</p>
              </div>
            `).join('')}
          </div>
        </div>

        ${ev.trials && ev.trials.length ? `
          <div>
            <div class="evidence-sub-kicker">根拠となる主要臨床試験（RCT・重要研究）</div>
            <div class="evidence-list">
              ${ev.trials.map(t => `
                <div class="evidence-item trial-item">
                  <div class="evidence-item-top">
                    <div class="evidence-title-row">
                      <span class="evidence-name">${esc(t.acronym)}</span>
                      <span class="evidence-citation">${esc(t.citation)}</span>
                    </div>
                    <a class="evidence-link" href="${esc(t.searchUrl)}" target="_blank" rel="noopener noreferrer">PubMedで原著検索 ↗</a>
                  </div>
                  <p class="evidence-desc">${esc(t.finding)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${ev.japanNote ? `<div class="japan-note-box">${esc(ev.japanNote)}</div>` : ''}
      </section>
    ` : '';

    const container = document.getElementById('protocolOutput');
    container.innerHTML = `
      <div class="protocol-head">
        <div>
          <h2>${esc(proto.name)}</h2>
          <div class="protocol-sub">${esc(proto.subtitle)}</div>
          <p class="protocol-summary">${esc(proto.summary)}</p>
        </div>
        <div class="protocol-head-actions">
          ${ev ? `<button type="button" id="btnJumpEvidence" class="btn-ghost-sm">📚 根拠・RCTを見る ↓</button>` : ''}
          <button type="button" id="btnCopyProtocolSummary" class="btn-copy-order">📋 プロトコル要約をコピー</button>
        </div>
      </div>

      <div class="target-banner status-${esc(evalResult.target.status)}">
        <div class="target-banner-top">
          <span class="target-kicker">🎯 ${esc(evalResult.target.label)}</span>
          <span class="target-status-pill">${esc(evalResult.target.statusLabel)}</span>
        </div>
        <div class="target-metric">${esc(evalResult.target.metricText)}</div>
        <div class="target-rationale">${esc(evalResult.target.rationale)}</div>
      </div>

      ${alertsHtml}
      ${stepsHtml}
      ${checklistHtml}
      ${evidenceHtml}
    `;

    document.getElementById('btnCopyProtocolSummary').addEventListener('click', () => copyProtocolSummary(proto, evalResult, p));
    const jumpBtn = document.getElementById('btnJumpEvidence');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        const sec = document.getElementById('protocolEvidenceSection');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function copyProtocolSummary(proto, evalResult, p) {
    const lines = [];
    lines.push(`【循環作動薬プロトコル】${proto.name}`);
    lines.push(`患者: 体重 ${p.weight}kg / BP ${p.sbp}/${p.dbp} (MAP ${p.map}) / HR ${p.hr} / LVEF:${p.lvef} / ルート:${p.route.toUpperCase()} / 腎:${p.renal}`);
    lines.push(`目標: ${evalResult.target.metricText}`);
    lines.push('');
    evalResult.steps.forEach(st => {
      lines.push(`■ ${st.stepTitle}`);
      st.drugs.forEach(item => {
        if (item.priority === 'avoid') return;
        const drug = window.DRUG_DATABASE[item.drugId];
        const mix = getActiveMix(item.drugId);
        let desc = `  - ${drug.nameJa} [${item.badgeText}]`;
        if (item.bolusText) desc += ` | 初期: ${item.bolusText}`;
        if (drug.doseUnit !== 'bolus') {
          const startDose = item.customStart != null ? item.customStart : drug.dosing.start;
          const rMin = item.customRange ? item.customRange[0] : drug.dosing.usualMin;
          const rMax = item.customRange ? item.customRange[1] : drug.dosing.usualMax;
          const sRate = formatRate(doseToRate(drug, startDose, p.weight, mix));
          const minR = formatRate(doseToRate(drug, rMin, p.weight, mix));
          const maxR = formatRate(doseToRate(drug, rMax, p.weight, mix));
          desc += ` | 組成:${mix.amount}${drug.amountUnit}/${mix.volume}mL | 開始 ${formatDose(startDose, drug.doseUnit)}${shortUnit(drug.doseUnit)} (${sRate} mL/hr) / 通常 ${formatDose(rMin, drug.doseUnit)}-${formatDose(rMax, drug.doseUnit)}${shortUnit(drug.doseUnit)} (${minR}-${maxR} mL/hr)`;
        }
        lines.push(desc);
      });
    });

    const ev = window.PROTOCOL_EVIDENCE && window.PROTOCOL_EVIDENCE[proto.id];
    if (ev && ev.guidelines && ev.guidelines.length) {
      lines.push('');
      lines.push(`根拠ガイドライン: ${ev.guidelines.map(g => g.name).join(' / ')}`);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines.join('\n')).then(() => showToast('プロトコル要約をクリップボードにコピーしました'));
    } else {
      window.prompt('コピーしてください:', lines.join('\n'));
    }
  }

  // =========================================================================
  // Rendering: TAB 2 - All Drugs Catalog & Quick Calculator
  // =========================================================================
  function renderCatalog() {
    const p = getPatientWithDerived();
    const drugs = Object.values(window.DRUG_DATABASE);

    const catTabs = document.getElementById('drugCategoryTabs');
    catTabs.innerHTML = window.DRUG_CATEGORIES.map(c => {
      const cnt = c.id === 'all' ? drugs.length : drugs.filter(d => d.category === c.id).length;
      return `<button type="button" class="group-tab ${state.catalogCategory === c.id ? 'active' : ''}" data-cat="${esc(c.id)}">
        <span style="width:8px;height:8px;border-radius:50%;background:${c.color};display:inline-block;"></span>
        ${esc(c.label)} (${cnt})
      </button>`;
    }).join('');

    const q = state.catalogQuery.trim().toLowerCase();
    const filtered = drugs.filter(d => {
      if (state.catalogCategory !== 'all' && d.category !== state.catalogCategory) return false;
      if (!q) return true;
      return [d.nameJa, d.nameEn, d.brandJa, d.abbr, d.mechanism].join(' ').toLowerCase().includes(q);
    });

    const grid = document.getElementById('drugCatalogGrid');
    if (!filtered.length) {
      grid.innerHTML = `<div class="protocol-card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">該当する薬剤がありません。検索条件を変更してください。</div>`;
      return;
    }

    grid.innerHTML = filtered.map(drug => {
      const mix = getActiveMix(drug.id);
      const isInf = drug.doseUnit !== 'bolus';
      const uShort = shortUnit(drug.doseUnit);
      const catObj = window.DRUG_CATEGORIES.find(c => c.id === drug.category) || { label: '', color: '#64748b' };

      let calcHtml = '';
      if (isInf) {
        const sRate = doseToRate(drug, drug.dosing.start, p.weight, mix);
        const minR = doseToRate(drug, drug.dosing.usualMin, p.weight, mix);
        const maxR = doseToRate(drug, drug.dosing.usualMax, p.weight, mix);
        calcHtml = `
          <div class="calc-dosing-box">
            <div class="mix-selector-row">
              <label>組成:</label>
              <select class="mix-select" data-mix-drug="${esc(drug.id)}">${renderMixOptionsHtml(drug.id, mix)}</select>
            </div>
            <div class="rate-highlight-grid">
              <div class="rate-tile">
                <div class="rate-tile-label">標準開始 (${p.weight}kg)</div>
                <div class="rate-tile-main">${formatRate(sRate)} mL/hr</div>
                <div class="rate-tile-sub">${formatDose(drug.dosing.start, drug.doseUnit)} ${uShort}</div>
              </div>
              <div class="rate-tile">
                <div class="rate-tile-label">通常レンジ</div>
                <div class="rate-tile-main">${formatRate(minR)}〜${formatRate(maxR)} mL/hr</div>
                <div class="rate-tile-sub">${formatDose(drug.dosing.usualMin, drug.doseUnit)}〜${formatDose(drug.dosing.usualMax, drug.doseUnit)} ${uShort}</div>
              </div>
            </div>
          </div>`;
      } else {
        calcHtml = `<div class="calc-dosing-box"><div class="bolus-highlight-bar">💉 ${esc(drug.dosing.titrationText)}</div></div>`;
      }

      return `
        <article class="p-drug-card" style="border-top-color:${catObj.color}">
          <div class="p-drug-top">
            <div class="drug-title-wrap">
              <div class="drug-abbr-line">
                <span class="drug-abbr">${esc(drug.abbr)}</span>
                <span class="drug-name-ja">${esc(drug.nameJa)}</span>
              </div>
              <div class="drug-brand-sub">${esc(drug.brandJa)}</div>
            </div>
            <span class="prio-badge" style="background:${catObj.color}18;color:${catObj.color};border:1px solid ${catObj.color}44;">${esc(catObj.label)}</span>
          </div>
          ${calcHtml}
          <div class="p-drug-footer">
            <div class="receptor-pills">${drug.receptors.map(r => `<span class="receptor-pill">${esc(r)}</span>`).join('')}</div>
            <button type="button" class="btn-detail-sm" data-open-modal="${esc(drug.id)}">
              ${isInf ? '双方向計算・早見表 ▸' : '詳細を見る ▸'}
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  // =========================================================================
  // Rendering: TAB 3 - Institution Formulation Settings
  // =========================================================================
  function renderSettings() {
    const tbody = document.getElementById('settingsTableBody');
    const infDrugs = Object.values(window.DRUG_DATABASE).filter(d => d.doseUnit !== 'bolus');
    tbody.innerHTML = infDrugs.map(drug => {
      const mix = getActiveMix(drug.id);
      return `
        <tr data-setting-drug="${esc(drug.id)}">
          <td>
            <strong>${esc(drug.nameJa)}</strong>
            <div style="font-size:.71rem;color:var(--text-muted);">${esc(drug.abbr)}</div>
          </td>
          <td><span class="receptor-pill">${esc(drug.unitLabel)}</span></td>
          <td>
            <select class="mix-select" data-setting-preset="${esc(drug.id)}">
              ${drug.mixPresets.map((pr, idx) =>
                `<option value="${idx}" ${mix.mode === 'preset' && mix.presetIndex === idx ? 'selected' : ''}>${esc(pr.label)}</option>`
              ).join('')}
              <option value="custom" ${mix.mode === 'custom' ? 'selected' : ''}>カスタム入力を使用</option>
            </select>
          </td>
          <td>
            <input type="number" step="any" min="0.01" class="custom-num-input" data-custom-amt="${esc(drug.id)}" value="${mix.amount}" />
            <span style="font-size:.75rem;font-weight:700;color:var(--text-muted);">${esc(drug.amountUnit)}</span>
          </td>
          <td>
            <input type="number" step="any" min="1" class="custom-num-input" data-custom-vol="${esc(drug.id)}" value="${mix.volume}" />
            <span style="font-size:.75rem;font-weight:700;color:var(--text-muted);">mL</span>
          </td>
          <td style="font-weight:800;color:var(--navy-dark);font-variant-numeric:tabular-nums;">
            ${formatConc(mix.conc)} ${esc(drug.amountUnit)}/mL
          </td>
        </tr>
      `;
    }).join('');
  }

  // =========================================================================
  // Rendering: Drug Detail & Interactive Bidirectional Calculator Modal
  // =========================================================================
  function openDrugModal(drugId) {
    const drug = window.DRUG_DATABASE[drugId];
    if (!drug) return;
    state.modalDrugId = drugId;
    state.modalDoseVal = drug.dosing.start;
    renderDrugModal();
    document.getElementById('drugModalBackdrop').classList.remove('hidden');
  }

  function closeDrugModal() {
    state.modalDrugId = null;
    document.getElementById('drugModalBackdrop').classList.add('hidden');
  }

  function renderDrugModal() {
    if (!state.modalDrugId) return;
    const drug = window.DRUG_DATABASE[state.modalDrugId];
    const p = getPatientWithDerived();
    const mix = getActiveMix(drug.id);
    const isInf = drug.doseUnit !== 'bolus';
    const uShort = shortUnit(drug.doseUnit);
    const catObj = window.DRUG_CATEGORIES.find(c => c.id === drug.category) || { label: '', color: '#0b2545' };

    document.getElementById('modalBadges').innerHTML = `
      <span class="prio-badge" style="background:${catObj.color};color:#fff;">${esc(catObj.label)}</span>
      <span class="drug-abbr">${esc(drug.abbr)}</span>
      ${drug.receptors.map(r => `<span class="receptor-pill">${esc(r)}</span>`).join('')}
    `;
    document.getElementById('modalDrugTitle').textContent = `${drug.nameJa} (${drug.nameEn})`;
    document.getElementById('modalDrugSub').textContent = `${drug.brandJa} ｜ 根拠: ${drug.reference}`;

    let converterHtml = '';
    let tableHtml = '';

    if (isInf) {
      const curDose = state.modalDoseVal != null ? state.modalDoseVal : drug.dosing.start;
      const curRate = doseToRate(drug, curDose, p.weight, mix);
      const secText = getSecondaryConversionText(drug, curDose, p.weight);
      const sliderMax = drug.dosing.max;
      const sliderStep = drug.dosing.step >= 0.5 ? drug.dosing.step / 2 : (drug.dosing.step || 0.01);

      converterHtml = `
        <section class="modal-section">
          <h3>🧮 双方向リアルタイム計算機（現在体重: ${p.weight} kg）</h3>
          <div class="converter-box">
            <div class="mix-selector-row">
              <label>希釈組成:</label>
              <select id="modalMixSelect" class="mix-select">${renderMixOptionsHtml(drug.id, mix)}</select>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:.75rem;color:#1e3a8a;">
              <span>任意カスタム変更:</span>
              <input id="modalCustomAmt" type="number" step="any" min="0.01" class="custom-num-input" value="${mix.amount}" />
              <strong>${esc(drug.amountUnit)} /</strong>
              <input id="modalCustomVol" type="number" step="any" min="1" class="custom-num-input" value="${mix.volume}" />
              <strong>mL</strong>
              <span style="margin-left:auto;font-weight:800;">濃度: ${formatConc(mix.conc)} ${esc(drug.amountUnit)}/mL</span>
            </div>
            <div class="converter-grid">
              <div class="converter-input-wrap">
                <label for="modalDoseInput">投与量 (${esc(drug.unitLabel)})</label>
                <input id="modalDoseInput" type="number" step="any" min="0" value="${formatDose(curDose, drug.doseUnit)}" />
              </div>
              <div class="converter-arrow">⇄</div>
              <div class="converter-input-wrap">
                <label for="modalRateInput">シリンジポンプ流速 (mL/hr)</label>
                <input id="modalRateInput" type="number" step="any" min="0" value="${formatRate(curRate)}" />
              </div>
            </div>
            <input id="modalDoseSlider" class="range-slider" type="range" min="0" max="${sliderMax}" step="${sliderStep}" value="${Math.min(sliderMax, curDose)}" />
            <div id="modalSecondaryNote" style="font-size:.78rem;font-weight:700;color:#1e40af;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
              <span>換算目安: ${esc(secText || '—')}</span>
              <span>通常レンジ: ${formatDose(drug.dosing.usualMin, drug.doseUnit)}〜${formatDose(drug.dosing.usualMax, drug.doseUnit)} ${uShort} (上限 ${drug.dosing.max})</span>
            </div>
          </div>
        </section>
      `;

      if (drug.dosing.tableSteps && drug.dosing.tableSteps.length) {
        tableHtml = `
          <section class="modal-section">
            <h3>📊 流速早見表（体重 ${p.weight} kg・${mix.amount}${drug.amountUnit}/${mix.volume}mL 組成）</h3>
            <div class="rate-table-wrap">
              <table class="rate-table">
                <thead>
                  <tr>
                    <th>投与量 (${esc(uShort)})</th>
                    <th>流速 (mL/hr)</th>
                    <th>別単位換算</th>
                    <th>目安</th>
                  </tr>
                </thead>
                <tbody>
                  ${drug.dosing.tableSteps.map(stepVal => {
                    const r = doseToRate(drug, stepVal, p.weight, mix);
                    const isStart = stepVal === drug.dosing.start;
                    const noteTag = isStart ? '標準開始' : (stepVal >= drug.dosing.usualMin && stepVal <= drug.dosing.usualMax ? '通常域' : (stepVal > drug.dosing.usualMax ? '高用量' : '低用量'));
                    return `
                      <tr class="${isStart ? 'highlight-row' : ''}">
                        <td><strong>${formatDose(stepVal, drug.doseUnit)} ${esc(uShort)}</strong></td>
                        <td style="color:var(--primary);font-weight:800;">${formatRate(r)} mL/hr</td>
                        <td>${esc(getSecondaryConversionText(drug, stepVal, p.weight) || '—')}</td>
                        <td>${noteTag}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </section>
        `;
      }
    }

    let bolusSectionHtml = '';
    if (drug.bolusCalc) {
      const items = Object.values(drug.bolusCalc).map(b => {
        let calcStr = b.fixed || '';
        if (b.perKg) {
          const low = Math.min(b.max || 9999, Math.round(p.weight * b.perKg * 100) / 100);
          if (b.perKgHigh) {
            const high = Math.min(b.max || 9999, Math.round(p.weight * b.perKgHigh * 100) / 100);
            calcStr = `${low}〜${high} ${b.unit}（${p.weight}kg換算、上限 ${b.max}${b.unit}）`;
          } else {
            calcStr = `${low} ${b.unit}（${p.weight}kg換算、上限 ${b.max}${b.unit}）`;
          }
        }
        return `<div class="bolus-highlight-bar" style="margin-bottom:6px;">
          <div><strong>${esc(b.label)}：</strong>${esc(calcStr)}</div>
          ${b.note ? `<div style="font-size:.74rem;font-weight:600;margin-top:2px;">${esc(b.note)}</div>` : ''}
        </div>`;
      }).join('');
      bolusSectionHtml = `<section class="modal-section"><h3>💉 ボーラス / 初期負荷計算（体重 ${p.weight} kg）</h3>${items}</section>`;
    }

    document.getElementById('modalBody').innerHTML = `
      ${converterHtml}
      ${bolusSectionHtml}
      ${tableHtml}

      <section class="modal-section">
        <h3>📈 タイトレーション・投与プロトコル</h3>
        <p class="info-prose">${esc(drug.dosing.titrationText)}</p>
      </section>

      <section class="modal-section">
        <h3>🧪 希釈液・配合変化・静脈ルート指針</h3>
        <p class="info-prose warn"><strong>希釈・配合：</strong>${esc(drug.diluent)}<br/><strong>ルート方針：</strong>${esc(drug.pivGuidance)}</p>
      </section>

      ${drug.renalAdjustment ? `
        <section class="modal-section">
          <h3>🫘 腎機能障害時の用量調整</h3>
          <p class="info-prose danger">${esc(drug.renalAdjustment)}</p>
        </section>
      ` : ''}

      <section class="modal-section">
        <h3>⛔ 主な禁忌・厳重注意</h3>
        <ul class="bullet-list">${drug.contraindications.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      </section>

      <section class="modal-section">
        <h3>🔬 必須モニタリング</h3>
        <ul class="bullet-list">${drug.monitoring.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
      </section>

      <section class="modal-section">
        <h3>💡 臨床パール（現場の勘どころ）</h3>
        <ul class="bullet-list">${drug.pearls.map(pl => `<li>${esc(pl)}</li>`).join('')}</ul>
      </section>

      <section class="modal-section">
        <h3>⚙️ 薬理作用・機序</h3>
        <p class="info-prose">${esc(drug.mechanism)}</p>
      </section>
    `;

    bindModalCalculatorEvents(drug, p);
  }

  function bindModalCalculatorEvents(drug, p) {
    if (drug.doseUnit === 'bolus') return;
    const doseInput = document.getElementById('modalDoseInput');
    const rateInput = document.getElementById('modalRateInput');
    const slider = document.getElementById('modalDoseSlider');
    const secNote = document.getElementById('modalSecondaryNote');
    const mixSelect = document.getElementById('modalMixSelect');
    const customAmt = document.getElementById('modalCustomAmt');
    const customVol = document.getElementById('modalCustomVol');
    const uShort = shortUnit(drug.doseUnit);

    function updateFromDose(newDose) {
      if (!isFinite(newDose) || newDose < 0) return;
      state.modalDoseVal = newDose;
      const mix = getActiveMix(drug.id);
      const r = doseToRate(drug, newDose, p.weight, mix);
      rateInput.value = formatRate(r);
      slider.value = Math.min(Number(slider.max), newDose);
      secNote.firstElementChild.textContent = `換算目安: ${getSecondaryConversionText(drug, newDose, p.weight) || '—'}`;
    }

    doseInput.addEventListener('input', () => {
      const val = parseFloat(doseInput.value);
      if (isFinite(val)) updateFromDose(val);
    });

    slider.addEventListener('input', () => {
      const val = parseFloat(slider.value);
      doseInput.value = formatDose(val, drug.doseUnit);
      updateFromDose(val);
    });

    rateInput.addEventListener('input', () => {
      const rVal = parseFloat(rateInput.value);
      if (!isFinite(rVal) || rVal < 0) return;
      const mix = getActiveMix(drug.id);
      const d = rateToDose(drug, rVal, p.weight, mix);
      state.modalDoseVal = d;
      doseInput.value = formatDose(d, drug.doseUnit);
      slider.value = Math.min(Number(slider.max), d);
      secNote.firstElementChild.textContent = `換算目安: ${getSecondaryConversionText(drug, d, p.weight) || '—'}`;
    });

    mixSelect.addEventListener('change', () => {
      const val = mixSelect.value;
      if (val.startsWith('preset:')) {
        const idx = parseInt(val.split(':')[1], 10);
        state.customMixes[drug.id] = { mode: 'preset', presetIndex: idx };
        saveCustomMixes();
        renderAllViews();
        renderDrugModal();
      }
    });

    function applyModalCustomMix() {
      const a = parseFloat(customAmt.value);
      const v = parseFloat(customVol.value);
      if (a > 0 && v > 0) {
        state.customMixes[drug.id] = { mode: 'custom', amount: a, volume: v };
        saveCustomMixes();
        renderAllViews();
        renderDrugModal();
      }
    }

    customAmt.addEventListener('change', applyModalCustomMix);
    customVol.addEventListener('change', applyModalCustomMix);
  }

  // =========================================================================
  // Master Render & Event Wiring
  // =========================================================================
  function renderAllViews() {
    renderHemodynamics();
    renderDiseaseSelector();
    renderProtocolOutput();
    renderCatalog();
    renderSettings();
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.main-tab-btn').forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('tabProtocol').classList.toggle('hidden', tabName !== 'protocol');
    document.getElementById('tabCatalog').classList.toggle('hidden', tabName !== 'catalog');
    document.getElementById('tabSettings').classList.toggle('hidden', tabName !== 'settings');
  }

  function initEvents() {
    // Main Tabs
    document.querySelectorAll('.main-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Presets
    document.getElementById('presetChips').addEventListener('click', e => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      const preset = window.PATIENT_PRESETS.find(x => x.id === btn.dataset.preset);
      if (!preset) return;
      state.patient = clonePatient(preset.patient);
      state.selectedDiseaseId = preset.diseaseId;
      const targetProto = window.DISEASE_PROTOCOLS.find(d => d.id === preset.diseaseId);
      state.selectedGroup = targetProto ? targetProto.group : 'all';
      syncPatientInputsFromState();
      switchTab('protocol');
      renderAllViews();
      showToast(`シナリオ「${preset.label}」を読み込みました`);
    });

    // Reset Patient
    document.getElementById('btnResetPatient').addEventListener('click', () => {
      state.patient = clonePatient(DEFAULT_PATIENT);
      syncPatientInputsFromState();
      renderAllViews();
      showToast('患者パラメータを初期値に戻しました');
    });

    // Numeric Patient Inputs
    const numMap = [
      ['inputWeight', 'weight'],
      ['inputSbp', 'sbp'],
      ['inputDbp', 'dbp'],
      ['inputHr', 'hr']
    ];
    numMap.forEach(([id, key]) => {
      document.getElementById(id).addEventListener('input', e => {
        const val = parseFloat(e.target.value);
        if (isFinite(val)) {
          state.patient[key] = val;
          renderAllViews();
        }
      });
    });

    // Segmented Controls
    document.querySelectorAll('.segmented-control').forEach(seg => {
      seg.addEventListener('click', e => {
        const btn = e.target.closest('button[data-val]');
        if (!btn) return;
        const field = seg.dataset.field;
        state.patient[field] = btn.dataset.val;
        syncPatientInputsFromState();
        renderAllViews();
      });
    });

    // Flag Toggle Chips
    document.getElementById('flagsGrid').addEventListener('click', e => {
      const chip = e.target.closest('[data-flag]');
      if (!chip) return;
      const flag = chip.dataset.flag;
      state.patient.flags[flag] = !state.patient.flags[flag];
      syncPatientInputsFromState();
      renderAllViews();
    });

    // Disease Group Tabs
    document.getElementById('diseaseGroupTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-group]');
      if (!btn) return;
      state.selectedGroup = btn.dataset.group;
      const list = state.selectedGroup === 'all'
        ? window.DISEASE_PROTOCOLS
        : window.DISEASE_PROTOCOLS.filter(d => d.group === state.selectedGroup);
      if (list.length && !list.some(d => d.id === state.selectedDiseaseId)) {
        state.selectedDiseaseId = list[0].id;
      }
      renderDiseaseSelector();
      renderProtocolOutput();
    });

    // Disease Pills
    document.getElementById('diseasePillGrid').addEventListener('click', e => {
      const btn = e.target.closest('[data-disease]');
      if (!btn) return;
      state.selectedDiseaseId = btn.dataset.disease;
      renderDiseaseSelector();
      renderProtocolOutput();
    });

    // Inline Mix Selector Changes (delegated on workspace)
    document.querySelector('.content-pane').addEventListener('change', e => {
      const sel = e.target.closest('select[data-mix-drug]');
      if (sel) {
        const drugId = sel.dataset.mixDrug;
        const val = sel.value;
        if (val.startsWith('preset:')) {
          state.customMixes[drugId] = { mode: 'preset', presetIndex: parseInt(val.split(':')[1], 10) };
          saveCustomMixes();
          renderAllViews();
          showToast(`${window.DRUG_DATABASE[drugId].nameJa}の希釈組成を変更しました`);
        }
        return;
      }

      const setPreset = e.target.closest('select[data-setting-preset]');
      if (setPreset) {
        const drugId = setPreset.dataset.settingPreset;
        if (setPreset.value === 'custom') {
          const cur = getActiveMix(drugId);
          state.customMixes[drugId] = { mode: 'custom', amount: cur.amount, volume: cur.volume };
        } else {
          state.customMixes[drugId] = { mode: 'preset', presetIndex: parseInt(setPreset.value, 10) };
        }
        saveCustomMixes();
        renderAllViews();
        return;
      }

      const amtInput = e.target.closest('input[data-custom-amt]');
      const volInput = e.target.closest('input[data-custom-vol]');
      if (amtInput || volInput) {
        const row = e.target.closest('tr[data-setting-drug]');
        const drugId = row.dataset.settingDrug;
        const a = parseFloat(row.querySelector('[data-custom-amt]').value);
        const v = parseFloat(row.querySelector('[data-custom-vol]').value);
        if (a > 0 && v > 0) {
          state.customMixes[drugId] = { mode: 'custom', amount: a, volume: v };
          saveCustomMixes();
          renderAllViews();
          showToast(`${window.DRUG_DATABASE[drugId].nameJa}のカスタム組成を保存しました`);
        }
      }
    });

    // Open Drug Modal (delegated)
    document.querySelector('.content-pane').addEventListener('click', e => {
      const btn = e.target.closest('[data-open-modal]');
      if (btn) openDrugModal(btn.dataset.openModal);
    });

    // Catalog Search & Category Tabs
    document.getElementById('drugSearchInput').addEventListener('input', e => {
      state.catalogQuery = e.target.value;
      renderCatalog();
    });

    document.getElementById('drugCategoryTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.catalogCategory = btn.dataset.cat;
      renderCatalog();
    });

    // Settings Import / Export / Reset
    document.getElementById('btnResetMixes').addEventListener('click', () => {
      state.customMixes = {};
      saveCustomMixes();
      renderAllViews();
      showToast('全薬剤を日本の標準ICUプリセットに戻しました');
    });

    document.getElementById('btnExportConfig').addEventListener('click', () => {
      const json = JSON.stringify(state.customMixes, null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(json).then(() => showToast('施設組成設定JSONをコピーしました'));
      } else {
        window.prompt('以下の設定JSONをコピーしてください:', json);
      }
    });

    document.getElementById('btnImportConfig').addEventListener('click', () => {
      const raw = window.prompt('インポートする施設組成設定JSONを貼り付けてください:');
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid');
        state.customMixes = parsed;
        saveCustomMixes();
        renderAllViews();
        showToast('施設組成設定を読み込みました');
      } catch (err) {
        showToast('JSONの形式が正しくありません');
      }
    });

    // Modal Close
    document.getElementById('btnCloseModal').addEventListener('click', closeDrugModal);
    document.getElementById('drugModalBackdrop').addEventListener('click', e => {
      if (e.target.id === 'drugModalBackdrop') closeDrugModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && state.modalDrugId) closeDrugModal();
    });
  }

  // Boot
  renderPresets();
  syncPatientInputsFromState();
  initEvents();
  renderAllViews();
})();
