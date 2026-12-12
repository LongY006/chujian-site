import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playGuqinPluck, playWaterRipple, playStampThud } from '../utils/audio';
import { Check, Sparkles, HelpCircle, Activity, RefreshCw } from 'lucide-react';

interface BindingClimaxProps {
  onNext: () => void;
  onPrev: () => void;
}

interface BambooSlip {
  id: number;
  text: string;
  pinyin: string;
  meaning: string;
  initialX: number;
  initialY: number;
  initialRotate: number;
}

const SLIP_CORPUS: BambooSlip[][] = [
  // Batch 1: Classic Philosophy & Literature (原有的精选)
  [
    { id: 1, text: "太一生水", pinyin: "tài yī shēng shuǐ", meaning: "郭店楚简《太一生水》：宇宙源起，水为万物之本。", initialX: -140, initialY: 120, initialRotate: -15 },
    { id: 2, text: "大器曼成", pinyin: "dà qì màn chéng", meaning: "老子楚简本：世传‘大器晚成’，楚系原本作‘曼成’。", initialX: -70, initialY: 100, initialRotate: 8 },
    { id: 3, text: "性自命出", pinyin: "xìng zì mìng chū", meaning: "郭店楚简《性自命出》：人之性情本自天命，由心流露。", initialX: 10, initialY: 130, initialRotate: -12 },
    { id: 4, text: "上下求索", pinyin: "shàng xià qiú suǒ", meaning: "屈原《离骚》：路漫漫其修远兮，吾将上下而求索。", initialX: 80, initialY: 110, initialRotate: 18 },
    { id: 5, text: "道恒无名", pinyin: "dào héng wú míng", meaning: "老子楚简本：大道恒常朴实无名，反虚入静至简至真。", initialX: 150, initialY: 90, initialRotate: -6 }
  ],
  // Batch 2: Chu Patriotism & Rituals (楚风爱国与礼乐)
  [
    { id: 1, text: "九歌东皇", pinyin: "jiǔ gē dōng huáng", meaning: "屈原《九歌·东皇太一》：楚国至高神祇祭祀礼赞之章。", initialX: -140, initialY: 110, initialRotate: -10 },
    { id: 2, text: "国殇魂归", pinyin: "guó shāng hún guī", meaning: "屈原《国殇》：歌颂战死沙场的楚国英烈，魂魄毅兮为鬼雄。", initialX: -70, initialY: 130, initialRotate: 14 },
    { id: 3, text: "橘颂贞志", pinyin: "jú sòng zhēn zhì", meaning: "屈原《橘颂》：托物言志，赞美橘树独立不迁之操。", initialX: 10, initialY: 95, initialRotate: -16 },
    { id: 4, text: "曾侯编钟", pinyin: "zēng hóu biān zhōng", meaning: "楚地礼乐重器：曾侯乙编钟，昭示荆楚乐律青铜工艺之巅。", initialX: 80, initialY: 120, initialRotate: 12 },
    { id: 5, text: "云梦大泽", pinyin: "yún mèng dà zé", meaning: "《左传》：楚之大泽云梦，吞吐日月，气象万千，宏伟广袤。", initialX: 150, initialY: 105, initialRotate: -8 }
  ],
  // Batch 3: Daoist Wisdom of Laozi (老子道家简水德)
  [
    { id: 1, text: "上善若水", pinyin: "shàng shàn ruò shuǐ", meaning: "老子楚简本：上善若水，水善利万物而不争，至柔至坚。", initialX: -140, initialY: 125, initialRotate: -12 },
    { id: 2, text: "虚极静笃", pinyin: "xū jí jìng dǔ", meaning: "老子楚简本：致虚极，守静笃。万物并作，吾以观其复。", initialX: -70, initialY: 95, initialRotate: 10 },
    { id: 3, text: "大巧若拙", pinyin: "dà qiǎo ruò zhuō", meaning: "老子楚简本：大直若屈，大巧若拙，大辩若讷，大成不盈。", initialX: 10, initialY: 115, initialRotate: -14 },
    { id: 4, text: "知足不辱", pinyin: "zhī zú bù rǔ", meaning: "老子楚简本：知足不辱，知止不殆，可以长久，全身退避。", initialX: 80, initialY: 135, initialRotate: 16 },
    { id: 5, text: "物形自宾", pinyin: "wù xíng zì bīn", meaning: "老子楚简本：万物将自宾，朴虽小，天下不敢臣，合于道者。", initialX: 150, initialY: 90, initialRotate: -8 }
  ],
  // Batch 4: Confucian Virtue on Slips (郭店儒家德行)
  [
    { id: 1, text: "尊德乐道", pinyin: "zūn dé lè dào", meaning: "郭店楚简《尊德义》：尊德义而远有耻，民治自本始。", initialX: -140, initialY: 115, initialRotate: -14 },
    { id: 2, text: "五行通达", pinyin: "wǔ xíng tōng dá", meaning: "郭店楚简《五行》：仁义礼智圣，形于内谓之德之行。", initialX: -70, initialY: 105, initialRotate: 8 },
    { id: 3, text: "忠信为本", pinyin: "zhōng xìn wéi běn", meaning: "楚简儒家简：为人谋而不忠乎？与朋友交而不信乎？", initialX: 10, initialY: 125, initialRotate: -10 },
    { id: 4, text: "德不孤邻", pinyin: "dé bù gū lín", meaning: "楚简论语：子曰德不孤，必有邻。心存仁心则众贤毕至。", initialX: 80, initialY: 95, initialRotate: 15 },
    { id: 5, text: "天命神圣", pinyin: "tiān mìng shén shèng", meaning: "楚简竹简儒家：顺天命，尽人事，行大义，立天地之身。", initialX: 150, initialY: 130, initialRotate: -6 }
  ]
];

interface RopeNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

export default function BindingClimax({ onNext, onPrev }: BindingClimaxProps) {
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [showPrompt, setShowPrompt] = useState(false);
  const activeSlips = SLIP_CORPUS[currentGroupIndex];

  // Array of slip IDs that have been successfully bound / sewn
  const [boundSlips, setBoundSlips] = useState<number[]>([]);
  const [correctSequence, setCorrectSequence] = useState<number[]>([]);
  const [errorSlipId, setErrorSlipId] = useState<number | null>(null);
  
  // Verlet Simulation States
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [mousePos, setMousePos] = useState({ x: 420, y: 300 });
  const [isHoveredNotch, setIsHoveredNotch] = useState<boolean>(false);
  const [upperPath, setUpperPath] = useState("");
  const [lowerPath, setLowerPath] = useState("");

  const NUM_NODES = 14;
  const upperRopeRef = React.useRef<RopeNode[]>([]);
  const lowerRopeRef = React.useRef<RopeNode[]>([]);

  // Guqin scales for sequential harmonious chord feedback (Pentatonic Scale - 宫商角徵羽)
  // C3 (130.81), D3 (146.83), E3 (164.81), G3 (196.00), A3 (220.00)
  const PENTATONIC_FREQS = [130.81, 146.83, 164.81, 196.00, 220.00];

  React.useEffect(() => {
    // Generate a randomized correct sequence of IDs [1, 2, 3, 4, 5]
    const ids = [1, 2, 3, 4, 5];
    const shuffled = [...ids].sort(() => Math.random() - 0.5);
    setCorrectSequence(shuffled);
  }, []);

  // Initialize Verlet Rope Nodes
  React.useEffect(() => {
    const upper: RopeNode[] = [];
    const lower: RopeNode[] = [];
    for (let i = 0; i < NUM_NODES; i++) {
      upper.push({ x: 100 + i * 16, y: 210, ox: 100 + i * 16, oy: 210 });
      lower.push({ x: 100 + i * 16, y: 410, ox: 100 + i * 16, oy: 410 });
    }
    upperRopeRef.current = upper;
    lowerRopeRef.current = lower;
  }, [correctSequence]);

  // Real-time Verlet Physics Solver loop
  React.useEffect(() => {
    let active = true;
    const step = () => {
      if (!active) return;
      if (upperRopeRef.current.length === 0 || lowerRopeRef.current.length === 0) {
        requestAnimationFrame(step);
        return;
      }

      const rect = containerRef.current?.getBoundingClientRect();
      const centerX = rect ? rect.width / 2 : 400;
      const centerY = rect ? rect.height / 2 : 310;

      const stepIdx = boundSlips.length;

      // Thread starting anchor: last bound slip's notches OR the left side wall (100)
      const startX = stepIdx === 0 ? 100 : centerX + (-130 + (stepIdx - 1) * 64);
      const startYUpper = 210;
      const startYLower = 410;

      // Default target of the threads: follows user's cursor
      let targetX = mousePos.x;
      let targetYUpper = mousePos.y - 45;
      let targetYLower = mousePos.y + 45;

      // Snap Adhesion logic
      const nextId = correctSequence[stepIdx];
      const nextSlip = activeSlips.find(s => s.id === nextId);

      if (nextSlip) {
        const slipX = centerX + nextSlip.initialX;
        const slipY = centerY + nextSlip.initialY;

        // Coordinates of target's notches
        const snapX = slipX;
        const snapYUpper = slipY - 92;
        const snapYLower = slipY + 92;

        const distToNotches = Math.min(
          Math.hypot(mousePos.x - snapX, mousePos.y - snapYUpper),
          Math.hypot(mousePos.x - snapX, mousePos.y - snapYLower)
        );

        if (distToNotches < 65) {
          // Magnetize / Snap the thread endpoint onto the bamboo notch!
          targetX = snapX;
          targetYUpper = snapYUpper;
          targetYLower = snapYLower;
          if (!isHoveredNotch) {
            setIsHoveredNotch(true);
          }
        } else {
          if (isHoveredNotch) {
            setIsHoveredNotch(false);
          }
        }
      } else {
        if (isHoveredNotch) {
          setIsHoveredNotch(false);
        }
      }

      // Physics Constraint Resolution
      const solveRope = (rope: RopeNode[], sX: number, sY: number, tX: number, tY: number) => {
        // 1. Verlet Forces
        for (let i = 0; i < rope.length; i++) {
          const node = rope[i];
          if (i === 0) {
            node.x = sX;
            node.y = sY;
          } else if (i === rope.length - 1) {
            node.x = tX;
            node.y = tY;
          } else {
            const vx = (node.x - node.ox) * 0.94;
            const vy = (node.y - node.oy) * 0.94;
            node.ox = node.x;
            node.oy = node.y;
            node.x += vx;
            node.y += vy + 0.35; // gravity sag
          }
        }

        // 2. Multi-pass distance solver (creates spring elasticity)
        const segmentLen = 17;
        for (let iter = 0; iter < 8; iter++) {
          rope[0].x = sX;
          rope[0].y = sY;
          rope[rope.length - 1].x = tX;
          rope[rope.length - 1].y = tY;

          for (let i = 0; i < rope.length - 1; i++) {
            const n1 = rope[i];
            const n2 = rope[i + 1];
            const dx = n2.x - n1.x;
            const dy = n2.y - n1.y;
            const dist = Math.hypot(dx, dy);
            const diff = segmentLen - dist;
            const pct = (diff / (dist || 1)) * 0.5;
            const ox = dx * pct;
            const oy = dy * pct;

            if (i > 0) {
              n1.x -= ox;
              n1.y -= oy;
            }
            if (i + 1 < rope.length - 1) {
              n2.x += ox;
              n2.y += oy;
            }
          }
        }

        // Generate SVG Path
        let pathStr = `M ${rope[0].x} ${rope[0].y}`;
        for (let i = 1; i < rope.length; i++) {
          pathStr += ` L ${rope[i].x} ${rope[i].y}`;
        }
        return pathStr;
      };

      setUpperPath(solveRope(upperRopeRef.current, startX, startYUpper, targetX, targetYUpper));
      setLowerPath(solveRope(lowerRopeRef.current, startX, startYLower, targetX, targetYLower));

      requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
    return () => { active = false; };
  }, [boundSlips, correctSequence, mousePos, isHoveredNotch]);

  const handleBindSlip = (id: number) => {
    if (boundSlips.includes(id)) return;
    
    // Check if clicked ID is the NEXT one in the correctSequence
    const nextExpectedId = correctSequence[boundSlips.length];
    if (id !== nextExpectedId) {
      playStampThud();
      setErrorSlipId(id);
      setTimeout(() => setErrorSlipId(null), 1000);
      return;
    }
    
    // Play Guqin harmonic pitch depending on sequence step to make it sound like a beautiful melody!
    const stepIndex = boundSlips.length;
    const frequency = PENTATONIC_FREQS[stepIndex % PENTATONIC_FREQS.length];
    playGuqinPluck(frequency);
    
    setBoundSlips((prev) => [...prev, id]);

    // Small water splash ripple
    playWaterRipple();
  };

  const handleReset = () => {
    setBoundSlips([]);
    // Shuffling again upon reset for rich endless randomized replay!
    const ids = [1, 2, 3, 4, 5];
    const shuffled = [...ids].sort(() => Math.random() - 0.5);
    setCorrectSequence(shuffled);
    playWaterRipple();
  };

  const isAllBound = boundSlips.length === activeSlips.length;

  return (
    <div className="relative w-full h-[650px] select-none overflow-hidden flex flex-col justify-between py-10 px-6 border border-black/10 rounded-xl shadow-md"
      style={{
        backgroundImage: 'radial-gradient(rgba(244, 240, 230, 0.55) 1px, transparent 1px), radial-gradient(rgba(244, 240, 230, 0.45) 1px, transparent 1px), url(/bg-landing.png)',
        backgroundSize: '8px 8px, 8px 8px, cover',
        backgroundPosition: '0 0, 4px 4px, center',
        backgroundColor: '#f4f0e6',
      }}>
      
      {/* Top Header */}
      <div className="flex justify-between items-center z-10 w-full">
        <button
          onClick={onPrev}
          className="font-sans text-xs text-[#7a7a7a] hover:text-[#1a1a1a] transition-colors border border-black/10 bg-[#F4F0E6]/80 backdrop-blur-sm px-3 py-1 rounded-full cursor-pointer"
        >
          ← 沉浸工艺
        </button>

        <div className="text-center">
          <span className="font-brush text-xs text-[#C73B3B] tracking-[0.15em] font-semibold uppercase">
            核心高潮 · 肆
          </span>
          <h2 className="font-brush text-3xl tracking-wide text-[#1a1a1a] mt-0.5">
            丝 丝 入 扣
          </h2>
          <p className="font-sans text-[10px] tracking-[0.2em] text-[#7a7a7a] uppercase mt-0.5">
            Interactive Elastic Thread Binding
          </p>
        </div>

        <button
          onClick={onNext}
          disabled={!isAllBound}
          className={`font-sans text-xs font-semibold transition-all border px-4 py-1 rounded-full cursor-pointer ${
            isAllBound
              ? 'text-[#C73B3B] border-[#C73B3B]/50 hover:bg-[#C73B3B]/5 bg-[#F4F0E6]/80 backdrop-blur-sm'
              : 'text-[#a09984] border-black/5 bg-gray-100/30 cursor-not-allowed'
          }`}
        >
          尾声书写题跋 →
        </button>
      </div>

      {/* Main Sandbox Interactive Stage */}
      <div 
        ref={containerRef}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
          });
        }}
        onClick={() => {
          if (isHoveredNotch && !isAllBound) {
            const nextExpectedId = correctSequence[boundSlips.length];
            if (nextExpectedId) {
              handleBindSlip(nextExpectedId);
            }
          }
        }}
        className="flex-1 w-full relative flex items-center justify-center cursor-none"
      >
        
        {/* Helper prompt box */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center bg-[#F4F0E6]/95 backdrop-blur-sm border border-black/10 p-2.5 rounded-lg w-[460px] pointer-events-auto text-center shadow-md">
          <div className="flex items-center justify-between w-full">
            <p className="font-sans text-xs text-[#4a4a4a] flex items-center gap-1.5">
              <HelpCircle size={14} className="text-[#C73B3B] shrink-0" />
              <span>拖拽红丝线至契口，产生吸附感后点击穿联。</span>
            </p>
            <button
              type="button"
              onClick={() => {
                setShowPrompt(!showPrompt);
                playWaterRipple();
              }}
              className="text-[10px] font-sans text-[#C73B3B] hover:text-[#b32b2b] border border-[#C73B3B]/30 hover:bg-[#C73B3B]/5 px-2 py-0.5 rounded cursor-pointer transition-all select-none"
            >
              {showPrompt ? "隐藏顺序提示" : "显示顺序提示"}
            </button>
          </div>
          
          <AnimatePresence>
            {showPrompt && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden w-full flex flex-col items-center mt-2 pt-2 border-t border-black/5"
              >
                <span className="text-[10px] font-sans text-gray-500 uppercase tracking-wider mb-1.5">楚简语义排序规范（顺序错位无法合缝）：</span>
                {/* Dynamic Randomized Correct Sequence list */}
                <div className="flex gap-1.5 justify-center items-center px-3 py-1 bg-[#C73B3B]/5 border border-[#C73B3B]/10 rounded font-brush text-xs text-[#C73B3B] w-full flex-wrap">
                  {correctSequence.length > 0 ? (
                    correctSequence.map((id, index) => {
                      const slip = activeSlips.find(s => s.id === id);
                      const isFound = boundSlips.includes(id);
                      return (
                        <span key={id} className={`flex items-center gap-0.5 ${isFound ? 'line-through text-gray-400 opacity-60' : 'font-bold'}`}>
                          <span>{index + 1}.</span>
                          <span>{slip?.text}</span>
                          {index < correctSequence.length - 1 && <span className="text-gray-300 font-sans mx-0.5">→</span>}
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-gray-400 text-[10px]">卦序排布中...</span>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Error warning badge */}
        <AnimatePresence>
          {errorSlipId && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [1, 1.05, 0.98, 1], opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="absolute top-28 bg-red-700 text-white border border-red-500 px-4 py-1.5 rounded-lg text-xs font-brush tracking-widest z-30 flex items-center gap-2 shadow-md"
            >
              <span className="inline-block w-2 h-2 rounded-full bg-white animate-ping"></span>
              <span>契度错位 ‧ 顺序不符 ‧ 重新点选！</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 2 Light Ink horizontal binding cords (麻绳) crossing the screen */}
        <div className="absolute inset-x-0 top-1/3 h-0.5 bg-gradient-to-r from-transparent via-[#a89e82]/50 to-transparent pointer-events-none"></div>
        <div className="absolute inset-x-0 bottom-1/3 h-0.5 bg-gradient-to-r from-transparent via-[#a89e82]/50 to-transparent pointer-events-none"></div>

        {/* Verlet Elastic Thread SVG Layout */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {/* Base guiding lines */}
          <line x1="100" y1="210" x2="700" y2="210" stroke="#c3b89e" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
          <line x1="100" y1="410" x2="700" y2="410" stroke="#c3b89e" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />

          {/* Render already Bound rigid red binding paths */}
          {activeSlips.map((slip, idx) => {
            const isBound = boundSlips.includes(slip.id);
            if (!isBound) return null;

            const bindOrderIdx = boundSlips.indexOf(slip.id);
            const finalX = 220 + bindOrderIdx * 64; 
            
            return (
              <g key={`rigid-rope-${slip.id}`} opacity="0.9">
                {/* Upper Knot loop around notch */}
                <path 
                  d={`M ${finalX - 8} 210 Q ${finalX} 196 ${finalX + 8} 210 Q ${finalX} 224 ${finalX - 8} 210`} 
                  fill="none" 
                  stroke="#C73B3B" 
                  strokeWidth="2.5" 
                />
                {/* Lower Knot loop around notch */}
                <path 
                  d={`M ${finalX - 8} 410 Q ${finalX} 396 ${finalX + 8} 410 Q ${finalX} 424 ${finalX - 8} 410`} 
                  fill="none" 
                  stroke="#C73B3B" 
                  strokeWidth="2.5" 
                />

                {/* Fixed connections between consecutive bound slips */}
                {bindOrderIdx > 0 && (
                  <>
                    <path 
                      d={`M ${finalX - 64} 210 Q ${(finalX - 64 + finalX)/2} 212 ${finalX} 210`}
                      fill="none"
                      stroke="#C73B3B"
                      strokeWidth="2"
                    />
                    <path 
                      d={`M ${finalX - 64} 410 Q ${(finalX - 64 + finalX)/2} 412 ${finalX} 410`}
                      fill="none"
                      stroke="#C73B3B"
                      strokeWidth="2"
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* ACTIVE VERLET INTEGRATION STRINGS - linking bound part to user's cursor */}
          {!isAllBound && (
            <g>
              <path d={upperPath} fill="none" stroke="#C73B3B" strokeWidth="2.5" className="drop-shadow-sm" />
              <path d={lowerPath} fill="none" stroke="#C73B3B" strokeWidth="2.5" className="drop-shadow-sm" />
            </g>
          )}
        </svg>

        {/* Loose / Bound Slips Container */}
        <div className="relative w-full h-[380px] max-w-4xl flex items-center justify-center">
          {activeSlips.map((slip) => {
            const isBound = boundSlips.includes(slip.id);
            const bindOrderIdx = boundSlips.indexOf(slip.id);
            const targetX = -130 + bindOrderIdx * 64; // central alignment offset matching bind sequence
            
            const nextExpectedId = correctSequence[boundSlips.length];
            const isNextExpected = slip.id === nextExpectedId;

            return (
              <motion.div
                key={slip.id}
                initial={{
                  x: slip.initialX,
                  y: slip.initialY,
                  rotate: slip.initialRotate,
                }}
                animate={{
                  // When bound, lock into neat scroll grid, otherwise scatter
                  x: isBound ? targetX : slip.initialX,
                  y: isBound ? 0 : slip.initialY,
                  rotate: isBound ? 0 : (errorSlipId === slip.id ? [slip.initialRotate, slip.initialRotate - 5, slip.initialRotate + 5, slip.initialRotate] : slip.initialRotate),
                  scale: isBound ? 1.05 : (errorSlipId === slip.id ? 0.95 : (isNextExpected ? 1.03 : 1.0)),
                }}
                transition={{
                  type: 'spring',
                  damping: 15,
                  stiffness: 75,
                  // Explicitly specify tween here to bypass motion's spring two keyframes exception
                  rotate: { type: 'tween', duration: 0.4, ease: 'easeInOut' }
                }}
                onClick={(e) => {
                  e.stopPropagation(); // Prevents click bubbling up to the stage container click listener
                  handleBindSlip(slip.id);
                }}
                className={`absolute w-12 h-64 rounded bg-[#eadcb2] border shadow-md flex flex-col justify-between items-center py-4 px-1.5 cursor-pointer transition-colors duration-200 ${
                  isBound 
                    ? 'shadow-[#C73B3B]/10 hover:brightness-105 border-[#C73B3B]/50' 
                    : errorSlipId === slip.id 
                      ? 'border-red-600 shadow-lg shadow-red-500/20 bg-red-50'
                      : isNextExpected
                        ? 'border-[#C73B3B] ring-2 ring-[#C73B3B]/15 shadow-lg shadow-[#C73B3B]/10 animate-[pulse_2s_infinite]'
                        : 'border-[#a49162] hover:rotate-0 hover:scale-105 hover:shadow-lg hover:border-[#C73B3B]'
                }`}
                style={{
                  backgroundImage: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.03) 10%, transparent 90%)'
                }}
              >
                {/* Wood grains detail */}
                <div className="absolute inset-y-0 left-2 w-[1px] bg-black/10"></div>
                <div className="absolute inset-y-0 right-2 w-[1px] bg-black/10"></div>

                {/* Upper notch knot indicator */}
                <div className={`absolute top-[28px] left-0 w-1.5 h-3 bg-[#F4F0E6] border-y border-r rounded-r ${isNextExpected && !isBound ? 'border-[#C73B3B] bg-[#C73B3B]/10' : 'border-[#a49162]'}`}></div>
                <div className={`absolute top-[28px] right-0 w-1.5 h-3 bg-[#F4F0E6] border-y border-l rounded-l ${isNextExpected && !isBound ? 'border-[#C73B3B] bg-[#C73B3B]/10' : 'border-[#a49162]'}`}></div>

                {/* Lower notch knot indicator */}
                <div className={`absolute bottom-[28px] left-0 w-1.5 h-3 bg-[#F4F0E6] border-y border-r rounded-r ${isNextExpected && !isBound ? 'border-[#C73B3B] bg-[#C73B3B]/10' : 'border-[#a49162]'}`}></div>
                <div className={`absolute bottom-[28px] right-0 w-1.5 h-3 bg-[#F4F0E6] border-y border-l rounded-l ${isNextExpected && !isBound ? 'border-[#C73B3B] bg-[#C73B3B]/10' : 'border-[#a49162]'}`}></div>

                {/* Custom Calligraphy Text inside (Fresh-written thick dark ink) */}
                <div className="flex-1 flex items-center justify-center">
                  <span className="writing-vertical font-brush text-base tracking-[0.3em] text-[#1a1a1a] select-none font-semibold">
                    {slip.text}
                  </span>
                </div>

                {/* Tiny seal accent on loose slip to attract clicks */}
                {!isBound && (
                  <div className={`absolute -top-2 right-1.5 text-[7px] font-brush p-0.5 rounded-sm shadow-sm animate-bounce leading-none ${isNextExpected ? 'bg-[#C73B3B] text-[#f4f0e6]' : 'bg-[#a49162] text-white'}`}>
                    {isNextExpected ? '穿' : '简'}
                  </div>
                )}

                {/* Bound Cinnabar knot spot */}
                {isBound && (
                  <div className="absolute top-[32px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#C73B3B] z-10 animate-pulse"></div>
                )}
                {isBound && (
                  <div className="absolute bottom-[32px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#C73B3B] z-10 animate-pulse"></div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Beautiful Floating Thread Needle indicator following the cursor */}
        {!isAllBound && (
          <div 
            className="absolute pointer-events-none text-2xl z-40 transition-transform duration-75"
            style={{
              left: mousePos.x + 2,
              top: mousePos.y - 12,
              filter: 'drop-shadow(2px 3px 4px rgba(199,59,59,0.35))',
              transform: isHoveredNotch ? 'scale(1.25) rotate(-15deg)' : 'scale(1) rotate(15deg)'
            }}
          >
            🪡
          </div>
        )}

        {/* Master Success screen when all bound */}
        <AnimatePresence>
          {isAllBound && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute right-4 bottom-4 w-[280px] bg-[#F4F0E6]/90 backdrop-blur-sm border border-[#C73B3B] p-4 rounded-xl shadow-lg z-40"
            >
              <div className="flex items-center gap-1.5">
                <div className="bg-[#C73B3B] text-white p-1 rounded-full">
                  <Check size={14} />
                </div>
                <h4 className="font-brush text-lg text-[#1a1a1a]">编联集大成！</h4>
              </div>
              <p className="font-sans text-xs text-[#5a5a5a] leading-relaxed mt-2">
                五枚简册已被丝丝入扣地穿联成一部完整的《简牍小卷》。丝线如古琴之弦，锁扣坚固。
              </p>
              
              <div className="flex gap-2 mt-3.5">
                <button
                  onClick={handleReset}
                  className="flex-1 font-sans text-[11px] text-[#7a7a7a] hover:text-[#1a1a1a] py-1 border border-[#d3caa9] rounded cursor-pointer transition-colors"
                >
                  解开重织
                </button>
                <button
                  onClick={onNext}
                  className="flex-1 bg-[#C73B3B] hover:bg-[#C73B3B]/95 text-white font-brush text-xs py-1.5 rounded cursor-pointer shadow-md transition-all flex items-center justify-center gap-1"
                >
                  <Sparkles size={11} /> 卷轴题跋
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Reset & Change Batch buttons on bottom left */}
      {!isAllBound && (
        <div className="absolute bottom-16 left-8 z-10 flex gap-2">
          {boundSlips.length > 0 && (
            <button
              onClick={handleReset}
              className="font-sans text-xs text-[#7a7a7a] hover:text-[#1a1a1a] border border-black/10 bg-[#F4F0E6]/80 backdrop-blur-sm px-3 py-1 rounded cursor-pointer"
            >
              重置编织
            </button>
          )}
          <button
            onClick={() => {
              playWaterRipple();
              const nextGroupIdx = (currentGroupIndex + 1) % SLIP_CORPUS.length;
              setCurrentGroupIndex(nextGroupIdx);
              setBoundSlips([]);
              const ids = [1, 2, 3, 4, 5];
              const shuffled = [...ids].sort(() => Math.random() - 0.5);
              setCorrectSequence(shuffled);
            }}
            className="font-sans text-xs text-[#C73B3B] hover:text-[#b32b2b] border border-[#C73B3B]/20 bg-[#F4F0E6]/80 backdrop-blur-sm px-3 py-1 rounded cursor-pointer flex items-center gap-1"
          >
            <RefreshCw size={11} /> 换一批简牍
          </button>
        </div>
      )}

      {/* Progress tracker */}
      <div className="absolute right-8 bottom-16 flex items-center gap-2 pointer-events-none z-10 bg-[#F4F0E6]/90 backdrop-blur-sm border border-[#C73B3B]/10 py-1.5 px-3 rounded-lg shadow-sm">
        <Activity size={12} className="text-[#C73B3B] animate-pulse" />
        <span className="font-sans text-[11px] text-[#7a7a7a]">
          绑定状态: {boundSlips.length} / {activeSlips.length}
        </span>
      </div>

      {/* Bottom info */}
      <div className="flex justify-between items-center z-10 w-full text-[10px] font-sans text-[#7a7a7a] border-t border-black/10 pt-3">
        <span>朱砂红熟丝编联，八字回旋：湖北郭店与包山楚简均采用此等契口朱丝绑缚之古法，使其永不松脱。</span>
        <span className="text-[#C73B3B] font-semibold">五音律鸣，楚简成编。</span>
      </div>
    </div>
  );
}
