export type PageId = 'landing' | 'entrance' | 'overview' | 'crafting' | 'binding' | 'scene' | 'resonance' | 'epilogue';

export interface CraftStep {
  id: number;
  name: string;
  classicalName: string;
  description: string;
  historicalInsight: string;
  craftCriteria: string;
}

export const SEVEN_STEPS: CraftStep[] = [
  {
    id: 1,
    name: "截竹",
    classicalName: "截竹为筒",
    description: "选江南青壮水竹斩伐，按楚制（多为二尺四寸或一尺二寸）锯成竹筒，为剖简做备。",
    historicalInsight: "楚尺考：战国楚制一尺约合今23厘米。楚墓出土如《郭店楚简》多为一尺二寸，《包山楚简》多为二尺四寸。黄金尺度之差，昭示着古人对文章规格的极致崇敬。",
    craftCriteria: "规格：精选生竹，截成长短无偏差、横截面齐整的圆竹筒。"
  },
  {
    id: 2,
    name: "剖简",
    classicalName: "剖竹成片",
    description: "以青铜劈刀将楚竹破为极窄、极薄（仅约1毫米厚）之简片，顺直如一。",
    historicalInsight: "楚简窄薄之谜：相较于秦简、汉简之宽厚，荆楚竹简以极窄（5-8毫米）和极薄（1毫米左右）闻名。此番设计使整册卷轴极为轻盈，便于文士佩戴与卷舒。",
    craftCriteria: "准则：运刀稳健，剖切出宽度、厚度高度均匀的修长竹片，防纤维崩裂。"
  },
  {
    id: 3,
    name: "杀青",
    classicalName: "汗青脱水",
    description: "以微火烤炙新竹，渗出水分，直至绿褪而呈淡黄，防止霉蛀，便于留墨，俗称‘汗青’。",
    historicalInsight: "留取丹心照汗青：‘汗青’一词源于此工艺。生竹水份渗出如人体排汗。青竹褪绿成熟黄，竹简因此万年不蠹、万代流传，成为中华文明最强韧的记忆载体。",
    craftCriteria: "火候：温度控制于120°C至165°C黄金区间，水分尽出。过热则竹简焦黑作废。"
  },
  {
    id: 4,
    name: "治平",
    classicalName: "刮摩划痕",
    description: "刮去外表青皮并修削竹节，最独特的是在【简背】上刻下一道道斜向划痕，防止编联错位。",
    historicalInsight: "简背划痕：郭店楚简最惊艳的发现莫过于简背的斜向划线。古简一旦散落，只需根据简背划痕的斜率、位置，便可瞬间恢复原有编联次序，堪称战国时期的安全防伪防错码。",
    craftCriteria: "工艺：刮去凹凸不平的青节与毛刺，使其手感滑如温玉。"
  },
  {
    id: 5,
    name: "刻契",
    classicalName: "契口定位",
    description: "在楚简边缘契刻出倒三角凹槽（契口），楚简多采用独特的上下双契口或三契口，用于锁死编联线。",
    historicalInsight: "契口工艺：楚简边缘具有微小的三角形刻槽（契口），编联红朱丝线自槽中穿过，卡死锁定。纵使千载开合，简牍也绝不上下滑脱移位。",
    craftCriteria: "难度：在极薄简侧精准契刻成对倒三角，偏离1毫米或力度过猛即会造成竹片崩裂。"
  },
  {
    id: 6,
    name: "编联",
    classicalName: "朱丝编联",
    description: "以染成朱砂红的细熟丝线，顺应契口采用‘双面八字结’往复穿联，将散简锁定成楚简卷轴。",
    historicalInsight: "朱红编联：楚人尚赤，出土楚简多用朱砂染红的细熟丝线编织。编联采用极其复杂的‘双面交叉八字结’，一简一结，松紧有度，拉扯舒卷间自有一股武人心骨、文人脉搏的张力。",
    craftCriteria: "严谨：须按照特定的历史文本语义顺序依次编织，顺序混乱则红线错结、简序倾颓。"
  },
  {
    id: 7,
    name: "书写",
    classicalName: "楚篆题跋",
    description: "以毛笔饱蘸漆墨，在编联好的简册上书写优美洒脱、如‘悬针’一般的楚系文字（楚篆）。",
    historicalInsight: "楚篆神韵：楚系简帛文字（楚篆）是先秦书法的浪漫巅峰。其字形依简面修长之势纵向延展，线条圆润流畅，笔锋如悬针坠地、如游龙腾空，充满了道家顺应自然、大美无言的飞动气韵。",
    craftCriteria: "落款：自拟辞章，毛笔运劲写就婀娜古篆，自动落款雕刻金石印章。"
  }
];
