import { SOLAR_CYCLE_ORDER, SolarCycle } from "./ThemeEngine";

const NIGHT_CYCLE: SolarCycle = SOLAR_CYCLE_ORDER[2] ?? "amber";

export type InteractionType = "none" | "hold_pain" | "thumper";

export interface StoryChoice {
  label: string;
  sublabel?: string;
  nextChapterId: string;
  humanityDelta?: number;
  messiahDelta?: number;
}

export interface StoryChapter {
  id: string;
  act: string;
  title: string;
  cycle: SolarCycle;
  narrative: string[];
  interaction?: {
    type: InteractionType;
    prompt: string;
    durationMs?: number;
    targetCount?: number;
    successText: string;
  };
  choices?: StoryChoice[];
  isEnding?: boolean;
}

export const STORY_CHAPTERS: Record<string, StoryChapter> = {
  // ==========================================
  // 第一幕：《沙丘》— 流亡與覺醒
  // ==========================================
  act1_gom_jabbar: {
    id: "act1_gom_jabbar",
    act: "ACT I · 01 // CALADAN",
    title: "戈姆賈巴試煉",
    cycle: "amber",
    narrative: [
      "「把手放進盒子裡。」姊妹會聖母的聲音低沉而冰冷，淬毒的戈姆賈巴毒針就抵在你的頸側。",
      "灼燒感瞬間吞噬你的神經。恐懼是思維的殺手。若你抽手，便如野獸般死去。",
    ],
    interaction: {
      type: "hold_pain",
      prompt: "長按螢幕中央忍受劇痛",
      durationMs: 3000,
      successText: "你熬過了痛苦之盒。你是人類，而非野獸。",
    },
    choices: [
      {
        label: "「我會直面我的命運。」",
        sublabel: "接受預知夢境的召喚",
        nextChapterId: "act1_arrakeen",
        messiahDelta: 1,
      },
      {
        label: "「這一切只是權力的擺佈。」",
        sublabel: "抗拒姊妹會的千年劇本",
        nextChapterId: "act1_arrakeen",
        humanityDelta: 1,
      },
    ],
  },

  act1_arrakeen: {
    id: "act1_arrakeen",
    act: "ACT I · 02 // ARRAKEEN",
    title: "降臨厄拉奇恩",
    cycle: "amber",
    narrative: [
      "亞崔迪家族接管了全宇宙最致命的沙漠星球。熱風夾雜著肉桂般的香料氣息撲面而來。",
      "街頭的弗瑞曼人低聲呼喚著「利桑·阿爾·蓋布」，而你隱約察覺，這場封賞是皇帝設下的致命陷阱。",
    ],
    choices: [
      {
        label: "深入研究弗瑞曼人的文化與預言",
        sublabel: "理解沙漠之民，尋找真正的盟友",
        nextChapterId: "act1_harvester",
        humanityDelta: 1,
      },
      {
        label: "徹查哈肯能留下的內鬼與防禦漏洞",
        sublabel: "以繼承人的鐵腕鞏固權力",
        nextChapterId: "act1_harvester",
        messiahDelta: 1,
      },
    ],
  },

  act1_harvester: {
    id: "act1_harvester",
    act: "ACT I · 03 // DEEP DESERT",
    title: "香料採礦機危機",
    cycle: "amber",
    narrative: [
      "視察沙漠時，一頭長達數百公尺的巨型沙蟲正朝故障的採礦機逼近。空氣中瀰漫著高濃度香料，讓你的意識出現短暫的預知幻象。",
      "父親決定放棄昂貴的香料，全力搶救工人。撲翼機已超載，沙塵暴正在逼近。",
    ],
    choices: [
      {
        label: "衝入沙暴，親自拉起最後一名工人",
        sublabel: "「在亞崔迪家族，人命重於香料。」",
        nextChapterId: "act1_fall",
        humanityDelta: 2,
      },
      {
        label: "冷靜指揮撤離，並記下沙蟲的行動規律",
        sublabel: "將這場災難化為未來的戰略籌碼",
        nextChapterId: "act1_fall",
        messiahDelta: 1,
      },
    ],
  },

  act1_fall: {
    id: "act1_fall",
    act: "ACT I · 04 // NIGHT OF FIRE",
    title: "亞崔迪的覆滅",
    cycle: "eclipse",
    narrative: [
      "深夜，防禦護盾被叛徒關閉。哈肯能與皇帝的薩督卡軍團聯手血洗了厄拉奇恩。",
      "父親死了，鄧肯·艾達荷為了掩護你戰死。你與母親逃入無邊無際的深邃沙漠，身後只剩燃燒的宮殿。",
    ],
    choices: [
      {
        label: "向燃燒的夜空起誓，必讓皇帝血債血償",
        sublabel: "點燃復仇與奪權的野火",
        nextChapterId: "act1_jamis",
        messiahDelta: 2,
      },
      {
        label: "握緊母親的手，發誓活下去並守護彼此",
        sublabel: "在絕望中守住最後的溫柔",
        nextChapterId: "act1_jamis",
        humanityDelta: 2,
      },
    ],
  },

  act1_jamis: {
    id: "act1_jamis",
    act: "ACT I · 05 // SIETCH",
    title: "決鬥賈米斯",
    cycle: NIGHT_CYCLE,
    narrative: [
      "你在沙漠中遇見了史帝加與夢境中的女孩——契妮。但弗瑞曼戰士賈米斯不信任外來者，向你提出至死方休的「阿姆塔爾決鬥」。",
      "手中緊握著沙蟲牙打造的晶牙匕，這將是你第一次親手奪走他人的性命。",
    ],
    choices: [
      {
        label: "多次手下留情，試圖勸他投降",
        sublabel: "「我不想殺你。」",
        nextChapterId: "act2_desert_life",
        humanityDelta: 2,
      },
      {
        label: "不再猶豫，以最俐落的一刀結束戰鬥",
        sublabel: "接受成為戰士與領袖的冷酷代價",
        nextChapterId: "act2_desert_life",
        messiahDelta: 2,
      },
    ],
  },

  // ==========================================
  // 第二幕：《沙丘：第二部》— 穆阿迪布與救世主
  // ==========================================
  act2_desert_life: {
    id: "act2_desert_life",
    act: "ACT II · 06 // SIETCH TABR",
    title: "學習沙漠之道",
    cycle: "amber",
    narrative: [
      "你學會了無節奏行走，穿上了蒸餾服，並與契妮在漫天星斗的沙漠中相愛。你取名「保羅·穆阿迪布」，帶領弗瑞曼人屢次襲擊哈肯能的香料採礦機。",
      "然而，隨著戰功累積，越來越多信徒將你視為神明，而契妮眼中的擔憂也日益加深。",
    ],
    choices: [
      {
        label: "向契妮承諾，你永遠只是與她並肩的戰士",
        sublabel: "拒絕神格化，珍惜當下的愛",
        nextChapterId: "act2_sandworm",
        humanityDelta: 2,
      },
      {
        label: "默許母親散播救世主預言，凝聚軍心",
        sublabel: "唯有信仰能讓弗瑞曼人團結擊敗帝國",
        nextChapterId: "act2_sandworm",
        messiahDelta: 2,
      },
    ],
  },

  act2_sandworm: {
    id: "act2_sandworm",
    act: "ACT II · 07 // SHAI-HULUD",
    title: "召喚沙胡魯",
    cycle: "amber",
    narrative: [
      "要獲得所有弗瑞曼部落的認可，你必須駕馭沙漠之神——巨型沙蟲。",
      "你孤身站在沙丘之巔，將沙槌插入沙地，用規律的震動喚醒地底深處的遠古巨獸。",
    ],
    interaction: {
      type: "thumper",
      prompt: "連續點擊啟動沙槌",
      targetCount: 5,
      successText: "大地崩裂，巨型沙蟲破沙而出！你成功鉤住鱗片，成為真正的穆阿迪布。",
    },
    choices: [
      {
        label: "感受駕馭神明般的絕對力量",
        sublabel: "沙漠已向你臣服",
        nextChapterId: "act2_gurney",
        messiahDelta: 2,
      },
      {
        label: "敬畏這片浩瀚無垠的荒漠生態",
        sublabel: "你只是沙漠的一部分，而非主人",
        nextChapterId: "act2_gurney",
        humanityDelta: 1,
      },
    ],
  },

  act2_gurney: {
    id: "act2_gurney",
    act: "ACT II · 08 // THE ATOMICS",
    title: "重逢葛尼與核武",
    cycle: "eclipse",
    narrative: [
      "你在突襲中重逢了昔日恩師葛尼·哈萊克。他告訴你，亞崔迪家族的秘密核武（原子彈）依然完好無損地藏在岩山中。",
      "與此同時，哈肯能的新繼承人「菲德-羅薩」正以殘酷的砲火夷平北方部落。若不動用終極力量，弗瑞曼人將會覆滅。",
    ],
    choices: [
      {
        label: "啟用家族核武，準備向帝國發動總攻",
        sublabel: "不惜打破宇宙公約，也要贏得勝利",
        nextChapterId: "act2_water_of_life",
        messiahDelta: 2,
      },
      {
        label: "猶豫不決，試圖尋找不傷及無辜的戰術",
        sublabel: "你不願成為另一個哈肯能",
        nextChapterId: "act2_water_of_life",
        humanityDelta: 2,
      },
    ],
  },

  act2_water_of_life: {
    id: "act2_water_of_life",
    act: "ACT II · 09 // WATER OF LIFE",
    title: "飲下生命之水",
    cycle: NIGHT_CYCLE,
    narrative: [
      "為了看穿皇帝與菲德-羅薩的動向，你獨自前往南方聖地，飲下了對男性而言必死的劇毒——「生命之水」。",
      "藍色的劇毒瞬間撕裂你的靈魂，數萬年的父系與母系基因記憶如海嘯般湧入大腦！",
    ],
    interaction: {
      type: "hold_pain",
      prompt: "長按螢幕轉化體內劇毒，承受預知覺醒",
      durationMs: 4000,
      successText: "你從死亡中甦醒，成為了奎薩茨·哈德拉克。過去與未來在你眼前展開。",
    },
    choices: [
      {
        label: "「我看見了那條狹窄的勝利之路。」",
        sublabel: "即使前方是血海，你也必須走下去",
        nextChapterId: "act2_council",
        messiahDelta: 2,
      },
      {
        label: "緊緊抓住契妮的聲音，不讓自己迷失在時間線中",
        sublabel: "唯有她的存在證明你仍是人類",
        nextChapterId: "act2_council",
        humanityDelta: 2,
      },
    ],
  },

  act2_council: {
    id: "act2_council",
    act: "ACT II · 10 // SOUTHERN SIETCH",
    title: "南方集會",
    cycle: NIGHT_CYCLE,
    narrative: [
      "數百萬狂熱的弗瑞曼戰士齊聚南方。當有人質疑你的血統時，你用「音言」震懾了全場。",
      "全場齊聲高喊「利桑·阿爾·蓋布！」。你知道，只要你點頭，這股力量將摧毀皇帝，但也會化為席捲宇宙的血腥聖戰。",
    ],
    choices: [
      {
        label: "「我將帶領你們前往綠色樂園！」",
        sublabel: "徹底擁抱神格，向帕迪沙皇帝宣戰",
        nextChapterId: "act2_battle_arrakeen",
        messiahDelta: 3,
      },
      {
        label: "「我不是神，但我將帶領你們奪回自由！」",
        sublabel: "試圖壓抑狂熱，將戰爭限制在厄拉科斯",
        nextChapterId: "act2_battle_arrakeen",
        humanityDelta: 2,
      },
    ],
  },

  act2_battle_arrakeen: {
    id: "act2_battle_arrakeen",
    act: "ACT II · 11 // BATTLE OF ARRAKEEN",
    title: "厄拉奇恩決戰",
    cycle: "eclipse",
    narrative: [
      "核武轟開了保護首都的防禦山牆，科里奧利沙暴瞬間灌入戰場。你率領數頭巨型沙蟲衝破防線，將不可一世的薩督卡軍團踩在腳下。",
      "帕迪沙皇帝的旗艦已被包圍，整座城市陷入火海。",
    ],
    choices: [
      {
        label: "下令全面殲滅，以絕對的恐懼震懾全宇宙",
        sublabel: "讓所有大家族明白新皇的威嚴",
        nextChapterId: "act2_feyd_duel",
        messiahDelta: 2,
      },
      {
        label: "下令停止殺戮，接受殘存守軍的投降",
        sublabel: "戰爭已經贏了，無需更多鮮血",
        nextChapterId: "act2_feyd_duel",
        humanityDelta: 2,
      },
    ],
  },

  act2_feyd_duel: {
    id: "act2_feyd_duel",
    act: "ACT II · 12 // THE EMPEROR'S THRONE",
    title: "決戰菲德-羅薩",
    cycle: "eclipse",
    narrative: [
      "皇帝跪倒在你面前，但狂暴的菲德-羅薩挺身而出，向你發起最終決鬥。經過一番慘烈搏殺，你將晶牙匕刺入他的胸膛。",
      "為了名正言順繼承皇位，你必須迎娶皇帝之女——伊茹蘭公主。角落裡的契妮眼神徹底碎裂。",
    ],
    choices: [
      {
        label: "冷靜宣布迎娶伊茹蘭，以政治聯姻鎖定皇權",
        sublabel: "為了帝國大局，犧牲私情",
        nextChapterId: "act3_jihad",
        messiahDelta: 2,
      },
      {
        label: "當眾走向契妮，低聲發誓只要一息尚存便只愛她一人",
        sublabel: "即使身在皇座，心仍屬於沙漠",
        nextChapterId: "act3_jihad",
        humanityDelta: 2,
      },
    ],
  },

  // ==========================================
  // 第三幕：《沙丘：救世主》— 黃金之道與代價
  // ==========================================
  act3_jihad: {
    id: "act3_jihad",
    act: "ACT III · 13 // THE HOLY WAR",
    title: "十二年聖戰",
    cycle: "eclipse",
    narrative: [
      "十二年過去了。以「穆阿迪布」之名發動的聖戰席捲了已知宇宙，六百一十億人死於戰火，數十顆星球化為焦土。",
      "你坐在宏偉的金獅皇座上，卻比任何時候都更像一名囚徒。各方勢力正在暗中聯手密謀刺殺你。",
    ],
    choices: [
      {
        label: "「這一切都是為了人類延續的必要之惡。」",
        sublabel: "用冰冷的預知說服自己繼續鐵腕統治",
        nextChapterId: "act3_stone_burner",
        messiahDelta: 2,
      },
      {
        label: "在深夜的陽台獨自懺悔，尋找終結聖戰的方法",
        sublabel: "你厭倦了成為宇宙的劊子手",
        nextChapterId: "act3_stone_burner",
        humanityDelta: 2,
      },
    ],
  },

  act3_stone_burner: {
    id: "act3_stone_burner",
    act: "ACT III · 14 // THE BLINDNESS",
    title: "焚石彈之盲",
    cycle: NIGHT_CYCLE,
    narrative: [
      "敵人引爆了禁忌的「焚石彈」，強烈的輻射瞬間燒毀了你的雙眼。你徹底失明了。",
      "然而，憑藉著恐怖的預知能力，你依然能「看見」身邊的每一粒塵埃與每一個人的舉動——但這也意味著，你完全被鎖死在既定的時間線裡。",
    ],
    choices: [
      {
        label: "完全交出自我，化身為精準無誤的預知神明",
        sublabel: "不再犯錯，也不再擁有自由意志",
        nextChapterId: "act3_throne",
        messiahDelta: 2,
      },
      {
        label: "試圖打破預知的牢籠，哪怕會陷入真正的黑暗",
        sublabel: "寧可盲目，也不願成為時間的奴隸",
        nextChapterId: "act3_throne",
        humanityDelta: 2,
      },
    ],
  },

  act3_throne: {
    id: "act3_throne",
    act: "ACT III · 15 // THE GOLDEN PATH",
    title: "宇宙之皇的代價",
    cycle: "eclipse",
    narrative: [
      "所有陰謀家都在你面前敗露，宇航公會與姊妹會再次向你低頭。全宇宙的香料命脈依然牢牢握在你的掌心。",
      "站在權力與命運的最高峰，風沙在宮殿外呼嘯。這是你作為保羅·亞崔迪的最後一個決定。",
    ],
    choices: [
      {
        label: "緊握權杖，以神皇之姿永遠統治已知宇宙",
        sublabel: "踏上無盡孤獨的絕對皇權之路",
        nextChapterId: "CALCULATE_ENDING",
        messiahDelta: 2,
      },
      {
        label: "卸下皇冠，依循弗瑞曼古禮獨自走入深邃沙漠",
        sublabel: "把自由留給未來，把身軀還給沙丘",
        nextChapterId: "CALCULATE_ENDING",
        humanityDelta: 2,
      },
    ],
  },

  // ==========================================
  // 四重結局
  // ==========================================
  ending_emperor: {
    id: "ending_emperor",
    act: "ENDING I // GOD-EMPEROR",
    title: "宇宙神皇",
    cycle: "eclipse",
    narrative: [
      "你踏著聖戰的灰燼坐穩了金獅皇座。全宇宙的香料命脈盡在你手，沒有任何家族、公會或姊妹會敢違逆你的預知。",
      "你成為了人類歷史上最偉大、也最令宇宙顫抖的絕對神皇。所有的反抗都已熄滅，正如你心中最後一絲溫柔一樣。",
    ],
    isEnding: true,
  },

  ending_tyrant: {
    id: "ending_tyrant",
    act: "ENDING II // THE RELUCTANT TYRANT",
    title: "孤獨的鐵腕之皇",
    cycle: "eclipse",
    narrative: [
      "你贏得了皇位，也維持了帝國的秩序，但你始終無法擺脫雙手沾滿鮮血的罪惡感。",
      "你在宏偉卻冰冷的宮殿中度過餘生，用絕對的權力壓制著聖戰的餘燼，成為了一名既被崇拜、又被恐懼的孤獨君王。",
    ],
    isEnding: true,
  },

  ending_prophet: {
    id: "ending_prophet",
    act: "ENDING III // THE BLIND PROPHET",
    title: "盲眼先知",
    cycle: NIGHT_CYCLE,
    narrative: [
      "你曾登上權力的頂峰，看穿了萬年的興衰，卻也付出了雙眼與摯愛的代價。",
      "最終，你放棄了神格與皇冠，依循弗瑞曼人的古老傳統，孤身走入無邊無際的深邃沙漠。從此世間少了一位皇帝，多了一段在風中迴盪的傳說。",
    ],
    isEnding: true,
  },

  ending_fremen: {
    id: "ending_fremen",
    act: "ENDING IV // SON OF ARRAKIS",
    title: "沙漠之子",
    cycle: "amber",
    narrative: [
      "你成功打破了姊妹會長達萬年的基因劇本，並在最後關頭阻止了宇宙滑向無盡的狂熱與毀滅。",
      "你將皇權與預言遠遠拋在身後，與摯愛消失在厄拉科斯的金色沙丘深處，作為一名真正的自由人活在當下。",
    ],
    isEnding: true,
  },
};

export function resolveEnding(humanity: number, messiah: number): string {
  const diff = messiah - humanity;
  if (diff >= 5) return "ending_emperor";
  if (diff >= 1) return "ending_tyrant";
  if (diff <= -4) return "ending_fremen";
  return "ending_prophet";
}