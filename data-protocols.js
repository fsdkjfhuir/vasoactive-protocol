/**
 * 疾患・病態別 循環作動薬プロトコルエンジン
 * 患者パラメータ（体重・SBP/DBP/MAP・HR・LVEF・ルート・腎機能・背景フラグ）に応じて
 * 目標値判定・禁忌/注意アラート・推奨優先順位・初期投与量を動的に生成する。
 */

window.DISEASE_GROUPS = [
  { id: 'shock', label: 'ショック', icon: '⚡', color: '#dc2626' },
  { id: 'hf', label: '急性心不全', icon: '🫀', color: '#ea580c' },
  { id: 'arrhythmia', label: '不整脈', icon: '📈', color: '#7c3aed' },
  { id: 'htn', label: '高血圧緊急症', icon: '🩸', color: '#0284c7' }
];

window.PATIENT_PRESETS = [
  {
    id: 'septic_shock',
    label: '敗血症ショック (PIV)',
    diseaseId: 'septic_shock',
    patient: { weight: 65, sbp: 78, dbp: 42, hr: 118, lvef: 'preserved', route: 'piv', renal: 'moderate', flags: {} }
  },
  {
    id: 'cardiogenic_shock',
    label: '心原性ショック (β内服)',
    diseaseId: 'cardiogenic_shock',
    patient: { weight: 62, sbp: 76, dbp: 50, hr: 108, lvef: 'reduced', route: 'cvc', renal: 'moderate', flags: { betaBlocker: true } }
  },
  {
    id: 'ahf_cs1',
    label: 'CS1 急性肺水腫',
    diseaseId: 'ahf_cs1',
    patient: { weight: 70, sbp: 196, dbp: 112, hr: 114, lvef: 'preserved', route: 'piv', renal: 'normal', flags: {} }
  },
  {
    id: 'af_rvr_hfref',
    label: 'AF頻脈 (HFrEF)',
    diseaseId: 'af_rvr',
    patient: { weight: 58, sbp: 108, dbp: 68, hr: 148, lvef: 'reduced', route: 'piv', renal: 'moderate', flags: {} }
  },
  {
    id: 'aortic_dissection',
    label: '急性大動脈解離',
    diseaseId: 'aortic_dissection',
    patient: { weight: 74, sbp: 204, dbp: 110, hr: 96, lvef: 'preserved', route: 'piv', renal: 'normal', flags: {} }
  },
  {
    id: 'anaphylaxis_bb',
    label: 'アナフィラキシー (β内服)',
    diseaseId: 'anaphylaxis',
    patient: { weight: 60, sbp: 74, dbp: 40, hr: 92, lvef: 'preserved', route: 'piv', renal: 'normal', flags: { betaBlocker: true, asthma: true } }
  }
];

function addRouteAlerts(alerts, p, needsVasopressor) {
  if (p.route === 'piv' && needsVasopressor) {
    alerts.push({
      level: 'warning',
      title: '末梢静脈ルート（PIV）選択中 — 昇圧剤投与の安全条件',
      body: '昇圧剤開始を遅らせないため一時的なPIV投与は許容されます（SSCG 2021）。肘正中より中枢側の20G以上・低〜標準濃度（NA ≤0.06 mg/mL）・1〜2時間毎の刺入部確認を徹底し、高用量や長期化が見込まれる場合は速やかにCVCを確保してください。'
    });
  }
}

window.DISEASE_PROTOCOLS = [
  // =========================================================================
  // 1. ショック系
  // =========================================================================
  {
    id: 'septic_shock',
    group: 'shock',
    name: '敗血症性ショック',
    subtitle: 'Septic Shock（SSCG 2021 / J-SSCG 2024）',
    summary: '初期輸液と並行してノルアドレナリンを第一選択で開始。0.25〜0.5 γ で目標MAP未達ならバソプレシン追加＋ステロイド検討。',
    evaluate(p) {
      const alerts = [];
      addRouteAlerts(alerts, p, true);
      if (p.lvef === 'reduced') {
        alerts.push({
          level: 'warning',
          title: '心機能低下（LVEF <40% / 敗血症性心筋症）あり',
          body: '十分な輸液とノルアドレナリンでMAP ≥65 mmHg を保っても低灌流（乳酸上昇遷延・SvO2低値・低CO）が続く場合は、ドブタミン追加またはアドレナリンへの切替/追加を検討してください。'
        });
      }
      if (p.hr >= 130) {
        alerts.push({
          level: 'info',
          title: '著明頻脈（HR ≥130 bpm）',
          body: '循環血液量不足をまず再評価。β刺激のないバソプレシンの早期併用はカテコラミン減量・頻脈抑制に有利です。'
        });
      }

      const met = p.map >= 65;
      const target = {
        label: '目標血行動態',
        metricText: 'MAP ≥ 65 mmHg',
        status: met ? 'met' : 'action',
        statusLabel: met ? '目標MAP達成圏内' : `MAP ${p.map} mmHg — 要昇圧介入`,
        rationale: '初期目標は MAP ≥ 65 mmHg（慢性高血圧合併でも一律高目標は不要だが、腎灌流・尿量を見ながら個別調整）。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：第一選択 昇圧剤（直ちに開始）',
          drugs: [
            {
              drugId: 'noradrenaline',
              priority: 'first',
              badgeText: '第一選択 (強推奨)',
              indication: '初期輸液（晶質液 30 mL/kg 目安）と並行し、MAP < 65 mmHg なら遅延なく開始（PIV可）。',
              customStart: 0.05,
              customRange: [0.02, 0.5],
              note: '0.02〜0.05 γ 開始 → 2〜5分毎に調整。0.25〜0.5 γ 超で Step 2 へ。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：難治性ショックへの追加（NA 0.25〜0.5 γ で未達時）',
          drugs: [
            {
              drugId: 'vasopressin',
              priority: 'second',
              badgeText: '第二選択 (追加推奨)',
              indication: 'NA 0.25〜0.5 γ に達しても MAP < 65 mmHg、または頻脈が強い場合のカテコラミン節減。',
              customStart: 0.03,
              customRange: [0.01, 0.03],
              note: '0.03 U/min 固定で NA に上乗せ（体重換算不要・CVC原則）。上限 0.04 U/min。',
              dynamicWarn: p.route === 'piv' ? 'バソプレシンは末梢漏出時の壊死リスクが高く解毒薬もないため CVC 確保を強く推奨します。' : ''
            },
            {
              drugId: 'hydrocortisone',
              priority: 'second',
              badgeText: 'ステロイド併用',
              indication: 'NA ≥ 0.25 γ が 4時間以上継続する難治性ショック（SSCG 2021）。',
              bolusText: '50 mg 6時間毎 IV（または 200 mg/日 持続）',
              note: '昇圧剤反応性を改善しショック離脱期間を短縮。'
            }
          ]
        },
        {
          stepTitle: 'Step 3：救済昇圧・心機能低下合併時の強心追加',
          drugs: [
            {
              drugId: 'adrenaline',
              priority: 'conditional',
              badgeText: '第三選択 / 救済',
              indication: 'NA + バソプレシンでも MAP < 65 mmHg の場合に追加。',
              customStart: 0.05,
              customRange: [0.02, 0.3],
              note: 'β2作用による乳酸上昇・頻脈・高血糖に注意。'
            },
            {
              drugId: 'dobutamine',
              priority: p.lvef === 'reduced' ? 'second' : 'conditional',
              badgeText: p.lvef === 'reduced' ? 'LVEF低下あり：併用検討' : '低心拍出合併時のみ',
              indication: '十分な輸液＋MAP確保後も心機能低下による低灌流が遷延する場合。',
              customStart: 2,
              customRange: [2, 10],
              note: '2 γ から開始し心エコー/乳酸/SvO2で評価。低血圧悪化時はNA増量。'
            }
          ]
        }
      ];

      const supportChecklist = [
        '1時間バンドル：血液培養2セット採取 → 広域抗菌薬を可及的速やかに投与（1時間以内目標）',
        '初期輸液：平衡晶質液（リンゲル液等）を動態指標（PLR、IVC、脈圧変動）で反応性評価しながら投与',
        '感染源コントロール（ドレナージ・デブリードマン・カテーテル抜去）を早期計画',
        '乳酸クリアランス（2時間毎再検）・尿量 ≥ 0.5 mL/kg/hr・CRT を追跡',
        '動脈ライン確保＋持続昇圧必要時は早期CVC確保'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'cardiogenic_shock',
    group: 'shock',
    name: '心原性ショック',
    subtitle: 'Cardiogenic Shock（SCAI C〜E / JCS・ESC準拠）',
    summary: '低血圧（MAP < 65）にはノルアドレナリンで冠灌流圧を確保しつつ、ドブタミン（β内服・右心不全時はミルリノン）で心拍出量を改善。',
    evaluate(p) {
      const alerts = [];
      addRouteAlerts(alerts, p, true);
      if (p.flags.betaBlocker) {
        alerts.push({
          level: 'info',
          title: 'β遮断薬 定期内服中 — ミルリノン検討',
          body: 'β遮断薬内服患者ではドブタミンのβ1受容体刺激効果が減弱します。ドブタミン高用量への増量または受容体非依存性のミルリノン（血圧低下時はNA併用）を検討してください。'
        });
      }
      if (p.flags.rvInfarct) {
        alerts.push({
          level: 'danger',
          title: '右室梗塞 疑い — 血管拡張薬・過度利尿は絶対禁忌！',
          body: '前負荷依存性のため硝酸薬・モルヒネ・利尿薬は循環破綻を招きます。慎重な輸液負荷＋ノルアドレナリン（右冠動脈灌流圧維持）＋ドブタミンを優先し、肺血管抵抗を上げにくいバソプレシン併用も選択肢です。'
        });
      }
      if (p.renal === 'severe') {
        alerts.push({
          level: 'warning',
          title: '高度腎機能低下（eGFR <30）— ミルリノン蓄積に注意',
          body: 'ミルリノンは腎排泄型のため半減期が著明延長します。使用時は 0.125〜0.2 γ 以下の低用量に制限し、過度の低血圧に注意してください。'
        });
      }

      const severeHypo = p.sbp < 85 || p.map < 65;
      const target = {
        label: '目標血行動態',
        metricText: 'MAP ≥ 65 mmHg ＆ 臓器灌流改善（乳酸低下・尿量確保）',
        status: severeHypo ? 'action' : 'met',
        statusLabel: severeHypo ? `BP ${p.sbp}/${p.dbp} (MAP ${p.map}) — 昇圧優先` : '灌流圧確保（強心・原因治療へ）',
        rationale: 'まず冠灌流圧・臓器灌流圧（MAP ≥ 65 mmHg）を守りつつ、最小必要量の強心薬でCOを改善し、MCS（IABP/Impella/VA-ECMO）適応を逃さない。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：灌流圧確保（低血圧 SBP <85–90 / MAP <65 なら最優先）',
          drugs: [
            {
              drugId: 'noradrenaline',
              priority: severeHypo ? 'first' : 'conditional',
              badgeText: severeHypo ? '第一選択昇圧 (先行)' : 'MAP <65 時に併用',
              indication: 'ドパミンやアドレナリンより不整脈・死亡率が低く心原性ショック昇圧の第一選択（SOAP II / OptimaCC）。',
              customStart: 0.05,
              customRange: [0.02, 0.4],
              note: 'MAP ≥ 65 mmHg を維持できる最小用量に留める（過度な後負荷増加は心拍出量を落とす）。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：心拍出量改善（強心薬の追加）',
          drugs: [
            {
              drugId: 'dobutamine',
              priority: p.flags.betaBlocker ? 'second' : 'first',
              badgeText: p.flags.betaBlocker ? '第一〜二選択 (β競合あり)' : '第一選択 強心薬',
              indication: 'MAP確保後の低心拍出（Cold・乳酸上昇・SvO2低下・乏尿）に対する標準強心薬。',
              customStart: 2,
              customRange: [2, 10],
              note: '2 γ 開始 → 2〜5 γ 目安。β2作用で血圧が下がるため低血圧時は必ず NA 併用。'
            },
            {
              drugId: 'milrinone',
              priority: p.flags.betaBlocker ? 'first' : 'second',
              badgeText: p.flags.betaBlocker ? 'β内服中：有力選択肢' : '第二選択 (右心不全/PH有利)',
              indication: 'β遮断薬内服中、肺高血圧・右心不全合併、またはドブタミンで頻脈・不整脈が強い場合。',
              customStart: p.renal === 'severe' ? 0.125 : 0.25,
              customRange: p.renal === 'severe' ? [0.125, 0.25] : [0.125, 0.5],
              note: '負荷投与は省略し持続から開始。血管拡張が強いため低血圧時は NA 併用必須。',
              dynamicWarn: p.renal === 'severe' ? '高度腎機能低下あり：0.125〜0.2 γ 以下の減量投与を厳守してください。' : ''
            }
          ]
        },
        {
          stepTitle: '回避すべき / 難治性救済オプション',
          drugs: [
            {
              drugId: 'adrenaline',
              priority: 'avoid',
              badgeText: '原則回避 (救済のみ)',
              indication: 'OptimaCC試験でNAより難治性ショック・高乳酸血症が増加。心停止切迫・MCS導入までの極短時間ブリッジのみ。',
              customStart: 0.05,
              customRange: [0.02, 0.2],
              note: '長期持続は避け、速やかに機械的循環補助（Impella / VA-ECMO）を検討。'
            },
            {
              drugId: 'dopamine',
              priority: 'avoid',
              badgeText: '非推奨 (不整脈リスク)',
              indication: 'SOAP II試験で心原性ショックの28日死亡率がNAより有意に高かったため非推奨。',
              note: '徐脈合併時を除きノルアドレナリン＋ドブタミンを選択する。'
            }
          ]
        }
      ];

      const supportChecklist = [
        '原因検索を最速で実施：12誘導ECG（STEMIなら緊急PCI）、ベッドサイド心エコー（機械的合併症・タンポナーデ・弁膜症評価）',
        'カテコラミン増量に反応不良（SCAI D/E）なら早期にショックチーム起動・MCS（IABP / Impella / VA-ECMO）検討',
        'Aライン・CVC・（必要時）肺動脈カテーテルで灌流と充満圧を客観評価',
        'うっ血合併かつMAP確保後はループ利尿薬・呼吸補助（NPPV/挿管）を併用'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'anaphylaxis',
    group: 'shock',
    name: 'アナフィラキシーショック',
    subtitle: 'Anaphylactic Shock（JSA / WAOガイドライン準拠）',
    summary: '初期治療はアドレナリン筋注（0.01 mg/kg、最大 0.5 mg）が絶対的第一選択。反復筋注に抵抗性なら持続静注へ。β遮断薬内服中はグルカゴン併用！',
    evaluate(p) {
      const alerts = [];
      const imDose = Math.min(0.5, Math.round(p.weight * 0.01 * 100) / 100);
      alerts.push({
        level: 'danger',
        title: `最優先：アドレナリン ${imDose.toFixed(2)} mg (${imDose.toFixed(2)} mL) 大腿外側広筋へ筋注！`,
        body: '静脈路確保を待たずに即座に筋注してください。0.1%ボスミン原液の静注ボーラスは致死的不整脈・頭蓋内出血の危険があるため厳禁（心停止時を除く）。'
      });
      if (p.flags.betaBlocker) {
        alerts.push({
          level: 'danger',
          title: 'β遮断薬 定期内服中 — アドレナリン抵抗性リスク！グルカゴン準備',
          body: 'β遮断薬内服患者はアドレナリンへの反応が乏しく、α作用優位で逆説的高血圧や重症徐脈をきたすことがあります。反応不良時はグルカゴン 1〜5 mg を5分かけて緩徐静注（嘔吐・気道保護に注意）してください。'
        });
      }
      if (p.flags.asthma) {
        alerts.push({
          level: 'warning',
          title: '気管支喘息既往 — 重症化・気道攣縮リスク高',
          body: '致死的アナフィラキシーの最大リスク因子です。アドレナリン筋注に加え、SABA（サルブタモール）吸入および早期気道確保の準備を行ってください。'
        });
      }

      const target = {
        label: '目標血行動態・呼吸',
        metricText: 'SBP ≥ 90–100 mmHg (MAP ≥ 65) ＆ 気道閉塞・喘鳴解除',
        status: p.map < 65 || p.sbp < 90 ? 'action' : 'met',
        statusLabel: p.map < 65 || p.sbp < 90 ? `ショック状態 (BP ${p.sbp}/${p.dbp}) — 即時筋注＋急速輸液` : '血圧維持（二相性反応に厳重監視）',
        rationale: '毛細血管透過性亢進による急速な血管内容量減少（最大35%漏出）と血管拡張を、アドレナリン＋大量晶質液で同時是正する。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：初期治療（全例・最優先）',
          drugs: [
            {
              drugId: 'adrenaline',
              priority: 'first',
              badgeText: '絶対的第一選択 (筋注→持続)',
              indication: 'まずは大腿外側広筋へ筋注（5〜15分毎反復）。2回以上筋注＋大量輸液でもショック遷延なら持続静注へ移行。',
              bolusText: `筋注：${imDose.toFixed(2)} mg（0.1%製剤 ${imDose.toFixed(2)} mL）を大腿外側広筋へ`,
              customStart: 0.05,
              customRange: [0.02, 0.2],
              note: '持続静注時は心電図・血圧連続監視下で 0.02〜0.05 γ（低濃度 1mg/50mL 組成推奨）から慎重開始。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：β遮断薬内服中 / アドレナリン抵抗性ショック',
          drugs: [
            {
              drugId: 'glucagon',
              priority: p.flags.betaBlocker ? 'first' : 'conditional',
              badgeText: p.flags.betaBlocker ? 'β内服中：早期併用推奨' : 'β遮断薬内服時のみ',
              indication: 'β遮断薬内服中でアドレナリン筋注/持続に反応不良な低血圧・徐脈。',
              bolusText: '1〜5 mg を 5分間かけて緩徐静注 → 必要時 0.3〜1 mg/hr 持続',
              customStart: 1,
              customRange: [0.5, 2],
              note: '高頻度で激しい嘔吐を起こすため側臥位・吸引準備・気道保護を徹底！'
            },
            {
              drugId: 'noradrenaline',
              priority: 'second',
              badgeText: '血管拡張遷延時の追加',
              indication: 'アドレナリン持続＋大量輸液でも血管拡張性低血圧が遷延する場合。',
              customStart: 0.05,
              customRange: [0.02, 0.3],
              note: '難治例ではバソプレシン 0.03 U/min 併用も選択肢。'
            }
          ]
        }
      ];

      const supportChecklist = [
        'アレルゲン曝露の中止・仰臥位＋下肢挙上（急な起立は空虚心症候群で突然死リスク！）',
        '高流量酸素投与・気道浮腫（嗄声・喘鳴）があれば早期挿管を躊躇しない',
        '急速晶質液輸液：成人 1〜2 L を速やかに投与（最大 30 mL/kg〜）',
        '抗ヒスタミン薬（H1/H2）・ステロイドはあくまで補助薬（アドレナリンに代わるものではない）',
        '症状軽快後も二相性反応監視のため最低 4〜24時間経過観察'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'hemorrhagic_shock',
    group: 'shock',
    name: '出血性ショック',
    subtitle: 'Hemorrhagic Shock（外傷・消化管出血・産科危機的出血）',
    summary: '止血と輸血（MTP）が絶対最優先。昇圧剤単独投与は原則回避し、蘇生中の生命維持（冠・脳灌流維持）ブリッジに限定使用。',
    evaluate(p) {
      const alerts = [];
      alerts.push({
        level: 'danger',
        title: '最重要原則：止血と血液製剤（RBC:FFP:PC = 1:1:1）が治療本体',
        body: '出血性ショックでの昇圧剤単独使用は臓器虚血と死亡率を悪化させます。昇圧剤は「輸血・止血処置までの生命維持ブリッジ」として最小限に留めてください。'
      });
      if (p.flags.tbi) {
        alerts.push({
          level: 'warning',
          title: '頭部外傷（TBI）合併あり — 許容低血圧は禁忌！',
          body: '二次性脳損傷を防ぐため Permissive Hypotension は行わず、SBP ≥ 100〜110 mmHg（MAP ≥ 80 mmHg）を目標に蘇生・必要時昇圧を行ってください。'
        });
      }
      addRouteAlerts(alerts, p, true);

      const targetSbp = p.flags.tbi ? 110 : 85;
      const target = {
        label: p.flags.tbi ? '目標血圧（頭部外傷合併）' : '目標血圧（活動性出血・頭部外傷なし）',
        metricText: p.flags.tbi ? 'SBP ≥ 100–110 mmHg / MAP ≥ 80 mmHg' : 'Permissive Hypotension：SBP 80–90 mmHg（止血完了まで）',
        status: p.sbp < (p.flags.tbi ? 100 : 80) ? 'action' : 'met',
        statusLabel: p.sbp < (p.flags.tbi ? 100 : 80) ? `SBP ${p.sbp} mmHg — 緊急輸血・蘇生` : `SBP ${p.sbp} mmHg — 止血完了を急ぐ`,
        rationale: p.flags.tbi
          ? '頭部外傷では脳灌流圧（CPP）維持が最優先となるため血圧を高めに維持する。'
          : '止血前に血圧を上げすぎると血栓脱落・希釈性凝固障害で出血が増悪する（欧州外傷GL 2023）。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：輸血・止血までの緊急ブリッジ（高度低血圧持続時のみ）',
          drugs: [
            {
              drugId: 'noradrenaline',
              priority: 'conditional',
              badgeText: '蘇生ブリッジ限定',
              indication: '急速輸血中でも SBP < 70–80（TBIでは <100）で心停止・脳虚血切迫時の橋渡し。',
              customStart: 0.05,
              customRange: [0.02, 0.3],
              note: '血液製剤補充が進み次第、速やかに減量・中止する。'
            },
            {
              drugId: 'vasopressin',
              priority: 'conditional',
              badgeText: '難治性血管麻痺時 (AVERT-Shock)',
              indication: '大量出血に伴う内因性バソプレシン枯渇・血管拡張合併時（ボーラス4U→持続 0.03–0.04 U/min の報告あり）。',
              customStart: 0.03,
              customRange: [0.02, 0.04],
              note: 'あくまで止血＋MTPの補助として検討。'
            }
          ]
        }
      ];

      const supportChecklist = [
        '止血処置の最速手配（圧迫止血、IVR/TAE、緊急手術、内視鏡的止血、REBOA）',
        '大量輸血プロトコル（MTP）：RBC：FFP：血小板をバランス投与、晶質液の過剰投与を避ける',
        'トラネキサム酸 1 g を10分で静注 → 1 g を8時間持続（外傷・産科出血は発症3時間以内！）',
        '低カルシウム血症（イオン化Ca < 1.1 mmol/L）を積極補正（クエン酸中毒による心収縮・凝固障害防止）',
        '死の三徴（低体温・アシドーシス・凝固障害）の回避（加温輸液・フィブリノゲン ≥150–200 mg/dL維持）'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  // =========================================================================
  // 2. 急性心不全（Clinical Scenario 分類）
  // =========================================================================
  {
    id: 'ahf_cs1',
    group: 'hf',
    name: '急性心不全 CS1（高血圧性・肺水腫）',
    subtitle: 'Clinical Scenario 1（SBP > 140 mmHg / 血管不全・体液シフト主体）',
    summary: '急激な後負荷上昇と肺うっ血（SCAPE）が主病態。血管拡張薬（ニトログリセリン第一選択）＋NPPVが治療の柱！',
    evaluate(p) {
      const alerts = [];
      if (p.flags.pde5) {
        alerts.push({
          level: 'danger',
          title: 'PDE5阻害薬 24〜48時間以内内服 — ニトログリセリン・ISDN 絶対禁忌！',
          body: '致死的な血圧低下を起こすため硝酸薬は一切使用できません。代替としてニカルジピン持続静注（またはカルペリチド慎重投与）＋NPPV・利尿薬を選択してください。'
        });
      }
      if (p.flags.rvInfarct) {
        alerts.push({
          level: 'danger',
          title: '右室梗塞疑い — 硝酸薬は禁忌',
          body: '前負荷低下により急激なショックをきたすため、ニトログリセリンは避けてください。'
        });
      }
      if (p.sbp < 140) {
        alerts.push({
          level: 'info',
          title: `現在の SBP は ${p.sbp} mmHg（140 mmHg未満）`,
          body: 'CS2（100–140 mmHg）または CS3（<100 mmHg）の可能性があります。血管拡張薬の過度な降圧に注意し、適切なCSプロトコルを確認してください。'
        });
      }

      const targetSbpLow = Math.max(110, Math.round(p.sbp * 0.75));
      const target = {
        label: '初期降圧・症状改善目標',
        metricText: `初期数時間で最大25%以内低下（目安 SBP ~${targetSbpLow}〜140 mmHg）＆ 呼吸苦改善`,
        status: p.sbp > 140 ? 'action' : 'met',
        statusLabel: p.sbp > 140 ? `SBP ${p.sbp} mmHg — 血管拡張薬＋NPPV迅速開始` : '血圧低下達成（過降圧に注意）',
        rationale: 'CS1では体液過剰より血管収縮による肺への体液再分布が主因のため、硝酸薬で速やかに前・後負荷を落とすことが最有効。'
      };

      const ntgBlocked = p.flags.pde5 || p.flags.rvInfarct;
      const steps = [
        {
          stepTitle: 'Step 1：第一選択 血管拡張薬（呼吸苦・高血圧を迅速解除）',
          drugs: [
            {
              drugId: 'nitroglycerin',
              priority: ntgBlocked ? 'avoid' : 'first',
              badgeText: ntgBlocked ? '絶対禁忌 (背景チェックあり)' : '第一選択 (CS1標準)',
              indication: '前負荷・後負荷を同時に軽減し肺うっ血を速やかに改善。SBP > 160 ではやや高め（0.5〜1.0 γ）から開始可。',
              customStart: p.sbp >= 180 ? 1.0 : 0.5,
              customRange: [0.2, 3.0],
              note: '非PVC吸着ルート必須。5分毎に血圧確認し、SBP < 100〜110 mmHg で減量/中止。',
              dynamicWarn: ntgBlocked ? 'PDE5阻害薬内服中または右室梗塞疑いのため絶対禁忌です！' : ''
            },
            {
              drugId: 'nicardipine',
              priority: ntgBlocked ? 'first' : 'second',
              badgeText: ntgBlocked ? '代替 第一選択' : '著明高血圧 (SBP>180) 併用',
              indication: 'NTG禁忌時、またはNTG高用量でも SBP > 160–180 mmHg が続く動脈性高血圧合併時。',
              customStart: 0.5,
              customRange: [0.5, 4.0],
              note: '冠虚血（ACS）合併時は反射性頻脈に注意。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：日本国内の選択肢 / 亜急性期切替',
          drugs: [
            {
              drugId: 'carperitide',
              priority: 'conditional',
              badgeText: '条件付き (血圧維持例)',
              indication: 'SBPが十分保たれ血管拡張＋利尿補助を期待する場合（低用量開始を厳守）。',
              customStart: 0.025,
              customRange: [0.0125, 0.05],
              note: '過度な遅発性低血圧に注意。0.0125〜0.025 γ から開始。'
            },
            {
              drugId: 'isdn',
              priority: ntgBlocked ? 'avoid' : 'conditional',
              badgeText: ntgBlocked ? '絶対禁忌' : 'NTG代替 / 維持移行',
              indication: '半減期が長いため超急性期はNTG優位だが、安定後の維持や冠攣縮合併例で使用。',
              customStart: 2,
              customRange: [1, 5],
              note: '降圧遷延に注意。'
            }
          ]
        }
      ];

      const supportChecklist = [
        '呼吸補助：起坐位保持＋酸素投与＋呼吸努力/低酸素あれば即座に NPPV（CPAP 5–10 cmH2O 等）開始！',
        'ループ利尿薬（フロセミド 20–40 mg IV）：CS1ではまず血管拡張が先だが、体液貯留合併時は併用（過剰利尿による腎悪化注意）',
        '誘因検索（CHAMPIT）：ACS、高血圧、不整脈、機械的合併症、肺塞栓、感染症、タンポナーデ',
        'モルヒネのルーチン投与は呼吸抑制・死亡率上昇の懸念から現在推奨されない'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'ahf_cs2',
    group: 'hf',
    name: '急性心不全 CS2（正常血圧性・うっ血主体）',
    subtitle: 'Clinical Scenario 2（SBP 100〜140 mmHg / 体液貯留主体）',
    summary: '体液貯留（うっ血）が主病態。ループ利尿薬が治療の中心であり、血管拡張薬は血圧が保たれる範囲で低用量補助として検討。',
    evaluate(p) {
      const alerts = [];
      if (p.flags.pde5) {
        alerts.push({
          level: 'danger',
          title: 'PDE5阻害薬 24〜48時間以内内服 — 硝酸薬禁忌',
          body: 'ニトログリセリン・ISDNは使用不可です。利尿薬を中心に治療してください。'
        });
      }
      if (p.sbp < 110) {
        alerts.push({
          level: 'warning',
          title: `SBP ${p.sbp} mmHg（やや低め）— 血管拡張薬による過降圧に厳重注意`,
          body: 'SBP < 110 mmHg では血管拡張薬のベネフィットより低血圧・腎悪化リスクが上回ることが多いため、原則利尿薬単独で管理し、低灌流（Cold）なら強心薬を検討してください。'
        });
      }

      const target = {
        label: '目標血行動態・除水',
        metricText: 'SBP ≥ 100 mmHg 維持 ＆ 尿量確保（初回2時間 ≥100–150 mL/hr）・うっ血解除',
        status: p.sbp >= 100 && p.sbp <= 140 ? 'met' : 'warn',
        statusLabel: p.sbp < 100 ? `SBP ${p.sbp} mmHg（CS3へ切替検討）` : p.sbp > 140 ? `SBP ${p.sbp} mmHg（CS1相当）` : 'CS2範囲内（利尿中心＋慎重管理）',
        rationale: 'CS2では血管拡張薬のルーチン高用量投与は予後を改善せず（GALACTIC試験）、適切な利尿薬タイトレーションが核心。'
      };

      const canVasodilate = p.sbp >= 110 && !p.flags.pde5 && !p.flags.rvInfarct;
      const steps = [
        {
          stepTitle: 'Step 1：血管拡張薬（SBP ≥ 110 mmHg かつ症状強い場合の補助）',
          drugs: [
            {
              drugId: 'nitroglycerin',
              priority: canVasodilate ? 'conditional' : 'avoid',
              badgeText: canVasodilate ? '条件付き補助 (SBP≥110)' : '回避 / 禁忌',
              indication: 'SBP ≥ 110 mmHg で呼吸苦・肺うっ血や虚血症状を伴う場合に低用量で併用。',
              customStart: 0.1,
              customRange: [0.1, 0.5],
              note: '0.1〜0.2 γ の低用量から慎重に。SBP < 100 mmHg なら中止。'
            },
            {
              drugId: 'carperitide',
              priority: p.sbp >= 110 ? 'conditional' : 'avoid',
              badgeText: p.sbp >= 110 ? '条件付き (低用量)' : '低血圧リスク回避',
              indication: 'SBPが十分保たれ、利尿薬反応がやや鈍い症例での補助。',
              customStart: 0.0125,
              customRange: [0.0125, 0.025],
              note: '必ず 0.0125〜0.025 γ の超低用量から開始し血圧推移を観察。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：低灌流（Cold & Wet）合併時のみ強心薬を追加',
          drugs: [
            {
              drugId: 'dobutamine',
              priority: 'conditional',
              badgeText: 'Cold（低灌流）時のみ',
              indication: '四肢冷感・乏尿・乳酸上昇・利尿薬抵抗性などの低心拍出徴候がある場合。',
              customStart: 2,
              customRange: [1, 5],
              note: 'Warm & Wet（灌流良好）への強心薬ルーチン投与は予後悪化のため厳禁！'
            },
            {
              drugId: 'milrinone',
              priority: 'conditional',
              badgeText: p.flags.betaBlocker ? 'Cold＋β内服時' : 'Cold時 第二選択',
              indication: '低灌流合併でβ遮断薬内服中や肺高血圧合併例。',
              customStart: p.renal === 'severe' ? 0.125 : 0.25,
              customRange: p.renal === 'severe' ? [0.125, 0.25] : [0.125, 0.375],
              note: '腎機能・血圧低下に注意。'
            }
          ]
        }
      ];

      const supportChecklist = [
        'ループ利尿薬（フロセミド IV）：普段経口量の 1〜2倍（初回未内服なら 20–40 mg IV）から開始',
        '2時間後にスポット尿Na（≥50–70 mEq/L）または6時間尿量（≥100–150 mL/hr）で反応判定 → 不良なら倍量増量やサイアザイド/トルバプタン/アセタゾラミド併用',
        '心不全標準治療薬（GDMT：ARNI/ACEi、β遮断薬、MRA、SGLT2i）はショック・重度高K・AKIがなければ原則継続',
        'Nohria-Stevenson分類で「Warm（灌流良好）」か「Cold（低灌流）」かを必ず臨床評価する'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'ahf_cs3',
    group: 'hf',
    name: '急性心不全 CS3（低血圧性・低灌流）',
    subtitle: 'Clinical Scenario 3（SBP < 100 mmHg / 心原性ショック移行期）',
    summary: '血管拡張薬は原則回避！まず循環血液量（Dry vs Wet）を確認し、低灌流にはドブタミン、著明低血圧にはノルアドレナリンを先行・併用。',
    evaluate(p) {
      const alerts = [];
      alerts.push({
        level: 'danger',
        title: '血管拡張薬（NTG / hANP / ニカルジピン）は原則回避！',
        body: 'SBP < 100 mmHg の CS3 では血管拡張薬により冠灌流・腎灌流が破綻します。'
      });
      if (p.flags.betaBlocker) {
        alerts.push({
          level: 'info',
          title: 'β遮断薬 定期内服中',
          body: 'ドブタミン効果が減弱するため、ミルリノン（低血圧ならNA併用）またはドブタミン増量を検討。内服β遮断薬は一時減量/休薬を検討します。'
        });
      }
      addRouteAlerts(alerts, p, p.map < 65 || p.sbp < 85);

      const needPressor = p.map < 65 || p.sbp < 85;
      const target = {
        label: '目標血行動態',
        metricText: 'MAP ≥ 65 mmHg（SBP ≥ 90）＆ 末梢灌流・尿量回復',
        status: needPressor ? 'action' : 'warn',
        statusLabel: needPressor ? `著明低血圧 (MAP ${p.map}) — NA先行＋強心薬` : `SBP ${p.sbp} mmHg — 強心薬中心で慎重管理`,
        rationale: 'まず「低容量（Cold & Dry）」なら少量輸液負荷、「うっ血＋低拍出（Cold & Wet）」なら強心薬±昇圧剤で臓器灌流を守る。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：灌流圧維持＋強心サポート',
          drugs: [
            {
              drugId: 'dobutamine',
              priority: needPressor ? 'second' : 'first',
              badgeText: needPressor ? 'NAと併用開始' : '第一選択 強心薬',
              indication: 'Cold & Wet（低心拍出＋うっ血）の第一選択。SBP 85–100 mmHg なら単独慎重開始可。',
              customStart: 2,
              customRange: [2, 10],
              note: 'β2拡張で血圧低下するため、MAP < 65 または SBP < 85 なら NA 併用！'
            },
            {
              drugId: 'noradrenaline',
              priority: needPressor ? 'first' : 'conditional',
              badgeText: needPressor ? '最優先 (MAP <65)' : '低血圧進行時に併用',
              indication: 'SBP < 85 mmHg または MAP < 65 mmHg で冠・脳・腎灌流を維持。',
              customStart: 0.05,
              customRange: [0.02, 0.3],
              note: 'ドブタミン開始後に血圧が落ちた場合も躊躇なく併用する。'
            },
            {
              drugId: 'milrinone',
              priority: p.flags.betaBlocker ? 'second' : 'conditional',
              badgeText: p.flags.betaBlocker ? 'β内服中：有力選択肢' : '第二選択 (血圧注意)',
              indication: 'β遮断薬内服中や肺高血圧・右心不全合併時。',
              customStart: p.renal === 'severe' ? 0.125 : 0.125,
              customRange: p.renal === 'severe' ? [0.125, 0.2] : [0.125, 0.375],
              note: '血管拡張による低血圧に厳重注意（初期負荷は必ず省略）。'
            }
          ]
        },
        {
          stepTitle: '回避すべき薬剤',
          drugs: [
            {
              drugId: 'nitroglycerin',
              priority: 'avoid',
              badgeText: '原則回避 (SBP <100)',
              indication: 'SBP < 100 mmHg の CS3 では循環破綻リスクが高く回避。',
              note: '灌流圧回復後に後負荷軽減が必要な場合のみ再検討。'
            }
          ]
        }
      ];

      const supportChecklist = [
        'まず心エコーでIVC・LV機能・弁膜症を確認：脱水（Cold & Dry）なら慎重な少量輸液負荷（250 mL）を先行',
        '強心薬への反応が悪い場合は早期に「心原性ショック」プロトコルへ移行し MCS（IABP/Impella）相談',
        '内服降圧薬・血管拡張薬は一時休薬、電解質（K/Mg）補正で不整脈を予防'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  // =========================================================================
  // 3. 不整脈
  // =========================================================================
  {
    id: 'af_rvr',
    group: 'arrhythmia',
    name: '頻脈性心房細動（AF with RVR）',
    subtitle: 'Atrial Fibrillation with Rapid Ventricular Response（JCS / AHA準拠）',
    summary: '血行動態不安定なら即座に同期下除細動！安定時は LVEF・喘息・WPW の有無でランジオロール / ジルチアゼム / アミオダロンを明確に使い分け。',
    evaluate(p) {
      const alerts = [];
      const unstable = p.sbp < 90 || p.map < 65;
      if (unstable) {
        alerts.push({
          level: 'danger',
          title: '血行動態不安定（SBP <90 / MAP <65）— 同期下電気的除細動が最優先！',
          body: 'AFの頻脈自体がショック・急性肺水腫・虚血の原因なら、薬物治療で粘らず鎮静下に同期下電気的除細動（二相性 120–200 J）を行ってください。ただし敗血症・脱水などの二次性AFでは原疾患治療を優先！'
        });
      }
      if (p.flags.wpw) {
        alerts.push({
          level: 'danger',
          title: 'WPW症候群 疑い（Pre-excited AF）— AV結節遮断薬はすべて絶対禁忌！',
          body: 'ベラパミル・ジルチアゼム・β遮断薬・ジゴキシン・ATP・アミオダロン静注は副伝導路伝導を促進し心室細動（VF）を誘発するため絶対禁忌です！同期下電気的除細動（またはプロカインアミド等Ia/Ic群）を選択してください。'
        });
      }
      if (p.lvef === 'reduced') {
        alerts.push({
          level: 'danger',
          title: 'LVEF低下（<40% / HFrEF）— ベラパミル・ジルチアゼム・ピルシカイニド絶対禁忌！',
          body: '非DHP系Ca拮抗薬は強い陰性変力作用で心原性ショックを招きます。低用量ランジオロール（1〜10 γ）またはアミオダロン、ジゴキシン補助を選択してください。'
        });
      }
      if (p.flags.asthma) {
        alerts.push({
          level: 'warning',
          title: '気管支喘息 / COPD あり',
          body: 'ランジオロールは極めて高いβ1選択性をもつため重症発作時以外は慎重投与可能ですが、LVEF保持例ではジルチアゼムを第一選択とする方が安全です。'
        });
      }
      if (p.renal === 'severe') {
        alerts.push({
          level: 'warning',
          title: '高度腎機能低下 — ピルシカイニド回避・ジゴキシン減量',
          body: 'ピルシカイニドは腎排泄型のため中毒（ワイドQRS・VT）リスクが極めて高く回避してください。ジゴキシンも 0.125 mg 減量・慎重投与。'
        });
      }

      const target = {
        label: '急性期レートコントロール目標',
        metricText: 'HR < 110 bpm（症状・心不全合併時は 80–100 bpm 目安）',
        status: p.hr <= 110 && !unstable ? 'met' : 'action',
        statusLabel: unstable ? '血行動態不安定 — 同期除細動優先' : p.hr > 110 ? `HR ${p.hr} bpm — レート調整適応` : `HR ${p.hr} bpm — 目標圏内`,
        rationale: 'まず「二次性AF（発熱・敗血症・脱水・貧血・PE・甲状腺）」を除外！代償性頻脈を無理に落とすと血圧が崩壊する。'
      };

      const isHFrEF = p.lvef === 'reduced';
      const isWPW = p.flags.wpw;

      const steps = [
        {
          stepTitle: isWPW
            ? 'Step 1：WPW合併AF — 薬物より同期除細動を優先'
            : isHFrEF
              ? 'Step 1：レートコントロール（LVEF低下 / HFrEF プロトコル）'
              : 'Step 1：レートコントロール（LVEF保持 / 正常心機能プロトコル）',
          drugs: isWPW
            ? [
                {
                  drugId: 'diltiazem',
                  priority: 'avoid',
                  badgeText: '絶対禁忌 (VF誘発)',
                  indication: 'WPW症候群合併AFではAV結節遮断薬すべて禁忌！',
                  note: '同期下電気的除細動を第一選択とする。'
                },
                {
                  drugId: 'verapamil',
                  priority: 'avoid',
                  badgeText: '絶対禁忌 (VF誘発)',
                  indication: 'WPW症候群合併AFでは絶対禁忌。',
                  note: '副伝導路への1:1伝導からVFへ移行する危険。'
                },
                {
                  drugId: 'digoxin',
                  priority: 'avoid',
                  badgeText: '絶対禁忌 (VF誘発)',
                  indication: 'WPW症候群合併AFでは副伝導路不応期短縮により絶対禁忌。',
                  note: '同期除細動を実施。'
                }
              ]
            : isHFrEF
              ? [
                  {
                    drugId: 'landiolol',
                    priority: 'first',
                    badgeText: '第一選択 (J-Land試験)',
                    indication: '心機能低下（EF 25〜50%）を伴うAF w/ RVRの日本で最も実績のある第一選択薬。',
                    customStart: 1,
                    customRange: [1, 10],
                    note: '必ず 1 γ の低用量から開始し 15〜20分毎に 1〜2 γ ずつ漸増（心不全時上限 10 γ）。',
                    dynamicWarn: p.flags.asthma ? '喘息あり：高β1選択性ですが喘鳴出現に注意して低用量監視してください。' : ''
                  },
                  {
                    drugId: 'amiodarone',
                    priority: 'second',
                    badgeText: '第二選択 (血圧低め・難治性)',
                    indication: '低血圧でランジオロール増量困難、または重症心機能低下・難治性AF。',
                    bolusText: '初期 125 mg（5%TZ 100mL）を 10分間点滴 → 維持 30–60 mg/hr',
                    customStart: 60,
                    customRange: [30, 60],
                    note: '【必須】5%ブドウ糖希釈！除細動が起こり得るため発症48h超は血栓リスクに注意。'
                  },
                  {
                    drugId: 'digoxin',
                    priority: 'conditional',
                    badgeText: '補助薬 (血圧を下げない)',
                    indication: '低血圧合併でβ遮断薬が不十分な時の上乗せ。単独での迅速効果は乏しい。',
                    bolusText: p.renal === 'severe' ? '0.125 mg 緩徐静注（腎障害減量）' : '0.25 mg 緩徐静注（必要時4–6h後追加）',
                    note: '血清K ≥ 4.0 mEq/L を確認。'
                  },
                  {
                    drugId: 'diltiazem',
                    priority: 'avoid',
                    badgeText: '絶対禁忌 (HFrEF)',
                    indication: 'LVEF < 40% では陰性変力作用で心不全増悪・ショック誘発のため使用禁止。',
                    note: 'ベラパミルも同様に絶対禁忌。'
                  }
                ]
              : [
                  {
                    drugId: 'landiolol',
                    priority: p.flags.asthma ? 'second' : 'first',
                    badgeText: p.flags.asthma ? '第二選択 (喘息慎重)' : '第一選択 (調整性抜群)',
                    indication: '超短半減期（約4分）で血圧が落ちても中止すればすぐ回復。LVEF不明例でも安全域が広い。',
                    customStart: p.lvef === 'unknown' ? 1 : 2,
                    customRange: p.lvef === 'unknown' ? [1, 10] : [1, 20],
                    note: p.lvef === 'unknown' ? 'LVEF不明のため安全側で 1 γ 開始（上限10 γ目安）推奨。' : '1〜5 γ で開始し目標HRまで漸増。'
                  },
                  {
                    drugId: 'diltiazem',
                    priority: p.lvef === 'unknown' ? 'conditional' : (p.flags.asthma ? 'first' : 'first'),
                    badgeText: p.lvef === 'unknown' ? 'EF確認後に検討' : (p.flags.asthma ? '第一選択 (喘息合併)' : '第一選択 (EF保持)'),
                    indication: 'LVEF ≥ 40% が確認されているAF w/ RVR、特に気管支喘息・COPD合併例で第一選択。',
                    bolusText: `緩徐静注 ${Math.min(25, Math.round(p.weight * 0.25))} mg (0.25 mg/kg) を2–3分で → 持続 1〜5 γ`,
                    customStart: 1,
                    customRange: [1, 5],
                    note: '投与前に心エコー等でEF低下がないことを必ず確認！'
                  },
                  {
                    drugId: 'verapamil',
                    priority: p.lvef === 'unknown' ? 'conditional' : 'second',
                    badgeText: '第二選択 (EF保持のみ)',
                    indication: 'LVEF正常・血圧安定例での単回レートコントロール。',
                    bolusText: '2.5〜5 mg を 5分以上かけて緩徐静注',
                    note: 'EF低下・ワイドQRS時は絶対禁忌。'
                  }
                ]
        }
      ];

      if (!isWPW && !isHFrEF) {
        steps.push({
          stepTitle: 'Step 2：リズムコントロール（発症48時間以内＆器質的心疾患なしのみ）',
          drugs: [
            {
              drugId: 'pilsicainide',
              priority: p.renal === 'severe' || p.lvef === 'unknown' ? 'avoid' : 'conditional',
              badgeText: p.renal === 'severe' ? '腎不全回避' : p.lvef === 'unknown' ? '器質的心疾患除外必須' : '発症<48h 薬理除細動',
              indication: '発症48時間以内が確実で、器質的心疾患なし・腎機能良好な発作性AF。',
              bolusText: `${Math.min(50, Math.round(p.weight * 1.0))} mg (1 mg/kg, 最大50mg) を10分間かけて静注`,
              note: 'QRS拡大監視、48時間超・発症時刻不明例は抗凝固（またはTEE）なしでの除細動は脳塞栓リスクのため厳禁！'
            }
          ]
        });
      }

      const supportChecklist = [
        '二次性要因の検索・治療を最優先（敗血症、脱水、出血、肺塞栓、甲状腺クリーゼ、低K/低Mg血症）',
        '発症48時間超または発症時刻不明のAFでは、経食道心エコー（TEE）で左心耳血栓を除外せずに除細動しない',
        '抗凝固療法（DOAC / ヘパリン）の適応を CHA2DS2-VASc スコアで評価',
        '心エコーでLVEF・弁膜症を早期評価し、安定後は経口β遮断薬等へブリッジ'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'psvt',
    group: 'arrhythmia',
    name: '発作性上室頻拍（PSVT）',
    subtitle: 'Regular Narrow-QRS Tachycardia（AVNRT / AVRT）',
    summary: '血行動態不安定なら同期除細動。安定時は修正バルサルバ法 → 第一選択 ATP 急速静注（喘息禁忌）→ 第二選択 ベラパミル/ランジオロール。',
    evaluate(p) {
      const alerts = [];
      const unstable = p.sbp < 90 || p.map < 65;
      if (unstable) {
        alerts.push({
          level: 'danger',
          title: '血行動態不安定 — 即座に同期下電気的除細動（50〜100 J）！',
          body: '意識障害・胸痛・ショック・肺水腫を伴う場合は薬物を待たず同期除細動を実施してください。'
        });
      }
      if (p.flags.asthma) {
        alerts.push({
          level: 'danger',
          title: '気管支喘息 / COPD あり — ATP（アデノシン）禁忌！',
          body: '気管支攣縮を誘発するためATPは避け、LVEF保持ならベラパミル緩徐静注（またはジルチアゼム）、LVEF低下なら慎重にランジオロールまたは同期除細動を選択してください。'
        });
      }
      if (p.lvef === 'reduced') {
        alerts.push({
          level: 'danger',
          title: 'LVEF低下あり — ベラパミル・ジルチアゼム禁忌！',
          body: 'ATPが無効または禁忌の場合、Ca拮抗薬は避けランジオロール慎重投与または同期除細動を選択してください。'
        });
      }
      if (p.route === 'cvc') {
        alerts.push({
          level: 'info',
          title: 'CVC（中心静脈）ルート選択中 — ATP は半量（5 mg）から開始',
          body: '中心静脈からのATP急速投与は心臓到達濃度が高く長期ポーズを起こしやすいため、初回 5 mg に減量してください。'
        });
      }

      const target = {
        label: '治療目標',
        metricText: '洞調律への確実な停止（12誘導ECG連続記録下に実施）',
        status: p.hr >= 140 ? 'action' : 'warn',
        statusLabel: unstable ? '血行動態不安定 — 同期除細動' : `HR ${p.hr} bpm — 迷走神経刺激 → 薬物停止`,
        rationale: 'まず規則的な Narrow-QRS（QRS <120 ms）であることを確認。ワイドQRSならVTとして扱う！'
      };

      const steps = [
        {
          stepTitle: 'Step 1：非薬物療法 → 第一選択薬（ATP急速静注）',
          drugs: [
            {
              drugId: 'atp',
              priority: p.flags.asthma ? 'avoid' : 'first',
              badgeText: p.flags.asthma ? '禁忌 (気管支喘息)' : '第一選択 (成功率90%超)',
              indication: '修正バルサルバ法無効時の第一選択。投与前に患者へ数秒の胸部不快感・紅潮を説明し、12誘導ECGを連続記録！',
              bolusText: p.route === 'cvc'
                ? 'CVC減量：初回 5 mg（無効時 10 mg）急速静注 ＋ 生食 20 mL フラッシュ'
                : '初回 10 mg（無効時 1–2分後 20 mg）三方活栓から急速静注 ＋ 生食 20 mL 即時フラッシュ',
              note: '除細動器をベッドサイドに準備。ジピリダモール内服中も 5 mg へ減量。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：ATP無効・喘息禁忌・即座再発時の第二選択',
          drugs: [
            {
              drugId: 'verapamil',
              priority: p.lvef === 'reduced' ? 'avoid' : (p.flags.asthma ? 'first' : 'second'),
              badgeText: p.lvef === 'reduced' ? '絶対禁忌 (HFrEF)' : (p.flags.asthma ? '喘息時 第一選択 (EF保持)' : '第二選択 (EF保持)'),
              indication: 'LVEF保持が確認されているPSVTで、ATP無効・喘息禁忌・停止直後再発時。',
              bolusText: '2.5〜5 mg を 5分以上かけて緩徐静注',
              note: 'ワイドQRS頻拍には絶対に投与しないこと！'
            },
            {
              drugId: 'landiolol',
              priority: 'second',
              badgeText: p.lvef === 'reduced' ? 'HFrEF時 選択肢' : '第二〜三選択',
              indication: 'カテコラミン亢進による頻回再発例やLVEF低下例のレート・停止補助。',
              customStart: 1,
              customRange: [1, 10],
              note: '喘息時は慎重。難治性なら鎮静下の同期除細動が最も安全確実。'
            }
          ]
        }
      ];

      const supportChecklist = [
        'まずは修正バルサルバ法（半坐位で10mLシリンジを15秒間強く吹く → 直ちに仰臥位＋下肢45度挙上15秒：停止率約40%）を試行',
        'ATP投与時は必ず12誘導心電図を連続紙送り記録する（停止様式や隠れた心房粗動F波の診断に決定的）',
        '不規則な頻拍（AF）やワイドQRS頻拍には安易にベラパミル・ATPを投与しない'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'vt_vf',
    group: 'arrhythmia',
    name: '心室頻拍 / 心室細動（VT / VF・電気的ストーム）',
    subtitle: 'Ventricular Tachycardia / Fibrillation（ACLS / JCS準拠）',
    summary: '無脈性VT/VFは除細動＋アドレナリン＋アミオダロン/リドカイン。脈あり単形性VTは不安定なら即同期除細動、安定時はアミオダロン・リドカイン・ニフェカラント。',
    evaluate(p) {
      const alerts = [];
      const unstable = p.sbp < 90 || p.map < 65;
      if (unstable) {
        alerts.push({
          level: 'danger',
          title: '血行動態不安定（SBP <90 / MAP <65）— 即座に電気的除細動！',
          body: '無脈性なら非同期除細動＋CPR、脈あり不安定単形性VTなら即座に同期下電気的除細動（100 J〜）を実施してください。薬物療法は除細動後の再発予防・難治性に行います。'
        });
      }
      if (p.flags.qtProlonged) {
        alerts.push({
          level: 'danger',
          title: 'QT延長（QTc ≥480ms）あり — ニフェカラント絶対禁忌・TdPを疑え！',
          body: 'ベースラインのQT延長がある場合は純粋III群（ニフェカラント）は絶対禁忌、アミオダロンもQT悪化に注意が必要です。多形性VT（TdP）なら「多形性VT / TdP」プロトコルで硫酸Mg 2g静注＋リドカインを検討してください。'
        });
      }
      if (p.route === 'piv') {
        alerts.push({
          level: 'warning',
          title: '末梢ルート選択中 — アミオダロン濃度上限（≤1.5–2 mg/mL）に注意',
          body: 'アミオダロンの末梢持続は必ず 5%ブドウ糖液で ≤1.5〜2 mg/mL（750mg/500mL組成等）とし、生食希釈は配合禁忌です！高濃度組成（300mg/50mL等）は必ずCVCから。'
        });
      }

      const target = {
        label: '治療目標',
        metricText: '洞調律復帰・VT/VF再発完全抑制 ＆ 誘因（虚血・電解質）の根治',
        status: unstable ? 'action' : 'warn',
        statusLabel: unstable ? '緊急除細動フェーズ' : '抗不整脈薬投与＋除細動待機',
        rationale: 'ワイドQRS頻拍は原則すべてVTとして対処する。K > 4.0–4.5 mEq/L、Mg > 2.0 mg/dL への即座補正が薬物と同等に重要。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：第一選択 抗不整脈薬（脈あり安定VT / 除細動後再発予防 / 難治VF）',
          drugs: [
            {
              drugId: 'amiodarone',
              priority: p.flags.qtProlonged ? 'conditional' : 'first',
              badgeText: p.flags.qtProlonged ? 'QT延長慎重' : '第一選択 (標準)',
              indication: '器質的心疾患・心機能低下を含むほぼ全ての単形性VT・難治性VFの第一選択。',
              bolusText: '脈ありVT：125 mg / 5%TZ 100mL を10分で点滴 ｜ 心停止VF：300 mg IV急速（追加150 mg）',
              customStart: 60,
              customRange: [30, 60],
              note: '【必須】必ず5%ブドウ糖希釈！負荷60 mg/hr（6時間）→ 維持30 mg/hr。急速投与による低血圧に注意。'
            },
            {
              drugId: 'lidocaine',
              priority: p.flags.qtProlonged ? 'first' : 'second',
              badgeText: p.flags.qtProlonged ? 'QT延長時 有力選択' : '第二選択 (虚血性VT有利)',
              indication: '急性心筋虚血（ACS）に伴うVT/VF、QT延長例、アミオダロン使用困難時の代替。',
              bolusText: `初期静注 ${Math.round(p.weight * 1.0)}〜${Math.min(150, Math.round(p.weight * 1.5))} mg (1–1.5 mg/kg) → 維持 1〜4 mg/min`,
              customStart: p.lvef === 'reduced' ? 1 : 2,
              customRange: p.lvef === 'reduced' ? [1, 2] : [1, 4],
              note: p.lvef === 'reduced' ? '心機能低下あり：肝血流低下による中毒予防のため維持 1〜2 mg/min に減量。' : '口唇しびれ・傾眠・痙攣などの中毒症状に注意。'
            },
            {
              drugId: 'nifekalant',
              priority: p.flags.qtProlonged ? 'avoid' : 'second',
              badgeText: p.flags.qtProlonged ? '絶対禁忌 (QT延長)' : '日本独自選択 (即効・心抑制少)',
              indication: '心機能極度低下の難治性VT/VFやアミオダロン無効例（ベースラインQTc正常・K/Mg補正後）。',
              bolusText: `初期静注 ${Math.min(40, Math.round(p.weight * 0.3 * 10) / 10)} mg (0.3 mg/kg) を5分かけて → 維持 0.2〜0.4 mg/kg/hr`,
              customStart: 0.2,
              customRange: [0.2, 0.4],
              note: 'QTc ≥ 550 ms で即減量/中止！K > 4.5, Mg > 2.0 必須。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：電気的ストーム（24時間以内≥3回のVT/VF）・交感神経抑制',
          drugs: [
            {
              drugId: 'landiolol',
              priority: 'second',
              badgeText: '電気的ストーム併用 (J-Land II)',
              indication: 'アミオダロン投与下でも反復する難治性VT/VFに対する交感神経ブロック。',
              customStart: 1,
              customRange: [1, 10],
              note: '1 γ から開始し血圧・心機能を監視しつつ漸増。深い鎮静（プロポフォール等）・挿管も極めて有効。'
            },
            {
              drugId: 'magnesium',
              priority: 'conditional',
              badgeText: '電解質補正・多形性VT時',
              indication: '低Mg血症補正または多形性VT合併時。',
              bolusText: '硫酸Mg 2 g を 10〜15分かけて緩徐静注',
              note: '血清Mg > 2.0 mg/dL を目標。'
            }
          ]
        }
      ];

      const supportChecklist = [
        '電解質を積極補正：血清K ≥ 4.0〜4.5 mEq/L、血清Mg ≥ 2.0 mg/dL',
        '急性冠症候群（心筋虚血）の除外：12誘導ECG・緊急冠動脈造影（PCI）検討',
        '電気的ストームでは交感神経遮断が鍵：鎮静（ミダゾラム/プロポフォール）・鎮痛・必要時挿管・星状神経節ブロック/MCS/カテーテルアブレーション相談',
        '心停止（無脈性VT/VF）は高品質CPR＋2分毎リズムチェック＋アドレナリン 1 mg（3〜5分毎）'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'tdp',
    group: 'arrhythmia',
    name: '多形性VT / Torsades de Pointes（TdP）',
    subtitle: 'QT-Prolongation Associated Polymorphic VT',
    summary: '血行動態不安定なら即除細動。第一選択は硫酸マグネシウム 2 g 静注（血清Mg正常でも投与！）。徐脈誘発性ならイソプロテレノールまたはペーシング。',
    evaluate(p) {
      const alerts = [];
      alerts.push({
        level: 'danger',
        title: 'QT延長薬（アミオダロン・ニフェカラント・抗精神病薬・マクロライド等）を即座に全中止！',
        body: 'III群抗不整脈薬はTdPを致死的に悪化させます。血清Mgが正常範囲でも硫酸マグネシウム 2 g 静注が絶対的第一選択です。'
      });
      if (p.renal === 'severe') {
        alerts.push({
          level: 'warning',
          title: '高度腎機能低下あり — Mg反復投与時の中毒に注意',
          body: '初回 2 g 静注は救命のため投与しますが、その後の反復・持続は高Mg中毒リスクがあるため深部腱反射と血清Mg値を監視してください。'
        });
      }

      const target = {
        label: '治療目標',
        metricText: 'TdP停止・再発予防（徐脈誘発性なら HR 90–110 bpm 維持）＆ K > 4.5 mEq/L',
        status: 'action',
        statusLabel: '緊急対応：MgSO4 2g 静注 ＋ K補正 ＋ 原因薬中止',
        rationale: '後天性TdPは「徐脈＋ポーズ依存性（short-long-short）」で発症するため、心拍数を上げることでQTを短縮し再発を断つ。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：第一選択（全TdP症例）',
          drugs: [
            {
              drugId: 'magnesium',
              priority: 'first',
              badgeText: '絶対的第一選択',
              indication: '血清Mg値に関わらず全TdP症例に即座に投与（早期後脱分極を直接ブロック）。',
              bolusText: '硫酸Mg 2 g（補正液 1A=20mL 目安）を 10〜15分かけて静注（無脈性なら1–2分）。必要時反復。',
              note: 'Mg投与でQT間隔自体は短縮しないが、TdP発作を強力に停止・予防する。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：反復する後天性（徐脈依存性）TdPの心拍数上昇',
          drugs: [
            {
              drugId: 'isoproterenol',
              priority: 'second',
              badgeText: '後天性TdPのみ (ペーシング待機)',
              indication: '徐脈依存性の後天性TdPがMg投与後も反復する場合（経静脈ペーシングまでの橋渡し）。',
              customStart: 0.01,
              customRange: [0.005, 0.03],
              note: '【厳重注意】先天性QT延長症候群（特にLQT1/2）や急性冠虚血では禁忌！目標HR 90–110 bpm。'
            },
            {
              drugId: 'lidocaine',
              priority: 'conditional',
              badgeText: '補助 (QT延長しないIb群)',
              indication: 'QT正常の多形性VT（虚血性）や、Mg・ペーシングでも反復するTdPの補助。',
              bolusText: `初期静注 ${Math.round(p.weight * 1.0)} mg (1 mg/kg) → 維持 1〜2 mg/min`,
              customStart: 1,
              customRange: [1, 2],
              note: 'QTを短縮するためIII群薬と異なり安全。'
            }
          ]
        },
        {
          stepTitle: '禁忌（悪化させる薬剤）',
          drugs: [
            {
              drugId: 'nifekalant',
              priority: 'avoid',
              badgeText: '絶対禁忌',
              indication: 'QTをさらに延長しTdPストームを誘発。',
              note: 'アミオダロンもTdPでは原則禁忌。'
            }
          ]
        }
      ];

      const supportChecklist = [
        '持続性TdPで脈なし/低血圧なら直ちに非同期除細動を実施',
        '血清Kを 4.5〜5.0 mEq/L の高めへ積極補正（低KはIKr電流を抑制しQTを著明延長させる）',
        '一時的オーバードライブペーシング（HR 90〜110 bpm）は最も確実かつ安全な再発予防法',
        '内服・点滴リストからQT延長薬（抗不整脈薬、ハロペリドール、マクロライド、フルオロキノロン、制吐剤等）を徹底抽出して中止'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'bradycardia',
    group: 'arrhythmia',
    name: '症候性徐脈 / 高度AVブロック',
    subtitle: 'Symptomatic Bradycardia（ACLS 2020準拠）',
    summary: '低灌流徴候（低血圧・意識障害・ショック・胸痛・心不全）がある場合が介入適応。第一選択はアトロピン、無効またはヒス束下ブロックなら経皮ペーシング＋ドパミン/アドレナリン持続。',
    evaluate(p) {
      const alerts = [];
      const symptomatic = p.hr < 50 || p.sbp < 90 || p.map < 65;
      if (p.flags.betaBlocker) {
        alerts.push({
          level: 'info',
          title: 'β遮断薬内服中 — 中毒/過量作用の可能性を確認',
          body: 'β遮断薬による難治性徐脈・低血圧ではグルカゴン（1〜5 mg 緩徐静注 → 持続）および高用量インスリン療法（HIE）を検討してください。'
        });
      }
      if (p.renal === 'severe') {
        alerts.push({
          level: 'warning',
          title: '高度腎機能低下 — 高K血症（BRASH症候群）を即座に除外！',
          body: '腎不全＋β遮断薬/Ca拮抗薬による高K血症誘発性徐脈（BRASH症候群）はアトロピン無効です！直ちに血液ガスでK値を確認し、高Kならグルコン酸Ca 10mL 静注＋GI療法を行ってください。'
        });
      }

      const target = {
        label: '介入基準・治療目標',
        metricText: '低灌流徴候の消失（目安 HR ≥ 50–60 bpm ＆ SBP ≥ 90 / MAP ≥ 65）',
        status: symptomatic ? 'action' : 'met',
        statusLabel: symptomatic ? `HR ${p.hr} bpm / MAP ${p.map} — 介入適応を確認` : '安定（無症候性なら経過観察）',
        rationale: '無症候性の徐脈には薬物介入しない。Mobitz II型・ワイドQRSの3度AVブロックはアトロピン無効が多いため、並行して経皮ペーシングパッドを貼付！'
      };

      const steps = [
        {
          stepTitle: 'Step 1：初期薬物治療（洞性徐脈・Mobitz I型・下壁梗塞）',
          drugs: [
            {
              drugId: 'atropine',
              priority: 'first',
              badgeText: '第一選択 (ACLS)',
              indication: '症候性徐脈の初回介入。Mobitz II / 3度AVBでも試してよいが、経皮ペーシング準備を絶対に遅らせない。',
              bolusText: '1 mg（日本実務 0.5〜1 mg）静注、3〜5分毎反復、最大総量 3 mg',
              note: '0.5 mg 未満の少量投与は逆説的徐脈リスクのため不可。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：アトロピン無効時（経皮ペーシングと並行/ブリッジ）',
          drugs: [
            {
              drugId: 'dopamine',
              priority: 'second',
              badgeText: '第二選択 (ACLS推奨)',
              indication: 'アトロピン無効で経皮ペーシング準備中・不耐時の標準持続静注。',
              customStart: 5,
              customRange: [5, 20],
              note: '5 γ で開始し心拍数・血圧を見ながら 20 γ まで漸増。'
            },
            {
              drugId: 'adrenaline',
              priority: 'second',
              badgeText: '第二選択 (低血圧合併に強い)',
              indication: '著明な低血圧を伴う難治性徐脈（ACLS推奨：2〜10 µg/min ≒ 0.03〜0.15 γ）。',
              customStart: 0.05,
              customRange: [0.03, 0.15],
              note: '低濃度（1mg/50mL等）で微調整しやすい。'
            },
            {
              drugId: 'isoproterenol',
              priority: 'conditional',
              badgeText: '高度AVB (虚血・低血圧なし)',
              indication: '急性冠虚血がなく血圧が保たれている完全房室ブロックのペーシング待機。',
              customStart: 0.01,
              customRange: [0.005, 0.03],
              note: '急性冠症候群や低血圧合併例では虚血・低血圧悪化のため回避。'
            }
          ]
        }
      ];

      const supportChecklist = [
        '可逆的原因を最速確認：高K血症（即血液ガス！）、急性下壁心筋梗塞、薬剤性（β遮断薬・Ca拮抗薬・ジゴキシン）、低酸素、低体温',
        'アトロピン投与と同時に経皮ペーシング（TCP）パッドを貼付し、無効なら即座にペーシング開始（鎮痛・鎮静を忘れずに）',
        '高度AVブロック・洞不全が遷延する場合は循環器コンサルト（一時的経静脈ペーシング）'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  // =========================================================================
  // 4. 高血圧緊急症
  // =========================================================================
  {
    id: 'aortic_dissection',
    group: 'htn',
    name: '急性大動脈解離（Stanford A / B）',
    subtitle: 'Acute Aortic Dissection（Anti-Impulse Therapy）',
    summary: '最重要鉄則：まずβ遮断薬（ランジオロール等）で HR < 60 bpm を達成してから、必要に応じてニカルジピン等で SBP 100–120 mmHg へ降圧！',
    evaluate(p) {
      const alerts = [];
      alerts.push({
        level: 'danger',
        title: '絶対鉄則：「β遮断薬先行（HR <60）」→ その後「降圧薬追加（SBP 100–120）」',
        body: 'ニカルジピン等の血管拡張薬をβ遮断薬なしで先行投与すると、反射性頻脈と左室収縮力増大（dP/dt上昇）により大動脈解離が進展・破裂する危険があります！'
      });
      if (p.flags.asthma) {
        alerts.push({
          level: 'warning',
          title: '気管支喘息あり — β遮断薬選定に注意',
          body: 'ランジオロールは高β1選択性で超短時間作用のため低用量から慎重使用できますが、重症喘息でβ遮断薬禁忌の場合はジルチアゼム持続静注で心拍数・血圧同時管理を検討します。'
        });
      }

      const hrMet = p.hr <= 60;
      const bpMet = p.sbp <= 120;
      const target = {
        label: '20分以内の血行動態目標（Anti-Impulse）',
        metricText: '① HR < 60 bpm（最優先） ＆ ② SBP 100–120 mmHg（左右上肢の高い方で評価）',
        status: hrMet && bpMet ? 'met' : 'action',
        statusLabel: !hrMet ? `HR ${p.hr} bpm — まずβ遮断薬で心拍数抑制！` : !bpMet ? `HR達成・SBP ${p.sbp} — 降圧薬追加へ` : 'HR・SBP 目標達成',
        rationale: '大動脈壁への剪断応力（dP/dt）は血圧だけでなく心拍数と収縮速度に依存するため、鎮痛＋β遮断が最優先。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：心拍数・dP/dt 抑制（最優先・鎮痛と同時開始）',
          drugs: [
            {
              drugId: 'landiolol',
              priority: 'first',
              badgeText: '第一選択 (先行必須)',
              indication: 'HR < 60 bpm を最優先で達成。超短半減期のため手術移行時や血圧低下時にも調整しやすい。',
              customStart: 5,
              customRange: [5, 40],
              note: '高用量が必要になることが多いため 150mg/50mL 組成が実務上便利。目標 HR < 60 bpm。',
              dynamicWarn: p.flags.asthma ? '喘息あり：喘鳴を監視しつつ慎重投与、不可ならジルチアゼムへ。' : ''
            },
            {
              drugId: 'diltiazem',
              priority: p.flags.asthma ? 'second' : 'conditional',
              badgeText: p.flags.asthma ? '喘息でβ不可時の代替' : 'β遮断薬禁忌時の代替',
              indication: '重症気管支喘息などでβ遮断薬が使用できない場合のHR・BP同時抑制（EF保持確認）。',
              customStart: 2,
              customRange: [2, 10],
              note: 'LVEF低下例では回避。'
            }
          ]
        },
        {
          stepTitle: 'Step 2：追加降圧（HR < 60 bpm 達成後も SBP > 120 mmHg なら追加）',
          drugs: [
            {
              drugId: 'nicardipine',
              priority: hrMet ? 'first' : 'second',
              badgeText: hrMet ? '追加降圧 第一選択' : '必ずβ遮断薬の後に追加',
              indication: 'ランジオロールで HR 抑制後も SBP > 120 mmHg が残存する場合に追加。',
              customStart: 0.5,
              customRange: [0.5, 6.0],
              note: '単独先行は厳禁！目標 SBP 100〜120 mmHg（臓器灌流が保たれる最低限）。',
              dynamicWarn: !hrMet ? `現在 HR ${p.hr} bpm です。まずランジオロールを開始してからニカルジピンを追加してください！` : ''
            }
          ]
        }
      ];

      const supportChecklist = [
        '十分なオピオイド鎮痛（フェンタニル 25–50 µg IV 反復等）：疼痛による交感神経亢進を抑えることが降圧の要！',
        '左右上肢の血圧差を確認し、必ず「高い方の腕」で血圧管理（Aラインも高い側）を行う',
        'Stanford A型（上行大動脈解離）は緊急手術適応 — 心臓血管外科へ即時コール＆輸血クロスマッチ',
        '大動脈弁閉鎖不全（AR）合併時はβ遮断薬による拡張期延長に注意、心タンポナーデ合併時は降圧・心嚢穿刺慎重'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'ich',
    group: 'htn',
    name: '急性期脳出血（ICH）',
    subtitle: 'Acute Intracerebral Hemorrhage（脳卒中GL / INTERACT2・ATACH-2）',
    summary: '血腫拡大防止のため早期（1時間以内）に SBP < 140 mmHg（130–140 mmHg目安）へ平滑降圧。過度の急速降圧（SBP < 110–120）と硝酸薬は回避！',
    evaluate(p) {
      const alerts = [];
      alerts.push({
        level: 'warning',
        title: '過度降圧（SBP < 110–120 mmHg）と血圧変動（スパイク）を避ける',
        body: 'ATACH-2試験で SBP < 120 mmHg への過度な降圧は腎障害を増やし転帰を改善しませんでした。SBP 130–140 mmHg を平滑に維持し、初発SBP > 220 でも1時間あたり60 mmHg以上の急落を避けてください。'
      });
      alerts.push({
        level: 'danger',
        title: 'ニトログリセリン・ニトロプルシドは原則回避！',
        body: '脳血管拡張により頭蓋内圧（ICP）を上昇させ、脳灌流圧低下・血腫拡大リスクがあるため使用しません。'
      });

      const target = {
        label: '目標血圧（急性期脳出血）',
        metricText: 'SBP < 140 mmHg（目標レンジ 130–140 mmHg、発症後速やかに達成・維持）',
        status: p.sbp >= 150 ? 'action' : (p.sbp < 120 ? 'warn' : 'met'),
        statusLabel: p.sbp >= 150 ? `SBP ${p.sbp} mmHg — 早期降圧開始` : p.sbp < 120 ? `SBP ${p.sbp} mmHg — 降圧過剰に注意` : '目標レンジ（130–140目安）',
        rationale: '発症後早期（特に3〜6時間以内）の血腫拡大予防が機能予後を左右する。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：第一選択 降圧薬（脳圧を上げない静注薬）',
          drugs: [
            {
              drugId: 'nicardipine',
              priority: 'first',
              badgeText: '第一選択 (日本標準)',
              indication: '脳血流・ICPへの悪影響が少なく用量調整性に優れる第一選択降圧薬。',
              customStart: 0.5,
              customRange: [0.5, 6.0],
              note: '0.5 γ 開始 → 5〜15分毎に調整し SBP 130–140 mmHg で安定維持。末梢時は希釈し静脈炎注意。'
            },
            {
              drugId: 'diltiazem',
              priority: p.lvef === 'reduced' ? 'avoid' : 'second',
              badgeText: p.lvef === 'reduced' ? '禁忌 (HFrEF)' : '第二選択 (頻脈合併時)',
              indication: 'ニカルジピンで反射性頻脈が強い場合や使用困難時の代替（LVEF保持例）。',
              customStart: 2,
              customRange: [1, 10],
              note: '心不全・徐脈・伝導障害では回避。'
            }
          ]
        },
        {
          stepTitle: '回避すべき薬剤',
          drugs: [
            {
              drugId: 'nitroglycerin',
              priority: 'avoid',
              badgeText: '原則回避 (ICP上昇)',
              indication: '頭蓋内圧亢進・脳灌流低下リスクのため脳出血では回避。',
              note: 'ニカルジピンを優先する。'
            }
          ]
        }
      ];

      const supportChecklist = [
        '抗凝固薬内服中の場合は直ちに中和薬投与！（ワルファリン→4因子PCC＋VitK、ダビガトラン→イダルシズマブ、Xa阻害薬→アンデキサネット アルファ）',
        '血糖（140–180 mg/dL目安）・体温（解熱）・酸素化を適正管理',
        '意識レベル（GCS/JCS）・瞳孔・麻痺の頻回評価、外科的血腫除去/ドレナージ適応の脳外科相談'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'ischemic_stroke',
    group: 'htn',
    name: '急性期脳梗塞（t-PA / 血栓回収・保存的）',
    subtitle: 'Acute Ischemic Stroke（脳卒中治療ガイドライン準拠）',
    summary: '再灌流療法（t-PA/MT）の有無で降圧閾値が激変！t-PA前は <185/110（後 <180/105）、再灌流なしなら 220/120 未満は原則降圧しない！',
    evaluate(p) {
      const alerts = [];
      alerts.push({
        level: 'danger',
        title: 'ペナンブラ保護が最優先 — むやみな降圧は脳梗塞を拡大させる！',
        body: '【t-PA静注予定】投与前 <185/110 mmHg、投与後24時間 <180/105 mmHg を厳守。\n【血栓回収療法（MT）】再開通前は <185/110、完全再開通後は 140–160 mmHg 程度（過度降圧は逆に予後悪化：ENCHANTED2/MT）。\n【再灌流療法なし】BP ≥ 220/120 mmHg になるまで原則降圧しない（降圧しても24時間で15%以内）！'
      });

      const overTpa = p.sbp >= 185 || p.dbp >= 110;
      const overNoReperf = p.sbp >= 220 || p.dbp >= 120;
      const target = {
        label: '目標血圧（治療方針により分岐）',
        metricText: 't-PA前 <185/110（後 <180/105）｜ 再灌流なし ≥220/120 未満は降圧しない',
        status: overNoReperf ? 'action' : overTpa ? 'warn' : 'met',
        statusLabel: overNoReperf
          ? `BP ${p.sbp}/${p.dbp} — 全例で慎重降圧適応`
          : overTpa
            ? `BP ${p.sbp}/${p.dbp} — t-PA/MT予定なら降圧必須（保存的なら経過観察）`
            : `BP ${p.sbp}/${p.dbp} — 降圧不要（過降圧回避）`,
        rationale: '虚血脳では脳血流自動調節能が破綻しており、全身血圧低下がそのままペナンブラ領域の梗塞化につながる。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：降圧基準を超える場合のみ 第一選択薬を開始',
          drugs: [
            {
              drugId: 'nicardipine',
              priority: overTpa ? 'first' : 'conditional',
              badgeText: overTpa ? '第一選択 (t-PA/高度高血圧)' : '基準超過時のみ待機',
              indication: 't-PA投与前 BP ≥185/110（投与後 ≥180/105）、または保存的治療で BP ≥220/120 の場合。',
              customStart: 0.5,
              customRange: [0.5, 4.0],
              note: '0.5 γ から極めて慎重に開始し、急降下を避けて目標直下で維持。'
            }
          ]
        },
        {
          stepTitle: '回避すべき薬剤',
          drugs: [
            {
              drugId: 'nitroglycerin',
              priority: 'avoid',
              badgeText: '回避 (脳圧・盗血懸念)',
              indication: '脳梗塞急性期の降圧にはニカルジピンを用いる。',
              note: '舌下ニフェジピン等の急激降圧薬も絶対禁忌！'
            }
          ]
        }
      ];

      const supportChecklist = [
        '発症時刻（最終健常確認時刻）・NIHSS・頭部CT/MRIで t-PA（4.5時間以内）および血栓回収（最大24時間）の適応を最速判定',
        't-PA投与後は最初の2時間：15分毎、次の6時間：30分毎、以後16時間：1時間毎に血圧と神経所見を厳密監視',
        '心筋梗塞・大動脈解離・急性肺水腫を合併している場合はそちらの緊急降圧基準を優先して個別判断'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'acs_htn',
    group: 'htn',
    name: '急性冠症候群（ACS）＋高血圧 / 胸痛',
    subtitle: 'STEMI / NSTEMI / Unstable Angina',
    summary: '持続胸痛・高血圧・肺うっ血にはニトログリセリン持続静注が第一選択（右室梗塞・PDE5阻害薬禁忌を必ず確認！）。頻脈残存時はランジオロール慎重併用。',
    evaluate(p) {
      const alerts = [];
      if (p.flags.pde5) {
        alerts.push({
          level: 'danger',
          title: 'PDE5阻害薬 24〜48時間以内内服 — ニトログリセリン絶対禁忌！',
          body: '致死的低血圧を起こすため硝酸薬は一切投与できません。'
        });
      }
      if (p.flags.rvInfarct) {
        alerts.push({
          level: 'danger',
          title: '右室梗塞 疑い（下壁STEMI＋V4R ST上昇等）— ニトログリセリン絶対禁忌！',
          body: '前負荷低下で致命的ショックをきたします。硝酸薬・モルヒネ・利尿薬を避け、慎重な輸液と緊急PCIを優先してください。'
        });
      }
      if (p.sbp < 100) {
        alerts.push({
          level: 'danger',
          title: `SBP ${p.sbp} mmHg（低血圧）— 血管拡張薬・β遮断薬は禁忌`,
          body: '心原性ショック移行を疑い「心原性ショック」プロトコルへ切り替えてください。'
        });
      }

      const ntgBlocked = p.flags.pde5 || p.flags.rvInfarct || p.sbp < 100;
      const target = {
        label: '目標血行動態',
        metricText: '胸痛解除 ＆ SBP < 140 mmHg（ただし SBP ≥ 90–100 / ベースラインの10–30%低下以内）',
        status: p.sbp >= 140 ? 'action' : (p.sbp < 100 ? 'action' : 'met'),
        statusLabel: p.sbp < 100 ? '低血圧 — ショック対応優先' : p.sbp >= 140 ? `SBP ${p.sbp} mmHg — NTG開始・緊急PCI準備` : '血圧安定（虚血解除・PCIへ）',
        rationale: '冠拡張＋前負荷軽減で心筋酸素需要を下げつつ、拡張期血圧（冠灌流圧）を落としすぎない（DBP ≥ 60 mmHg維持）ことが重要。'
      };

      const steps = [
        {
          stepTitle: 'Step 1：冠拡張・降圧・胸痛緩和',
          drugs: [
            {
              drugId: 'nitroglycerin',
              priority: ntgBlocked ? 'avoid' : 'first',
              badgeText: ntgBlocked ? '禁忌 (PDE5/右室梗塞/低血圧)' : '第一選択 (ACS標準)',
              indication: '持続性胸痛、高血圧（SBP >140）、急性肺うっ血合併ACSの第一選択。',
              customStart: 0.1,
              customRange: [0.1, 1.5],
              note: '0.1〜0.2 γ から開始し 5分毎に増量。非PVCルート使用。SBP < 90–100 または 30%超低下で減量/中止。'
            },
            {
              drugId: 'landiolol',
              priority: p.sbp < 100 || p.lvef === 'reduced' ? 'conditional' : 'second',
              badgeText: p.lvef === 'reduced' ? '心不全/低EF慎重' : '頻脈・高血圧残存時',
              indication: '心不全・低血圧・徐脈・AVブロックがなく、頻脈（HR >100）や高血圧が持続して心筋酸素消費が高い場合。',
              customStart: 1,
              customRange: [1, 10],
              note: 'Killip III〜IV（肺水腫/ショック）での急性期静注β遮断は心原性ショック誘発リスクあり回避！'
            }
          ]
        }
      ];

      const supportChecklist = [
        '12誘導ECG（下壁梗塞なら必ず右側胸部誘導 V3R〜V5R 記録して右室梗塞を除外！）',
        'STEMIなら Door-to-Balloon < 90分 を目標に緊急PCI手配',
        '抗血栓療法（アスピリン負荷＋P2Y12阻害薬＋未分画ヘパリン）',
        '酸素投与は SpO2 < 90%（または呼吸困難あり）のみ（高酸素は冠血管収縮リスク）'
      ];

      return { target, alerts, steps, supportChecklist };
    }
  },

  {
    id: 'special_htn',
    group: 'htn',
    name: '特殊高血圧緊急症（妊娠高血圧・子癇 / 褐色細胞腫）',
    subtitle: 'Preeclampsia & Eclampsia / Pheochromocytoma Crisis',
    summary: '妊娠高血圧・子癇はニカルジピン/ヒドララジン＋硫酸Mg 4g負荷→1–2 g/hr。褐色細胞腫はα遮断薬（フェントラミン）先行が絶対鉄則（β単独禁忌）！',
    evaluate(p) {
      const alerts = [];
      if (p.flags.pregnant) {
        alerts.push({
          level: 'danger',
          title: '妊娠中チェックあり — 妊娠高血圧腎症・子癇プロトコル優先！',
          body: 'BP ≥ 160/110 mmHg が15分以上持続する場合は母体脳出血予防のため30〜60分以内に降圧（目標 140–150 / 90–100 mmHg、胎盤灌流維持のため急激な過降圧は厳禁！）。子癇発作予防・治療の第一選択は硫酸マグネシウムです。ACEi/ARBは絶対禁忌。'
        });
      } else {
        alerts.push({
          level: 'warning',
          title: '褐色細胞腫クリーゼの絶対禁忌：β遮断薬の単独先行投与！',
          body: '褐色細胞腫（およびコカイン等交感神経刺激中毒）でβ遮断薬を単独先行すると、β2血管拡張が遮断されα刺激が無拮抗となり致死的高血圧クリーゼを起こします。必ずフェントラミン等で十分なα遮断を行ってからβ遮断薬を追加してください。'
        });
      }
      if (p.renal === 'severe') {
        alerts.push({
          level: 'warning',
          title: '高度腎機能低下あり — 硫酸マグネシウム持続投与は中毒厳重警戒',
          body: '尿量 < 30 mL/hr や eGFR < 30 では Mg が蓄積します。維持量減量または中止し、膝蓋腱反射・呼吸数・血中Mg値を頻回監視してください。'
        });
      }

      const target = {
        label: p.flags.pregnant ? '目標血圧（重症妊娠高血圧・子癇）' : '目標血圧（特殊高血圧緊急症）',
        metricText: p.flags.pregnant
          ? 'SBP 140–150 / DBP 90–100 mmHg（胎盤灌流維持：過降圧厳禁）'
          : '1時間以内にMAP 20–25%低下以内（褐色細胞腫はα遮断先行＋輸液併用）',
        status: p.sbp >= 160 || p.dbp >= 110 ? 'action' : 'met',
        statusLabel: p.sbp >= 160 || p.dbp >= 110 ? `BP ${p.sbp}/${p.dbp} — 緊急介入適応` : '目標圏内（厳重監視）',
        rationale: p.flags.pregnant
          ? '母体脳出血防止と胎児・胎盤血流維持のバランスが最重要。'
          : '妊娠中チェックのON/OFFで「子癇・妊娠高血圧」と「褐色細胞腫クリーゼ」の推奨順位が自動切替されます。'
      };

      const steps = p.flags.pregnant
        ? [
            {
              stepTitle: 'Step 1：子癇発作予防・治療（重症妊娠高血圧腎症 / 子癇）',
              drugs: [
                {
                  drugId: 'magnesium',
                  priority: 'first',
                  badgeText: '子癇 第一選択 (抗痙攣)',
                  indication: '子癇発作の治療および重症妊娠高血圧腎症（神経症状・BP≥160/110）での痙攣予防。',
                  bolusText: '初期負荷 4 g（マグセント 40 mL）を 20分かけて静注 → 維持 1〜2 g/hr',
                  customStart: 1,
                  customRange: [1, 2],
                  note: '膝蓋腱反射消失・呼吸数 <12/分・尿量 <30 mL/hr で即中止！拮抗薬グルコン酸Ca常備。'
                }
              ]
            },
            {
              stepTitle: 'Step 2：急性期降圧薬（BP ≥ 160/110 mmHg 持続時）',
              drugs: [
                {
                  drugId: 'nicardipine',
                  priority: 'first',
                  badgeText: '第一選択 (調整性良好)',
                  indication: '過降圧を起こしにくく現在の周産期ICUで最も使いやすい持続静注降圧薬（添付文書上は有益性投与）。',
                  customStart: 0.5,
                  customRange: [0.5, 4.0],
                  note: '目標 140–150 / 90–100 mmHg。MgSO4併用時は相乗的降圧・筋弛緩増強に注意。'
                },
                {
                  drugId: 'hydralazine',
                  priority: 'second',
                  badgeText: '標準代替 (間欠静注)',
                  indication: '胎盤血流を保ちやすい標準降圧薬。持続ポンプ不要で導入可能。',
                  bolusText: '初回 5 mg 緩徐静注 → 必ず20分待って未達なら 5〜10 mg 追加（最大 20 mg）',
                  note: '遅発性過降圧を防ぐため、20分未満での反復投与は厳禁！'
                }
              ]
            }
          ]
        : [
            {
              stepTitle: 'Step 1：褐色細胞腫クリーゼ — α遮断薬を必ず先行！',
              drugs: [
                {
                  drugId: 'phentolamine',
                  priority: 'first',
                  badgeText: '第一選択 (α遮断先行必須)',
                  indication: 'カテコラミン過剰による極度の血管収縮を直接解除。',
                  bolusText: '初回 1〜5 mg 緩徐静注（5〜15分毎反復可）または 0.1〜2 mg/min 持続',
                  note: '慢性的な血管内容量減少を伴うため、降圧に伴う急激な低血圧に備え晶質液輸液を並行！'
                },
                {
                  drugId: 'nicardipine',
                  priority: 'second',
                  badgeText: '第二選択 / 併用降圧',
                  indication: 'フェントラミン無効・入手待機時や持続降圧の補助。',
                  customStart: 0.5,
                  customRange: [0.5, 6.0],
                  note: 'カルシウム拮抗薬はα遮断前でも比較的安全に併用できる。'
                }
              ]
            },
            {
              stepTitle: 'Step 2：十分なα遮断「後」の頻脈制御のみβ遮断薬を追加',
              drugs: [
                {
                  drugId: 'landiolol',
                  priority: 'conditional',
                  badgeText: 'α遮断完了後のみ (単独絶対禁忌!)',
                  indication: 'フェントラミンによる十分なα遮断達成後に残存する高度頻脈（HR >120）。',
                  customStart: 1,
                  customRange: [1, 10],
                  note: 'α遮断前の単独先行は致死的クリーゼ悪化のため絶対禁忌！'
                }
              ]
            }
          ];

      const supportChecklist = p.flags.pregnant
        ? [
            '産科・NICUと即時連携：根本治療は妊娠終結（分娩・帝王切開）のタイミング判断',
            '胎児心拍数陣痛図（CTG）を連続モニタリングし、降圧に伴う胎児徐脈がないか監視',
            'HELLP症候群（溶血・肝酵素上昇・血小板減少）の血液検査評価',
            'MgSO4中毒時の拮抗薬（8.5%グルコン酸Ca 10mL）を必ずベッドサイドに準備'
          ]
        : [
            '左サイドバーで「妊娠中」をONにすると、妊娠高血圧腎症・子癇プロトコルへ自動切替されます',
            '褐色細胞腫では過剰カテコラミンにより血管内脱水となっているため、α遮断開始と同時に輸液補充を準備',
            'メトクロプラミド、ステロイド、三環系抗うつ薬、造影剤などクリーゼ誘発薬を回避'
          ];

      return { target, alerts, steps, supportChecklist };
    }
  }
];
