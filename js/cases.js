// Night Shift: Room 3 v2.0 — Hands-On Physical Exam, Peelable Hidden Clues,
// Free-Form Clinical Physiology State Machine & Living Patient Reactions!

export const NIGHT_CASES = [
  /* =========================================================================
     第一夜 · 00:40 《完美的芭蕾舞者》
     ========================================================================= */
  {
    id: 'night-1',
    nightLabel: '第一夜 · 00:40',
    title: '完美的芭蕾舞者',
    subtitle: '市歌舞团首席女舞者因“普通胃痛”被匆忙送进三号诊室，坚持要一针止痛马上离开……',
    backdrop: 'assets/scenes/opd.jpg',
    rescueBackdrop: 'assets/scenes/er.jpg',
    speakerName: '林晚晴',
    speakerRole: '市歌舞团首席芭蕾舞者 · 26岁',
    portrait: 'assets/portraits/patient_f.png',
    introBeats: [
      {
        speaker: '急诊分诊护士 · 米娅',
        portrait: 'assets/portraits/mia.png',
        emotion: 'urgent',
        text: '值班大夫，三号诊室刚进来一位女舞者，半小时前在排练厅捂着胃晕倒了。她经纪人一直在门口催，说只是低血糖，让你开一针止痛药赶紧放人！'
      },
      {
        speaker: '林晚晴（首席舞者）',
        portrait: 'assets/portraits/patient_f.png',
        emotion: 'guarded',
        text: '大夫，真的不用小题大做……明天晚上是《天鹅湖》首演，替补已经在后台虎视眈眈了。给我开点止痛药，我现在就能站起来。'
      }
    ],
    // Hands-On Physical Exam Findings (Stethoscope & Penlight directly on portrait!)
    physicalExam: {
      stethoscope: {
        audio: 'irregular',
        zoneLabel: '心前区听诊',
        findingTitle: '听诊异常：频发室性早搏！',
        findingText: '听诊器里传来明显漏跳与混乱的提前搏动（频发早搏）——她绝不是普通胃痛，心脏已经极其不稳定！',
        patientReply: '“咦……听诊器冰冰的……我刚才就觉得胸口老是突然咯噔一下……”',
        patientEmotion: 'nervous'
      },
      penlight: {
        zoneLabel: '手电筒查睑结膜',
        findingTitle: '查体异常：下眼睑结膜惨白！',
        findingText: '手电光下，她下眼睑结膜毫无血色（重度贫血貌），强烈提示体内正在隐匿失血！',
        patientReply: '“刺眼……大夫，我就是这几天没睡好脸色差点而已……”',
        patientEmotion: 'pale'
      }
    },
    ruleHints: [
      { code: '直觉 01', text: '长期空腹吞服含“布洛芬 / 阿司匹林”的止痛药，极易引发急性胃出血（典型信号：黑便、眼睑惨白、血红蛋白骤降）。' },
      { code: '直觉 02', text: '利尿/排水减肥丸会把体内血钾排空（血钾 < 2.8 随时诱发致命室颤心跳骤停！），且静脉补钾严禁推太快。' },
      { code: '动手提示', text: '可以拿起上方【🩺 听诊器 / 🔦 手电筒】亲手给病人查体，别忘了在右侧物证里亲手【撕开中文覆盖贴纸】！' }
    ],
    statements: [
      {
        id: 'n1-s1',
        text: '“我就是最近为了首演节食太狠，晚上排练低血糖犯了，才突然头晕眼黑摔倒的。”',
        pressReply: '“好吧……其实从前天晚上开始，我每次去洗手间都觉得不对劲，大便黑得像柏油一样，但我以为是喝了太多黑咖啡……”',
        pressEmotion: 'nervous',
        unlockEvidence: 'n1-ev-stool',
        unlockNotice: '已更新关键线索：患者承认出现【柏油样黑便】！'
      },
      {
        id: 'n1-s2',
        text: '“胃里确实像火烧一样绞痛，但我向你发誓，我从来不碰任何止痛药或者乱七八糟的减肥药！”',
        pressReply: '“真的没有！经纪人把我的饮食管得死死的，我连感冒药都不敢乱吃……咦，你干嘛一直盯着我手包里的白盒子看？”',
        pressEmotion: 'nervous',
        contradiction: {
          stage: 1,
          evidenceId: 'n1-ev-pills',
          requiresPeeled: true,
          unpeeledHint: '这盒海外药的中文贴纸写着“天然草本”，先点开撕掉贴纸看看背面的真实成分表！',
          cutinText: '你在隐瞒服药！',
          rebuttalDoctor: '从不碰止痛药和减肥药？撕掉这盒代购药表面贴的“天然草本”假贴纸，背面原装成分表白纸黑字写着高剂量【布洛芬止痛成分 + 强效排钾利尿剂呋塞米】！',
          npcReaction: '……唔！！那、那是我在代购群里买的……脚踝韧带疼得受不了，体重又超了 0.8 公斤，首演前我如果不吃它，明天站在聚光灯下的就不是我了……',
          npcEmotion: 'shock'
        }
      },
      {
        id: 'n1-s3',
        text: '“就算我这周偷偷吃了几粒，我现在已经不怎么痛了！让我签个拒诊单回排练厅吧，死不了人的！”',
        pressReply: '“胸口……是有一点点像小鸟乱撞一样发慌，但那是紧张的！给我开支止痛针我就走！”',
        pressEmotion: 'pale',
        contradiction: {
          stage: 2,
          evidenceId: 'n1-ev-lab',
          cutinText: '你随时会心跳骤停！',
          rebuttalDoctor: '走一步你都会倒在走廊里！看你的急诊化验单：血红蛋白已经掉到 78 g/L（急性消化道大出血），更致命的是血钾跌到了危急值 2.3 mmol/L——加上强效排钾利尿剂，你的心脏此刻就在室颤边缘！',
          npcReaction: '什么……我、我眼前怎么全黑了……胸口……喘不上气……！',
          npcEmotion: 'collapse'
        }
      }
    ],
    evidence: [
      {
        id: 'n1-ev-lab',
        tab: 'labs',
        title: '急诊血常规 + 电解质快报',
        badge: '两项危急标红',
        summary: '血红蛋白 78 g/L ↓（急性失血）｜血钾 2.3 mmol/L ↓↓（极危重低钾，随时室颤！）｜血糖 5.4（完全正常，不是低血糖！）',
        detail: '注：血糖完全正常，直接推翻“低血糖”说辞；血钾跌破 2.5 mmol/L 属于致命性高危心律失常警报。',
        unlocked: false
      },
      {
        id: 'n1-ev-pills',
        tab: 'items',
        title: '海外“极速轻体丸”（手包夹层搜出）',
        badge: '可撕开检视',
        peelable: true,
        peelBtnLabel: '🔍 撕开表面中文贴纸检查原装成分',
        concealedSummary: '药盒正面贴着一张中文贴纸：“纯天然草本排湿营养片”，看起来人畜无害，但边缘有些翘起……',
        summary: '【撕开伪装贴纸后真相大白！】原装成分表赫然印着：大剂量布洛芬（伤胃致大出血）+ 呋塞米（强效排钾利尿脱水）！包装已空了一整板！',
        detail: '空腹连服 5 天，足以同时击穿胃黏膜并把体内钾离子排空。',
        unlocked: true
      },
      {
        id: 'n1-ev-agent',
        tab: 'items',
        title: '经纪人塞来的演出行程表',
        badge: '背景物证',
        summary: '明晚 19:30 市大剧院《天鹅湖》首席首演，合同写明“赛前体重超标或临阵缺席将永久失去首席席位”。',
        detail: '这就是她宁可冒生命危险也不敢说实话的真正原因。',
        unlocked: true
      },
      {
        id: 'n1-ev-stool',
        tab: 'labs',
        title: '补充问诊：柏油样黑便（上消化道出血铁证）',
        badge: '追问解锁',
        summary: '患者亲口承认连续两晚排出漆黑发亮的柏油样大便，并非咖啡所致，而是胃内出血经胃酸氧化后的典型铁证。',
        detail: '结合空腹大剂量止痛药史，上消化道活动性出血确凿无疑。',
        unlocked: false
      }
    ],
    labOrders: [
      {
        id: 'n1-ord-blood',
        name: '🩸 急诊血常规 + 电解质 + 血糖',
        costMin: 10,
        isKey: true,
        unlocksEvidenceId: 'n1-ev-lab',
        resultSummary: '危急值回报！血红蛋白 78 g/L ↓、血钾 2.3 mmol/L ↓↓、血糖完全正常！报告已归入病历夹！'
      },
      {
        id: 'n1-ord-ecg',
        name: '💓 12导联急诊心电图',
        costMin: 10,
        isKey: false,
        resultSummary: '心电图见明显低钾 U 波与频发室早——强烈提示严重电解质紊乱（建议查电解质）！'
      },
      {
        id: 'n1-ord-ct',
        name: '🧠 急诊头颅 CT 平扫',
        costMin: 10,
        isKey: false,
        resultSummary: '头颅 CT 未见出血或梗死（低价值检查，消耗了 10 分钟黄金诊室时间）。'
      },
      {
        id: 'n1-ord-cxr',
        name: '🫁 急诊胸部正位 X 光',
        costMin: 10,
        isKey: false,
        resultSummary: '双肺野清晰、心影不大（与当前消化道/心脏症状关联极弱，消耗 10 分钟）。'
      }
    ],
    // Free-form Physiology Engine Rescue (ZERO spoiler step hints!)
    rescue: {
      title: '突发室颤 · 自由临床抢救！',
      alertBanner: '🚨 林晚晴刚起身瞬间瘫倒！监护仪拉响室颤长鸣！',
      durationSec: 55,
      miaTip: '米娅急喊：“先看监护仪波形——现在是室颤无脉！电除颤转复心律前如果血压太低可以随时胸外按压续命；千万别忘她同时缺氧、胃出血且血钾低到 2.3，补钾一定要慢推稳控流速！”',
      initialState: {
        hr: 172,
        bpSys: 62,
        bpDia: 36,
        spo2: 83,
        rhythm: 'vf',
        conscious: '意识丧失 · 无脉室颤',
        extraMetricLabel: '血钾 K+ (mmol/L)',
        extraMetricVal: 2.3,
        extraMetricUnit: '',
        extraMetricTarget: 3.3,
        extraDanger: true,
        bleedControlled: false,
        oxygenOn: false,
        iatrogenicBleed: false,
        patientQuote: '（双眼紧闭，颈动脉触不到搏动，监护仪屏幕疯狂跳动室颤乱波！）',
        patientEmotion: 'collapse'
      },
      isStabilized: (s) => s.rhythm === 'normal' && s.spo2 >= 93 && s.extraMetricVal >= 3.3 && s.bleedControlled && !s.iatrogenicBleed,
      statusReadout: (s) => {
        if (s.iatrogenicBleed) return '🩸 严重医源性呕血休克！必须立刻开通【止血扩容补钾通路】止血救命！';
        if (s.rhythm === 'vf') return '⚡ 致命室颤无脉！血压持续下跌——需要精准 200J 电除颤转复（可先做 CPR 按压保住灌注血压）！';
        if (!s.oxygenOn || s.spo2 < 92) return '💨 心律已恢复，但血氧仍偏低且患者喘促发绀！';
        if (s.extraMetricVal < 3.3 || !s.bleedControlled) return `💉 警报：血钾仍低至 ${s.extraMetricVal.toFixed(1)} mmol/L 且胃部持续隐匿渗血，随时会二次室颤！`;
        return '✓ 生命体征全部回到安全线！';
      },
      tools: [
        {
          id: 'tool-cpr',
          name: '💓 胸外按压 CPR',
          tag: '节奏微操 · 稳压续命',
          desc: '110 BPM 节拍按压，为休克/室颤患者顶起血压并争取黄金时间',
          mechanic: 'cpr',
          repeatable: true,
          onExecute: (s, score) => {
            const gain = score >= 3 ? 12 : 6;
            s.bpSys = Math.min(102, s.bpSys + gain);
            s.bpDia = Math.min(64, s.bpDia + Math.round(gain * 0.6));
            s.spo2 = Math.min(92, s.spo2 + 2);
            s.patientQuote = score >= 3
              ? '（有力的胸外按压维持住了脑部与冠脉灌注，监护仪血压回升！）'
              : '（按压节奏略散，血压勉强抬起一点，继续稳住节拍！）';
            return { bonusTime: score >= 3 ? 4 : 1, log: `💓 CPR 完成！血压抬升至 ${Math.round(s.bpSys)}/${Math.round(s.bpDia)}，争取到 +${score >= 3 ? 4 : 1}s 黄金时间！`, kind: 'ok' };
          }
        },
        {
          id: 'tool-defib',
          name: '⚡ 双向除颤电极板',
          tag: '蓄能微操 · 200J 黄金区',
          desc: '按住蓄能至 185–220J 区间精准放电，终结致命心室颤动',
          mechanic: 'defib',
          repeatable: true,
          onExecute: (s, joules) => {
            if (s.rhythm !== 'vf') {
              s.hr = Math.min(155, s.hr + 24);
              s.patientQuote = '“啊——！！”（正常心律遭电击剧烈抽搐！非室颤不可盲目除颤！）';
              s.patientEmotion = 'shock';
              return { penaltyTime: 5, log: '⚠️ 患者当前不是室颤！盲目电击诱发心动过速！', kind: 'danger' };
            }
            if (joules < 185) {
              s.patientQuote = '（胸廓微微一震，但监护仪仍是狂乱室颤波——放电能量不足！）';
              return { penaltyTime: 2, log: `⚡ 放电仅 ${joules}J（低于 185J 有效阈值），未能转复室颤！请蓄满至黄金区！`, kind: 'danger' };
            }
            if (joules > 225) {
              s.patientQuote = '（除颤仪触发过充保护自动泄放，白白损失了宝贵的 3 秒！）';
              return { penaltyTime: 3, log: `⚠️ 蓄能过高（${joules}J）触发保护重置，请精准停在 185–220J 黄金区！`, kind: 'danger' };
            }
            s.rhythm = s.extraMetricVal < 3.0 ? 'tachy' : 'normal';
            s.hr = s.extraMetricVal < 3.0 ? 114 : 88;
            s.bpSys = Math.max(s.bpSys, 86);
            s.bpDia = Math.max(s.bpDia, 52);
            s.conscious = '微弱呛咳 · 心律转复';
            s.patientEmotion = 'pale';
            s.patientQuote = '“咳……咳……我、我刚才怎么了……胸口好闷……”（心脏恢复自主跳动！）';
            return { log: `⚡ 精准 ${joules}J 电击命中！室颤彻底终止，恢复自主心律（HR ${s.hr}）！`, kind: 'ok', flash: true };
          }
        },
        {
          id: 'tool-oxygen',
          name: '💨 高流量纯氧面罩',
          tag: '气道氧合',
          desc: '高流量吸氧改善组织缺氧与呼吸困难',
          mechanic: 'instant',
          onExecute: (s) => {
            s.oxygenOn = true;
            s.spo2 = s.rhythm === 'vf' ? Math.min(90, s.spo2 + 5) : 97;
            s.patientQuote = s.rhythm === 'vf'
              ? '（已扣紧纯氧面罩，但心脏仍在室颤无法泵血，血氧仅微弱抬升！）'
              : '“呼……呼……能喘上气了……”（苍白的嘴唇逐渐恢复一丝血色！）';
            return { log: `💨 纯氧面罩已固定！SpO2 升至 ${Math.round(s.spo2)}%。`, kind: 'ok' };
          }
        },
        {
          id: 'tool-kcl-iv',
          name: '💉 静脉补钾 + 止血扩容',
          tag: '控速微操 · 严禁快推！',
          desc: '静脉缓速补钾纠正低钾，并同步抑酸止血；推太快会引发剧痛与心律失常！',
          mechanic: 'drip',
          dripTitle: '静脉补钾 & 止血泵控速推注',
          dripWarning: '⚠️ 高危警告：钾离子严禁过快静推！按住推注，将指针稳控在绿色安全流速区直至 100%！',
          repeatable: true,
          onExecute: (s, { overspeedHits }) => {
            s.extraMetricVal = Math.min(4.0, +(s.extraMetricVal + 1.2).toFixed(1));
            s.extraDanger = s.extraMetricVal < 3.3;
            s.bleedControlled = true;
            s.iatrogenicBleed = false;
            if (s.rhythm === 'tachy' && s.extraMetricVal >= 3.3) s.rhythm = 'normal';
            s.hr = s.rhythm === 'vf' ? s.hr : (overspeedHits >= 3 ? 118 : 84);
            s.bpSys = Math.min(116, Math.max(s.bpSys + 20, 108));
            s.bpDia = Math.min(72, Math.max(s.bpDia + 14, 68));
            if (s.rhythm !== 'vf') {
              s.conscious = '神志转清 · 趋于平稳';
              s.patientEmotion = 'normal';
            }
            s.patientQuote = overspeedHits >= 3
              ? '“嘶——手背血管好胀痛！好在慢慢缓过来了……”（补钾偏急引发一过性血管刺激，血钾已回升至安全线！）'
              : '“心慌的感觉……终于平复下来了……谢谢你，大夫……”（血钾平稳回升至安全区间，胃出血受控！）';
            return {
              log: `💉 静脉补钾与止血扩容完成！血钾回升至 ${s.extraMetricVal.toFixed(1)} mmol/L，血压稳至 ${Math.round(s.bpSys)}/${Math.round(s.bpDia)}！`,
              kind: 'ok'
            };
          }
        },
        {
          id: 'tool-pain',
          name: '💊 强效止痛针（非甾体类）',
          tag: '快速止痛',
          desc: '常规解热镇痛注射液，对胃肠道黏膜有明显刺激性',
          mechanic: 'instant',
          repeatable: true,
          onExecute: (s) => {
            s.iatrogenicBleed = true;
            s.bleedControlled = false;
            s.bpSys = Math.max(48, s.bpSys - 22);
            s.bpDia = Math.max(28, s.bpDia - 14);
            s.hr = Math.min(165, s.hr + 22);
            s.conscious = '剧烈干呕 · 吐血休克！';
            s.patientEmotion = 'collapse';
            s.patientQuote = '“好像没那么痛了……不、不对！胃里翻江倒海——唔呕！！”（突然吐出暗红咖啡样血沫，血压骤崩！）';
            return {
              penaltyTime: 5,
              log: '🩸 严重不良反应！非甾体止痛针撕裂溃疡面引发急性呕血休克（血压骤降）！立刻开通【静脉补钾+止血扩容】补救！',
              kind: 'danger'
            };
          }
        },
        {
          id: 'tool-diuretic',
          name: '💧 速效利尿针',
          tag: '快速脱水',
          desc: '强效促排尿脱水药，使用时会伴随大量钾离子流失',
          mechanic: 'instant',
          repeatable: true,
          onExecute: (s) => {
            s.extraMetricVal = Math.max(1.5, +(s.extraMetricVal - 0.6).toFixed(1));
            s.extraDanger = true;
            s.rhythm = 'vf';
            s.hr = 176;
            s.bpSys = Math.max(52, s.bpSys - 18);
            s.conscious = '低钾加重 · 再发室颤！';
            s.patientEmotion = 'collapse';
            s.patientQuote = '“大夫……我全身突然没力气了……心脏像要炸开……”（血钾跌穿 1.8，心电波瞬间撕裂成致命室颤！）';
            return {
              penaltyTime: 6,
              log: `⚠️ 医源性恶化！利尿针将血钾打跌至 ${s.extraMetricVal.toFixed(1)} mmol/L，再次诱发致命室颤！`,
              kind: 'danger'
            };
          }
        }
      ]
    },
    moralChoice: {
      speaker: '周明（经纪人）',
      portrait: 'assets/portraits/patient_m.png',
      prompt: '大夫，救命之恩我们一定重谢！求你一件事——今晚的急诊诊断书能不能只写「劳累性低血糖」？要是团里知道晚晴违规吃利尿瘦身药进抢救室，她十年心血全毁了……',
      options: [
        {
          id: 'truth',
          stamp: '据实入档',
          title: '如实记录【急性消化道出血 · 药物性低钾室颤】',
          desc: '拒绝造假。完整写明禁药诱因与抢救史，强行要求住院观察 72 小时，保住她真正的命。',
          truthDelta: 1,
          aftermath: '经纪人脸色铁青地摔门而去，但病床上的林晚晴却轻轻握住了病历一角，眼角滑下一滴泪：“……谢谢你。其实我早就跳不动了。”'
        },
        {
          id: 'mercy',
          stamp: '模糊签发',
          title: '仅签【急性胃炎伴电解质紊乱】，隐去违规减肥药',
          desc: '既留下住院警示，又替她保住了职业生涯的体面——但你亲手在病历上留下了第一道灰色折痕。',
          truthDelta: 0,
          aftermath: '经纪人连声道谢，林晚晴低着头没有看你的眼睛。你隐约觉得，这件事不会就这么结束。'
        }
      ]
    }
  },

  /* =========================================================================
     第二夜 · 02:15 《沉默的老建筑工》
     ========================================================================= */
  {
    id: 'night-2',
    nightLabel: '第二夜 · 02:15',
    title: '沉默的老建筑工',
    subtitle: '满手老茧的老工人嘴唇发紫、呼吸急促，怪异的是——吸上纯氧后血氧仪竟然死死卡在 82% 纹丝不动！',
    backdrop: 'assets/scenes/ward.jpg',
    rescueBackdrop: 'assets/scenes/er.jpg',
    speakerName: '陈建国',
    speakerRole: '56岁 · 建筑工地钢筋工',
    portrait: 'assets/portraits/patient_m.png',
    introBeats: [
      {
        speaker: '急诊分诊护士 · 米娅',
        portrait: 'assets/portraits/mia.png',
        emotion: 'urgent',
        text: '大夫，二号床送来一位建筑工大叔，嘴唇发紫得吓人，血氧只有 82%！可怪事来了——我给他吸了十分钟高流量纯氧，血氧仪数字一动不动！'
      },
      {
        speaker: '陈建国（老建筑工）',
        portrait: 'assets/portraits/patient_m.png',
        emotion: 'guarded',
        text: '咳……大夫，给开两副感冒药就行了。我儿子明天还要相亲看婚房，别惊动他，我就是夜班吹风冻着了……'
      }
    ],
    physicalExam: {
      stethoscope: {
        audio: 'clear_lungs',
        zoneLabel: '双肺呼吸音听诊',
        findingTitle: '反常听诊：双肺呼吸音极其清澈！',
        findingText: '没有湿啰音、没有哮鸣音、没有痰鸣——如果是重症肺炎导致血氧 82%，肺里绝不可能如此干净！问题不在肺，在血液！',
        patientReply: '“大夫，我肺里没事吧？那我是不是吃两粒感冒灵就能回工地了……”',
        patientEmotion: 'nervous'
      },
      penlight: {
        zoneLabel: '手电筒查口唇与甲床',
        findingTitle: '查体异常：深暗青紫色发绀！',
        findingText: '强光照射下，口唇、舌面与十指指甲全部呈诡异的灰蓝青紫色，皮肤冰凉湿冷。',
        patientReply: '“我刚才照镜子也吓了一跳，嘴唇黑紫黑紫的，还以为是工地夜里太冷冻的……”',
        patientEmotion: 'pale'
      }
    },
    ruleHints: [
      { code: '直觉 01', text: '如果【双肺清澈】+【吸纯氧血氧纹丝不动】+【动脉血呈巧克力褐色】，一定是血液中毒（高铁血红蛋白血症）！' },
      { code: '直觉 02', text: '工业亚硝酸钠外观酷似粗食盐，误食后唯一救命特效药是静脉慢推【亚甲蓝】；此类缺氧患者禁用强镇静药！' },
      { code: '动手提示', text: '用【🩺 听诊器】听听他的肺，再追问他晚饭吃的咸菜，看看工友送来的盐罐背面！' }
    ],
    statements: [
      {
        id: 'n2-s1',
        text: '“我身体硬朗得很，就是晚上在工地吹了冷风重感冒，肺里喘不上气，输点消炎水就能回去干活。”',
        pressReply: '“我真没发高烧……可我这手指头和嘴唇怎么越来越蓝发黑，脑袋像灌了铅一样发沉……”',
        pressEmotion: 'pale',
        contradiction: {
          stage: 1,
          evidenceId: 'n2-ev-blood',
          cutinText: '这不是感冒，是血液中毒！',
          rebuttalDoctor: '重感冒绝不会让你的动脉血变成诡异的【巧克力褐色】，更不会让双肺清澈却吸氧无效！化验单显示你的高铁血红蛋白飙到了 41%——你的红细胞已经彻底中毒失去携氧能力了！',
          npcReaction: '血、血液中毒？！不可能啊大夫，我平时滴酒不沾，就吃自己带的盒饭……',
          npcEmotion: 'shock'
        }
      },
      {
        id: 'n2-s2',
        text: '“晚饭就吃了我自己在宿舍拌的白菜咸菜配白米饭，干净得很，工地里哪会碰什么毒药！”',
        pressReply: '“对了……宿舍里盐正好用完了，我舍不得大半夜去超市买，就从工地仓库拌水泥的桶边上，借了一小勺白花花的‘粗盐’腌的白菜……”',
        pressEmotion: 'nervous',
        unlockEvidence: 'n2-ev-salt',
        unlockNotice: '已更新关键物证：工友紧急送来了那罐沾满水泥灰的【工地粗盐罐】！'
      },
      {
        id: 'n2-s3',
        text: '“那不就是工业粗盐嘛，咸味跟家里盐一模一样！我省点钱给娃凑首付，吃一口咸菜能有多大事……”',
        pressReply: '“大夫，你千万别告诉我儿子……他要是知道我连包三块钱的盐都省，心里该难受死了……”',
        pressEmotion: 'pale',
        contradiction: {
          stage: 2,
          evidenceId: 'n2-ev-salt',
          requiresPeeled: true,
          unpeeledHint: '工地罐子表面糊满干结的水泥灰看不清字，先点开刮掉水泥灰查看原罐危险标签！',
          cutinText: '那是剧毒亚硝酸钠！',
          rebuttalDoctor: '老陈，睁大眼看刮掉水泥灰后的原罐危化标签——那根本不是粗盐，是混凝土防冻剂【工业亚硝酸钠】！0.3 克就能让人严重中毒，你刚吃下一整盒腌菜，现在随时会因大脑极度缺氧昏迷丧命！',
          npcReaction: '天爷啊……我、我手脚麻了……屋顶怎么在转……娃的婚房钱还没存够……',
          npcEmotion: 'collapse'
        }
      }
    ],
    evidence: [
      {
        id: 'n2-ev-blood',
        tab: 'labs',
        title: '动脉血气 & 诡异“巧克力色”血样',
        badge: '核心异常',
        summary: '抽出的动脉血不是鲜红色，而是暗沉的【巧克力褐色】！高铁血红蛋白高达 41%（正常 <1.5%），吸纯氧后血氧仍卡死 82%！',
        detail: '吸纯氧无效 + 巧克力色血液 = 典型亚硝酸盐所致高铁血红蛋白血症。',
        unlocked: false
      },
      {
        id: 'n2-ev-lunch',
        tab: 'items',
        title: '不锈钢保温饭盒（剩半盒腌白菜）',
        badge: '随身物证',
        summary: '米饭配清拌腌白菜，一点肉星都没有。饭盒夹层压着一张存折，里面是一笔笔凑起来的“首付存款”。',
        detail: '进食时间约 1.5 小时前，刚好吻合亚硝酸盐急性中毒潜伏期。',
        unlocked: true
      },
      {
        id: 'n2-ev-salt',
        tab: 'items',
        title: '工地仓库白色结晶罐（工友急送）',
        badge: '追问解锁 · 可刮灰检视',
        peelable: true,
        peelBtnLabel: '🔍 刮掉表面凝固水泥灰查看危化标签',
        concealedSummary: '塑料罐里装着雪白晶莹的颗粒，尝起来确实发咸，但罐身被干结的灰色水泥浆盖住了标签……',
        summary: '【刮开水泥灰后触目惊心！】红色骷髅危化标签清晰印着：【工业亚硝酸钠 · 混凝土防冻剂 · 剧毒严禁食用】！',
        detail: '误当食盐腌菜，是工地最经典也最凶险的急性血液中毒。',
        unlocked: false
      }
    ],
    labOrders: [
      {
        id: 'n2-ord-abg',
        name: '🧪 动脉血气 + 高铁血红蛋白定量',
        costMin: 10,
        isKey: true,
        unlocksEvidenceId: 'n2-ev-blood',
        resultSummary: '惊人发现！抽出的动脉血呈诡异【巧克力褐色】，高铁血红蛋白高达 41%！报告已归入病历夹！'
      },
      {
        id: 'n2-ord-chestct',
        name: '🫁 急诊胸部 CT（排查重症肺炎）',
        costMin: 10,
        isKey: false,
        resultSummary: '双肺完全清澈无感染灶——如果刚才先用免费【听诊器】听过双肺，就能省下这 10 分钟！'
      },
      {
        id: 'n2-ord-flu',
        name: '🦠 流感与新冠咽拭子快检',
        costMin: 10,
        isKey: false,
        resultSummary: '全部阴性（浪费了 10 分钟黄金诊室时间）。'
      },
      {
        id: 'n2-ord-lft',
        name: '🩸 急诊肝肾功能全套',
        costMin: 10,
        isKey: false,
        resultSummary: '肝肾功能基本正常，排除急性肝肾衰竭（消耗 10 分钟）。'
      }
    ],
    rescue: {
      title: '巧克力血危象 · 实时动态解毒！',
      alertBanner: '🚨 陈建国全身青紫陷入昏迷！血氧暴跌至 76%，动脉血呈深巧克力褐色！',
      durationSec: 55,
      miaTip: '米娅提醒：“他现在不是缺氧气，是血液里的血红蛋白中毒带不了氧！先通静脉通路，再用能把巧克力色血液还原成鲜红的特效解毒药（注意慢推控速），最后补维C和氧疗巩固！”',
      initialState: {
        hr: 138,
        bpSys: 86,
        bpDia: 52,
        spo2: 76,
        rhythm: 'tachy',
        conscious: '浅昏迷 · 唇色深紫',
        extraMetricLabel: '高铁血红蛋白 (%)',
        extraMetricVal: 41,
        extraMetricUnit: '%',
        extraDanger: true,
        ivOpen: false,
        vitcDone: false,
        respDepression: false,
        bloodHex: '#4b2a22', // Deep chocolate brown blood!
        patientQuote: '（嘴唇发黑青紫，大口喘气却怎么也吸不进氧，右手无力垂在床沿……）',
        patientEmotion: 'collapse'
      },
      isStabilized: (s) => s.extraMetricVal <= 10 && s.spo2 >= 94 && !s.respDepression && s.vitcDone,
      statusReadout: (s) => {
        if (s.respDepression) return '🚨 镇静剂引发严重呼吸抑制！呼吸仅 6 次/分，立刻给予【大剂量维C + 高流量辅助通气】抢救呼吸！';
        if (!s.ivOpen) return '💉 患者外周血管塌陷，需先打通静脉通路才能推注特效解毒药！';
        if (s.extraMetricVal > 10) return `🧪 动脉血仍呈深褐色（高铁血红蛋白 ${Math.round(s.extraMetricVal)}%），必须还原中毒的血红蛋白！`;
        if (!s.vitcDone) return '🍊 中毒血液已明显转红！继续巩固还原治疗与氧疗彻底清毒！';
        return '✓ 血色彻底转红，生命体征平稳！';
      },
      tools: [
        {
          id: 'tool-iv-saline',
          name: '💉 快速静脉给药通道',
          tag: '基础循环与给药通道',
          desc: '扩容稳压，为静脉解毒药物打通生命血管通路',
          mechanic: 'instant',
          onExecute: (s) => {
            s.ivOpen = true;
            s.bpSys = Math.min(104, s.bpSys + 10);
            s.bpDia = Math.min(64, s.bpDia + 6);
            s.patientQuote = '（留置针顺利穿刺回血——针筒里抽出的回血竟是吓人的深巧克力褐色！）';
            return { log: '💉 双管静脉通道建立完毕！现在可以推注静脉解毒药！', kind: 'ok' };
          }
        },
        {
          id: 'tool-methylene',
          name: '💎 亚甲蓝（美蓝解毒针）',
          tag: '控速微操 · 特效还原解毒',
          desc: '静脉缓推 5 分钟将巧克力色中毒血红蛋白还原为正常鲜红血红蛋白',
          mechanic: 'drip',
          dripTitle: '亚甲蓝静脉慢推控速',
          dripWarning: '⚠️ 亚甲蓝需缓慢静脉推注！按住推注并稳控流速指针在绿色区，观察血样管实时变色！',
          repeatable: true,
          onExecute: (s, { overspeedHits }) => {
            if (!s.ivOpen) {
              s.patientQuote = '（尚未开通静脉通道，无法推注静脉解毒针！）';
              return { penaltyTime: 2, log: '⚠️ 请先建立【快速静脉给药通道】再静脉推注亚甲蓝！', kind: 'danger' };
            }
            s.extraMetricVal = Math.max(4, s.extraMetricVal - 34);
            s.extraDanger = s.extraMetricVal > 10;
            s.bloodHex = '#c92a2a'; // Transforms visibly from chocolate brown to bright arterial red!
            s.spo2 = Math.min(95, s.spo2 + 17);
            s.hr = overspeedHits >= 3 ? 114 : 98;
            s.rhythm = 'normal';
            s.conscious = '唇色转红 · 意识复苏';
            s.patientEmotion = 'pale';
            s.patientQuote = overspeedHits >= 3
              ? '“胸口有点发烫恶心……不过、不过喘上气了！”（推速偏快引起轻微胸闷，但巧克力血已成功还原转红！）'
              : '“呼……眼前不黑了……大夫，我又能看见灯了……”（抽血样肉眼可见从巧克力褐色变回鲜红！）';
            return { log: `💎 奇迹逆转！高铁血红蛋白降至 ${Math.round(s.extraMetricVal)}%，血氧飙升至 ${Math.round(s.spo2)}%！`, kind: 'ok', flash: true };
          }
        },
        {
          id: 'tool-vitc-o2',
          name: '🍊 维C辅助还原 + 辅助通气',
          tag: '巩固解毒 · 抢救呼吸',
          desc: '高流量氧疗/辅助通气配合大剂量维生素C，巩固解毒并纠治呼吸抑制',
          mechanic: 'instant',
          repeatable: true,
          onExecute: (s) => {
            if (s.respDepression) {
              s.respDepression = false;
              s.spo2 = Math.min(96, s.spo2 + 12);
              s.patientQuote = '“呼哈——！”（辅助通气拉回自主呼吸，老陈猛吸一口气脱离窒息险境！）';
              return { log: '🫁 紧急辅助通气成功逆转了镇静剂导致的呼吸抑制！', kind: 'ok' };
            }
            if (s.extraMetricVal > 15) {
              s.spo2 = Math.min(79, s.spo2 + 1);
              s.patientQuote = '（面罩氧流拉满，但老陈嘴唇依旧发黑，血氧仪死死卡在 78% 纹丝不动——单纯吸氧救不了中毒的血红蛋白！）';
              return { log: '🔎 临床观察：纯氧拉满但血氧纹丝不动！必须先用特效药还原中毒的血红蛋白！', kind: 'info' };
            }
            s.vitcDone = true;
            s.spo2 = 98;
            s.hr = 82;
            s.bpSys = 118;
            s.bpDia = 74;
            s.conscious = '清醒平稳';
            s.patientEmotion = 'normal';
            s.patientQuote = '“大夫，我心里亮堂多了……谢谢你救我这条老命……”';
            return { log: '🍊 大剂量维C联合氧疗起效！SpO2 稳至 98%，紫绀彻底消退！', kind: 'ok' };
          }
        },
        {
          id: 'tool-antibiotic',
          name: '💊 广谱肺炎抗生素',
          tag: '肺部抗感染',
          desc: '针对重症细菌性肺炎的静脉广谱抗感染方案',
          mechanic: 'instant',
          repeatable: true,
          onExecute: (s) => {
            s.spo2 = Math.max(68, s.spo2 - 2);
            s.patientQuote = '（吊瓶滴入静脉，老陈的呼吸却更费劲了——“大夫……不管用啊，头越来越沉……”）';
            return { penaltyTime: 4, log: '⚠️ 抗生素对血液中毒毫无效果！白白消耗了 4 秒黄金时间！', kind: 'danger' };
          }
        },
        {
          id: 'tool-sedative',
          name: '💤 强效镇静安定针',
          tag: '镇静安神',
          desc: '快速镇静焦虑躁动，但会轻中度抑制自主呼吸',
          mechanic: 'instant',
          repeatable: true,
          onExecute: (s) => {
            s.respDepression = true;
            s.spo2 = Math.max(62, s.spo2 - 12);
            s.conscious = '呼吸抑制 · 仅 6 次/分！';
            s.patientEmotion = 'collapse';
            s.patientQuote = '“好困……喘不动了……”（呼吸骤然变浅变慢，血氧直坠至 64%！立刻用辅助通气救命！）';
            return { penaltyTime: 5, log: '🚨 严重医源性并发症！镇静剂抑制呼吸中枢引发致命低氧！快用【维C + 辅助通气】拉回呼吸！', kind: 'danger' };
          }
        }
      ]
    },
    moralChoice: {
      speaker: '陈建国（虚弱拉住你的白大褂）',
      portrait: 'assets/portraits/patient_m.png',
      prompt: '大夫……我求你件事。工地包工头刚才塞话了，如果医院把“工地违规乱放亚硝酸钠”上报安监局，整个工地停工，我这个月八千块工钱也就没着落了……能不能算我自己在外面吃坏肚子？',
      options: [
        {
          id: 'truth',
          stamp: '依法上报',
          title: '立刻上报【工地危化品违规存放与集体中毒风险】',
          desc: '不报，明天就会有下一个工友把防冻剂当盐吃下丢命！同时你帮老陈联系了医院社工法律援助追讨工伤赔偿。',
          truthDelta: 1,
          aftermath: '第二天一早，急诊科收到通报：安监部门连夜查封了工地那桶无标识亚硝酸钠，救下了同宿舍另外七名工友。老陈的儿子红着眼给你深深鞠了一躬。'
        },
        {
          id: 'mercy',
          stamp: '私下结案',
          title: '按【偶发食源性亚硝酸盐中毒】低调处理',
          desc: '保住了老陈下周就能结到手的工钱，只私下警告包工头立刻销毁毒盐。',
          truthDelta: 0,
          aftermath: '老陈含泪道谢，包工头连夜把毒罐藏了起来。你看着窗外暴雨，心里沉甸甸的——如果工地上还有第二桶呢？'
        }
      ]
    }
  },

  /* =========================================================================
     第三夜 · 04:10 《白色巨塔的裂缝》
     ========================================================================= */
  {
    id: 'night-3',
    nightLabel: '最终夜 · 04:10',
    title: '白色巨塔的裂缝',
    subtitle: '黎明前最暗的暴雨夜，权威外科主任亲手递来一份“完美手术单”，强令你立刻把昏迷的VIP患者推上手术台……',
    backdrop: 'assets/scenes/er.jpg',
    rescueBackdrop: 'assets/scenes/er.jpg',
    speakerName: '林致远主任',
    speakerRole: '神经外科权威主任 · 你的顶头上司',
    portrait: 'assets/portraits/dean.png',
    introBeats: [
      {
        speaker: '急诊分诊护士 · 米娅',
        portrait: 'assets/portraits/mia.png',
        emotion: 'urgent',
        text: '大夫，不对劲……刚送进来的市医院荣誉理事长摔伤头部昏迷，林主任亲自冲进抢救室，根本没让我们重查血和重拍片，直接签了急诊开颅单，催着 3 分钟内推去手术室！'
      },
      {
        speaker: '林致远主任（权威上司）',
        portrait: 'assets/portraits/dean.png',
        emotion: 'guarded',
        text: '规培生，把转运单签了吧。这位老领导十年前做过心脏瓣膜置换，一直由我私人随访。头颅 CT 和术前评估我都看过了，立刻推 4F 手术室开颅减压——耽误一分钟你担不起这个责！'
      }
    ],
    physicalExam: {
      stethoscope: {
        audio: 'brady',
        zoneLabel: '患者心音听诊',
        findingTitle: '听诊异常：深沉缓慢心跳（45次/分）+ 金属瓣膜咔嗒声！',
        findingText: '清晰的机械心脏瓣膜金属闭合音（证实必须终生服抗凝药！）且伴随极度缓慢沉重的心率（45次/分，高压慢脉 = 脑疝先兆库欣反射！）。',
        patientReply: '林主任眉头猛地一跳：“听什么听！心脏机械瓣膜十年前换的，我比你清楚！”',
        patientEmotion: 'nervous'
      },
      penlight: {
        zoneLabel: '手电筒查患者瞳孔',
        findingTitle: '极危查体：左侧瞳孔散大 5mm 对光无反射！',
        findingText: '右侧瞳孔 2.5mm 正常，左侧瞳孔已散大至 5mm 且固定不动——脑内出血压迫动眼神经，脑疝一触即发！',
        patientReply: '林主任声音发紧：“瞳孔都散大了还磨蹭什么？！赶紧推去开颅！”',
        patientEmotion: 'pale'
      }
    },
    ruleHints: [
      { code: '直觉 01', text: '机械心脏瓣膜患者终生服用【华法林】抗凝。一旦 INR > 3.5 直接开颅必然术中大出血身亡，必须先紧急逆转抗凝！' },
      { code: '直觉 02', text: '核对任何影像报告时，务必揭开遮挡物核实【拍摄日期时间戳】！' },
      { code: '终极对决', text: '用【🩺 听诊器 / 🔦 手电筒】查实床旁体征，撕开 CT 胶片角落的黄色便利贴，当面戳穿权威主任！' }
    ],
    statements: [
      {
        id: 'n3-s1',
        text: '“老先生就是摔跤撞出了一点常规硬膜下血肿，十分钟前刚拍的最新头颅 CT 清清楚楚，完全在可控范围！”',
        pressReply: '“你在质疑我的判断？那张 CT 胶片就夹在病历第一页，时间清清楚楚写着今晚，赶紧签字推床！”',
        pressEmotion: 'nervous',
        contradiction: {
          stage: 1,
          evidenceId: 'n3-ev-ct',
          requiresPeeled: true,
          unpeeledHint: '这张头颅 CT 胶片右下角粘着一张黄色便利贴，先点开撕掉便利贴核对拍摄日期！',
          cutinText: '这张 CT 是三年前的旧片！',
          rebuttalDoctor: '主任，请看撕掉便利贴后的原始拍摄时间戳——【2023-05-14】！这根本不是今晚拍的新 CT，是三年前的旧档案！而患者左侧瞳孔已经散大至 5mm，颅内出血比你说的凶险十倍！',
          npcReaction: '……哼！系统把旧片误打印出来而已！可瞳孔散大不更说明必须一秒不差立刻推去开颅减压吗？！别拦着我！',
          npcEmotion: 'shock'
        }
      },
      {
        id: 'n3-s2',
        text: '“就算立刻重拍片也来不及了！他凝血功能我上个月复查过完全正常，现在直接上手术台开颅是最稳妥的决定！”',
        pressReply: '“他十年前换过瓣膜没错，但上个月我早就让他停掉抗凝药了！不信你问谁去——等等，米娅你手里拿的什么纸？！”',
        pressEmotion: 'nervous',
        unlockEvidence: 'n3-ev-inr',
        unlockNotice: '米娅刚从检验科冲回来：拿到【急诊凝血 INR 危急值 + 撕缺一角的华法林药袋】！'
      },
      {
        id: 'n3-s3',
        text: '“别胡闹了年轻人！我是神经外科主任，出了事我全权负责——把推床推走，现在就进手术室！”',
        pressReply: '“你要是在这里当众阻拦主任抢救荣誉理事长，明天你的规培资格就到此为止！”',
        pressEmotion: 'pale',
        contradiction: {
          stage: 2,
          evidenceId: 'n3-ev-inr',
          cutinText: 'INR 4.8！现在开颅必死无疑！',
          rebuttalDoctor: '不能推手术室！！米娅刚冲回来的急诊凝血快报白纸黑字写着：【INR 4.8（超危急抗凝过量）】！患者外套里还有你上周亲手开的加量华法林处方！你怕院方追责你调药过量引发脑出血，才想借急诊开颅掩盖真相——可此刻一刀切下去，他会直接在手术台上流干最后一滴血！',
          npcReaction: '……！……完了……监控屏幕在报警——血压冲到 198，心率掉到 44，脑疝要发作了！！',
          npcEmotion: 'collapse'
        }
      }
    ],
    evidence: [
      {
        id: 'n3-ev-ct',
        tab: 'labs',
        title: '头颅 CT 胶片与查体记录',
        badge: '可撕开便利贴核对',
        peelable: true,
        peelBtnLabel: '🔍 撕掉右下角黄色便利贴核对拍摄时间',
        concealedSummary: '主任附上的头颅 CT 显示颅内完全正常无出血，但右下角打印日期的地方正好粘着一张写着“急诊加急”的黄色便利贴……',
        summary: '【撕开便利贴真相曝光！】原始胶片日期赫然印着：【2023-05-14】（三年前的旧片！）；而今晚床旁查体左侧瞳孔已散大 5mm！',
        detail: '绝不能拿三年前的正常旧片当今晚的术前依据！',
        unlocked: true
      },
      {
        id: 'n3-ev-consent',
        tab: 'items',
        title: '主任预先签好的“急诊开颅转运单”',
        badge: '可疑文书',
        summary: '不仅跳过了急诊凝血检查，还刻意在既往用药史一栏划掉了“心脏瓣膜术后抗凝史”。',
        detail: '一个经验老道的外科权威，为什么会犯这么反常的低级“疏漏”？',
        unlocked: true
      },
      {
        id: 'n3-ev-inr',
        tab: 'labs',
        title: '急诊凝血快报 & 残缺华法林药袋',
        badge: '危急值 · 一剑封喉',
        summary: '凝血酶原国际标准化比值 INR = 4.8 ↑↑↑（正常 1.0，术前安全线 <1.5！）；患者衣袋搜出上周主任亲签的华法林加量处方。',
        detail: 'INR 4.8 强行开颅死亡率极高，必须先紧急静脉逆转抗凝（PCC + 维K）并降颅压，才能安全上台！',
        unlocked: false
      }
    ],
    labOrders: [
      {
        id: 'n3-ord-inr',
        name: '🩸 急诊凝血全套（INR / PT / APTT）',
        costMin: 10,
        isKey: true,
        unlocksEvidenceId: 'n3-ev-inr',
        resultSummary: '极危警报！INR 飙至 4.8 ↑↑↑，米娅同时从患者衣袋翻出主任亲签的华法林加量处方！'
      },
      {
        id: 'n3-ord-trop',
        name: '💓 急诊心肌酶谱 + 肌钙蛋白',
        costMin: 10,
        isKey: false,
        resultSummary: '心肌酶完全正常，非急性心梗（消耗 10 分钟）。'
      },
      {
        id: 'n3-ord-urine',
        name: '💧 急诊尿常规 + 尿糖',
        costMin: 10,
        isKey: false,
        resultSummary: '尿常规无明显异常（消耗 10 分钟）。'
      }
    ],
    rescue: {
      title: '脑疝倒计时 · 自由决断逆转！',
      alertBanner: '🚨 血压狂飙 198/112、心率骤降 44（典型库欣脑疝警报）！',
      durationSec: 58,
      miaTip: '米娅紧张汇报：“患者现在既是【华法林过量 INR 4.8 疯狂渗血】，又是【颅内高压脑疝心率掉到 44】！在推进手术室前必须同时逆转凝血、强效脱水降颅压，并保护气道通气！”',
      initialState: {
        hr: 44,
        bpSys: 198,
        bpDia: 112,
        spo2: 88,
        rhythm: 'brady',
        conscious: '深度昏迷 · 左瞳散大 5mm',
        extraMetricLabel: '凝血 INR (安全线 <1.5)',
        extraMetricVal: 4.8,
        extraMetricUnit: '',
        extraDanger: true,
        icpControlled: false,
        airwaySafe: false,
        patientQuote: '（林主任僵在床边手心冒汗；监护仪沉重缓慢地敲击 44 次/分，患者左侧瞳孔散大固定！）',
        patientEmotion: 'collapse'
      },
      isStabilized: (s) => s.extraMetricVal <= 1.5 && s.icpControlled && s.airwaySafe && s.spo2 >= 94,
      statusReadout: (s) => {
        if (s.extraMetricVal > 1.5) return `🩸 危急！凝血 INR 高达 ${s.extraMetricVal.toFixed(1)}，颅内仍在持续渗血（此刻切开颅骨必大出血）！`;
        if (!s.icpControlled) return '🧠 凝血已逆转，但高压慢脉（库欣脑疝）仍在压迫脑干，必须立刻强效降颅压！';
        if (!s.airwaySafe) return '🫁 颅压回落、瞳孔开始回缩！请完成抬高床头与护脑气道通气衔接手术室！';
        return '✓ 全部术前高危指标逆转，具备安全开颅条件！';
      },
      tools: [
        {
          id: 'tool-pcc',
          name: '🧪 凝血酶原复合物 + 维K',
          tag: '控速微操 · 逆转华法林',
          desc: '静脉缓推中和华法林抗凝过量，迅速将 INR 拉回术前安全线以下',
          mechanic: 'drip',
          dripTitle: 'PCC + 维生素K 精准静推',
          dripWarning: '⚠️ 按住推注并将流速指针保持在绿色区，避免过快引起过敏或血栓风险！',
          repeatable: true,
          onExecute: (s) => {
            s.extraMetricVal = Math.max(1.2, +(s.extraMetricVal - 3.5).toFixed(1));
            s.extraDanger = s.extraMetricVal > 1.5;
            s.patientQuote = '（床旁凝血快检数字断崖回落！米娅高喊：“INR 降到 1.3 了，止血防线重建成功！”）';
            return { log: `🧪 凝血酶原复合物生效！INR 从高危迅速逆转至 ${s.extraMetricVal.toFixed(1)}！`, kind: 'ok', flash: true };
          }
        },
        {
          id: 'tool-mannitol',
          name: '💧 20% 甘露醇快速脱水',
          tag: '控速微操 · 抢救脑疝',
          desc: '高渗脱水迅速降低致命颅内压，逆转库欣反射与瞳孔散大',
          mechanic: 'drip',
          dripTitle: '20% 甘露醇快速静脉滴注',
          dripWarning: '⚠️ 甘露醇需保持稳定快速滴注在绿色区，观察血压与心率变化！',
          repeatable: true,
          onExecute: (s) => {
            s.icpControlled = true;
            s.hr = 74;
            s.bpSys = 144;
            s.bpDia = 84;
            s.rhythm = 'normal';
            s.conscious = '瞳孔回缩 3mm · 脑疝解除';
            s.patientEmotion = 'pale';
            s.patientQuote = '（手电一照，散大的左侧瞳孔肉眼可见回缩至 3mm！林主任长长吐出一口气：“脑疝稳住了……”）';
            return { log: '💧 甘露醇强效降颅压起效！心率回升至 74，血压回落至 144/84，库欣脑疝解除！', kind: 'ok' };
          }
        },
        {
          id: 'tool-airway',
          name: '🫁 抬高床头 30° + 护脑通气',
          tag: '气道保护 · 脑灌注',
          desc: '抬高床头促进颅内静脉回流，保持 98% 高流量护脑氧合',
          mechanic: 'instant',
          onExecute: (s) => {
            s.airwaySafe = true;
            s.spo2 = 98;
            s.patientQuote = '（气道通畅、血氧稳居 98%，手术室电梯绿灯亮起，一切准备就绪！）';
            return { log: '🫁 抬高床头 30° 与护脑通气到位！SpO2 98%！', kind: 'ok' };
          }
        },
        {
          id: 'tool-push-or',
          name: '🔪 立即推床直接开颅',
          tag: '急诊手术通道',
          desc: '跳过术前凝血逆转，直接送入 4F 手术室行开颅清创',
          mechanic: 'instant',
          repeatable: true,
          onExecute: (s) => {
            if (s.extraMetricVal > 1.5) {
              s.patientQuote = '米娅死死拉住推床护栏：“大夫不行！INR 还是 ' + s.extraMetricVal.toFixed(1) + '，现在划刀他会在手术台上直接流干血的！”';
              return { penaltyTime: 5, log: '🚨 致命医疗事故险被触发！INR 未逆转前绝不能强行开颅！', kind: 'danger' };
            }
            s.patientQuote = '“凝血刚稳住，但脑疝还没降压/气道还没保护好，稳住体征再推床！”';
            return { penaltyTime: 3, log: '⚠️ 需先完成降颅压与护脑通气后再安全转运手术室！', kind: 'danger' };
          }
        },
        {
          id: 'tool-heparin',
          name: '🩸 静脉肝素抗凝',
          tag: '预防血栓',
          desc: '强效静脉抗凝剂，用于预防机械心脏瓣膜形成血栓',
          mechanic: 'instant',
          repeatable: true,
          onExecute: (s) => {
            s.extraMetricVal = +(s.extraMetricVal + 1.8).toFixed(1);
            s.extraDanger = true;
            s.bpSys = Math.min(224, s.bpSys + 18);
            s.hr = Math.max(36, s.hr - 6);
            s.patientQuote = '（监护仪血压冲破 215！颅内出血火上浇油——脑出血患者绝对禁忌再次抗凝！）';
            return { penaltyTime: 6, log: `🚨 灾难性用药错误！肝素让 INR 暴涨至 ${s.extraMetricVal.toFixed(1)}，必须立刻加大逆转抢救！`, kind: 'danger' };
          }
        }
      ]
    },
    moralChoice: {
      speaker: '林致远主任（摘下眼镜，声音低沉沙哑）',
      portrait: 'assets/portraits/dean.png',
      prompt: '……你救了老先生一命，也看穿了我这辈子唯一一次想掩盖的过失。天亮后，院伦理委员会就会来调取今晚三号诊室的全部记录。年轻人，你打算把那张旧 CT 和加量处方一起交上去，还是只留下一份“抢救成功”的漂亮报告？',
      options: [
        {
          id: 'truth',
          stamp: '移交伦理会',
          title: '将完整真相与原始证据全部呈交医疗伦理委员会',
          desc: '哪怕得罪整座白色巨塔的既得利益者，也要把安全漏洞彻底暴露在阳光下。',
          truthDelta: 1,
          aftermath: '黎明第一缕微光照进三号诊室的雨窗。林主任沉默良久，把主任胸牌轻轻放在了你的病历夹上：“……你比三十年前的我，更有资格穿这身白大褂。”'
        },
        {
          id: 'mercy',
          stamp: '科内封存',
          title: '以“主任及时配合纠偏”为由将事故报告留在科内封存',
          desc: '换取主任当场承诺永久退出一线处方权、并全力扶持你接管急诊质控改革。',
          truthDelta: 0,
          aftermath: '你拿到了撬动这座医院的权力钥匙，但也清楚地知道——从今夜起，你成为了白色巨塔里新的守密人。'
        }
      ]
    }
  }
];

export function buildDeskEcho(prevNightId, state) {
  const choice = state.choices?.[prevNightId] || 'truth';
  const rec = state.nightRecords?.[prevNightId] || { rank: 'A', mistakes: 0 };

  if (prevNightId === 'night-1') {
    const letter = choice === 'truth'
      ? {
          sender: '林晚晴 · 住院部 306 床手写便条',
          stamp: '留在三号诊室桌面',
          text: '“大夫，昨晚醒来看到你如实写下的诊断书，我哭了很久，却第一次觉得胸口松快了。团长今天批准了我休养三个月，还把那盒违规代购药交给了药监局。桌上放了两颗润喉糖，夜班辛苦了。”'
        }
      : {
          sender: '急诊科晨间传阅简报 · 医务处',
          stamp: '匿名内部流转',
          text: '“昨日市歌舞团首席演出途中险些再次晕厥。经纪人对外称仅是‘三号诊室诊断的普通低血糖’——护士米娅今早看你的眼神有些复杂，欲言又止。”'
        };
    const qc = rec.mistakes === 0
      ? `急诊质控评定：【${rec.rank} 级临床敏锐度】昨夜室颤除颤与低钾补液零失误，全科晨会通报表扬！`
      : `急诊质控复盘：【${rec.rank} 级】昨夜抢救过程出现 ${rec.mistakes} 次高危操作失误/医源性波动，幸亏及时补救挽回生命——今晚务必更加冷静！`;
    return { heading: '第二夜接班前 · 昨晚的回响', letter, qc };
  }

  if (prevNightId === 'night-2') {
    const letter = choice === 'truth'
      ? {
          sender: '陈建国之子 · 工地社工转交感谢信',
          stamp: '安监局连夜查封通报',
          text: '“大夫，安监局凌晨三点封了工地仓库那桶没贴标签的亚硝酸钠——就在我爸中毒后两小时，同宿舍还有七个工友正准备拿它煮面！是你坚持上报，一口气救了八个家庭。工地赔款社工也帮我们追回来了！”'
        }
      : {
          sender: '120 急救调度夜班突发通报',
          stamp: '紧急预警',
          text: '“凌晨 03:30，城南同一建筑工地又有两名工人出现口唇发紫、巧克力色血液送往市二院抢救……米娅低声说：‘要是昨晚把那桶毒盐报上去就好了……’”'
        };
    const qc = rec.mistakes === 0
      ? `急诊质控评定：【${rec.rank} 级临床敏锐度】精准识别假性低氧与巧克力色血样，教科书级亚甲蓝解毒！`
      : `急诊质控复盘：【${rec.rank} 级】昨夜抢救出现 ${rec.mistakes} 次用药失误，提醒注意中毒缺氧患者切忌盲目镇静或拖延特效解毒！`;
    return { heading: '最终夜接班前 · 昨晚的回响', letter, qc };
  }

  return null;
}

export function evaluateEnding(state) {
  const truthScore = state.truthScore || 0;
  const perfectRescues = state.perfectRescues || 0;

  if (truthScore === 3 && perfectRescues >= 2) {
    return {
      code: 'ENDING A · TRUE ENDING',
      title: '《暗夜执灯人》',
      quote: '“当所有人都劝你闭上眼睛签字时，唯有你的目光穿透了病历纸背面的阴影。”',
      body: '三个暴雨夜后，三号诊室的灯光成了整座城市最令人安心的坐标。你拒绝了经纪人的封口、顶住了工地的施压，甚至直面了白色巨塔顶端的裂缝。你的名字没有出现在公关头条里，却刻在了每一个被你从鬼门关拉回来的普通人心里。',
      accent: '#f4c762'
    };
  }
  if (truthScore >= 2) {
    return {
      code: 'ENDING B · THE BLADE',
      title: '《孤勇之刃》',
      quote: '“医学从来不是非黑即白的考卷，而是刀尖上一次次艰难的平衡。”',
      body: '你在关键时刻守住了医者的底线，也曾为人性的脆弱留过一丝余地。天亮时分，急诊走廊重新响起匆忙的脚步声——你知道，今晚过后，你已经从一名青涩的值班医生，真正长成了能扛住生死的临床主心骨。',
      accent: '#7ee8fa'
    };
  }
  return {
    code: 'ENDING C · WHITE TOWER',
    title: '《白色巨塔的回响》',
    quote: '“你救活了所有人，却把所有的秘密都锁进了抽屉最深处。”',
    body: '院长与主任对你的“顾全大局”赞不绝口，升职调令在清晨就送到了桌前。可每当雨滴敲打三号诊室玻璃时，你总会想起那三张被你亲手盖下“体面印章”的病历——下一次暗流涌动时，你还会做出同样的选择吗？',
    accent: '#ff8a80'
  };
}
