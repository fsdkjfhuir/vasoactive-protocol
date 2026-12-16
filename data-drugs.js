/**
 * 循環作動薬マスターデータ（日本ICU/救急標準組成・薬理・安全情報）
 * 単位種別 (doseUnit):
 *  - 'gamma'      : µg/kg/min  (C in mg/mL)  => mL/hr = (dose * weight * 0.06) / C
 *  - 'ug_min'     : µg/min     (C in mg/mL)  => mL/hr = (dose * 0.06) / C
 *  - 'u_min'      : U/min      (C in U/mL)   => mL/hr = (dose * 60) / C
 *  - 'mg_hr'      : mg/hr      (C in mg/mL)  => mL/hr = dose / C
 *  - 'mg_min'     : mg/min     (C in mg/mL)  => mL/hr = (dose * 60) / C
 *  - 'mg_kg_hr'   : mg/kg/hr   (C in mg/mL)  => mL/hr = (dose * weight) / C
 *  - 'g_hr'       : g/hr       (C in g/mL)   => mL/hr = dose / C
 *  - 'bolus'      : ボーラス/筋注のみ（持続なし）
 */

window.DRUG_CATEGORIES = [
  { id: 'all', label: 'すべて', color: '#0b2545' },
  { id: 'vasopressor', label: '昇圧剤', color: '#dc2626' },
  { id: 'inotrope', label: '強心薬', color: '#d97706' },
  { id: 'vasodilator', label: '降圧・血管拡張薬', color: '#0284c7' },
  { id: 'antiarrhythmic', label: '抗不整脈薬', color: '#7c3aed' },
  { id: 'adjunct', label: '補助・特殊薬', color: '#059669' }
];

window.DRUG_DATABASE = {
  noradrenaline: {
    id: 'noradrenaline',
    abbr: 'NA / NAD',
    nameJa: 'ノルアドレナリン',
    nameEn: 'Norepinephrine (Noradrenaline)',
    brandJa: 'ノルアドリナリン注 1mg/1mL',
    category: 'vasopressor',
    receptors: ['α1 +++', 'β1 ++', 'β2 ±'],
    mechanism: '強力なα1受容体刺激による末梢血管収縮作用と、軽度〜中等度のβ1刺激による心収縮力維持作用をもつ。反射性徐脈により心拍数は上昇しにくい。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'na_3_50', label: '標準 3mg / 50mL (3A + 47mL)', amount: 3, volume: 50, concNote: '0.06 mg/mL（60kgで 0.1γ = 6.0 mL/hr）' },
      { id: 'na_5_50', label: '高濃度 5mg / 50mL (5A + 45mL)', amount: 5, volume: 50, concNote: '0.10 mg/mL（水分制限・高用量時・CVC推奨）' },
      { id: 'na_6_50', label: '倍濃度 6mg / 50mL (6A + 44mL)', amount: 6, volume: 50, concNote: '0.12 mg/mL（CVC必須）' },
      { id: 'na_10_50', label: '超高濃度 10mg / 50mL (10A + 40mL)', amount: 10, volume: 50, concNote: '0.20 mg/mL（CVC必須・重症ショック）' },
      { id: 'na_2_50', label: '末梢低濃度 2mg / 50mL (2A + 48mL)', amount: 2, volume: 50, concNote: '0.04 mg/mL（末梢一時投与向け）' }
    ],
    dosing: {
      start: 0.05,
      step: 0.05,
      usualMin: 0.02,
      usualMax: 0.5,
      max: 1.0,
      titrationText: '0.02〜0.05 γ で開始し、目標MAP（通常 ≥65 mmHg）に向け 2〜5分毎に 0.02〜0.05 γ ずつ調整。0.25〜0.5 γ を超える場合はバソプレシン併用を検討。',
      tableSteps: [0.02, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 0.8, 1.0]
    },
    diluent: '生食または5%ブドウ糖液（5%ブドウ糖の方が酸化分解にやや安定、アルカリ性薬剤との混注不可）',
    routePolicy: 'cvc_preferred_piv_ok',
    pivGuidance: '【末梢一時投与条件】肘正中より中枢側の太い静脈（20G以上）、低〜標準濃度（≤0.06 mg/mL推奨）、短時間（目安24時間以内・高用量時は早期CVC確保）、1〜2時間毎の刺入部観察。血管外漏出時は抜針前にフェントラミン局注を検討。',
    contraindications: [
      '十分な輸液蘇生を行わずに単独で高用量投与すること（臓器虚血悪化）',
      '腸間膜動脈・末梢動脈血栓症（相対禁忌：虚血増悪に注意）'
    ],
    monitoring: ['観血的動脈圧（Aライン）による連続MAP評価', '心電図・尿量・乳酸値・末梢循環（CRT）', '静脈刺入部の発赤・腫脹・蒼白（PIV時）'],
    pearls: [
      '敗血症性ショック・心原性ショック双方の第一選択昇圧剤（SSCG 2021 / SOAP II試験）。',
      '0.25〜0.5 γ で目標MAP未達なら、漫然と超高用量へ上げずバソプレシン 0.03 U/min 併用とステロイドを検討する。',
      'シリンジ交換時の血圧乱高下を防ぐため、高用量投与時はダブルポンプ（並行切替）を用いる。'
    ],
    reference: 'SSCG 2021 / J-SSCG 2024 / 日本循環器学会ガイドライン'
  },

  vasopressin: {
    id: 'vasopressin',
    abbr: 'AVP / ADH',
    nameJa: 'バソプレシン',
    nameEn: 'Vasopressin',
    brandJa: 'ピトレシン注射液 20単位/1mL',
    category: 'vasopressor',
    receptors: ['V1 +++', 'V2 +'],
    mechanism: 'カテコラミン非依存性に血管平滑筋のV1受容体を刺激し強力な血管収縮を起こす。アシドーシス環境下でも効果が減弱しにくく、肺血管抵抗を上げにくい（右心不全合併時にも有利）。',
    doseUnit: 'u_min',
    unitLabel: 'U/min（体重非依存）',
    amountUnit: 'U',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'avp_20_20', label: '標準 20U / 20mL (1A + 19mL)', amount: 20, volume: 20, concNote: '1.0 U/mL（0.03 U/min = 1.8 mL/hr）' },
      { id: 'avp_20_40', label: '希釈 20U / 40mL (1A + 39mL)', amount: 20, volume: 40, concNote: '0.5 U/mL（0.03 U/min = 3.6 mL/hr）' },
      { id: 'avp_40_40', label: '倍量 40U / 40mL (2A + 38mL)', amount: 40, volume: 40, concNote: '1.0 U/mL（0.03 U/min = 1.8 mL/hr）' },
      { id: 'avp_20_50', label: '50mL組成 20U / 50mL (1A + 49mL)', amount: 20, volume: 50, concNote: '0.4 U/mL（0.03 U/min = 4.5 mL/hr）' }
    ],
    dosing: {
      start: 0.03,
      step: 0.01,
      usualMin: 0.01,
      usualMax: 0.03,
      max: 0.04,
      titrationText: '通常 0.03 U/min 固定でノルアドレナリンに追加（体重換算不要）。最大 0.04 U/min まで。それ以上は指趾壊死・腸管虚血リスク急増。離脱時は通常 NA を先に減量する施設が多いが、低血圧再燃に注意。',
      tableSteps: [0.01, 0.02, 0.03, 0.04]
    },
    diluent: '生食または5%ブドウ糖液',
    routePolicy: 'cvc_required',
    pivGuidance: '強力な血管収縮薬であり解毒薬（フェントラミン）も無効なため、原則 CVC（中心静脈）投与。やむを得ず末梢投与する場合は厳重監視下で極短時間のみ。',
    contraindications: [
      '0.04 U/min を超える高用量投与（冠動脈・腸管・末梢虚血リスク大）',
      '冠動脈疾患・末梢動脈疾患での慎重投与'
    ],
    monitoring: ['指趾の色調・冷感（虚血サイン）', '血清Na値（V2作用による低Na血症）', '心拍出量（後負荷上昇による低下に注意）'],
    pearls: [
      'ノルアドレナリン 0.25〜0.5 γ で目標MAPに届かない場合の第二選択（SSCG 2021）。',
      'β刺激がないため頻脈・心房細動を誘発しにくく、頻脈傾向の敗血症ショックで特に有用。',
      '肺血管収縮をほとんど起こさないため、肺高血圧・右心不全合併時の昇圧にも適する。',
      '日本では敗血症性ショックに対する保険適用外使用となる点に留意。'
    ],
    reference: 'SSCG 2021 / VASST / VANISH試験'
  },

  adrenaline: {
    id: 'adrenaline',
    abbr: 'Ad / Epi',
    nameJa: 'アドレナリン',
    nameEn: 'Epinephrine (Adrenaline)',
    brandJa: 'ボスミン注 1mg/1mL / アドレナリン注シリンジ',
    category: 'vasopressor',
    receptors: ['β1 +++', 'β2 +++', 'α1 +++'],
    mechanism: '低用量ではβ1/β2優位（強心・心拍数増加・気管支拡張）、高用量ではα1優位（血管収縮）となる。アナフィラキシー・心停止の第一選択、敗血症・心原性ショックの救済昇圧・強心薬。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'ad_3_50', label: '標準 3mg / 50mL (3A + 47mL)', amount: 3, volume: 50, concNote: '0.06 mg/mL（60kgで 0.1γ = 6.0 mL/hr）' },
      { id: 'ad_5_50', label: '高濃度 5mg / 50mL (5A + 45mL)', amount: 5, volume: 50, concNote: '0.10 mg/mL（CVC推奨）' },
      { id: 'ad_1_50', label: '低濃度 1mg / 50mL (1A + 49mL)', amount: 1, volume: 50, concNote: '0.02 mg/mL（アナフィラキシー・徐脈・末梢向け）' },
      { id: 'ad_2_50', label: '2mg / 50mL (2A + 48mL)', amount: 2, volume: 50, concNote: '0.04 mg/mL' }
    ],
    dosing: {
      start: 0.05,
      step: 0.05,
      usualMin: 0.02,
      usualMax: 0.3,
      max: 0.5,
      titrationText: '持続静注：0.02〜0.05 γ（徐脈時は 2〜10 µg/min）から開始し効果を見ながら調整。アナフィラキシー初期は 0.01 mg/kg（最大 0.5 mg）筋注が最優先！',
      tableSteps: [0.02, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5]
    },
    bolusCalc: {
      imAnaphylaxis: { label: 'アナフィラキシー筋注 (0.01 mg/kg, 最大0.5 mg)', perKg: 0.01, max: 0.5, unit: 'mg', note: '0.1%製剤 (1mg/mL) を大腿外側広筋へ。5〜15分毎反復可。' },
      acls: { label: '心停止 ACLS 静注', fixed: '1 mg IV/IO（3〜5分毎）' }
    },
    diluent: '生食または5%ブドウ糖液（アルカリ性液と混注不可）',
    routePolicy: 'cvc_preferred_piv_ok',
    pivGuidance: '持続静注は原則CVC推奨。アナフィラキシーや徐脈の緊急時は低濃度（1mg/50mLなど）で太い末梢静脈から一時投与可。血管外漏出に厳重注意。',
    contraindications: [
      '心原性ショックでの第一選択使用は避ける（OptimaCC試験で難治性ショック・乳酸上昇増加）',
      '非選択的β遮断薬内服患者ではα作用優位による著明高血圧・反射性徐脈に注意'
    ],
    monitoring: ['心電図（頻脈性不整脈・心筋虚血）', '乳酸値（β2刺激による好気性解糖で高乳酸血症をきたす点に注意）', '血糖・血清K（低K血症）'],
    pearls: [
      'アナフィラキシーの初期治療は「静注ではなく筋注（0.01 mg/kg、最大 0.5 mg）」が絶対原則（静注ボーラスは致死的不整脈・高血圧危機のリスク）。',
      'β2刺激により組織低灌流がなくても乳酸が上昇するため、乳酸推移の解釈には注意が必要。',
      '敗血症性ショックでは NA＋AVP でも目標未達、または心機能低下合併時に追加・代替として検討。'
    ],
    reference: 'JSA アナフィラキシーGL / SSCG 2021 / ACLS 2020'
  },

  dopamine: {
    id: 'dopamine',
    abbr: 'DOA',
    nameJa: 'ドパミン',
    nameEn: 'Dopamine',
    brandJa: 'イノバン注 0.1% / 0.3% シリンジ',
    category: 'vasopressor',
    receptors: ['D1 ++ (低)', 'β1 ++ (中)', 'α1 +++ (高)'],
    mechanism: '用量依存的に作用が変化（低用量 1〜3γ：D1、中用量 3〜10γ：β1強心・変時、高用量 >10γ：α1昇圧）。現在は敗血症・心原性ショックでの第一選択から外れ、主に症候性徐脈で用いられる。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'doa_03', label: 'プレフィルド 0.3% (150mg / 50mL)', amount: 150, volume: 50, concNote: '3.0 mg/mL（60kgで 5γ = 6.0 mL/hr）' },
      { id: 'doa_01', label: 'プレフィルド 0.1% (50mg / 50mL)', amount: 50, volume: 50, concNote: '1.0 mg/mL（60kgで 5γ = 18.0 mL/hr）' },
      { id: 'doa_200_200', label: 'バッグ 0.1% (200mg / 200mL)', amount: 200, volume: 200, concNote: '1.0 mg/mL' },
      { id: 'doa_600_200', label: 'バッグ 0.3% (600mg / 200mL)', amount: 600, volume: 200, concNote: '3.0 mg/mL' }
    ],
    dosing: {
      start: 5,
      step: 2,
      usualMin: 3,
      usualMax: 15,
      max: 20,
      titrationText: '症候性徐脈：5〜20 γ で心拍数・血圧反応を見ながら漸増。ショックでの昇圧目的はノルアドレナリンが優先される。',
      tableSteps: [2, 3, 5, 7, 10, 15, 20]
    },
    diluent: 'プレフィルド製剤そのまま使用可（アルカリ性薬剤［メイロン等］との混注で失活）',
    routePolicy: 'cvc_preferred_piv_ok',
    pivGuidance: '高濃度（0.3%）や10γ以上の高用量は組織壊死リスクが高くCVC推奨。末梢時は0.1%製剤等で短時間・刺入部頻回確認。',
    contraindications: [
      '褐色細胞腫（カテコラミン放出誘発）',
      '頻脈性不整脈・心室細動（頻脈悪化）',
      '「腎保護目的の低用量ドパミン」はエビデンスで明確に否定されており推奨されない'
    ],
    monitoring: ['心電図（洞性頻脈・心房細動・心室性不整脈の発生）', '血圧・尿量', '刺入部（血管外漏出）'],
    pearls: [
      'SOAP II試験により、ノルアドレナリンに比べ不整脈発症率が高く、特に心原性ショックで死亡率が高かったため、ショックの第一選択としては推奨されない。',
      'アトロピン無効の症候性徐脈に対する経皮ペーシングまでの橋渡し（5〜20 γ）が現在の主な適応。'
    ],
    reference: 'SOAP II試験 / ACLS 2020 / SSCG 2021'
  },

  phenylephrine: {
    id: 'phenylephrine',
    abbr: 'PE / Neo',
    nameJa: 'フェニレフリン',
    nameEn: 'Phenylephrine',
    brandJa: 'ネオシネジンコーワ注 1mg/1mL',
    category: 'vasopressor',
    receptors: ['α1 +++', 'β1 0', 'β2 0'],
    mechanism: '純粋なα1受容体作動薬。β作用が全くないため頻脈を起こさず、むしろ圧受容器反射で心拍数を低下させる。麻酔中低血圧やLVOT閉塞（閉塞性肥大型心筋症）の昇圧に有用。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'pe_5_50', label: '標準 5mg / 50mL (5A + 45mL)', amount: 5, volume: 50, concNote: '0.10 mg/mL' },
      { id: 'pe_10_50', label: '高濃度 10mg / 50mL (10A + 40mL)', amount: 10, volume: 50, concNote: '0.20 mg/mL' }
    ],
    dosing: {
      start: 0.5,
      step: 0.25,
      usualMin: 0.2,
      usualMax: 2.0,
      max: 5.0,
      titrationText: '持続：0.2〜0.5 γ で開始し適宜調整（または 0.05〜0.1 mg 単回静注で一時昇圧）。後負荷増大により心拍出量が低下し得るため心機能低下例では回避。',
      tableSteps: [0.2, 0.5, 1.0, 1.5, 2.0, 3.0]
    },
    diluent: '生食または5%ブドウ糖液',
    routePolicy: 'cvc_preferred_piv_ok',
    pivGuidance: '持続投与はCVC推奨。単回ボーラス（0.05〜0.1mg希釈）は末梢可。',
    contraindications: ['心機能低下（HFrEF）・低心拍出量症候群（後負荷増加でCOさらに低下）', '高度徐脈'],
    monitoring: ['心拍数（反射性徐脈）', '心拍出量・末梢灌流'],
    pearls: [
      '閉塞性肥大型心筋症（HOCM）や重症AS、重度の頻脈を伴う血管拡張性低血圧で選択されることがある。',
      '敗血症性ショックの第一選択には推奨されない（内臓血流・CO低下リスク）。'
    ],
    reference: 'SSCG 2021 / 循環器集中治療ガイドライン'
  },

  dobutamine: {
    id: 'dobutamine',
    abbr: 'DOB',
    nameJa: 'ドブタミン',
    nameEn: 'Dobutamine',
    brandJa: 'ドブトレックス注 0.1% / 0.3% シリンジ',
    category: 'inotrope',
    receptors: ['β1 +++', 'β2 ++', 'α1 +'],
    mechanism: 'β1受容体刺激による強力な心収縮力増加（強心作用）と、軽度のβ2刺激による末梢血管拡張（後負荷軽減）を併せ持つ。心原性ショック・低拍出急性心不全（CS3 / Cold）の第一選択強心薬。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'dob_03', label: 'プレフィルド 0.3% (150mg / 50mL)', amount: 150, volume: 50, concNote: '3.0 mg/mL（60kgで 3γ = 3.6 mL/hr）' },
      { id: 'dob_01', label: 'プレフィルド 0.1% (50mg / 50mL)', amount: 50, volume: 50, concNote: '1.0 mg/mL（60kgで 3γ = 10.8 mL/hr）' },
      { id: 'dob_200_200', label: 'バッグ 0.1% (200mg / 200mL)', amount: 200, volume: 200, concNote: '1.0 mg/mL' },
      { id: 'dob_600_200', label: 'バッグ 0.3% (600mg / 200mL)', amount: 600, volume: 200, concNote: '3.0 mg/mL' }
    ],
    dosing: {
      start: 2,
      step: 1,
      usualMin: 2,
      usualMax: 10,
      max: 20,
      titrationText: '1〜2 γ から開始し、灌流指標（尿量・乳酸・SvO2・CI）を見ながら 2〜5 γ を目安に調整。10 γ を超えると頻脈・心筋酸素消費増加・不整脈リスクが急増する。',
      tableSteps: [1, 2, 3, 5, 7, 10, 15, 20]
    },
    diluent: 'プレフィルド製剤そのまま使用可（アルカリ性液との混注不可、わずかに桃色変色しても力価低下は軽微だが注意）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可能だが、0.3%高濃度・長期投与や昇圧剤併用時はCVCが望ましい。',
    contraindications: [
      '肥大型閉塞性心筋症（HOCM：流出路狭窄を悪化）',
      '著明低血圧（SBP < 85 mmHg / MAP < 65 mmHg）での単独投与 → 必ずノルアドレナリンを先行/併用！'
    ],
    monitoring: ['血圧（β2作用による低血圧に注意）', '心拍数・不整脈（AFの心室応答亢進・VT/PVC）', '尿量・乳酸値・心エコー（LVOT VTI等）'],
    pearls: [
      'β2作用による血管拡張で血圧が下がることがあるため、MAP < 65 mmHg では必ずノルアドレナリンを併用する。',
      'β遮断薬を定期内服している患者では受容体競合により効果が減弱する（増量またはミルリノンへの切替を検討）。',
      '72時間以上の持続投与でβ受容体のダウンレギュレーション（耐性）が生じることがある。'
    ],
    reference: 'JCS/JHFS 2025 急性・慢性心不全診療GL / ESC 2021'
  },

  milrinone: {
    id: 'milrinone',
    abbr: 'MIL',
    nameJa: 'ミルリノン',
    nameEn: 'Milrinone',
    brandJa: 'ミルリーラ注 10mg/10mL',
    category: 'inotrope',
    receptors: ['PDE3阻害 +++'],
    mechanism: 'β受容体を介さずPDE3を阻害し、心筋と血管平滑筋のcAMPを増加させる（イノディレーター：強心＋血管拡張）。肺血管拡張作用も強く、β遮断薬内服中や肺高血圧・右心不全合併時に有用。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'mil_10_50', label: '標準 10mg / 50mL (1A + 40mL)', amount: 10, volume: 50, concNote: '0.20 mg/mL（60kgで 0.25γ = 4.5 mL/hr）' },
      { id: 'mil_20_50', label: '高濃度 20mg / 50mL (2A + 30mL)', amount: 20, volume: 50, concNote: '0.40 mg/mL（水分制限時）' },
      { id: 'mil_10_100', label: '希釈 10mg / 100mL (1A + 90mL)', amount: 10, volume: 100, concNote: '0.10 mg/mL' }
    ],
    dosing: {
      start: 0.25,
      step: 0.125,
      usualMin: 0.125,
      usualMax: 0.5,
      max: 0.75,
      titrationText: '低血圧リスクが高いため、現在のICU実務では初期負荷（50 µg/kg/10分）は省略し、0.125〜0.25 γ で持続開始することが多い。腎機能低下時は必ず減量！',
      tableSteps: [0.125, 0.25, 0.375, 0.5, 0.75]
    },
    renalAdjustment: '腎排泄型（約80%未変化体排泄）。半減期が通常約2.5時間だが、腎不全で著明延長！目安上限：CrCl 30〜50 → 0.33〜0.43 γ、CrCl 10〜30 → 0.23〜0.28 γ、CrCl <10 / HD → 0.125〜0.2 γ 以下。',
    diluent: '生食または5%ブドウ糖液（フロセミドと同一ルートで沈殿するため必ず別ルート！）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。ただし昇圧剤併用となることが多く、フロセミドとの配合変化（白濁沈殿）に要注意。',
    contraindications: [
      '低血圧・循環血液量減少（血管拡張により遷延性低血圧をきたす）',
      'フロセミドとの同一ルート混注（即座に沈殿）'
    ],
    monitoring: ['血圧（半減期が長く、中止してもすぐには戻らない）', '腎機能（eGFR/Cr推移）', '心電図（心室性不整脈・AF頻脈）', '血小板数（長期投与で減少）'],
    pearls: [
      'β受容体非依存性のため、β遮断薬（カルベジロール・ビソプロロール等）内服中の心不全増悪でも効果が保たれる。',
      '肺動脈圧を下げる作用が強く、右心不全・肺高血圧を合併する心原性ショックに非常に有効。',
      'DOREMI試験では心原性ショックにおける転帰はドブタミンと同等。血圧低下時はノルアドレナリンを躊躇なく併用する。'
    ],
    reference: 'DOREMI試験 / JCS心不全診療GL'
  },

  isoproterenol: {
    id: 'isoproterenol',
    abbr: 'ISP',
    nameJa: 'イソプロテレノール',
    nameEn: 'Isoproterenol',
    brandJa: 'プロタノールL注 0.2mg/1mL',
    category: 'inotrope',
    receptors: ['β1 +++', 'β2 +++', 'α1 0'],
    mechanism: '純粋な非選択的β受容体作動薬。強力な陽性変時・変伝導作用で心拍数を上げる一方、β2作用による末梢血管拡張で血圧低下を起こしやすい。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'isp_1_50', label: '標準 1mg / 50mL (5A + 45mL)', amount: 1, volume: 50, concNote: '0.02 mg/mL（60kgで 0.01γ = 1.8 mL/hr）' },
      { id: 'isp_04_50', label: '低濃度 0.4mg / 50mL (2A + 48mL)', amount: 0.4, volume: 50, concNote: '0.008 mg/mL（60kgで 0.01γ = 4.5 mL/hr）' },
      { id: 'isp_1_100', label: 'バッグ 1mg / 100mL (5A + 95mL)', amount: 1, volume: 100, concNote: '0.01 mg/mL' }
    ],
    dosing: {
      start: 0.01,
      step: 0.01,
      usualMin: 0.005,
      usualMax: 0.03,
      max: 0.05,
      titrationText: '0.005〜0.01 γ（または 1〜2 µg/min）から開始し、目標心拍数（症候性徐脈：50〜60 bpm、後天性TdP予防：90〜110 bpm）まで微調整。',
      tableSteps: [0.005, 0.01, 0.02, 0.03, 0.05]
    },
    diluent: '生食または5%ブドウ糖液（遮光推奨）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可能。',
    contraindications: [
      '先天性QT延長症候群（交感神経刺激でTdPを逆に悪化させる！）',
      '急性冠症候群・冠動脈疾患（心筋酸素消費激増・虚血悪化）',
      '低血圧を伴うショック（β2拡張で血圧がさらに低下）'
    ],
    monitoring: ['連続心電図（VT/VF誘発に厳重警戒）', '血圧低下', '虚血症状・ST変化'],
    pearls: [
      'アトロピン無効の高度AVブロック（特にペーシング準備中）や、徐脈依存性の後天性TdP、Brugada症候群の電気的ストームに有効。',
      '血圧が低い症候性徐脈ではドパミンまたはアドレナリンを優先する。'
    ],
    reference: 'JCS 不整脈薬物治療ガイドライン / ACLS'
  },

  nitroglycerin: {
    id: 'nitroglycerin',
    abbr: 'NTG',
    nameJa: 'ニトログリセリン',
    nameEn: 'Nitroglycerin',
    brandJa: 'ミリスロール注 25mg/50mL・50mg/100mL',
    category: 'vasodilator',
    receptors: ['NO供与 (静脈+++ > 動脈+)'],
    mechanism: '血管平滑筋内でNOを遊離しcGMPを上昇。低用量では主に静脈拡張（前負荷軽減・肺うっ血改善）および冠動脈拡張、高用量（>1〜2 γ）で動脈拡張（後負荷軽減）を示す。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'ntg_25_50', label: '標準原液 25mg / 50mL (ミリスロール)', amount: 25, volume: 50, concNote: '0.50 mg/mL（60kgで 0.5γ = 3.6 mL/hr）' },
      { id: 'ntg_50_100', label: '原液バッグ 50mg / 100mL', amount: 50, volume: 100, concNote: '0.50 mg/mL' },
      { id: 'ntg_5_50', label: '希釈 5mg / 50mL (1A + 40mL)', amount: 5, volume: 50, concNote: '0.10 mg/mL（低用量微調整向け）' }
    ],
    dosing: {
      start: 0.2,
      step: 0.2,
      usualMin: 0.1,
      usualMax: 2.0,
      max: 5.0,
      titrationText: 'ACS/通常：0.1〜0.2 γ から開始し 5分毎に増量。急性肺水腫（CS1・SBP>160）：0.5〜1.0 γ と高めに開始し、症状と血圧（初期25%低下以内、SBP ≥100〜110 維持）を見ながら調整。',
      tableSteps: [0.1, 0.2, 0.5, 1.0, 1.5, 2.0, 3.0, 5.0]
    },
    diluent: '原液そのまま（PVC製チューブに吸着するため、必ずポリエチレン/ポリプロピレン製の専用非吸着ルートを使用！）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。必ず非PVC吸着ルートを使用すること。',
    contraindications: [
      'PDE5阻害薬（シルデナフィル・タダラフィル等）24〜48時間以内の内服（致死的低血圧：絶対禁忌！）',
      '右室梗塞（前負荷依存性ショックを誘発：絶対禁忌！）',
      '収縮期血圧 < 90〜100 mmHg、重症大動脈弁狭窄症（AS）',
      '脳出血・頭蓋内圧亢進（脳血管拡張によるICP上昇リスク）'
    ],
    monitoring: ['頻回血圧測定（開始・増量後 5分毎）', '頭痛・反射性頻脈', '24〜48時間連続投与で耐性（タキフィラキシー）出現'],
    pearls: [
      'CS1（高血圧性急性肺水腫）のキードラッグ。体液過剰よりも「血管収縮による体液シフト」が主病態のため、利尿薬単独より速やかに呼吸苦を改善する。',
      '重症肺水腫の超急性期（SBP > 180）では、高用量NTG（いわゆる SCAPE プロトコル：初期負荷 400〜800 µg/min を数分 → 維持 100 µg/min〜）の有効性も国際的に報告されているが、厳重な血圧監視が必須。',
      '硝酸薬（ISDN：ニトロール）は半減期が長く低血圧時に戻りにくいため、ICU急性期は NTG がより調整しやすい。'
    ],
    reference: 'JCS 急性心不全GL / ESC 2021 / ACSガイドライン'
  },

  nicardipine: {
    id: 'nicardipine',
    abbr: 'NIC',
    nameJa: 'ニカルジピン',
    nameEn: 'Nicardipine',
    brandJa: 'ペルジピン注 10mg/10mL・25mg/25mL',
    category: 'vasodilator',
    receptors: ['L型Caチャネル遮断 (動脈選択+++)'],
    mechanism: 'ジヒドロピリジン系Ca拮抗薬。末梢・脳・冠動脈を選択的に拡張し、心筋収縮力や房室伝導への抑制作用が極めて少ない。高血圧緊急症（脳出血・脳梗塞・大動脈解離等）の第一選択降圧薬。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'nic_50_50', label: '原液 50mg / 50mL (1.0 mg/mL)', amount: 50, volume: 50, concNote: '1.0 mg/mL（CVC推奨・末梢静脈炎に注意）' },
      { id: 'nic_25_50', label: '2倍希釈 25mg / 50mL (0.5 mg/mL)', amount: 25, volume: 50, concNote: '0.5 mg/mL（末梢投与で静脈炎軽減）' },
      { id: 'nic_10_50', label: '5倍希釈 10mg / 50mL (0.2 mg/mL)', amount: 10, volume: 50, concNote: '0.2 mg/mL（末梢安全濃度・高用量時は水分増）' },
      { id: 'nic_20_100', label: 'バッグ希釈 20mg / 100mL (0.2 mg/mL)', amount: 20, volume: 100, concNote: '0.2 mg/mL' }
    ],
    dosing: {
      start: 0.5,
      step: 0.5,
      usualMin: 0.5,
      usualMax: 6.0,
      max: 10.0,
      titrationText: '添付文書標準：0.5 γ で開始し、5〜15分毎に目標血圧まで 0.5〜1.0 γ ずつ増量（通常 0.5〜6 γ、国際指針 5〜15 mg/hr に相当）。降圧達成後は緩やかに減量維持。',
      tableSteps: [0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0]
    },
    diluent: '生食または5%ブドウ糖液（アルカリ性液・フロセミド・ヘパリン等と配合変化で白濁沈殿注意！）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈投与可だが、原液（1 mg/mL）は静脈炎が非常に多い！末梢なら 0.1〜0.2 mg/mL（5〜10倍希釈）とし、12時間毎のルート変更またはCVCを検討。',
    contraindications: [
      '急性大動脈解離での「β遮断薬なしの単独先行投与」（反射性頻脈でdP/dt増大・解離進展！）',
      '重症大動脈弁狭窄症（冠灌流低下リスク）',
      '脳出血超急性期での過度な急速降圧（SBP < 110–120 mmHg 回避）'
    ],
    monitoring: ['血圧（目標達成まで 5分毎、安定後 15〜30分毎）', '心拍数（反射性頻脈）', '刺入部の静脈炎・硬結'],
    pearls: [
      '脳出血・脳梗塞の降圧では頭蓋内圧を上げないため第一選択（INTERACT2 / ATACH-2 / 日本脳卒中GL）。',
      '大動脈解離では必ずランジオロール等のβ遮断薬で心拍数を抑えた上で併用する。',
      '末梢投与での静脈炎予防と、フロセミド・メイロン・抗菌薬との配合変化チェックが看護・実務上の最重要ポイント。'
    ],
    reference: 'JSH 高血圧治療GL / 脳卒中治療GL 2021(2025改訂) / 添付文書'
  },

  carperitide: {
    id: 'carperitide',
    abbr: 'hANP',
    nameJa: 'カルペリチド',
    nameEn: 'Carperitide (hANP)',
    brandJa: 'ハンプ注射用 1000µg (1mg)',
    category: 'vasodilator',
    receptors: ['NPR-A (GC-A) → cGMP上昇'],
    mechanism: 'ヒト心房性ナトリウム利尿ペプチド製剤。動脈・静脈のバランスの良い血管拡張、Na利尿作用、レニン・アンジオテンシン・アルドステロン系抑制作用を持つ。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'hanp_2_40', label: '標準 2mg / 40mL (2V + 40mL)', amount: 2, volume: 40, concNote: '0.05 mg/mL（60kgで 0.025γ = 1.8 mL/hr）' },
      { id: 'hanp_2_50', label: '50mL組成 2mg / 50mL (2V + 50mL)', amount: 2, volume: 50, concNote: '0.04 mg/mL（60kgで 0.025γ = 2.25 mL/hr）' },
      { id: 'hanp_1_50', label: '低濃度 1mg / 50mL (1V + 50mL)', amount: 1, volume: 50, concNote: '0.02 mg/mL（低用量微調整向け）' }
    ],
    dosing: {
      start: 0.025,
      step: 0.025,
      usualMin: 0.0125,
      usualMax: 0.1,
      max: 0.2,
      titrationText: '実臨床では 0.0125〜0.025 γ の低用量から開始し、血圧低下に注意しながら 0.05〜0.1 γ 程度で調整（添付文書記載は 0.1 γ 開始だが、過度な降圧例が多いため低用量開始が定着）。',
      tableSteps: [0.0125, 0.025, 0.05, 0.075, 0.1, 0.15, 0.2]
    },
    diluent: '注射用水で溶解後、5%ブドウ糖液または生食で希釈（溶解時に生食を使うと白濁することがあるため必ず注射用水で初溶解！）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: [
      '低血圧（SBP < 100 mmHg）・心原性ショック・右室梗塞',
      '脱水状態（急激な血圧低下・腎機能悪化リスク）'
    ],
    monitoring: ['血圧（開始30分〜2時間以内の遅発性低血圧に注意）', '尿量・血清Cr/K', '症状改善度'],
    pearls: [
      '日本の急性心不全（CS1〜CS2）で広く使用されるが、近年は過度な降圧・院内死亡率上昇リスク（LASCAR等観察研究）も議論され、低用量（0.0125〜0.05 γ）で血圧維持例に厳選使用するのがトレンド。',
      '初期溶解は必ず注射用水で行い、その後希釈液に混和する。'
    ],
    reference: 'JCS 急性・慢性心不全診療GL'
  },

  diltiazem: {
    id: 'diltiazem',
    abbr: 'DIL / Her',
    nameJa: 'ジルチアゼム',
    nameEn: 'Diltiazem',
    brandJa: 'ヘルベッサー注射用 50mg / 250mg',
    category: 'antiarrhythmic',
    receptors: ['非DHP系 L型Caチャネル遮断 (房室結節+++, 血管++)'],
    mechanism: '房室結節伝導抑制（レートコントロール）と冠・末梢動脈拡張（降圧）の両作用をもつ。LVEF保持のAF w/ RVR、および高血圧緊急症（頻脈合併）に有用。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'dil_50_50', label: '標準 50mg / 50mL', amount: 50, volume: 50, concNote: '1.0 mg/mL（60kgで 2γ = 7.2 mL/hr）' },
      { id: 'dil_100_50', label: '高濃度 100mg / 50mL', amount: 100, volume: 50, concNote: '2.0 mg/mL（60kgで 2γ = 3.6 mL/hr）' },
      { id: 'dil_250_250', label: 'バッグ 250mg / 250mL', amount: 250, volume: 250, concNote: '1.0 mg/mL' }
    ],
    dosing: {
      start: 1,
      step: 1,
      usualMin: 1,
      usualMax: 5,
      max: 15,
      titrationText: 'AFレート調整：必要時 0.25 mg/kg（通常 10〜20mg）を 2〜3分かけ緩徐静注 → 持続 1〜5 γ（5〜15 mg/hr相当）。高血圧緊急症：5〜15 γ で調整。',
      tableSteps: [1, 2, 3, 5, 8, 10, 15]
    },
    bolusCalc: {
      afBolus: { label: 'AF 初期緩徐静注 (0.25 mg/kg, 2〜3分)', perKg: 0.25, max: 25, unit: 'mg', note: 'LVEF保持 (≥40%) かつ SBP ≥ 100 mmHg を確認！' }
    },
    diluent: '生食または5%ブドウ糖液（フロセミド・ジアゼパム等と配合変化注意）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: [
      'LVEF低下（<40% / HFrEF）・非代償性心不全（陰性変力作用で心原性ショック誘発：絶対禁忌！）',
      'WPW症候群合併の心房細動（副伝導路伝導亢進でVF誘発：絶対禁忌！）',
      '2〜3度房室ブロック・洞不全症候群（ペースメーカなし）、SBP < 90 mmHg'
    ],
    monitoring: ['血圧・心拍数・PR間隔', '心不全徴候の悪化がないか'],
    pearls: [
      '喘息・COPD合併でβ遮断薬が使いにくいLVEF保持AFの第一選択。',
      'LVEFが不明な頻脈性心房細動では、安易にCa拮抗薬ボーラスを打たず、まず心エコー確認または低用量ランジオロールを選択する方が安全。'
    ],
    reference: 'JCS 不整脈薬物治療GL / AHA AFガイドライン'
  },

  landiolol: {
    id: 'landiolol',
    abbr: 'LAN / Ono',
    nameJa: 'ランジオロール',
    nameEn: 'Landiolol',
    brandJa: 'オノアクト点滴静注用 50mg / 150mg',
    category: 'antiarrhythmic',
    receptors: ['超短時間作用・高選択的β1遮断 (β1:β2 ≈ 255:1)'],
    mechanism: '極めて高いβ1選択性と約4分という超短半減期をもつ静注β遮断薬。血圧低下作用が少なく、心機能低下（LVEF 25〜50%）を伴うAF w/ RVRでも低用量（1〜10 γ）で安全に使用できる日本の切り札的薬剤。',
    doseUnit: 'gamma',
    unitLabel: 'µg/kg/min (γ)',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'lan_50_50', label: '標準 50mg / 50mL (1V)', amount: 50, volume: 50, concNote: '1.0 mg/mL（心機能低下AF：60kgで 1γ = 3.6 mL/hr）' },
      { id: 'lan_150_50', label: '高濃度 150mg / 50mL (3V)', amount: 150, volume: 50, concNote: '3.0 mg/mL（大動脈解離・高用量：60kgで 10γ = 12 mL/hr）' },
      { id: 'lan_300_50', label: '超高濃度 300mg / 50mL (6V)', amount: 300, volume: 50, concNote: '6.0 mg/mL（水分制限・解離高用量時）' }
    ],
    dosing: {
      start: 1,
      step: 1,
      usualMin: 1,
      usualMax: 10,
      max: 40,
      titrationText: '心機能低下AF / 敗血症性頻脈：1 γ で開始し 15〜20分毎に 1〜2 γ ずつ増量（上限 10 γ）。心機能正常AF / 大動脈解離：1〜5 γ 開始 → 必要に応じ 10〜40 γ まで漸増。',
      tableSteps: [1, 2, 3, 5, 7, 10, 15, 20, 30, 40]
    },
    diluent: '生食または5%ブドウ糖液',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。半減期約4分のため中止すれば速やかに作用が切れる。',
    contraindications: [
      '心原性ショック・高度徐脈・2〜3度房室ブロック',
      '代償性の洞性頻脈（脱水・出血・ショックによる代償性頻脈をむやみに抑えると循環破綻！）',
      '気管支喘息（高β1選択性のため比較的影響は少ないが、重症喘息・発作時は慎重投与）'
    ],
    monitoring: ['心拍数・心電図（目標HR到達後は過度の徐脈に注意）', '血圧・灌流指標', '喘鳴の有無（喘息既往時）'],
    pearls: [
      'J-Land試験により、心機能低下（EF 25〜50%）を伴うAF w/ RVRでジゴキシンより有意に速く安全にレート低下を達成。',
      '急性大動脈解離では、まずランジオロール等で HR < 60 bpm を達成してからニカルジピンで降圧するのが鉄則。',
      '電気的ストーム（難治性VT/VF）における交感神経抑制（J-Land II試験）にも保険適用あり。'
    ],
    reference: 'J-Land / J-Land II / JCS 不整脈薬物治療GL'
  },

  amiodarone: {
    id: 'amiodarone',
    abbr: 'AMD / Anc',
    nameJa: 'アミオダロン',
    nameEn: 'Amiodarone',
    brandJa: 'アンカロン注 150mg/3mL',
    category: 'antiarrhythmic',
    receptors: ['III群 (K遮断+++) + I/II/IV群作用'],
    mechanism: '多チャネル遮断（主にKチャネル遮断による活動電位持続時間延長）をもち、陰性変力作用が少ない。心機能低下合併のVT/VF・電気的ストーム・難治性AFに不可欠。',
    doseUnit: 'mg_hr',
    unitLabel: 'mg/hr（体重非依存）',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'amd_750_500', label: '添付文書標準 (末梢可) 750mg / 500mL (5A)', amount: 750, volume: 500, concNote: '1.5 mg/mL（負荷60mg/hr=40mL/hr, 維持30mg/hr=20mL/hr）' },
      { id: 'amd_450_300', label: '末梢少量 450mg / 300mL (3A)', amount: 450, volume: 300, concNote: '1.5 mg/mL（2mg/mL以下で末梢許容）' },
      { id: 'amd_300_50', label: 'CVC高濃度 300mg / 50mL (2A)', amount: 300, volume: 50, concNote: '6.0 mg/mL（CVC必須！負荷60mg/hr=10mL/hr, 維持30mg/hr=5mL/hr）' },
      { id: 'amd_450_50', label: 'CVC超高濃度 450mg / 50mL (3A)', amount: 450, volume: 50, concNote: '9.0 mg/mL（CVC必須！水分制限時）' }
    ],
    dosing: {
      start: 60,
      step: 15,
      usualMin: 30,
      usualMax: 60,
      max: 60,
      titrationText: '【日本標準3段階プロトコル】①初期急速：125 mg / 5%TZ 100mL を 10分かけて点滴 → ②負荷投与（最初の6時間）：60 mg/hr（1 mg/min、計360mg）→ ③維持投与（6時間以降）：30 mg/hr（0.5 mg/min、720mg/日）。無脈性VT/VFは 300 mg 急速静注（追加 150 mg）。',
      tableSteps: [15, 30, 45, 60]
    },
    bolusCalc: {
      vtLoad: { label: '脈ありVT/AF 初期急速負荷', fixed: '125 mg（5%ブドウ糖 100mL に希釈）を 10分間 で点滴（= 600 mL/hr）' },
      aclsVf: { label: '無脈性VT / VF（心停止）', fixed: '初回 300 mg IV/IO急速 → 難治性なら2回目 150 mg' }
    },
    diluent: '【必須】必ず 5%ブドウ糖液 のみ使用！（生食では混濁・沈殿する！またPVC吸着・可塑剤溶出あり、非PVCルート・0.2µmインラインフィルター推奨）',
    routePolicy: 'cvc_preferred_piv_ok',
    pivGuidance: '濃度 > 2 mg/mL は重篤な静脈炎・組織壊死を起こすため必ず CVC 投与！末梢投与は ≤ 1.5〜2 mg/mL のみ可（かつ24時間以内・インラインフィルター推奨）。',
    contraindications: [
      '生食での希釈（配合禁忌・析出）',
      '高度な洞不全症候群・2〜3度AVブロック（ペースメーカなし）',
      '著明なQT延長・TdP（悪化リスク：ただし心停止後VT/VFでは慎重判断）',
      '重篤なヨード過敏症・間質性肺炎（長期投与時）'
    ],
    monitoring: ['血圧低下（溶媒のポリソルベート80による急速投与時低血圧！）', '心電図（QTc延長・徐脈・AVブロック）', '肝酵素（急性肝障害）・甲状腺機能・胸部X線'],
    pearls: [
      '希釈液は「必ず 5%ブドウ糖液」！生食はNG。',
      '初期負荷（125 mg / 10分）は早すぎると溶媒による急激な血圧低下を起こすため、脈ありVTでは必ず10分かける。',
      '心機能低下患者でも比較的安全に使える最も信頼性の高い抗不整脈薬。'
    ],
    reference: 'JCS 不整脈薬物治療GL / ACLS 2020 / 添付文書'
  },

  nifekalant: {
    id: 'nifekalant',
    abbr: 'NIF / Shin',
    nameJa: 'ニフェカラント',
    nameEn: 'Nifekalant',
    brandJa: 'シンビット静注用 50mg',
    category: 'antiarrhythmic',
    receptors: ['純粋III群 (IKr選択的遮断)'],
    mechanism: '日本発の純粋Kチャネル遮断薬。陰性変力作用がほとんどなく（むしろ軽度陽性変力）、アミオダロンに比べ効果発現が速く半減期も短い（約1.5時間）。難治性VT/VFに有効だがQT延長・TdPに厳重監視が必要。',
    doseUnit: 'mg_kg_hr',
    unitLabel: 'mg/kg/hr',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'nif_50_50', label: '標準 50mg / 50mL (1V)', amount: 50, volume: 50, concNote: '1.0 mg/mL（60kgで 0.4 mg/kg/hr = 24 mL/hr）' },
      { id: 'nif_100_50', label: '高濃度 100mg / 50mL (2V)', amount: 100, volume: 50, concNote: '2.0 mg/mL（60kgで 0.4 mg/kg/hr = 12 mL/hr）' }
    ],
    dosing: {
      start: 0.2,
      step: 0.1,
      usualMin: 0.2,
      usualMax: 0.4,
      max: 0.4,
      titrationText: '初期単回静注：0.3 mg/kg を 5分かけて緩徐静注 → 維持：0.2〜0.4 mg/kg/hr 持続静注。QTc ≥ 550 ms で減量または中止！',
      tableSteps: [0.1, 0.2, 0.3, 0.4]
    },
    bolusCalc: {
      initLoad: { label: '初期静注 (0.3 mg/kg を 5分間かけて)', perKg: 0.3, max: 40, unit: 'mg', note: '心電図監視下でQT延長・TdP出現に厳重注意！' }
    },
    diluent: '生食または5%ブドウ糖液',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: [
      'QT延長症候群・ベースラインのQTc延長（≥480〜500ms）・TdP（絶対禁忌！）',
      '低K血症・低Mg血症（未補正のまま投与すると高率にTdP誘発！）',
      'アミオダロン等他QT延長薬との安易な併用'
    ],
    monitoring: ['12誘導心電図・モニターでのQTc連続評価（QTc > 550 ms または25%以上延長で中止/減量）', '血清K（>4.0〜4.5 mEq/L維持）・Mg（>2.0 mg/dL維持）'],
    pearls: [
      '血行動態を落としにくいため、心機能極度低下のVT/VFやアミオダロン無効例・効果発現待ちのブリッジに有用。',
      '投与前に必ず K・Mg をチェックし、低値なら即座に補正する。'
    ],
    reference: 'JCS 不整脈薬物治療GL / 添付文書'
  },

  lidocaine: {
    id: 'lidocaine',
    abbr: 'LID',
    nameJa: 'リドカイン',
    nameEn: 'Lidocaine',
    brandJa: '静注用キシロカイン 2% (100mg/5mL) / 10% (1000mg/10mL)',
    category: 'antiarrhythmic',
    receptors: ['Ib群 (Naチャネル遮断・虚血心筋選択性)'],
    mechanism: '活動電位持続時間を短縮させ、特に急性虚血心筋での心室性不整脈（VT/VF）を抑制する。QTを延長させず、血行動態抑制も少ない。',
    doseUnit: 'mg_min',
    unitLabel: 'mg/min（体重非依存）',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'lid_1000_50', label: '高濃度 1000mg / 50mL (2%)', amount: 1000, volume: 50, concNote: '20 mg/mL（2 mg/min = 6.0 mL/hr）' },
      { id: 'lid_1000_250', label: '標準バッグ 1000mg / 250mL (0.4%)', amount: 1000, volume: 250, concNote: '4.0 mg/mL（2 mg/min = 30.0 mL/hr）' },
      { id: 'lid_500_250', label: '低濃度 500mg / 250mL (0.2%)', amount: 500, volume: 250, concNote: '2.0 mg/mL（2 mg/min = 60.0 mL/hr）' }
    ],
    dosing: {
      start: 1,
      step: 0.5,
      usualMin: 1,
      usualMax: 4,
      max: 4,
      titrationText: '初期静注：1.0〜1.5 mg/kg（通常 50〜100 mg）を1〜2分で静注（無効時 5〜10分後に 0.5〜0.75 mg/kg 追加、総負荷最大 3 mg/kg）→ 維持：1〜4 mg/min（心不全・肝障害・高齢者は 1〜2 mg/min へ減量）。',
      tableSteps: [1, 1.5, 2, 3, 4]
    },
    bolusCalc: {
      initLoad: { label: '初期静注 (1.0〜1.5 mg/kg)', perKg: 1.0, perKgHigh: 1.5, max: 150, unit: 'mg', note: '心停止VF/VTでは初回 1〜1.5 mg/kg、追加 0.5〜0.75 mg/kg。' }
    },
    diluent: '生食または5%ブドウ糖液',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: ['高度な洞房・房室ブロック（補充調律を抑制）', 'リドカイン過敏症'],
    monitoring: ['中枢神経中毒症状（口唇しびれ、耳鳴、傾眠、構音障害、痙攣）', '心電図（徐脈・伝導障害）'],
    pearls: [
      '急性心筋梗塞（虚血性）に伴うVT/VFや、QT延長があってアミオダロン/ニフェカラントを使いにくい状況で特に良い適応。',
      '肝血流依存性代謝のため、心原性ショック・心不全・肝硬変・高齢者では維持量を半減（1〜2 mg/min）する。'
    ],
    reference: 'ACLS 2020 / JCS 不整脈薬物治療GL'
  },

  verapamil: {
    id: 'verapamil',
    abbr: 'VER / Was',
    nameJa: 'ベラパミル',
    nameEn: 'Verapamil',
    brandJa: 'ワソラン静注 5mg/2mL',
    category: 'antiarrhythmic',
    receptors: ['非DHP系 Caチャネル遮断 (房室結節+++, 心筋抑制++)'],
    mechanism: '房室結節の不応期を延長し伝導を強力に抑制する。ATP無効時のPSVT停止、LVEF保持AFのレートコントロール、ベラパミル感受性特発性左室VTに有効。',
    doseUnit: 'bolus',
    unitLabel: '単回緩徐静注',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'ver_5_10', label: '1A (5mg) + 生食 8〜18mL (緩徐静注)', amount: 5, volume: 10, concNote: '5分以上かけて緩徐静注' }
    ],
    dosing: {
      start: 5,
      step: 5,
      usualMin: 2.5,
      usualMax: 5,
      max: 10,
      titrationText: '成人 1回 5 mg（高齢者・血圧低めなら 2.5 mg）を 5分以上かけて緩徐静注。効果不十分なら 15〜30分後に 5 mg 追加可（通常最大 10 mg）。',
      tableSteps: []
    },
    bolusCalc: {
      standard: { label: '標準緩徐静注', fixed: '2.5〜5 mg を 5分以上かけて緩徐静注（最大10mg）' }
    },
    diluent: '生食または5%ブドウ糖液 10〜20mL に希釈して緩徐静注',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。急速静注は高度低血圧・心停止リスクあり厳禁。',
    contraindications: [
      'LVEF低下（<40% / HFrEF）・うっ血性心不全（強い陰性変力作用：絶対禁忌！）',
      'WPW症候群合併AF（副伝導路伝導促進→VF：絶対禁忌！）',
      '診断未確定のワイドQRS頻拍（VTに投与すると血行動態破綻：絶対禁忌！）',
      'β遮断薬静注との併用（高度徐脈・心停止リスク）'
    ],
    monitoring: ['投与中の連続心電図・頻回血圧測定', 'AVブロック・徐脈出現'],
    pearls: [
      'PSVTではATPに次ぐ第二選択（再発予防効果も高い）。',
      'ワイドQRS頻拍ではVTと鑑別がつかない限り絶対に使わないこと！'
    ],
    reference: 'JCS 不整脈薬物治療GL'
  },

  atp: {
    id: 'atp',
    abbr: 'ATP / Ade',
    nameJa: 'アデノシン三リン酸 (ATP)',
    nameEn: 'Adenosine Triphosphate (Adenosine)',
    brandJa: 'アデホス-Lコーワ注 10mg/20mg',
    category: 'antiarrhythmic',
    receptors: ['A1受容体刺激 (房室結節一時完全遮断)'],
    mechanism: '房室結節の伝導を数秒〜十数秒間一過性に完全遮断し、房室結節を介するリエントリー（AVNRT/AVRT）を停止させる。半減期は10秒未満と極めて短い。',
    doseUnit: 'bolus',
    unitLabel: '急速静注＋生食フラッシュ',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'atp_10', label: '初回 10mg 急速静注 → 生食20mLフラッシュ', amount: 10, volume: 2, concNote: '三方活栓を用い可及的速やかにフラッシュ' },
      { id: 'atp_20', label: '2回目 20mg 急速静注 → 生食20mLフラッシュ', amount: 20, volume: 4, concNote: '初回無効時に1〜2分後追加' }
    ],
    dosing: {
      start: 10,
      step: 10,
      usualMin: 10,
      usualMax: 20,
      max: 20,
      titrationText: '初回 10 mg（小柄・CVC投与・ジピリダモール内服時は 5 mg 検討）を三方活栓から 1〜2秒で急速静注 → 直後に生食 20 mL フラッシュ＆上肢挙上。無効なら 1〜2分後に 20 mg 反復。',
      tableSteps: []
    },
    bolusCalc: {
      standard: { label: 'PSVT 急速静注プロトコル', fixed: '初回 10 mg（無効時 20 mg）急速静注 ＋ 生食 20 mL 即時フラッシュ' }
    },
    diluent: '原液急速静注後、生食 20 mL フラッシュ',
    routePolicy: 'piv_ok',
    pivGuidance: 'なるべく太い中枢寄りの末梢静脈（肘正中など）から三方活栓で急速フラッシュ。CVC投与時は効果が強く出すぎるため半量（5mg）から開始！',
    contraindications: [
      '気管支喘息・重症COPD（気管支攣縮を誘発：禁忌！）',
      'WPW症候群合併の心房細動（不規則なワイドQRS頻拍 → VF誘発リスク：禁忌！）',
      '2〜3度房室ブロック・洞不全症候群（ペースメーカなし）'
    ],
    monitoring: ['12誘導心電図の連続記録（停止・診断の決定的証拠になる）', '除細動器を必ずベッドサイドに準備'],
    pearls: [
      '投与前に患者へ「数秒間、胸がギュッとする・息苦しい・顔が熱くなる感じが出ますが、10〜20秒ですぐ消えます」と必ず説明しておく。',
      '心停止のような数秒のポーズが出るが通常すぐ洞調律へ戻る。テオフィリン内服中は効果減弱、ジピリダモール内服中は効果著明増強。'
    ],
    reference: 'JCS 不整脈薬物治療GL / ACLS 2020'
  },

  pilsicainide: {
    id: 'pilsicainide',
    abbr: 'PIL / Sun',
    nameJa: 'ピルシカイニド',
    nameEn: 'Pilsicainide',
    brandJa: 'サンリズム注射液 50mg/5mL',
    category: 'antiarrhythmic',
    receptors: ['Ic群 (純粋Naチャネル遮断)'],
    mechanism: '純粋なNaチャネル遮断薬。器質的心疾患のない発作性心房細動（発症48時間以内）の薬理学的除細動（リズムコントロール）に日本で頻用される。',
    doseUnit: 'bolus',
    unitLabel: '10分間緩徐静注',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'pil_50_20', label: '50mg (1A) + 生食/5%TZ 20mL (10分間)', amount: 50, volume: 20, concNote: '1 mg/kg（最大50mg）を10分かけて静注' }
    ],
    dosing: {
      start: 50,
      step: 0,
      usualMin: 25,
      usualMax: 50,
      max: 50,
      titrationText: '1 mg/kg（上限 50 mg）を10分間かけて静注（心電図でQRS幅の拡大・洞調律復帰を監視し、復帰したら即時中止）。腎機能低下時は減量または回避！',
      tableSteps: []
    },
    bolusCalc: {
      standard: { label: '発作性AF 薬理学的除細動 (1 mg/kg, 最大50 mg)', perKg: 1.0, max: 50, unit: 'mg', note: '10分かけて緩徐静注。器質的心疾患なし・腎機能正常を確認！' }
    },
    renalAdjustment: '腎排泄型（約80%）。eGFR < 30 や透析患者では中毒（ワイドQRS・心室頻拍・高度徐脈）のリスクが極めて高いため原則回避！',
    diluent: '生食または5%ブドウ糖液 20mL 程度に希釈',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: [
      '器質的心疾患・LVEF低下（<40%）・陳旧性心筋梗塞（CAST試験：致死性不整脈・死亡率増加のため絶対禁忌！）',
      '高度腎機能障害（eGFR < 30 / HD：血中濃度著明上昇による中毒リスク）',
      'Brugada症候群（VF誘発）・高度伝導障害・発症48時間超のAF（抗凝固なしでは塞栓リスク）'
    ],
    monitoring: ['連続心電図（QRS幅 ≥ 130ms または25%以上延長で中止）', '1:1伝導心房粗動への移行に注意'],
    pearls: [
      '発症48時間以内かつ心機能正常・腎機能良好な孤立性発作性AFが良い適応。',
      '心房粗動へ変換し1:1伝導で極度の頻脈になることがあるため、必要に応じてAV結節遮断薬を併用する。'
    ],
    reference: 'JCS 不整脈薬物治療GL'
  },

  digoxin: {
    id: 'digoxin',
    abbr: 'DIG',
    nameJa: 'ジゴキシン',
    nameEn: 'Digoxin',
    brandJa: 'ジゴシン注 0.25mg/1mL',
    category: 'antiarrhythmic',
    receptors: ['Na+/K+-ATPase阻害・迷走神経緊張亢進'],
    mechanism: '迷走神経刺激を介して房室結節伝導を抑制し、かつ軽度の強心作用をもつ。血圧を下げずにAFのレートを抑えられるが、効果発現が遅く（1〜2時間〜）、交感神経亢進下では効きにくい。',
    doseUnit: 'bolus',
    unitLabel: '緩徐静注（分割負荷）',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'dig_025', label: '1回 0.25mg (1A) を 5分以上かけて緩徐静注', amount: 0.25, volume: 10, concNote: '腎障害・高齢者は 0.125mg から' }
    ],
    dosing: {
      start: 0.25,
      step: 0.125,
      usualMin: 0.125,
      usualMax: 0.5,
      max: 0.75,
      titrationText: '初回 0.25 mg（高齢者・腎機能低下時は 0.125 mg）を緩徐静注。効果不十分なら 4〜6時間毎に 0.125〜0.25 mg 追加（24時間総量目安 ≤ 0.5〜0.75 mg）。',
      tableSteps: []
    },
    bolusCalc: {
      standard: { label: 'AF レート調整 補助静注', fixed: '0.25 mg（高齢者/腎低下は 0.125 mg）を緩徐静注、必要時4〜6時間後追加' }
    },
    renalAdjustment: '腎排泄型。eGFR < 50 では半減期が著明延長しジギタリス中毒リスク大。0.125 mg 開始・反復慎重・血中濃度（目標 0.5〜0.8 ng/mL）監視。',
    diluent: '生食または5%ブドウ糖液で希釈し緩徐静注',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: [
      'WPW症候群合併AF（副伝導路伝導亢進→VF：絶対禁忌！）',
      '低K血症・低Mg血症・高Ca血症（ジギタリス中毒・不整脈誘発）',
      '閉塞性肥大型心筋症（HOCM）・高度AVブロック'
    ],
    monitoring: ['血清K値（必ず4.0 mEq/L以上を維持）', '腎機能・血中濃度', '心電図（盆状ST低下、PVC、房室ブロック、PAT with block）'],
    pearls: [
      '低血圧でランジオロールの増量が難しい心不全合併AFでの補助的レートコントロール薬として位置づけられる。',
      '急性期の単独迅速コントロール力はランジオロールより劣る（J-Land試験）。'
    ],
    reference: 'JCS 不整脈薬物治療GL / J-Land試験'
  },

  magnesium: {
    id: 'magnesium',
    abbr: 'MgSO4',
    nameJa: '硫酸マグネシウム',
    nameEn: 'Magnesium Sulfate',
    brandJa: '硫酸Mg補正液 1mEq/mL (20mL=2.46g) / マグセント 10% (10g/100mL)',
    category: 'adjunct',
    receptors: ['細胞膜安定化・Ca拮抗・早期後脱分極抑制'],
    mechanism: '心筋細胞膜の早期後脱分極（EAD）を抑制しTdPを停止・予防する。また中枢神経興奮・血管攣縮を抑制し子癇発作の第一選択治療薬となる。',
    doseUnit: 'g_hr',
    unitLabel: 'g/hr（子癇維持時）',
    amountUnit: 'g',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'mg_10_100', label: 'マグセント 10% (10g / 100mL = 0.1g/mL)', amount: 10, volume: 100, concNote: '0.1 g/mL（子癇維持 1 g/hr = 10 mL/hr）' },
      { id: 'mg_4_100', label: '4g / 100mL (0.04g/mL)', amount: 4, volume: 100, concNote: '0.04 g/mL' }
    ],
    dosing: {
      start: 1,
      step: 0.5,
      usualMin: 1,
      usualMax: 2,
      max: 2,
      titrationText: '【TdP】2 g（硫酸Mg補正液 1A=20mL≈2.46g のうち約16〜20mL）を 5%TZ/生食 50〜100mL に希釈し 10〜15分かけて静注（無脈性TdPは1〜2分で静注）。【子癇】初回 4 g を 20分かけて静注 → 維持 1〜2 g/hr。',
      tableSteps: [0.5, 1.0, 1.5, 2.0]
    },
    bolusCalc: {
      tdp: { label: 'TdP 治療（血清Mg正常でも投与！）', fixed: '硫酸Mg 2 g（補正液20mL=2.46g 1A目安）を 10〜15分かけて静注（反復可）' },
      eclampsia: { label: '子癇・重症妊娠高血圧腎症 初期負荷', fixed: '4 g（マグセント 40 mL）を 20分かけて静注 → 維持 1〜2 g/hr' }
    },
    renalAdjustment: '腎排泄型！eGFR < 30 では高Mg中毒（深部腱反射消失→呼吸抑制→心停止）のリスクが高いため、維持投与は原則減量または中止し血清Mg・腱反射を厳重監視。',
    diluent: '5%ブドウ糖液または生食',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。急速投与で顔面紅潮・血圧低下・徐脈を起こす。',
    contraindications: ['重症筋無力症（筋力低下増悪）', '高度房室ブロック・高Mg血症・無尿/重症腎不全での持続投与'],
    monitoring: ['深部腱反射（膝蓋腱反射消失は中毒の初期サイン！）', '呼吸数（≥12回/分）・尿量（≥30 mL/hr）', '血清Mg値（子癇治療域 4〜7 mEq/L ≈ 4.8〜8.4 mg/dL）、拮抗薬：グルコン酸Ca準備'],
    pearls: [
      'TdP では血清Mg値が正常範囲であっても 2 g 静注が第一選択（QT自体は短縮しないがTdPの再発を防ぐ）。',
      'Mg中毒による呼吸抑制・心停止時の拮抗薬はグルコン酸カルシウム（カルチコール 8.5% 10mL 緩徐静注）。'
    ],
    reference: 'ACLS 2020 / JCS 不整脈GL / 産婦人科診療ガイドライン'
  },

  atropine: {
    id: 'atropine',
    abbr: 'ATR',
    nameJa: 'アトロピン',
    nameEn: 'Atropine',
    brandJa: 'アトロピン硫酸塩注 0.5mg/1mL',
    category: 'adjunct',
    receptors: ['ムスカリン (M2) 遮断'],
    mechanism: '副交感神経（迷走神経）を遮断し、洞結節自動能と房室結節伝導を亢進させる。症候性徐脈の第一選択。',
    doseUnit: 'bolus',
    unitLabel: '単回静注',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'atr_05', label: '0.5〜1.0 mg (1〜2A) 急速静注', amount: 1, volume: 2, concNote: '3〜5分毎に反復可（最大総量 3 mg）' }
    ],
    dosing: {
      start: 1.0,
      step: 0.5,
      usualMin: 0.5,
      usualMax: 1.0,
      max: 3.0,
      titrationText: 'ACLS 2020準拠：1回 1 mg（日本実務では 0.5〜1 mg）を静注。3〜5分毎に反復、最大総量 3 mg。0.5 mg 未満の少量投与は逆説的徐脈リスクのため避ける。',
      tableSteps: []
    },
    bolusCalc: {
      standard: { label: '症候性徐脈 初期静注', fixed: '0.5〜1.0 mg 静注（3〜5分毎、最大総量 3 mg）' }
    },
    diluent: '原液静注可',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: ['Mobitz II型2度AVブロック・ワイドQRSの3度AVブロック（ヒス束下障害には無効で、むしろ心房拍数増で伝導比悪化の恐れ → 速やかに経皮ペーシング/カテコラミンへ！）', '閉塞隅角緑内障（緊急時は救命優先）'],
    monitoring: ['心拍数・血圧・心電図（ブロックレベル確認）', 'ACS合併時は過度の頻脈による虚血悪化に注意'],
    pearls: [
      '洞性徐脈・Wenckebach（Mobitz I）型AVブロック・下壁梗塞に伴う迷走神経緊張性徐脈には非常によく効く。',
      '心臓移植後の除神経心では無効。無効と判断したら粘らず経皮ペーシングまたはドパミン/アドレナリン持続へ移行する。'
    ],
    reference: 'ACLS 2020'
  },

  phentolamine: {
    id: 'phentolamine',
    abbr: 'PHE / Reg',
    nameJa: 'フェントラミン',
    nameEn: 'Phentolamine',
    brandJa: 'レギチーン注 5mg/1mL',
    category: 'vasodilator',
    receptors: ['非選択的α遮断 (α1 / α2)'],
    mechanism: 'α受容体を競合的に遮断し強力な血管拡張をもたらす。褐色細胞腫クリーゼおよび交感神経刺激薬中毒（コカイン等）による高血圧緊急症の第一選択。また昇圧剤血管外漏出時の局注拮抗薬。',
    doseUnit: 'bolus',
    unitLabel: '緩徐静注 / 持続',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'phe_5', label: '褐色細胞腫クリーゼ：初回 1〜5 mg 静注', amount: 5, volume: 10, concNote: '5〜15分毎に反復可、必要時持続 0.1〜2 mg/min' }
    ],
    dosing: {
      start: 2,
      step: 2,
      usualMin: 1,
      usualMax: 5,
      max: 15,
      titrationText: '褐色細胞腫クリーゼ：初回 1〜2 mg（〜5 mg）を緩徐静注し反応確認、5〜15分毎に反復、または 0.1〜2 mg/min で持続。十分なα遮断達成後にのみ頻脈へβ遮断薬を追加。',
      tableSteps: []
    },
    bolusCalc: {
      pheo: { label: '褐色細胞腫クリーゼ 静注', fixed: '初回 1〜5 mg 緩徐静注（5〜15分毎反復可）' },
      extravasation: { label: '昇圧剤 血管外漏出時の局注', fixed: '5〜10 mg + 生食 10〜15 mL を漏出部位周囲へ皮下局注' }
    },
    diluent: '生食で希釈',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: ['急性心筋梗塞・冠動脈疾患（反射性頻脈・低血圧に注意）'],
    monitoring: ['頻回血圧測定（急激な起立性・循環血液量減少性低血圧に注意：輸液も並行）', '反射性頻脈'],
    pearls: [
      '褐色細胞腫クリーゼでβ遮断薬を先行投与すると、β2血管拡張が遮断されα刺激が無拮抗となり致死的高血圧クリーゼを起こす！必ずα遮断先行！',
      'ノルアドレナリン・ドパミン等の血管外漏出による皮膚壊死予防の局注薬としてもICUに常備すべき薬剤。'
    ],
    reference: 'JSH 高血圧治療GL / 内分泌学会 褐色細胞腫GL'
  },

  glucagon: {
    id: 'glucagon',
    abbr: 'GLU',
    nameJa: 'グルカゴン',
    nameEn: 'Glucagon',
    brandJa: 'グルカゴンGノボ注射用 1mg',
    category: 'adjunct',
    receptors: ['グルカゴン受容体 → β受容体非依存性cAMP上昇'],
    mechanism: 'β受容体をバイパスして心筋アデニル酸シクラーゼを活性化し、強心・変時作用を発揮する。β遮断薬内服中の難治性アナフィラキシーやβ遮断薬過量服薬時の救済薬。',
    doseUnit: 'mg_hr',
    unitLabel: 'mg/hr（持続時）',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'glu_5_50', label: '持続 5mg / 50mL (5V)', amount: 5, volume: 50, concNote: '0.1 mg/mL（1 mg/hr = 10 mL/hr）' }
    ],
    dosing: {
      start: 1,
      step: 1,
      usualMin: 1,
      usualMax: 5,
      max: 5,
      titrationText: 'β遮断薬内服中アナフィラキシー（アドレナリン抵抗性）：1〜5 mg を 5分かけて緩徐静注 → 必要に応じて 5〜15 µg/min（0.3〜1 mg/hr、中毒時は 1〜5 mg/hr）で持続。',
      tableSteps: [0.5, 1, 2, 3, 5]
    },
    bolusCalc: {
      anaphylaxis: { label: 'β遮断薬内服中アナフィラキシー 初期静注', fixed: '1〜5 mg を 5分かけて緩徐静注（嘔吐・誤嚥対策必須！）' }
    },
    diluent: '添付溶解液で溶解後、5%ブドウ糖液で希釈',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: ['褐色細胞腫（カテコラミン放出誘発）', 'インスリノーマ'],
    monitoring: ['悪心・嘔吐（極めて高頻度 → 側臥位・気道保護・制吐剤準備！）', '高血糖・低K血症'],
    pearls: [
      'β遮断薬定期内服患者のアナフィラキシーではアドレナリンが効きにくいため、早期からグルカゴン投与を準備する。',
      '急速静注は激しい嘔吐を引き起こすため、必ず5分かけて緩徐に投与し気道管理に注意する。'
    ],
    reference: 'JSA アナフィラキシーGL / WAO ガイドライン'
  },

  hydrocortisone: {
    id: 'hydrocortisone',
    abbr: 'HC / Sol',
    nameJa: 'ヒドロコルチゾン',
    nameEn: 'Hydrocortisone',
    brandJa: 'ソル・コーテフ静注用 100mg / サクシゾン',
    category: 'adjunct',
    receptors: ['グルココルチコイド / ミネラルコルチコイド受容体'],
    mechanism: '血管平滑筋のアドレナリン受容体感受性を回復させ、相対的副腎不全を是正する。難治性敗血症性ショックの昇圧剤離脱を早める。',
    doseUnit: 'bolus',
    unitLabel: '1日 200mg（間欠または持続）',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'hc_200', label: '50mg 6時間毎 IV（または 200mg/日 持続）', amount: 200, volume: 48, concNote: '200mg/48mL 持続なら 2.0 mL/hr' }
    ],
    dosing: {
      start: 50,
      step: 0,
      usualMin: 200,
      usualMax: 200,
      max: 200,
      titrationText: '敗血症性ショックで NA ≥ 0.25 γ が 4時間以上継続する場合：ヒドロコルチゾン 200 mg/日（50 mg 6時間毎静注、または 200 mg/日 持続静注）。昇圧剤離脱後に中止/漸減。',
      tableSteps: []
    },
    bolusCalc: {
      sepsis: { label: '難治性敗血症性ショック 推奨用量', fixed: '50 mg を 6時間毎静注（または 200 mg/日 持続静注）' }
    },
    diluent: '生食または5%ブドウ糖液',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: ['絶対禁忌なし（消化管出血・高血糖・高Na血症・ICU獲得性筋力低下に注意）'],
    monitoring: ['血糖値（高血糖→インスリン調整）', '血清Na・消化管出血徴候'],
    pearls: [
      'SSCG 2021 では NA ≥ 0.25 γ が4時間以上続く敗血症性ショックで弱く推奨（ADRENAL / APROCCHSS試験）。',
      'フルドロコルチゾン併用は日本のICUでは経口薬の吸収問題もありヒドロコルチゾン単剤が一般的。'
    ],
    reference: 'SSCG 2021 / ADRENAL / APROCCHSS試験'
  },

  isdn: {
    id: 'isdn',
    abbr: 'ISDN',
    nameJa: '硝酸イソソルビド',
    nameEn: 'Isosorbide Dinitrate',
    brandJa: 'ニトロール注 5mg/10mL・50mg/100mL',
    category: 'vasodilator',
    receptors: ['NO供与 (静脈+++ > 動脈+)'],
    mechanism: 'ニトログリセリンと同様のNO供与による静脈・冠動脈拡張薬。PVC吸着はNTGより少ないが半減期が長く（約30〜60分）、低血圧出現時の回復に時間がかかる点に注意。',
    doseUnit: 'mg_hr',
    unitLabel: 'mg/hr（体重非依存）',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'isdn_50_100', label: '原液バッグ 50mg / 100mL (0.5 mg/mL)', amount: 50, volume: 100, concNote: '0.5 mg/mL（2 mg/hr = 4.0 mL/hr）' },
      { id: 'isdn_25_50', label: 'シリンジ 25mg / 50mL (0.5 mg/mL)', amount: 25, volume: 50, concNote: '0.5 mg/mL' }
    ],
    dosing: {
      start: 2,
      step: 1,
      usualMin: 1,
      usualMax: 10,
      max: 10,
      titrationText: '通常 1〜2 mg/hr から開始し、血圧・症状を見ながら 2〜5 mg/hr（最大 10 mg/hr）程度で調整。半減期が長いため急激な増量は避ける。',
      tableSteps: [1, 2, 3, 5, 7, 10]
    },
    diluent: '原液そのまま使用可（NTGに比べPVC吸着は少ない）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: [
      'PDE5阻害薬 24〜48時間以内の内服（絶対禁忌！）',
      '右室梗塞・SBP < 90〜100 mmHg・重症AS・脳圧亢進'
    ],
    monitoring: ['血圧（中止後も降圧が遷延しやすい）', '頭痛・耐性'],
    pearls: [
      '血圧変動が大きい超急性期は半減期が短いニトログリセリンの方が微調整しやすい。',
      '冠攣縮性狭心症や急性心不全の亜急性期維持でよく選択される。'
    ],
    reference: 'JCS 急性心不全GL / 冠攣縮性狭心症GL'
  },

  hydralazine: {
    id: 'hydralazine',
    abbr: 'HYD',
    nameJa: 'ヒドララジン',
    nameEn: 'Hydralazine',
    brandJa: 'アプレゾリン注射用 20mg',
    category: 'vasodilator',
    receptors: ['直接的細動脈平滑筋拡張'],
    mechanism: '細動脈を直接拡張して末梢血管抵抗を低下させる。胎盤血流を維持しやすく、妊娠高血圧腎症・子癇の急性降圧における歴史的標準薬の一つ（効果発現はやや遅く予測しにくい点に注意）。',
    doseUnit: 'bolus',
    unitLabel: '緩徐静注（間欠）',
    amountUnit: 'mg',
    defaultMixIndex: 0,
    mixPresets: [
      { id: 'hyd_20_20', label: '20mg (1V) + 生食 20mL (1 mg/mL)', amount: 20, volume: 20, concNote: '初回 5 mg (5 mL) を 2〜5分かけて緩徐静注' }
    ],
    dosing: {
      start: 5,
      step: 5,
      usualMin: 5,
      usualMax: 10,
      max: 20,
      titrationText: '初回 5 mg を緩徐静注 → 20分待って効果不十分なら 5〜10 mg 追加（最大累計 20 mg）。作用持続が2〜4時間と長いため、追加間隔を必ず20分あける！',
      tableSteps: []
    },
    bolusCalc: {
      preeclampsia: { label: '重症妊娠高血圧 初期静注', fixed: '初回 5 mg 緩徐静注 → 20分後未達なら 5〜10 mg 追加（最大 20 mg）' }
    },
    diluent: '注射用水で溶解後、生食で希釈（ブドウ糖液では分解・着色するため生食推奨）',
    routePolicy: 'piv_ok',
    pivGuidance: '末梢静脈から投与可。',
    contraindications: ['冠動脈疾患・急性大動脈解離（強い反射性頻脈・心拍出量増加を起こす！）'],
    monitoring: ['血圧（効果発現 10〜20分・最大 30〜60分のため遅発性過降圧に注意）', '胎児心拍モニタリング（CTG）'],
    pearls: [
      '予測不能な過降圧を起こすことがあるため、現在は調整性に優れるニカルジピン持続静注が第一選択となる施設も増えている。',
      '必ず20分間の効果判定を待ってから追加投与する（スタッキングによる低血圧を防ぐ）。'
    ],
    reference: '産婦人科診療ガイドライン産科編 / ACOG'
  }
};
