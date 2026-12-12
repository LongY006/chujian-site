import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playGuqinPluck, playWaterRipple, playStampThud, playWoodScrape } from '../utils/audio';
import { Sparkles, HelpCircle, ArrowRight, LayoutGrid, CheckCircle } from 'lucide-react';

interface SceneImmersionProps {
  selectedPath: 'individual' | 'social' | 'state' | 'civilization';
  onNext: () => void;
  onPrev: () => void;
}

interface SceneData {
  title: string;
  subTitle: string;
  description: string;
  backdrop: string; // Tailwind bg color tint or styling
  floatingSnippets: { id: string; text: string; correctOrder: number }[];
  orderedText: string;
  connectionTitle: string;
  connectionLines: string[];
}

const PATH_SCENES: Record<'individual' | 'social' | 'state' | 'civilization', SceneData> = {
  individual: {
    title: "病榻边的低声祷告",
    subTitle: "身体失序 ‧ 生命呼救",
    description: "战国楚地，江雨如注。病榻上的亲人发热反复，面色枯槁。巫医手持竹简，准备记录下其反复发热的症状并向掌控人命的【少司命】撰写保命祷词。疾病使肉身失序，而写下的文字，是古人对抗无常、挽留生命唯一的记忆稻草。",
    backdrop: "bg-[#2A2424]/10 border-red-900/10",
    floatingSnippets: [
      { id: '1', text: "疾发心腹", correctOrder: 0 },
      { id: '2', text: "高热反复", correctOrder: 1 },
      { id: '3', text: "巫祝祷祭", correctOrder: 2 },
      { id: '4', text: "少司命神", correctOrder: 3 },
      { id: '5', text: "保命保生", correctOrder: 4 }
    ],
    orderedText: "疾发心腹 ‧ 高热反复 ‧ 巫祝祷祭 ‧ 少司命神 ‧ 保命保生",
    connectionTitle: "时空相续 ‧ 疾病与生命呼救之吟",
    connectionLines: [
      "【公元前 荆楚冬夜】 昏暗油灯下，亲人发热反复。巫祝手腕颤抖，饱蘸墨汁在刚烤绿好的竹简上写下保命祷词，字字滚烫，祈告神明保全脆弱的生命。",
      "【公元后 现代病房】 冰冷监测仪旁，电子屏幕无声跳动。亲属紧握病患的手，查看着一页页电子病历与心电曲线，期盼无常疾病早日退去。",
      "【时空联结 ‧ 续文不绝】 无论是朱墨楚简，还是光纤病历。人类在病榻前面临失序与疾病的恐惧，对生的炽热追求、对亲人的深情守护，跨越两千年，心跳同频。"
    ]
  },
  social: {
    title: "婚礼前的家庭契约",
    subTitle: "缔结婚姻 ‧ 建立日常秩序",
    description: "楚国郢都，桃之夭夭。两大家族齐聚堂前。新人的聘礼与婚姻契约正被一笔一划写在刚刚治平的竹简上。两姓联姻不仅是浪漫，更需要用写下的契约抵御世俗关系的不确定，构筑人与人之间的交往法则与家庭纽带。",
    backdrop: "bg-[#252528]/10 border-slate-900/10",
    floatingSnippets: [
      { id: '1', text: "良辰吉日", correctOrder: 0 },
      { id: '2', text: "两姓缔姻", correctOrder: 1 },
      { id: '3', text: "聘礼金帛", correctOrder: 2 },
      { id: '4', text: "宗族见证", correctOrder: 3 },
      { id: '5', text: "两心永结", correctOrder: 4 }
    ],
    orderedText: "良辰吉日 ‧ 两姓缔姻 ‧ 聘礼金帛 ‧ 宗族见证 ‧ 两心永结",
    connectionTitle: "时空相续 ‧ 日常契约与长久承诺",
    connectionLines: [
      "【公元前 楚国世俗】 堂前钟磬齐鸣。书吏在崭新修平的简册上，细致刻下两姓盟约、金帛聘礼，让无形的宗族盟誓落在朱丝编联的绿竹之上。",
      "【公元后 都市民政】 暖色灯光下，爱侣相对而笑。二人在红泥上按下指纹，领受印着庄重钢印与条码的纸质结婚证书，承诺在未来的世俗里相敬相扶。",
      "【时空联结 ‧ 续文不绝】 无论是丝绳连简，还是纸质证书。口说无凭，文字落纸，结为信物。人类对爱侣白头长久的期盼、对婚姻契约的契合尊崇，历久弥新。"
    ]
  },
  state: {
    title: "边境告急的深夜战报",
    subTitle: "烽火突起 ‧ 政令权力流动",
    description: "战国晚期，楚秦边境乌云压顶。斥候深夜飞马，十万火急呈递紧急战报。竹简上的朱红契记卡死编联。这一段战报文书的传递速度，决定着城池得失与成千上万士兵的肉身存亡。国家的权力，正随这道铁令急骤流动。",
    backdrop: "bg-[#1C1F1D]/10 border-green-900/10",
    floatingSnippets: [
      { id: '1', text: "边境告急", correctOrder: 0 },
      { id: '2', text: "速调精兵", correctOrder: 1 },
      { id: '3', text: "戌时启程", correctOrder: 2 },
      { id: '4', text: "违令严惩", correctOrder: 3 },
      { id: '5', text: "违令斩首", correctOrder: 4 }
    ],
    orderedText: "边境告急 ‧ 速调精兵 ‧ 戌时启程 ‧ 违令严惩 ‧ 违令斩首",
    connectionTitle: "时空相续 ‧ 政令传递与社会动员",
    connectionLines: [
      "【公元前 边关告急】 驿马踏碎秋风，连夜呈上用红线封泥紧扣的律令简册。大良造在简册上盖上玺印，军令如铁，漏刻卡死，促成成千上万大军精细行止。",
      "【公元后 应急枢纽】 数据中心内，蓝色警报拉响。一键指令通过光纤基站电波，在毫秒内推送给全城应急人员，防汛防灾救援网络在弹指间严密铺开。",
      "【时空联结 ‧ 续文不绝】 无论是十万火急的汗血战书简，还是瞬息万里的宽带光波，人类组织庞大社会秩序、传递绝对法度、保障家国安全的协作意志，一脉相承。"
    ]
  },
  civilization: {
    title: "稷下兰台的宇宙哲思",
    subTitle: "太一生水 ‧ 思想的世界模型",
    description: "兰台静室，一炉冷香。学者们盘膝而坐，仰望星空。混沌的宇宙起源如何被理解？流动的思想如何不随生命流逝而湮灭？他们饱蘸漆墨，在简册上落笔“太一生水”。文字打破了时间禁锢，让思想构筑成恒久的解释系统体系。",
    backdrop: "bg-[#2B2922]/10 border-yellow-900/10",
    floatingSnippets: [
      { id: '1', text: "太一生水", correctOrder: 0 },
      { id: '2', text: "地辅天成", correctOrder: 1 },
      { id: '3', text: "万物自宾", correctOrder: 2 },
      { id: '4', text: "大道无名", correctOrder: 3 },
      { id: '5', text: "复归其根", correctOrder: 4 }
    ],
    orderedText: "太一生水 ‧ 地辅天成 ‧ 万物自宾 ‧ 大道无名 ‧ 复归其根",
    connectionTitle: "时空相续 ‧ 天地宇宙与终极哲思",
    connectionLines: [
      "【公元前 兰台静思】 楚地思想家饱蘸大漆，在微湿的简牍上，写下“太一生水，水反辅太一”，用古老的楚篆搭建出太一、天、地、万物循环相生的东方宇宙哲学模型。",
      "【公元后 射电苍穹】 崇山峻岭之中，百米大天线无声转动，接收上亿光年外的微弱无线电余晖。巨型计算机用二进制矩阵模拟宇宙大爆炸的演化路径与粒子结构。",
      "【时空联结 ‧ 续文不绝】 无论是木椟竹简里的太一哲理，还是量子计算里的超弦模型，人类对“我从何来、宇宙何往”的终极探求和对世界规律的解释，千载不改。"
    ]
  }
};

export default function SceneImmersion({ selectedPath, onNext, onPrev }: SceneImmersionProps) {
  const scene = PATH_SCENES[selectedPath];
  const [placedIndices, setPlacedIndices] = useState<Record<number, string>>({}); // correctOrder index -> text snippet text
  const [remainingSnippets, setRemainingSnippets] = useState(scene.floatingSnippets);
  const [puzzleComplete, setPuzzleComplete] = useState(false);
  const [showUplift, setShowUplift] = useState(false);

  // Position offset for chaotic float simulation
  const [floatOffsets, setFloatOffsets] = useState<Record<string, { x: number; y: number }>>({});

  useEffect(() => {
    // Generate organic drifting coordinates for snippets
    const offsets: Record<string, { x: number; y: number }> = {};
    scene.floatingSnippets.forEach((s) => {
      offsets[s.id] = {
        x: (Math.random() - 0.5) * 30,
        y: (Math.random() - 0.5) * 20
      };
    });
    setFloatOffsets(offsets);

    // Drifting float animation interval
    const interval = setInterval(() => {
      setFloatOffsets((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          next[key] = {
            x: next[key].x + Math.sin(Date.now() / 600 + Number(key)) * 0.8,
            y: next[key].y + Math.cos(Date.now() / 600 + Number(key)) * 0.8
          };
        });
        return next;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [selectedPath]);

  const handleSnippetClick = (snippet: { id: string; text: string; correctOrder: number }) => {
    if (puzzleComplete) return;

    // Check if clicked snippet can be placed. 
    // Let's allow users to place it in the next empty slot in sequence, or check if they place it correctly!
    // To make the interaction extremely satisfying: 
    // They click a floating snippet, and it snaps to the first empty slot. If it's correct, perfect! 
    // If they assemble it in order, that's beautiful. Let's make it a sequence builder.
    const currentFilledCount = Object.keys(placedIndices).length;
    if (snippet.correctOrder === currentFilledCount) {
      // Correct! Place it
      setPlacedIndices((prev) => ({ ...prev, [currentFilledCount]: snippet.text }));
      setRemainingSnippets((prev) => prev.filter((s) => s.id !== snippet.id));
      playWaterRipple();
      playGuqinPluck(146.83 + currentFilledCount * 22); // Ascending notes

      // If that was the last snippet, complete!
      if (currentFilledCount === scene.floatingSnippets.length - 1) {
        setPuzzleComplete(true);
        playGuqinPluck(392); // High G4 harmonic
        playStampThud(); // Lock the record!
        
        // Open the Cognitive Uplift segment after a short delay
        setTimeout(() => {
          setShowUplift(true);
          playGuqinPluck(220); // Deep reflective resonance
        }, 2200);
      }
    } else {
      // Incorrect order feedback
      playWoodScrape();
      // Brief red highlight on error is handled inside components or visual shake
    }
  };

  const handleResetPuzzle = () => {
    setPlacedIndices({});
    setRemainingSnippets(scene.floatingSnippets);
    setPuzzleComplete(false);
    setShowUplift(false);
    playWaterRipple();
  };

  return (
    <div className="relative w-full h-[650px] select-none overflow-hidden flex flex-col justify-between py-10 px-6 border border-[#DDD3C3]/20 rounded-xl shadow-md text-[#F6F1E8]"
      style={{
        backgroundImage: selectedPath === 'social' ? 'url(/bg-wedding.png)' : selectedPath === 'state' ? 'url(/bg-state-resonance.png)' : selectedPath === 'civilization' ? 'url(/bg-civilization-scene.png)' : 'url(/bg-sickbed.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
      
      {/* Top Header */}
      <div className="flex justify-between items-center z-10 w-full border-b border-[#DDD3C3]/20 pb-2">
        <button
          onClick={onPrev}
          className="font-sans text-xs text-[#9B9387] hover:text-[#F6F1E8] transition-colors border border-[#DDD3C3]/20 bg-[#211D1A]/80 backdrop-blur-sm px-3 py-1 rounded-full cursor-pointer font-medium"
        >
          ← 返回技艺工坊
        </button>

        <div className="text-center">
          <span className="font-brush text-xs text-[#C9A33A] tracking-[0.15em] font-semibold uppercase">
            叁 ‧ 场景沉入 & 织言成简
          </span>
          <h2 className="font-brush text-3xl tracking-wide text-[#1a1a1a]">
            {scene.title}
          </h2>
        </div>

        {showUplift ? (
          <button
            onClick={onNext}
            className="font-sans text-xs text-[#C9473A] hover:text-[#C9473A]/80 font-semibold transition-colors border border-black/20 bg-[#F4F0E6]/80 backdrop-blur-sm px-4 py-1 rounded-full cursor-pointer"
          >
            进入情感回响 →
          </button>
        ) : (
          <div className="w-24"></div> // balanced placeholder
        )}
      </div>

      {/* Main Interactive Workstage */}
      <div className="flex-1 w-full relative flex flex-col md:flex-row gap-6 items-center justify-between py-4">
        
        <AnimatePresence mode="wait">
          {!showUplift ? (
            <motion.div
              key="interactive-puzzle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full h-full flex flex-col md:flex-row gap-12 items-center justify-center"
            >
              {/* Left Side: Dramatic Context narrative card */}
              <div className={`w-full md:w-80 border border-[#DDD3C3] p-5 rounded-xl bg-[#F6F1E8]/70 backdrop-blur-sm flex flex-col justify-between h-full max-h-[420px] shadow-sm md:ml-10`}>
                <div className="space-y-3">
                  <span className="text-[10px] font-sans font-bold tracking-widest text-[#C9A33A] uppercase" style={{ WebkitTextStroke: '0.3px #1F1A17' }}>
                    {scene.subTitle}
                  </span>
                  <p className="font-sans text-xs text-[#1F1A17] leading-8 select-none">
                    {scene.description}
                  </p>
                </div>
                
                <div className="border-t border-[#DDD3C3] pt-3 flex flex-col gap-1.5">
                  <p className="text-[10px] font-sans text-[#5F5A54] font-bold flex items-center gap-1">
                    <HelpCircle size={12} className="text-[#C9473A]" />
                    【信息生成规则】：
                  </p>
                  <p className="text-[10px] font-sans text-[#5F5A54] leading-relaxed">
                    口头述说虽丰盈，但极为易逝。请点击右侧漂浮的<strong>“话语碎片”</strong>，按历史记录顺序，将它们依次落在新编好的竹简上，使其变成结构固定的信息。
                  </p>
                </div>
              </div>

              {/* Right Side: Slip Canvas and Floating snippets */}
              <div className="flex-1 h-full w-full relative flex flex-col items-center justify-around">
                
                {/* Visual Bamboo Slips Area */}
                <div className="relative w-full max-w-lg h-56 flex justify-center items-center gap-8">
                  {[0, 1, 2, 3, 4].map((idx) => {
                    const text = placedIndices[idx];
                    return (
                      <div 
                        key={idx}
                        className="w-12 h-48 bg-[#ebdcb2] border border-[#a49162] shadow-md rounded relative flex flex-col items-center justify-center p-1"
                        style={{
                          backgroundImage: 'radial-gradient(rgba(0,0,0,0.02) 1px, transparent 1px)',
                          backgroundSize: '4px 4px'
                        }}
                      >
                        {/* Red thread binds representing thread slots */}
                        <div className="absolute top-8 inset-x-0 h-0.5 bg-[#C9473A]/60 shadow-sm"></div>
                        <div className="absolute bottom-8 inset-x-0 h-0.5 bg-[#C9473A]/60 shadow-sm"></div>
                        
                        {/* Text slot */}
                        <AnimatePresence>
                          {text ? (
                            <motion.div
                              initial={{ scale: 2.5, opacity: 0, filter: 'blur(10px)' }}
                              animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className="writing-vertical font-brush text-lg text-[#1a1a1a] tracking-[0.1em] h-32 select-none animate-ink-bleed"
                              style={{ fontFamily: "Ma Shan Zheng, serif" }}
                            >
                              {text}
                            </motion.div>
                          ) : (
                            <div className="w-1.5 h-24 border border-dashed border-[#a49162]/45 rounded"></div>
                          )}
                        </AnimatePresence>

                        {/* Back-scratch mark indicator */}
                        <div className="absolute -bottom-2 font-mono text-[8px] text-gray-400 select-none scale-75">
                          简{idx + 1}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Floating Words Tray */}
                <div className="w-full max-w-lg min-h-[90px] border border-dashed border-[#DDD3C3]/20 bg-black/20 rounded-xl p-3 flex flex-wrap justify-center items-center gap-3 relative">
                  {puzzleComplete ? (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-center flex flex-col items-center gap-1"
                    >
                      <CheckCircle size={20} className="text-[#C9A33A] animate-bounce" />
                      <p className="font-brush text-sm text-[#F6F1E8] font-bold">
                        “织言成简 ─ 散言尽落，古籍成册”
                      </p>
                      <p className="font-sans text-[10px] text-gray-500">
                        混沌的话语被驯服为规整之简册。准备进行时空联结...
                      </p>
                    </motion.div>
                  ) : (
                    <>
                      <div className="absolute top-1 left-2 text-[9px] font-sans text-[#9B9387] select-none uppercase tracking-widest">
                        Floating Oral Words ── 点击话语按序沉淀入简
                      </div>
                      
                      {remainingSnippets.map((s) => {
                        const offset = floatOffsets[s.id] || { x: 0, y: 0 };
                        return (
                          <motion.button
                            key={s.id}
                            onClick={() => handleSnippetClick(s)}
                            animate={{
                              x: offset.x,
                              y: offset.y
                            }}
                            className="bg-[#211D1A] hover:bg-[#2A2825] active:bg-[#151311] border border-[#DDD3C3]/20 text-[#F6F1E8] font-sans font-medium text-xs px-3.5 py-1.5 rounded-lg shadow-sm hover:shadow cursor-pointer transition-colors relative"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            {s.text}
                            {/* Ink dot decoration representing rough texture */}
                            <div className="absolute top-0.5 right-1 w-1 h-1 rounded-full bg-black/10"></div>
                          </motion.button>
                        );
                      })}
                    </>
                  )}
                </div>

              </div>
            </motion.div>
          ) : (
            // Post-completion Ancient-Modern Connection stage
            <motion.div
              key="cognitive-uplift"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex flex-col justify-around items-center"
            >
              {/* Connected Scroll Stage - Light theme, no black block */}
              <div className="w-full max-w-4xl bg-[#FAF6EC] text-[#1a1a1a] p-6 rounded-xl border border-[#d3caa9]/60 shadow-lg relative overflow-hidden">
                {/* Traditional Background Watermark */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#C9473A]/5 rounded-full blur-3xl pointer-events-none"></div>
                
                <div className="flex flex-col md:flex-row gap-8 items-stretch justify-between relative z-10">
                  
                  {/* Left Side: Traditional Bamboo Slip Artifact Display */}
                  <div className="w-full md:w-56 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#d3caa9]/40 pb-4 md:pb-0 md:pr-6">
                    <span className="font-sans text-[10px] tracking-widest text-[#C9473A] font-bold uppercase block mb-2 text-center">
                      ◆ 织言成简 ‧ 时空交契 ◆
                    </span>
                    
                    {/* Stylized Bamboo Slip Column visual */}
                    <div className="relative flex gap-1.5 bg-[#FAF6EC] p-3 rounded-lg border border-[#d3caa9]/30 shadow-inner">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="w-4 h-24 bg-[#ebdcb2] border border-[#a49162]/40 rounded relative flex items-center justify-center">
                          <div className="absolute top-4 inset-x-0 h-0.5 bg-[#C9473A]/60"></div>
                          <div className="absolute bottom-4 inset-x-0 h-0.5 bg-[#C9473A]/60"></div>
                          <span className="writing-vertical font-brush text-[8px] text-[#1a1a1a]/70 scale-90">
                            {scene.floatingSnippets[i]?.text || "简"}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <p className="font-sans text-[11px] text-gray-500 text-center mt-3 leading-relaxed font-light">
                      文字将流失的思想定格为永恒，<br />
                      自此，生命的呼喊有了回音。
                    </p>
                  </div>

                  {/* Right Side: Fixed Title + Scrolling/Rolling text playback */}
                  <div className="flex-1 flex flex-col justify-between gap-4">
                    {/* Fixed Title */}
                    <div className="flex items-center gap-2.5 border-b border-[#d3caa9]/40 pb-3">
                      <span className="w-2 h-2 rounded-full bg-[#C9473A]"></span>
                      <h3 className="font-brush text-2xl tracking-wide text-[#1a1a1a]">
                        {scene.connectionTitle}
                      </h3>
                      <span className="ml-auto text-[9px] font-sans text-[#C9473A] border border-[#C9473A]/30 px-1.5 py-0.5 rounded-sm uppercase tracking-wider bg-[#C9473A]/5 font-semibold">
                        连接古代与现代
                      </span>
                    </div>

                    {/* Scrolling Text Ticker Area with staggered fading animations */}
                    <div className="flex-1 min-h-[160px] flex flex-col justify-center relative py-1">
                      <div className="space-y-3.5">
                        {scene.connectionLines.map((line, idx) => {
                          const separatorIndex = line.indexOf('】');
                          const prefix = separatorIndex !== -1 ? line.substring(0, separatorIndex + 1) : "";
                          const textContent = separatorIndex !== -1 ? line.substring(separatorIndex + 1) : line;
                          const isConnection = prefix.includes('时空');
                          
                          return (
                            <motion.div 
                              key={idx}
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.4, duration: 0.6 }}
                              className={`p-3 rounded-lg border leading-relaxed text-xs transition-all ${
                                isConnection 
                                  ? 'bg-[#C9473A]/5 border-[#C9473A]/20 text-[#1a1a1a] shadow-sm font-medium' 
                                  : 'bg-white/40 border-[#d3caa9]/30 text-gray-700'
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <span className={`text-[10px] font-sans font-bold whitespace-nowrap px-1.5 py-0.5 rounded ${
                                  isConnection 
                                    ? 'bg-[#C9473A] text-white' 
                                    : prefix.includes('公元前')
                                      ? 'bg-amber-100 text-amber-200 border border-amber-200'
                                      : 'bg-blue-50 text-blue-200 border border-blue-100'
                                }`}>
                                  {prefix.replace(/[【】]/g, '')}
                                </span>
                                <p className="font-sans leading-relaxed text-[11px] md:text-xs">
                                  {textContent}
                                </p>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Navigation button */}
              <div className="flex gap-4">
                <button
                  onClick={handleResetPuzzle}
                  className="font-sans text-xs text-[#9B9387] hover:text-[#F6F1E8] transition-colors border border-[#DDD3C3]/20 bg-[#211D1A]/80 backdrop-blur-sm px-4 py-1.5 rounded-full cursor-pointer flex items-center gap-1.5"
                >
                  重构本卷简牍
                </button>
                <button
                  onClick={onNext}
                  className="bg-[#C9A33A] hover:bg-[#C9A33A]/90 text-[#F6F1E8] font-brush text-sm tracking-widest px-6 py-2 rounded-full shadow-md cursor-pointer transition-all flex items-center gap-1.5"
                >
                  听，远古的情感回响 <ArrowRight size={14} />
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Footer hint */}
      <div className="flex justify-between items-center z-10 w-full mt-4 text-[10px] font-sans text-[#9B9387] border-t border-[#DDD3C3]/20 pt-3">
        <span>从流动的话语，到固定的文书。楚人将无形意识驯化为不朽简牍，信息时代由此发端。</span>
        <span className="text-[#C9A33A] font-semibold">散而能序，积少成多：这就是简牍信息技术的原点。</span>
      </div>

    </div>
  );
}
