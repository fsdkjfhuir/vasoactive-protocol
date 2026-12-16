/**
 * 疾患別プロトコル 根拠ガイドライン・主要臨床試験（RCT）・日本国内適用注記
 * 各リンクは確実に該当文献へ到達できる PubMed 検索クエリを使用。
 */

window.PROTOCOL_EVIDENCE = {
  septic_shock: {
    guidelines: [
      {
        name: 'Surviving Sepsis Campaign (SSCG) 2021',
        org: 'SCCM / ESICM',
        grade: '強推奨（NA第一選択・MAP≥65）/ 弱推奨（AVP・ステロイド・PIV一時開始）',
        keyRec: '第一選択昇圧剤はノルアドレナリン、初期目標は MAP ≥ 65 mmHg。NA 0.25〜0.5 γ で目標未達ならバソプレシン追加、4時間以上持続時はヒドロコルチゾン 200 mg/日。CVC確保を待たず末梢静脈からの一時開始を容認。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Surviving+Sepsis+Campaign+International+Guidelines+2021+Evans'
      },
      {
        name: '日本版敗血症診療ガイドライン 2024（J-SSCG 2024）',
        org: '日本集中治療医学会 / 日本救急医学会',
        grade: '推奨（NA第一選択・難治性ショックへのAVP/ステロイド）',
        keyRec: '日本のICU実情に即し、ノルアドレナリン第一選択・バソプレシン追加・心機能低下合併時のドブタミン追加および難治性ショックへの低用量ヒドロコルチゾン投与を提示。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Japanese+Clinical+Practice+Guidelines+for+Management+of+Sepsis+and+Septic+Shock+2024'
      }
    ],
    trials: [
      {
        acronym: 'SOAP II',
        citation: 'De Backer D, et al. N Engl J Med. 2010;362:779-789',
        finding: 'ショック1,679例のRCT。ドパミン群はノルアドレナリン群に比べ不整脈発症率が約2倍（24.1% vs 12.4%）であり、ノルアドレナリン第一選択の根拠となった。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=De+Backer+2010+Comparison+of+dopamine+and+norepinephrine+in+the+treatment+of+shock'
      },
      {
        acronym: 'VASST',
        citation: 'Russell JA, et al. N Engl J Med. 2008;358:877-887',
        finding: '敗血症性ショック778例でノルアドレナリンへの低用量バソプレシン（0.01〜0.03 U/min）追加の安全性とNA節減効果を実証。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Russell+2008+Vasopressin+versus+norepinephrine+infusion+in+patients+with+septic+shock'
      },
      {
        acronym: 'ADRENAL / APROCCHSS',
        citation: 'Venkatesh B, et al. & Annane D, et al. N Engl J Med. 2018',
        finding: 'ヒドロコルチゾン 200 mg/日投与によりショック離脱までの期間が有意に短縮（APROCCHSSでは90日死亡率低下も確認）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Venkatesh+2018+Adjunctive+Glucocorticoid+Therapy+in+Patients+with+Septic+Shock+ADRENAL'
      }
    ],
    japanNote: '【日本国内・添付文書注記】バソプレシン（ピトレシン注）の敗血症性ショックに対する持続静注は国内では保険適用外使用となりますが、J-SSCG 2024・SSCG 2021の標準選択肢です。ノルアドレナリン末梢静脈投与も施設手順（中枢側太静脈・低〜標準濃度・頻回観察）に従い一時使用します。'
  },

  cardiogenic_shock: {
    guidelines: [
      {
        name: 'ESC 2021 急性・慢性心不全ガイドライン（2023 Focus Update）',
        org: 'European Society of Cardiology',
        grade: 'Class IIb（NA優先昇圧・強心薬は低灌流改善目的で最小限）',
        keyRec: '心原性ショックでの昇圧剤はドパミン・アドレナリンよりノルアドレナリンを優先。臓器低灌流の是正に強心薬（ドブタミン等）を併用し、早期に機械的循環補助（MCS）適応を評価。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=2021+ESC+Guidelines+for+the+diagnosis+and+treatment+of+acute+and+chronic+heart+failure+McDonagh'
      },
      {
        name: 'JCS/JHFS 急性・慢性心不全診療ガイドライン（2025年改訂版）',
        org: '日本循環器学会 / 日本心不全学会',
        grade: 'Class I〜IIa（原因治療＋血行動態に応じた昇圧・強心・MCS）',
        keyRec: '低血圧を伴う心原性ショックではノルアドレナリンによる冠灌流圧維持を重視し、ドブタミンまたはβ遮断薬内服中・右心不全合併時のミルリノン併用、難治例での早期IABP/Impella/VA-ECMO導入を推奨。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=JCS+JHFS+Guideline+Heart+Failure+cardiogenic+shock'
      }
    ],
    trials: [
      {
        acronym: 'SOAP II（心原性サブグループ）',
        citation: 'De Backer D, et al. N Engl J Med. 2010;362:779-789',
        finding: '心原性ショック280例のサブグループ解析で、ドパミン群はノルアドレナリン群より28日死亡率が有意に高かった（p=0.03）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=De+Backer+2010+Comparison+of+dopamine+and+norepinephrine+cardiogenic+shock'
      },
      {
        acronym: 'OptimaCC',
        citation: 'Levy B, et al. J Am Coll Cardiol. 2018;72:173-182',
        finding: 'AMI後心原性ショックでアドレナリンとノルアドレナリンを比較。アドレナリン群で難治性ショック（37% vs 7%）と高乳酸血症・頻脈が有意に増加し早期中止。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Levy+2018+Epinephrine+Versus+Norepinephrine+for+Cardiogenic+Shock+OptimaCC'
      },
      {
        acronym: 'DOREMI',
        citation: 'Mathew R, et al. N Engl J Med. 2021;385:516-525',
        finding: '心原性ショック192例でミルリノンとドブタミンを直接比較。複合主要評価項目（死亡・蘇生・MCS・腎代替等）に有意差なく、患者背景（β遮断薬・腎機能・血圧）での使い分けが支持された。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Mathew+2021+Milrinone+as+Compared+with+Dobutamine+in+the+Treatment+of+Cardiogenic+Shock+DOREMI'
      }
    ],
    japanNote: '【実臨床注記】ミルリノンの添付文書には初期負荷投与（50 µg/kg）が記載されていますが、低血圧・不整脈リスクが高いため現在のICU実務では負荷省略・低用量持続開始が広く行われています。'
  },

  anaphylaxis: {
    guidelines: [
      {
        name: 'アナフィラキシーガイドライン 2022',
        org: '日本アレルギー学会（JSA）',
        grade: '第一選択（アドレナリン筋注：0.01 mg/kg、成人最大 0.5 mg）',
        keyRec: '大腿外側広筋へのアドレナリン筋注を最優先（5〜15分毎反復可）。反復筋注＋急速輸液に反応不良なショックで持続静注へ移行。β遮断薬内服中で抵抗性ならグルカゴン併用。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Japanese+Society+of+Allergology+anaphylaxis+guideline+epinephrine'
      },
      {
        name: 'WAO Anaphylaxis Guidance 2020',
        org: 'World Allergy Organization',
        grade: 'Strong Recommendation',
        keyRec: 'アドレナリン筋注の遅延が致死的転帰の最大因子。静注ボーラスによる過量・致死的不整脈を避けるため、持続静注は希釈溶液を用い心電図連続監視下でのみ実施。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Cardona+2020+World+Allergy+Organization+Anaphylaxis+Guidance'
      }
    ],
    trials: [
      {
        acronym: 'IM vs IV 安全性コホート',
        citation: 'Campbell RL, et al. J Allergy Clin Immunol. 2015;135:1197-1202',
        finding: '救急アナフィラキシー診療で、静注ボーラス投与は筋注に比べ過量投与（13.3% vs 0%）および重篤な心血管有害事象リスクが極めて高いことを実証。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Campbell+2015+Epinephrine+in+anaphylaxis+higher+risk+of+cardiovascular+complications+intravenous'
      },
      {
        acronym: 'β遮断薬内服とグルカゴン',
        citation: 'Thomas M & Crawford I. Emerg Med J. 2005;22:272-273',
        finding: 'β遮断薬内服患者のアナフィラキシーはアドレナリン抵抗性・遷延性低血圧をきたしやすく、β受容体非依存性にcAMPを上げるグルカゴン静注が救済オプションとして支持される。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Glucagon+beta+blocker+refractory+anaphylaxis'
      }
    ],
    japanNote: '【日本国内・添付文書注記】グルカゴンのアナフィラキシーショックに対する使用は国内では保険適用外ですが、JSAガイドライン2022にβ遮断薬内服中難治例の選択肢として明記されています。'
  },

  hemorrhagic_shock: {
    guidelines: [
      {
        name: '欧州外傷性大量出血・凝固障害管理ガイドライン 第6版（2023）',
        org: 'European Task Force for Advanced Bleeding Care in Trauma',
        grade: 'Grade 1C（許容低血圧 SBP 80–90）/ Grade 1C（TBI時 MAP ≥80）',
        keyRec: '活動性出血では止血完了まで SBP 80〜90 mmHg を目標とする許容低血圧を推奨（ただし重症頭部外傷合併時は MAP ≥ 80 mmHg）。生命を脅かす低血圧に限りノルアドレナリンを一時併用。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Rossaint+2023+European+guideline+on+management+of+major+bleeding+and+coagulopathy+following+trauma'
      }
    ],
    trials: [
      {
        acronym: 'AVERT-Shock',
        citation: 'Sims CA, et al. JAMA Surg. 2019;154:994-1003',
        finding: '外傷性出血性ショック100例のRCT。低用量バソプレシン追加により48時間以内の血液製剤投与量が有意に減少（1.4 L vs 2.9 L）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Sims+2019+Effect+of+Low-Dose+Supplementation+of+Arginine+Vasopressin+AVERT-Shock'
      },
      {
        acronym: 'CRASH-2 / PROPPR',
        citation: 'CRASH-2 (Lancet 2010) / Holcomb JB, et al. (JAMA 2015)',
        finding: '外傷発症3時間以内のトラネキサム酸投与による出血死減少（CRASH-2）、および 1:1:1 バランス大量輸血による早期止血率向上・失血死減少（PROPPR）を実証。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Holcomb+2015+Transfusion+of+Plasma+Platelets+and+Red+Blood+Cells+PROPPR'
      }
    ],
    japanNote: '【実臨床注記】出血性ショックにおける昇圧剤はあくまで「大量輸血・止血処置までの生命維持ブリッジ」であり、循環血液量補充を代替しません。'
  },

  ahf_cs1: {
    guidelines: [
      {
        name: 'JCS/JHFS 急性・慢性心不全診療ガイドライン（CS分類準拠）',
        org: '日本循環器学会 / 日本心不全学会',
        grade: 'Class IIa（SBP >140 mmHg での血管拡張薬）/ Class I（NPPV）',
        keyRec: 'CS1（SBP >140 mmHg）では体液再分布による肺水腫が主病態のため、血管拡張薬（ニトログリセリン等）とNPPVによる速やかな前・後負荷軽減を最優先とする。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Mebazaa+2008+Clinical+scenarios+acute+heart+failure+vasodilators'
      },
      {
        name: 'ESC 2021 急性・慢性心不全ガイドライン',
        org: 'European Society of Cardiology',
        grade: 'Class IIb（SBP >110 での静注血管拡張薬）/ Class IIa（NPPV）',
        keyRec: '高血圧を伴う急性肺水腫では静注硝酸薬が症状と血圧を迅速に改善する。モルヒネのルーチン使用はClass III（非推奨）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=2021+ESC+Guidelines+acute+heart+failure+vasodilators+nitroglycerin'
      }
    ],
    trials: [
      {
        acronym: 'Cotter et al. 高用量硝酸薬RCT',
        citation: 'Cotter G, et al. Lancet. 1998;351:389-393',
        finding: '重症急性肺水腫110例のRCT。高用量硝酸薬＋低用量フロセミド群は、高用量フロセミド＋低用量硝酸薬群に比べ挿管率（13% vs 40%）と心筋梗塞発症率を有意に低減。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Cotter+1998+Randomised+trial+of+high-dose+isosorbide+dinitrate+plus+low-dose+furosemide+pulmonary+oedema'
      },
      {
        acronym: 'SCAPE 高用量NTG研究',
        citation: 'Wilson SS, et al. Am J Emerg Med. 2017;35:199-203 / Mathew R, et al. 2021',
        finding: '交感神経亢進型急性肺水腫（SCAPE、SBP >160–180）に対する迅速な高用量ニトログリセリン投与がICU入室・挿管率低下と関連。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=high-dose+nitroglycerin+sympathetic+crashing+acute+pulmonary+edema+SCAPE'
      }
    ],
    japanNote: '【日本国内注記】カルペリチド（ハンプ）は日本独自に広く用いられてきましたが、日本のDPCビッグデータ解析（Matsue et al. 等）で過度な低血圧・院内死亡との関連も示唆されており、近年はNTGを第一選択とし、カルペリチド使用時も低用量（0.0125〜0.05 γ）で血圧維持例に限定する運用が一般的です。'
  },

  ahf_cs2: {
    guidelines: [
      {
        name: 'ESC 2021 急性・慢性心不全ガイドライン',
        org: 'European Society of Cardiology',
        grade: 'Class I（ループ利尿薬静注）/ Class IIb（SBP >110 での血管拡張薬）',
        keyRec: 'うっ血主体の急性心不全ではループ利尿薬静注が治療の中核。スポット尿Na（≥50–70 mEq/L）や尿量で早期効果判定し、反応不良なら増量・併用利尿薬へステップアップ。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=2021+ESC+Guidelines+acute+heart+failure+diuretics+spot+urine+sodium'
      }
    ],
    trials: [
      {
        acronym: 'GALACTIC',
        citation: 'Kozhuharov N, et al. JAMA. 2019;322:2292-2302',
        finding: '急性心不全788例のRCT。早期かつ積極的な持続血管拡張療法は通常治療と比べ180日死亡・再入院を改善せず、正常血圧例（CS2）でのルーチン積極血管拡張の意義は限定的と示された。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Kozhuharov+2019+Effect+of+a+Strategy+of+Comprehensive+Vasodilation+GALACTIC'
      },
      {
        acronym: 'ADVOR / CLOROTIC',
        citation: 'Mullens W, et al. N Engl J Med. 2022 / Trullàs JC, et al. Eur Heart J. 2023',
        finding: 'ループ利尿薬へのアセタゾラミドまたはサイアザイド追加により、うっ血解除率・除水量が有意に改善。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Mullens+2022+Acetazolamide+in+Acute+Decompensated+Heart+Failure+ADVOR'
      }
    ],
    japanNote: '【実臨床注記】Warm & Wet（末梢灌流良好）のCS2患者への強心薬投与は不整脈・死亡率増加につながるため禁忌（ESC Class III）です。必ずCold（低灌流）の有無を見極めてください。'
  },

  ahf_cs3: {
    guidelines: [
      {
        name: 'ESC 2021 / JCS 急性・慢性心不全診療ガイドライン',
        org: 'ESC / 日本循環器学会',
        grade: 'Class IIb（低灌流時の短期強心薬）/ Class III（低灌流なしの強心薬回避）',
        keyRec: 'SBP < 100 mmHg のCS3では血管拡張薬を避け、循環血液量評価（Dry vs Wet）を行った上で低灌流に対してドブタミン/ミルリノン、著明低血圧にはノルアドレナリンを併用。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=ESC+2021+heart+failure+inotropes+hypotension+hypoperfusion'
      }
    ],
    trials: [
      {
        acronym: 'OPTIME-CHF',
        citation: 'Cuffe MS, et al. JAMA. 2002;287:1541-1547',
        finding: '強心薬が必須でない非代償性心不全へのミルリノンルーチン投与は入院期間を短縮せず、低血圧（10.7% vs 3.2%）と心房性不整脈を有意に増加させた。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Cuffe+2002+Short-term+intravenous+milrinone+OPTIME-CHF'
      },
      {
        acronym: 'DOREMI',
        citation: 'Mathew R, et al. N Engl J Med. 2021;385:516-525',
        finding: '低灌流・心原性ショックにおけるドブタミンとミルリノンの有効性・安全性は同等であり、血圧・腎機能・β遮断薬内服歴による個別選択が妥当。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Mathew+2021+DOREMI+milrinone+dobutamine'
      }
    ],
    japanNote: '【実臨床注記】強心薬は症状・臓器灌流改善のための短期ブリッジであり、反応不良な場合は遅滞なく心原性ショックチーム／MCS（IABP・Impella）へエスカレーションします。'
  },

  af_rvr: {
    guidelines: [
      {
        name: '2020年改訂版 不整脈薬物治療ガイドライン（2024年フォーカスアップデート）',
        org: '日本循環器学会 / 日本不整脈心電学会',
        grade: 'Class I（不安定時の同期除細動・HFrEFへのランジオロール/アミオダロン）',
        keyRec: 'LVEF保持ではβ遮断薬または非DHP系Ca拮抗薬、LVEF低下（HFrEF）ではCa拮抗薬は禁忌としランジオロール（1〜10 γ）やアミオダロン・ジゴキシンを推奨。WPW合併AFではAV結節遮断薬はすべてClass III（禁忌）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=JCS+JHRS+2020+Guideline+on+Pharmacotherapy+of+Cardiac+Arrhythmias+landiolol'
      },
      {
        name: '2023 ACC/AHA/ACCP/HRS 心房細動診療ガイドライン',
        org: 'ACC / AHA / HRS',
        grade: 'Class I（レート目標 <110 bpm・HFrEFで非DHP系Ca拮抗薬禁忌）',
        keyRec: '血行動態安定AFでは急性期レート目標 <110 bpm（症状・心不全合併時はさらに厳格化）。発症48時間超または不明例では抗凝固/TEEなしの除細動を禁止。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Joglar+2024+2023+ACC+AHA+ACCP+HRS+Guideline+Atrial+Fibrillation'
      }
    ],
    trials: [
      {
        acronym: 'J-Land',
        citation: 'Nagai R, et al. Circ J. 2013;77:2546-2553',
        finding: '心機能低下（LVEF 25–50%）を伴うAF/AFL頻脈200例のRCT。低用量ランジオロール（1〜10 γ）はジゴキシンに比べ2時間以内の心拍数達成率が有意に高く（48.0% vs 13.9%, p<0.0001）、安全性も同等。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Nagai+2013+Urgent+management+of+rapid+heart+rate+in+patients+with+atrial+fibrillation+J-Land'
      },
      {
        acronym: 'RACE II',
        citation: 'Van Gelder IC, et al. N Engl J Med. 2010;362:1363-1373',
        finding: '永続性AF614例のRCT。緩やかなレート目標（<110 bpm）は厳格目標（<80 bpm）に対し心血管イベントで非劣性であり、初期目標 <110 bpm の根拠となった。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Van+Gelder+2010+Lenient+versus+Strict+Rate+Control+RACE+II'
      },
      {
        acronym: 'CAST',
        citation: 'Echt DS, et al. N Engl J Med. 1991;324:781-788',
        finding: '器質的心疾患（心筋梗塞後）に対するIc群抗不整脈薬投与で不整脈死・総死亡が有意に増加。ピルシカイニド等を器質的心疾患・HFrEFで絶対禁忌とする歴史的根拠。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Echt+1991+Mortality+and+morbidity+in+patients+receiving+encainide+flecainide+CAST'
      }
    ],
    japanNote: '【日本国内注記】ランジオロール（オノアクト）は心機能低下例（EF 25〜50%）の頻脈性AFに対する静注β遮断薬として日本で確立された保険適用を有します（1〜10 γ）。アミオダロン静注のAF単独への使用は国内添付文書上は適用外（生命に危険のある心室性不整脈が適用）である点に留意してください。'
  },

  psvt: {
    guidelines: [
      {
        name: '2020年改訂版 不整脈薬物治療ガイドライン / ESC 2019 SVTガイドライン',
        org: '日本循環器学会 / ESC',
        grade: 'Class I（迷走神経刺激 → ATP急速静注 / 不安定時は同期除細動）',
        keyRec: '血行動態安定の規則的Narrow-QRS頻拍は、まず迷走神経刺激（修正バルサルバ法）、無効時はATP（アデノシン）急速静注が第一選択。第二選択としてLVEF保持例にベラパミル/ジルチアゼムまたはβ遮断薬。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Brugada+2020+2019+ESC+Guidelines+supraventricular+tachycardia'
      }
    ],
    trials: [
      {
        acronym: 'REVERT',
        citation: 'Appelboam A, et al. Lancet. 2015;386:1747-1753',
        finding: 'SVT 428例のRCT。修正バルサルバ法（15秒息こらえ直後に仰臥位＋下肢45度挙上）は標準バルサルバ法より1分後の洞調律復帰率が約2.5倍高かった（43% vs 17%）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Appelboam+2015+Postural+modification+to+the+standard+Valsalva+manoeuvre+REVERT'
      },
      {
        acronym: 'ATP vs Verapamil メタ解析',
        citation: 'Delaney B, et al. Emerg Med J. 2011;28:183-189',
        finding: 'PSVT停止率はアデノシン（約91%）とベラパミル（約90%）で同等だが、アデノシンは半減期<10秒で低血圧遷延がなく初期第一選択として安全性が高い。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Delaney+2011+Adenosine+versus+verapamil+supraventricular+tachycardia'
      }
    ],
    japanNote: '【日本国内注記】欧米の「アデノシン（6mg→12mg）」に対し、日本では「アデノシン三リン酸（アデホス-Lコーワ注：10mg→20mg）」が標準製剤として用いられます。'
  },

  vt_vf: {
    guidelines: [
      {
        name: 'AHA ACLS 2020 ガイドライン / JRC 蘇生ガイドライン 2020',
        org: 'AHA / 日本蘇生協議会',
        grade: 'Class IIb（ショック抵抗性VF/pVTへのアミオダロンまたはリドカイン）',
        keyRec: '無脈性VT/VFは高品質CPR＋早期除細動が最優先。除細動抵抗性に対してアミオダロン（300mg→150mg）またはリドカイン（1–1.5 mg/kg）を同等選択肢として推奨。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Panchal+2020+AHA+Guidelines+Adult+Basic+and+Advanced+Life+Support+amiodarone+lidocaine'
      },
      {
        name: '2020年改訂版 不整脈薬物治療ガイドライン / ESC 2022 心室性不整脈GL',
        org: '日本循環器学会 / ESC',
        grade: 'Class I〜IIa（不安定VT即除細動・電気的ストームにアミオダロン＋β遮断薬）',
        keyRec: '難治性VT/VF（電気的ストーム）ではアミオダロンに加えβ遮断薬（日本ではランジオロール）や鎮静による交感神経遮断、電解質補正、早期アブレーション/虚血解除を推奨。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Zeppenfeld+2022+ESC+Guidelines+ventricular+arrhythmias+electrical+storm'
      }
    ],
    trials: [
      {
        acronym: 'ALPS',
        citation: 'Kudenchuk PJ, et al. N Engl J Med. 2016;374:1711-1722',
        finding: 'ショック抵抗性院外心停止3,026例のRCT。アミオダロンとリドカインは目撃あり心停止サブグループでプラセボより生存退院率を改善し、両薬間に有意差はなかった。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Kudenchuk+2016+Amiodarone+Lidocaine+or+Placebo+in+Out-of-Hospital+Cardiac+Arrest+ALPS'
      },
      {
        acronym: 'J-Land II',
        citation: 'Ikeda T, et al. Circ J. 2019;83:1456-1462',
        finding: 'アミオダロン等の標準薬抵抗性VT/VF（電気的ストーム）に対するランジオロール併用の有効性・安全性を示し、日本での難治性VT/VF保険適用承認の根拠となった。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Ikeda+2019+Landiolol+recurrent+hemodynamically+unstable+ventricular+tachycardia+J-Land+II'
      }
    ],
    japanNote: '【日本国内注記】ニフェカラント（シンビット）は日本独自の純粋III群抗不整脈薬で、陰性変力作用が少なく即効性に優れますがQT延長・TdP監視が必須です。アミオダロン静注は国内では必ず5%ブドウ糖希釈が必須です。'
  },

  tdp: {
    guidelines: [
      {
        name: 'ESC 2022 心室性不整脈・心臓突然死予防ガイドライン / AHA ACLS 2020',
        org: 'ESC / AHA',
        grade: 'Class I（硫酸Mg静注・原因薬中止・K>4.5補正・一時ペーシング）',
        keyRec: 'QT延長に伴うTdPには血清Mg値に関わらず硫酸マグネシウム 2 g 静注が第一選択。反復する徐脈依存性（後天性）TdPにはオーバードライブペーシングまたはイソプロテレノール（先天性QT延長症候群を除く）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Zeppenfeld+2022+ESC+Guidelines+torsades+de+pointes+magnesium'
      }
    ],
    trials: [
      {
        acronym: 'Tzivoni et al. MgSO4 先駆的研究',
        citation: 'Tzivoni D, et al. Circulation. 1988;77:392-397',
        finding: 'TdP連続症例に対し硫酸マグネシウム 2 g 静注がQT間隔を短縮せずとも9/12例を初回で、残り3例を追加投与で完全停止させた古典的根拠研究。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Tzivoni+1988+Treatment+of+torsade+de+pointes+with+magnesium+sulfate'
      }
    ],
    japanNote: '【日本国内注記】硫酸マグネシウム補正液（1 mEq/mL, 20 mL = 2.46 g）がICU/救急で汎用されます。TdPへの静注は添付文書上の適用外使用となる点に留意しつつ、ACLS/JCSの標準治療として行われます。'
  },

  bradycardia: {
    guidelines: [
      {
        name: 'AHA ACLS 2020 成人徐脈アルゴリズム',
        org: 'American Heart Association',
        grade: 'Class IIa（アトロピン初回1mg）/ Class IIb（無効時ドパミン・アドレナリン持続）',
        keyRec: '2020年改訂でアトロピン初回推奨量が 0.5 mg → 1 mg へ引き上げられた（最大 3 mg）。無効時は経皮ペーシング、またはドパミン（5〜20 γ）・アドレナリン（2〜10 µg/min）持続静注。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Panchal+2020+AHA+Guidelines+Bradycardia+Atropine+1+mg'
      },
      {
        name: '2018 ACC/AHA/HRS 徐脈・伝導障害診療ガイドライン',
        org: 'ACC / AHA / HRS',
        grade: 'Class IIa（AV結節レベル徐脈へアトロピン・ヒス束下はペーシング優先）',
        keyRec: 'Mobitz II型やワイドQRSの3度AVブロックではアトロピン無効・悪化リスクがあるため経皮/経静脈ペーシング準備を優先。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Kusumoto+2019+2018+ACC+AHA+HRS+Guideline+Bradycardia'
      }
    ],
    trials: [
      {
        acronym: 'BRASH症候群レビュー',
        citation: 'Farkas JD, et al. J Emerg Med. 2020;59:216-223',
        finding: '腎不全・高K血症・AV結節遮断薬が相乗し難治性徐脈とショックを起こすBRASH症候群では、通常ACLS（アトロピン）より高K治療（Ca静注・GI療法）とアドレナリン/イソプロテレノールが重要。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Farkas+2020+BRASH+Syndrome+Bradycardia+Renal+Failure'
      }
    ],
    japanNote: '【日本国内注記】日本の実務ではアトロピン 0.5 mg (1A) から開始する施設も多く残っていますが、0.5 mg 未満の過少量投与は逆説的徐脈リスクがあるため厳禁です。'
  },

  aortic_dissection: {
    guidelines: [
      {
        name: '2020年改訂版 大動脈瘤・大動脈解離診療ガイドライン',
        org: '日本循環器学会 / 日本胸部外科学会 / 日本心臓血管外科学会',
        grade: 'Class I（鎮痛＋β遮断薬先行でHR<60・SBP 100–120 mmHg）',
        keyRec: '急性大動脈解離ではまず疼痛管理と静注β遮断薬による心拍数・dP/dt抑制を最優先とし、目標 SBP 100–120 mmHg・HR < 60 bpm を速やかに達成。β遮断薬なしの血管拡張薬単独先行は禁忌。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Ogino+2024+JCS+2020+Guideline+Aortic+Aneurysm+and+Aortic+Dissection'
      },
      {
        name: '2022 ACC/AHA 大動脈疾患診療ガイドライン',
        org: 'ACC / AHA',
        grade: 'Class I（Anti-impulse therapy：HR ≤60 bpm, SBP <120 mmHg）',
        keyRec: '静注β遮断薬を第一選択とし、β遮断薬禁忌例では非DHP系Ca拮抗薬（ジルチアゼム等）を使用。HR制御後にSBP目標未達ならニカルジピン等を追加。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Isselbacher+2022+ACC+AHA+Guideline+Aortic+Disease+dissection+beta+blocker'
      }
    ],
    trials: [
      {
        acronym: 'IRAD レジストリ解析',
        citation: 'Suzuki T, et al. Circulation. 2012;126(Suppl 1):S204-S209',
        finding: '国際急性大動脈解離レジストリ（IRAD）解析で、β遮断薬使用がStanford A型・B型双方の生存率改善と有意に関連。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Suzuki+2012+Association+of+beta-blockers+survival+aortic+dissection+IRAD'
      }
    ],
    japanNote: '【日本国内注記】欧米ガイドラインではエスモロール/ラベタロール静注が第一選択ですが、日本では静注ラベタロールが流通しておらず、超短時間作用・高β1選択性のランジオロール（オノアクト）＋ニカルジピン（ペルジピン）併用が標準プロトコルとして確立しています。'
  },

  ich: {
    guidelines: [
      {
        name: '脳卒中治療ガイドライン 2021（改訂2023/2025）',
        org: '日本脳卒中学会',
        grade: '推奨度A〜B（早期に SBP < 140 mmHg へ降圧・過度降圧回避）',
        keyRec: '発症早期の脳出血で SBP ≥ 150 mmHg の場合、できるだけ早く SBP < 140 mmHg（130–140 mmHg 程度）へ平滑に降圧・維持する。第一選択静注薬はニカルジピン（またはジルチアゼム）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Japan+Stroke+Society+guideline+intracerebral+hemorrhage+nicardipine+140'
      },
      {
        name: '2022 AHA/ASA 自発性脳内出血管理ガイドライン',
        org: 'AHA / ASA',
        grade: 'Class IIa（軽〜中等症ICHでSBP 130–140 mmHg目標・SBP <130は有害）',
        keyRec: '血圧変動を最小限に抑えながら平滑に降圧し、SBP < 130 mmHg への過度な降圧は腎障害・虚血リスクのため避ける（Class III: Harm）。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Greenberg+2022+AHA+ASA+Guideline+Spontaneous+Intracerebral+Hemorrhage+blood+pressure'
      }
    ],
    trials: [
      {
        acronym: 'INTERACT2',
        citation: 'Anderson CS, et al. N Engl J Med. 2013;368:2355-2365',
        finding: '発症6時間以内の脳出血2,839例のRCT。1時間以内の SBP < 140 mmHg 目標群は < 180 mmHg 群に比べ機能予後（mRSシフト解析）が有意に良好で安全性も確保。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Anderson+2013+Rapid+Blood-Pressure+Lowering+Intracerebral+Hemorrhage+INTERACT2'
      },
      {
        acronym: 'ATACH-2',
        citation: 'Qureshi AI, et al. N Engl J Med. 2016;375:1033-1043',
        finding: 'ニカルジピン静注で SBP 110–139 mmHg を目指した超積極降圧群は 140–179 mmHg 群に比べ転帰改善せず、7日以内の腎有害事象が有意に増加（9.0% vs 4.0%）。過度降圧回避の決定的根拠。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Qureshi+2016+Intensive+Blood-Pressure+Lowering+Intracerebral+Hemorrhage+ATACH-2'
      }
    ],
    japanNote: '【日本国内注記】日本のニカルジピン添付文書はかつて急性期脳出血を慎重投与/禁忌としていましたが、INTERACT2・SAMURAI-ICH等のエビデンスを受け改訂され、現在では国内の明確な第一選択静注降圧薬です。'
  },

  ischemic_stroke: {
    guidelines: [
      {
        name: '脳卒中治療ガイドライン 2021（改訂2023/2025） / AHA/ASA 2019 急性期脳梗塞GL',
        org: '日本脳卒中学会 / AHA・ASA',
        grade: 'Class I（t-PA前 <185/110, 後 <180/105 ｜ 非再灌流 <220/120 は降圧しない）',
        keyRec: 'ペナンブラ保護のため、再灌流療法を行わない例では BP ≥ 220/120 mmHg になるまで最初の48〜72時間は積極降圧を行わない。t-PA/MT適応例のみ厳密な閾値管理を行う。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Powers+2019+AHA+ASA+Guidelines+Acute+Ischemic+Stroke+blood+pressure+185+110'
      }
    ],
    trials: [
      {
        acronym: 'ENCHANTED2/MT',
        citation: 'Yang P, et al. Lancet. 2022;400:1585-1596',
        finding: '血栓回収療法（MT）成功後の患者821例のRCT。SBP < 120 mmHg への積極降圧群は 140–180 mmHg 群に比べ90日後の機能予後が有意に悪化し早期中止。過度降圧の危険性を証明。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Yang+2022+Intensive+blood+pressure+control+after+endovascular+thrombectomy+ENCHANTED2'
      },
      {
        acronym: 'CATIS / SCAST',
        citation: 'He J, et al. JAMA. 2014 / Sandset EC, et al. Lancet. 2011',
        finding: '非t-PA急性期脳梗塞での早期降圧は死亡・障害を減少させず（SCASTではむしろ悪化傾向）、220/120未満での経過観察方針を支持。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=He+2014+Effects+of+Immediate+Blood+Pressure+Reduction+Acute+Ischemic+Stroke+CATIS'
      }
    ],
    japanNote: '【実臨床注記】日本国内ではt-PA（アルテプラーゼ）投与量は 0.6 mg/kg（欧米は 0.9 mg/kg）ですが、血圧基準（投与前 <185/110、投与後24h <180/105）と第一選択降圧薬（ニカルジピン）は共通です。'
  },

  acs_htn: {
    guidelines: [
      {
        name: 'ESC 2023 急性冠症候群（ACS）ガイドライン / JCS 2018 ACSガイドライン',
        org: 'ESC / 日本循環器学会',
        grade: 'Class I（虚血胸痛・高血圧・肺うっ血へのNTG）/ Class III（PDE5・右室梗塞で禁忌）',
        keyRec: '持続胸痛・高血圧・心不全を伴うACSに静注ニトログリセリンが推奨されるが、PDE5阻害薬24–48時間以内内服・右室梗塞・SBP < 90 mmHg では絶対禁忌。ショック・Killip III–IVへの急性期静注β遮断薬は回避。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Byrne+2023+ESC+Guidelines+acute+coronary+syndromes+nitrates+beta+blockers'
      }
    ],
    trials: [
      {
        acronym: 'COMMIT / CCS-2',
        citation: 'Chen ZM, et al. Lancet. 2005;366:1622-1632',
        finding: '急性心筋梗塞45,852例の大規模RCT。早期静注メトプロロールは再梗塞・VFを減らした一方、心原性ショック発症を有意に増加させた（特にKillip II–IIIやSBP<120例）。ACS急性期の静注β遮断薬を慎重適応とする根拠。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=COMMIT+2005+Early+intravenous+then+oral+metoprolol+45852+acute+myocardial+infarction'
      },
      {
        acronym: 'GISSI-3 / ISIS-4',
        citation: 'Lancet. 1994;343:1115-1122 / Lancet. 1995;345:669-685',
        finding: '硝酸薬はACS全体の死亡率自体は下げないため、ルーチン全例ではなく「持続胸痛・高血圧・肺うっ血」の症状・血行動態改善目的に絞って投与する位置づけが確立。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=ISIS-4+1995+randomised+factorial+trial+mononitrate+myocardial+infarction'
      }
    ],
    japanNote: '【実臨床注記】下壁STEMI（II, III, aVF ST上昇）では必ず右側胸部誘導（V3R〜V5R）をとり、右室梗塞を除外してからニトログリセリンを使用してください。'
  },

  special_htn: {
    guidelines: [
      {
        name: '産婦人科診療ガイドライン 産科編 2023 / ACOG Practice Bulletin No. 222',
        org: '日本産科婦人科学会 / ACOG',
        grade: 'Class I（子癇予防・治療にMgSO4 / BP≥160/110で30–60分以内に降圧）',
        keyRec: '重症妊娠高血圧腎症・子癇では硫酸マグネシウム（4 g 負荷→1–2 g/hr）が発作予防・治療の絶対的第一選択。降圧はニカルジピン持続またはヒドララジン間欠静注で 140–150 / 90–100 mmHg を目指す。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=ACOG+Practice+Bulletin+222+Gestational+Hypertension+and+Preeclampsia+2020'
      },
      {
        name: '高血圧管理・治療ガイドライン（JSH）/ 褐色細胞腫・パラガングリオーマ診療GL',
        org: '日本高血圧学会 / 日本内分泌学会',
        grade: '必須原則（褐色細胞腫クリーゼはα遮断薬先行・β単独先行は絶対禁忌）',
        keyRec: '褐色細胞腫クリーゼではフェントラミン等のα遮断薬でまず血管収縮を解除し、十分なα遮断後かつ輸液並行下で初めて頻脈に対しβ遮断薬を追加する。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Lenders+2014+Pheochromocytoma+and+Paraganglioma+Endocrine+Society+Guideline+alpha+blockade'
      }
    ],
    trials: [
      {
        acronym: 'Magpie Trial',
        citation: 'Altman D, et al. Lancet. 2002;359:1877-1890',
        finding: '妊娠高血圧腎症10,141例の国際RCT。硫酸マグネシウム投与により子癇発作発症リスクを58%（RR 0.42）劇的に低下させ、母体死亡も減少傾向を示した。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Magpie+Trial+2002+Do+women+with+pre-eclampsia+benefit+from+magnesium+sulphate'
      },
      {
        acronym: 'Eclampsia Trial',
        citation: 'Eclampsia Trial Collaborative Group. Lancet. 1995;345:1455-1463',
        finding: '子癇発作の再発予防において硫酸マグネシウムはジアゼパム（RR 0.48）およびフェニトイン（RR 0.33）より圧倒的に優れていた。',
        searchUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Eclampsia+Trial+Collaborative+Group+1995+Which+anticonvulsant+for+women+with+eclampsia'
      }
    ],
    japanNote: '【日本国内・添付文書注記】ニカルジピンは妊婦に対して添付文書上「治療上の有益性が危険性を上回ると判断される場合のみ」ですが、国内産科救急およびJSHガイドラインでは調整性の高さから広く第一選択として用いられています。'
  }
};
