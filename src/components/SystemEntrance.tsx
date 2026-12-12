import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playGuqinPluck, playWaterRipple, playStampThud, playWoodScrape } from '../utils/audio';
import { 
  Sparkles, Heart, Users, Shield, Compass, ArrowRight, 
  RotateCcw, Hand, Activity, HelpCircle, Camera, RefreshCw 
} from 'lucide-react';

interface SystemEntranceProps {
  onSelectPath: (pathId: 'individual' | 'social' | 'state' | 'civilization') => void;
  selectedPath: string | null;
}

type SelectionSubState = 'carousel' | 'highlight' | 'detail';

const BACKGROUND_SLIPS = [
  // Top Left & Top Edge
  { chars: ["太", "一", "生", "水", "水", "反", "辅", "太", "一"], left: "5%", top: "6%", rotate: -15, scale: 0.85 },
  { chars: ["告", "于", "少", "司", "命", "请", "祓", "除", "祥"], left: "11%", top: "-10%", rotate: 12, scale: 0.8 },
  { chars: ["良", "辰", "吉", "日", "两", "姓", "结", "盟", "誓"], left: "16%", top: "12%", rotate: -8, scale: 0.75 },
  // Top Center & Right Edge
  { chars: ["边", "境", "急", "发", "速", "调", "精", "兵", "戈"], left: "44%", top: "16%", rotate: 18, scale: 0.8 },
  { chars: ["郢", "都", "大", "史", "刀", "笔", "留", "墨", "迹"], left: "50%", top: "-14%", rotate: -10, scale: 0.85 },
  { chars: ["庄", "周", "梦", "蝶", "物", "我", "齐", "一", "虚"], left: "81%", top: "8%", rotate: -16, scale: 0.9 },
  { chars: ["屈", "平", "九", "歌", "湘", "君", "湘", "夫", "人"], left: "87%", top: "-8%", rotate: 15, scale: 0.8 },
  // Bottom Left Corner & Margins
  { chars: ["老", "子", "曰", "道", "可", "道", "非", "恒", "道"], left: "2%", top: "45%", rotate: 22, scale: 0.95 },
  { chars: ["上", "善", "若", "水", "水", "善", "利", "万", "物"], left: "8%", top: "36%", rotate: -12, scale: 0.85 },
  // Bottom Right Corner & Margins
  { chars: ["圣", "人", "执", "左", "契", "而", "不", "责", "于"], left: "86%", top: "42%", rotate: -25, scale: 0.95 },
  { chars: ["天", "地", "不", "仁", "以", "万", "物", "为", "刍"], left: "93%", top: "32%", rotate: 14, scale: 0.9 },
  // Left Edge Center & Lower Left
  { chars: ["路", "漫", "漫", "其", "修", "远", "兮", "吾", "将"], left: "-2%", top: "20%", rotate: 5, scale: 0.8 },
  // Right Edge Center & Lower Right
  { chars: ["魂", "兮", "归", "来", "南", "方", "不", "可", "止"], left: "96%", top: "10%", rotate: -8, scale: 0.85 },
  // Bottom Center-Left & Center-Right Base Connectors
  { chars: ["民", "之", "饥", "以", "其", "上", "食", "税", "之"], left: "22%", top: "58%", rotate: 38, scale: 0.75 },
  { chars: ["国", "之", "大", "事", "在", "祀", "与", "戎", "也"], left: "74%", top: "55%", rotate: -38, scale: 0.75 },
];

const FLOATING_ANCIENT_CHARS = [
  { char: "楚", x: 7, y: 15, rotate: -15 },
  { char: "简", x: 13, y: 80, rotate: 10 },
  { char: "灋", x: 46, y: 75, rotate: 5 },
  { char: "𤀚", x: 49, y: 15, rotate: -12 },
  { char: "盟", x: 83, y: 18, rotate: 25 },
  { char: "毉", x: 89, y: 70, rotate: -8 },
  { char: "祀", x: 15, y: 45, rotate: 18 },
  { char: "寿", x: 85, y: 45, rotate: -20 },
];

const PATH_INFOS = {
  individual: {
    id: 'individual' as const,
    name: "个体层 ‧ 一念动心",
    classical: "「巫医祝祷 ‧ 生命呼救」",
    systemTitle: "个人层 · 生命记录",
    mainTitle: "疾病祷告",
    originalText: [
      "疾发心腹，高热反复。",
      "告于少司命，请祓除不祥。",
      "保我贞吉，永无病灾。"
    ],
    translation: "当疾病与痛苦降临时，楚人向司掌寿命的神祇少司命默默祷告。信息并不冰冷，它记录着两千年前一个真实肉身求生的颤抖与真挚祈愿。",
    sceneText: "楚地潮湿的夜里，油灯摇曳。卧榻上的亲人高热不退，家人在黑暗中点燃香草，叩首祈祷。少司命的神像在烟雾中影影绰绰。执笔人手腕颤抖，一笔一划在湿润的竹片上记下这些真切的求告。这是生命微弱却顽强的呼喊，被刻入不朽的竹简。",
    tags: ["生命求索", "对抗疾病", "巫医信仰", "凡人微声"],
    storyGuide: "从这卷简出发，你将感触两千年前一个脆弱个体的求生体温与生命记录。",
    visualStyle: {
      color: "#C73B3B",
      glowingColor: "rgba(199, 59, 59, 0.4)",
      themeParticles: "heartbeat"
    }
  },
  social: {
    id: 'social' as const,
    name: "社会层 ‧ 相知相奉",
    classical: "「两姓结姻 ‧ 盟誓书契」",
    systemTitle: "社会层 · 日常秩序",
    mainTitle: "婚姻聘礼",
    originalText: [
      "良辰吉日，两姓结盟。",
      "备齐礼帛，宗族见证。",
      "信誓旦旦，永结同心。"
    ],
    translation: "在楚人世俗中，婚姻与社交不仅是浪漫，更是需要文字落地的契约纽带。一卷简书，在见证承诺的同时，固化了家族相敬相奉、互信互助的规则。",
    sceneText: "大夫家宅，红烛高照。两族长辈相对而坐，金石之礼陈列堂前。两姓之好不仅是两情相悦，更是宗族秩序的基石。书吏铺开上好的青竹，笔锋稳健地录下聘礼之数与盟誓之言。红丝穿简，编联成册，古老的承诺从此有了字据与岁月沉淀的力量。",
    tags: ["契约伦理", "宗族互信", "日常温情", "社会纽带"],
    storyGuide: "从这卷简出发，你将步入两千年前温情脉脉的婚盟日常与社会契约秩序。",
    visualStyle: {
      color: "#8B95A5",
      glowingColor: "rgba(139, 149, 165, 0.4)",
      themeParticles: "weddingKnots"
    }
  },
  state: {
    id: 'state' as const,
    name: "国家层 ‧ 筚路蓝缕",
    classical: "「战报律令 ‧ 调兵铁令」",
    systemTitle: "国家层 · 治理系统",
    mainTitle: "战报律令",
    originalText: [
      "边境急发，速调精兵。",
      "星夜兼程，戌时必达。",
      "迟误军机，律令斩首。"
    ],
    translation: "当国家危机爆发，王王意志化作绝对的简册指令。军令所指，千军万马随之转动。国家的权力与纪律，随红丝缠绕的竹简在荆楚边防上精准传达。",
    sceneText: "烽火台上，军情急如星火。斥候策马奔入官署，风尘仆仆。大良造面色凝重，连夜起草兵书与调兵律令。军中刀笔吏手起刀落，在劈好的狭长竹简上，蘸饱浓黑的漆墨，疾书军令。竹简编联，盖上朱红玺印。这一卷简，即将催动千万楚军热血奔赴疆场。",
    tags: ["政令权流", "战争动员", "严格法度", "帝国神经"],
    storyGuide: "从这卷简出发，你将见证战国烽火中冷峻而高效的国家治理机器。",
    visualStyle: {
      color: "#5C6B73",
      glowingColor: "rgba(92, 107, 115, 0.4)",
      themeParticles: "ironFire"
    }
  },
  civilization: {
    id: 'civilization' as const,
    name: "文明层 ‧ 太一生水",
    classical: "「太一生水 ‧ 复归其根」",
    systemTitle: "文明层 · 解释系统",
    mainTitle: "太一生水",
    originalText: [
      "太一生水。",
      "水反辅太一，是以成天。",
      "天反辅太一，是以成地。"
    ],
    translation: "在楚人的理解中，世界并不是由单一力量直线生成，而是太一、水、天、地之间相互依托、彼此成全的结果。万物由此而生，文明也由此而续。",
    sceneText: "兰台静室，一炉冷香。学者们盘膝而坐，仰望星空。混沌的宇宙起源如何被理解？流动的思想如何不随生命流逝而湮灭？他们饱蘸漆墨，在简册上落笔“太一生水”。文字打破了时间禁锢，让思想构筑成恒久的解释系统体系。",
    tags: ["天地生成", "万物互辅", "楚人宇宙观", "文明叙事"],
    storyGuide: "从这卷简出发，你将进入楚人理解天地与万物的方式。",
    visualStyle: {
      color: "#D4AF37",
      glowingColor: "rgba(212, 175, 55, 0.4)",
      themeParticles: "cosmicWhirl"
    }
  }
};

const SYSTEMS_LIST = [PATH_INFOS.individual, PATH_INFOS.social, PATH_INFOS.state, PATH_INFOS.civilization];

export default function SystemEntrance({ onSelectPath, selectedPath }: SystemEntranceProps) {
  const [currentStage, setCurrentStage] = useState<'intro' | 'systems'>('intro');
  const [lineIndex, setLineIndex] = useState(0);

  // Sub-stages for systems choice: 'carousel' | 'highlight' | 'detail'
  const [selectionSubState, setSelectionSubState] = useState<SelectionSubState>('carousel');
  const [activeIndex, setActiveIndex] = useState<number>(3); // Default highlighting the beautiful 'civilization' path
  const [chosenPath, setChosenPath] = useState<'individual' | 'social' | 'state' | 'civilization' | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Camera State (Real Webcam integration for landing page flashlight)
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraPos, setCameraPos] = useState({ x: 300, y: 200 });
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const inactiveCountRef = useRef(0);
  const [trackedHand, setTrackedHand] = useState<{ x: number, y: number, active: boolean }>({ x: 0.5, y: 0.5, active: false });

  const toggleCamera = async () => {
    if (cameraEnabled) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setCameraEnabled(false);
      setTrackedHand({ x: 0.5, y: 0.5, active: false });
    } else {
      setCameraLoading(true);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 320, height: 240, facingMode: 'user' } 
        });
        streamRef.current = stream;
        setCameraEnabled(true);
      } catch (err) {
        console.error("Camera access failed:", err);
        alert("未检测到可用摄像头或未授权摄像头权限。系统已为您启动【高精生涩红外手电筒模拟】，您可以继续通过鼠标移动在暗室中探索楚简！");
        setCameraEnabled(true); // Fallback simulating camera controls
      } finally {
        setCameraLoading(false);
      }
    }
  };

  useEffect(() => {
    if (cameraEnabled && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraEnabled]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Frame Difference Tracking Loop
  useEffect(() => {
    if (!cameraEnabled) return;
    
    let active = true;
    const canvas = document.createElement('canvas');
    canvas.width = 80;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    
    let frameId: number;
    
    const processFrame = () => {
      if (!active) return;
      
      const video = videoRef.current;
      if (video && video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
        ctx.drawImage(video, 0, 0, 80, 60);
        const imgData = ctx.getImageData(0, 0, 80, 60);
        const data = imgData.data;
        
        if (prevFrameRef.current) {
          const prev = prevFrameRef.current;
          let sumX = 0;
          let sumY = 0;
          let count = 0;
          
          for (let y = 0; y < 60; y++) {
            for (let x = 0; x < 80; x++) {
              const idx = (y * 80 + x) * 4;
              const rDiff = Math.abs(data[idx] - prev[idx]);
              const gDiff = Math.abs(data[idx+1] - prev[idx+1]);
              const bDiff = Math.abs(data[idx+2] - prev[idx+2]);
              
              if (rDiff + gDiff + bDiff > 70) {
                sumX += (80 - x); // Mirror X to match display
                sumY += y;
                count++;
              }
            }
          }
          
          if (count > 45) {
            inactiveCountRef.current = 0; // reset decay counter
            const rawCX = sumX / count;
            const rawCY = sumY / count;
            const normX = rawCX / 80;
            const normY = rawCY / 60;
            
            setTrackedHand(prevHand => {
              const smoothX = prevHand.x + (normX - prevHand.x) * 0.15; // smoother factor
              const smoothY = prevHand.y + (normY - prevHand.y) * 0.15;
              
              // Map to container dimensions
              if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                setCameraPos({
                  x: smoothX * rect.width,
                  y: smoothY * rect.height
                });
              }
              
              return { x: smoothX, y: smoothY, active: true };
            });
          } else {
            // Decaying active status slowly if motion pauses
            inactiveCountRef.current++;
            if (inactiveCountRef.current > 45) {
              setTrackedHand(prevHand => ({ ...prevHand, active: false }));
            }
          }
        }
        
        if (!prevFrameRef.current || prevFrameRef.current.length !== data.length) {
          prevFrameRef.current = new Uint8ClampedArray(data.length);
        }
        prevFrameRef.current.set(data);
      }
      
      frameId = requestAnimationFrame(processFrame);
    };
    
    const delayTimer = setTimeout(() => {
      frameId = requestAnimationFrame(processFrame);
    }, 1000);
    
    return () => {
      active = false;
      cancelAnimationFrame(frameId);
      clearTimeout(delayTimer);
    };
  }, [cameraEnabled]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const INTRO_LINES = [
    "楚简，并不只是书。",
    "它记录一个人的身体、情绪与祈愿，",
    "也保存一家人的关系、礼俗与日常；",
    "它传递国家的命令、边事与秩序，",
    "也写下楚人理解天地与万物的方式。",
    "竹简之上，不只有文字，也有楚人组织生活、理解世界的方式。"
  ];

  useEffect(() => {
    if (currentStage !== 'intro') return;
    if (lineIndex < INTRO_LINES.length) {
      const timer = setTimeout(() => {
        setLineIndex((prev) => prev + 1);
        if (lineIndex % 2 === 0) {
          playGuqinPluck(110 + (lineIndex * 15));
        }
      }, 1800);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setCurrentStage('systems');
        playWaterRipple();
        playGuqinPluck(220);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [lineIndex, currentStage]);

  const handleIntroClick = () => {
    if (lineIndex < INTRO_LINES.length) {
      setLineIndex(INTRO_LINES.length);
      playGuqinPluck(180);
    } else {
      setCurrentStage('systems');
      playWaterRipple();
      playGuqinPluck(220);
    }
  };

  // Gestures simulated commands
  const handleMoveLeft = () => {
    setActiveIndex((prev) => (prev === 0 ? SYSTEMS_LIST.length - 1 : prev - 1));
    playWoodScrape();
    playGuqinPluck(140 + activeIndex * 20);
  };

  const handleMoveRight = () => {
    setActiveIndex((prev) => (prev === SYSTEMS_LIST.length - 1 ? 0 : prev + 1));
    playWoodScrape();
    playGuqinPluck(140 + activeIndex * 20);
  };

  const handleConfirmGrasp = () => {
    const selected = SYSTEMS_LIST[activeIndex];
    setChosenPath(selected.id);
    setSelectionSubState('highlight');
    playStampThud();
    playGuqinPluck(392); // high note

    // auto delay transition to detail
    setTimeout(() => {
      setSelectionSubState('detail');
      playWaterRipple();
      playGuqinPluck(220); // Deep resonant chord
    }, 1800);
  };

  const handleDirectSelect = (index: number) => {
    setActiveIndex(index);
    playWaterRipple();
    playGuqinPluck(150 + index * 30);
  };

  const handleGoBackToCarousel = () => {
    setSelectionSubState('carousel');
    setChosenPath(null);
    playWaterRipple();
  };

  const handleEnterCraftProcess = () => {
    if (chosenPath) {
      onSelectPath(chosenPath);
    }
  };

  const currentPathData = chosenPath ? PATH_INFOS[chosenPath] : PATH_INFOS.civilization;

  return (
    <div 
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      className="relative w-full h-[650px] bg-[#0E0E0E] text-[#F4F0E6] p-6 md:p-10 border border-white/10 rounded-xl shadow-2xl overflow-hidden select-none flex flex-col justify-between"
    >
      
      {/* 1. Interactive ambient backgrounds */}
      <div className="absolute inset-0 opacity-10 pointer-events-none z-0" style={{ backgroundImage: 'radial-gradient(#F4F0E6 0.5px, transparent 0.5px)', backgroundSize: '4px 4px' }}></div>
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#1F1D1D] rounded-full blur-[120px] opacity-30 pointer-events-none"></div>
      
      {/* Specific light orbs depending on selected path */}
      <div 
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-[160px] opacity-25 pointer-events-none transition-all duration-1000"
        style={{ 
          backgroundColor: selectionSubState === 'detail' && chosenPath 
            ? PATH_INFOS[chosenPath].visualStyle.color 
            : SYSTEMS_LIST[activeIndex].visualStyle.color 
        }}
      ></div>

      {/* Immersive Background Spotlight Layer */}
      {currentStage === 'systems' && selectionSubState === 'carousel' && (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
          {/* Base background slips (Completely hidden unless under the spotlight torch to enable the hand-flashlight effect) */}
          <div className="absolute inset-0 opacity-0 pointer-events-none">
            {BACKGROUND_SLIPS.map((slip, sIdx) => (
              <div 
                key={sIdx} 
                className="absolute w-8 h-[340px] border-x border-[#8f7d63]/30 bg-[#eadcb2]/10 flex flex-col justify-center items-center py-4 gap-2.5 rounded-sm shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]"
                style={{
                  left: slip.left,
                  top: slip.top,
                  transform: `rotate(${slip.rotate}deg) scale(${slip.scale})`,
                }}
              >
                {/* Visual tying cords for authentic bamboo slip feel */}
                <div className="absolute top-[25%] left-0 right-0 h-[1.5px] bg-[#C73B3B]/40"></div>
                <div className="absolute bottom-[25%] left-0 right-0 h-[1.5px] bg-[#C73B3B]/40"></div>
                {slip.chars.map((char, cIdx) => (
                  <span key={cIdx} className="font-brush text-sm text-[#ebdcb2] writing-vertical leading-none font-semibold">
                    {char}
                  </span>
                ))}
              </div>
            ))}
          </div>

          {/* Golden/Vermilion Spotlight Overlay (Subdued & Secondary) */}
          <div 
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: (isHovered || (cameraEnabled && trackedHand.active)) ? 0.95 : 0.04,
              maskImage: (cameraEnabled && trackedHand.active)
                ? `radial-gradient(circle 220px at ${cameraPos.x}px ${cameraPos.y}px, black 25%, rgba(0,0,0,0.4) 65%, transparent 100%)`
                : isHovered 
                ? `radial-gradient(circle 180px at ${mousePos.x}px ${mousePos.y}px, black 15%, rgba(0,0,0,0.4) 60%, transparent 100%)`
                : 'radial-gradient(circle 180px at 50% 50%, black 15%, rgba(0,0,0,0.4) 60%, transparent 100%)',
              WebkitMaskImage: (cameraEnabled && trackedHand.active)
                ? `radial-gradient(circle 220px at ${cameraPos.x}px ${cameraPos.y}px, black 25%, rgba(0,0,0,0.4) 65%, transparent 100%)`
                : isHovered 
                ? `radial-gradient(circle 180px at ${mousePos.x}px ${mousePos.y}px, black 15%, rgba(0,0,0,0.4) 60%, transparent 100%)`
                : 'radial-gradient(circle 180px at 50% 50%, black 15%, rgba(0,0,0,0.4) 60%, transparent 100%)'
            }}
          >
            {/* Scattered spotlight slips */}
            <div className="absolute inset-0 pointer-events-none">
              {BACKGROUND_SLIPS.map((slip, sIdx) => (
                <div 
                  key={sIdx} 
                  className="absolute w-8 h-[340px] border-x border-[#8f7d63]/25 bg-[#eadcb2]/3 flex flex-col justify-center items-center py-6 gap-4 rounded-sm"
                  style={{
                    left: slip.left,
                    top: slip.top,
                    transform: `rotate(${slip.rotate}deg) scale(${slip.scale})`,
                  }}
                >
                  {/* Faint classic vermilion tying cords */}
                  <div className="absolute top-[25%] left-0 right-0 h-[1px] bg-[#C73B3B]/30"></div>
                  <div className="absolute bottom-[25%] left-0 right-0 h-[1px] bg-[#C73B3B]/30"></div>
                  {slip.chars.map((char, cIdx) => (
                    <span 
                      key={cIdx} 
                      className="font-brush text-lg text-[#a49162]/80 writing-vertical select-none tracking-[0.05em] leading-relaxed"
                    >
                      {char}
                    </span>
                  ))}
                </div>
              ))}
            </div>

            {/* Extra floating ancient calligraphy characters (Subtle, no heavy glow) */}
            <div className="absolute inset-0 pointer-events-none">
              {FLOATING_ANCIENT_CHARS.map((item, idx) => (
                <div
                  key={idx}
                  className="absolute font-brush text-lg opacity-25 select-none"
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    color: idx % 2 === 0 ? '#C73B3B' : '#a49162',
                    transform: `rotate(${item.rotate}deg)`,
                  }}
                >
                  {item.char}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {currentStage === 'intro' && (
          <motion.div
            key="intro-screen"
            onClick={handleIntroClick}
            className="absolute inset-0 flex flex-col justify-between items-center py-16 px-6 z-10 cursor-pointer select-none overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Background video */}
            <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 opacity-80 pointer-events-none">
              <source src="/bg-video.mp4" type="video/mp4" />
            </video>

            {/* Spacer to push content center */}
            <div className="relative z-10"></div>

            <div className="text-center space-y-6 max-w-2xl relative z-10">
              <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-[#7a7a7a] font-semibold block mb-4 animate-pulse">
                ── 壹 ‧ 序章 ‧ 简非孤书 ──
              </span>
              
              <div className="space-y-4 font-serif text-lg md:text-xl tracking-widest text-[#d6cdb7] leading-loose">
                {INTRO_LINES.slice(0, lineIndex).map((line, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className={idx === 0 ? "font-brush text-3xl md:text-4xl text-[#F4F0E6] mb-6 tracking-wide" : "font-sans font-light"}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>
            </div>

            {/* Subtle bottom skip guide */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.35 }}
              className="text-[10px] text-gray-400 tracking-[0.15em] flex items-center gap-1 hover:opacity-80 transition-opacity"
            >
              <span>{lineIndex < INTRO_LINES.length ? "点击任意处直接显示全文" : "点击任意处进入启章"}</span>
            </motion.div>
          </motion.div>
        )}

        {currentStage === 'systems' && (
          <motion.div
            key="systems-screen"
            className="flex-1 flex flex-col justify-between h-full w-full z-10 relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            
            {/* Header section */}
            <div className="text-center pb-4 border-b border-white/5">
              <span className="font-brush text-xs text-[#C73B3B] tracking-[0.2em] font-semibold uppercase block">
                贰 ‧ 选择入口 ‧ 信息四态
              </span>
              <h2 className="font-brush text-2xl tracking-widest text-[#F4F0E6] mt-1 select-none">
                {selectionSubState === 'detail' ? `主线详情 ‧ ${currentPathData.name}` : "选择一卷楚简，进入它的世界"}
              </h2>
              <p className="font-sans text-[10px] text-gray-500 tracking-[0.15em] uppercase mt-0.5">
                {selectionSubState === 'detail' ? "THREAD YOUR CHOSEN PATHWAY INTO THE DEEP SENSE" : "Four categories of narratives, four realms of human life"}
              </p>
            </div>

            {/* Content router */}
            <div className="flex-1 w-full my-auto py-6 flex items-center justify-center">
              
              {/* STAGE A: CAROUSEL VIEW (4 Vertical Slips standing tall) */}
              {selectionSubState === 'carousel' && (
                <div className="w-full flex flex-col gap-6">
                  
                  {/* The main 4 standing slips in a row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto w-full relative">
                    {SYSTEMS_LIST.map((sys, idx) => {
                      const isActive = activeIndex === idx;
                      return (
                        <div
                          key={sys.id}
                          onClick={() => handleDirectSelect(idx)}
                          onDoubleClick={handleConfirmGrasp}
                          className="flex flex-col items-center cursor-pointer group"
                        >
                          {/* Label above */}
                          <div className={`mb-3 text-center transition-all duration-300 ${isActive ? 'opacity-100 scale-105' : 'opacity-40 scale-95 group-hover:opacity-75'}`}>
                            <span className="text-[10px] font-sans text-[#7a7a7a] tracking-widest uppercase block">
                              {sys.systemTitle.split(' · ')[0]}
                            </span>
                            <span className="font-brush text-base text-white tracking-wider font-bold block mt-0.5">
                              {sys.name.split(' ‧ ')[1]}
                            </span>
                          </div>

                          {/* Curved Standing Slip visual */}
                          <div 
                            className={`relative w-28 h-64 rounded-lg border transition-all duration-500 flex flex-col justify-between p-3 overflow-hidden ${
                              isActive 
                                ? 'bg-[#181818] shadow-[0_0_25px_rgba(255,255,255,0.06)]' 
                                : 'bg-[#0a0a0a] hover:bg-[#0f0f0f]'
                            }`}
                            style={{ 
                              borderColor: isActive ? sys.visualStyle.color : 'rgba(255,255,255,0.06)',
                              boxShadow: isActive ? `0 10px 30px -10px ${sys.visualStyle.glowingColor}` : 'none'
                            }}
                          >
                            {/* Inner Bamboo texture */}
                            <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(90deg,transparent_50%,#fff_50%)] bg-[length:4px_100%] pointer-events-none"></div>

                            {/* Circular waves/ripples at base inside slip */}
                            <div className="absolute bottom-2 inset-x-0 flex justify-center opacity-30 pointer-events-none">
                              <div className="w-16 h-4 rounded-full border border-white/20 animate-pulse"></div>
                            </div>

                            {/* Standing vertical Chinese symbols - Larger, more prominent, centered */}
                            <div className="flex-1 flex items-center justify-center relative z-10">
                              <p 
                                className="writing-vertical font-brush text-xl md:text-2xl tracking-[0.2em] md:tracking-[0.25em] select-none transition-all duration-300 leading-none text-center font-bold"
                                style={{ 
                                  color: isActive ? sys.visualStyle.color : '#a49a8c',
                                  textShadow: isActive ? `0 0 15px ${sys.visualStyle.glowingColor}` : 'none'
                                }}
                              >
                                {sys.mainTitle}
                              </p>
                            </div>

                            {/* Small classical block at the bottom */}
                            <p className="text-[9px] font-sans text-center text-[#7a7a7a] mt-1 line-clamp-1">
                              {sys.classical}
                            </p>

                            {/* Circle glowing ring element at the bottom outer */}
                            {isActive && (
                              <motion.div 
                                className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-20 h-16 rounded-full opacity-40 blur-md"
                                style={{ backgroundColor: sys.visualStyle.color }}
                                layoutId="baseGlow"
                              />
                            )}
                          </div>

                          {/* Selection static indicator */}
                          <div className="mt-4 h-2 w-24 relative flex justify-center">
                            {isActive && (
                              <motion.div 
                                className="h-[2px] w-12 rounded-full"
                                style={{ backgroundColor: sys.visualStyle.color }}
                                layoutId="activeLine"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Settle / Squeeze Selection Trigger & Pointer Instruction */}
                  <div className="flex flex-col items-center gap-2 mt-6 text-center z-10 relative">
                    <button 
                      onClick={handleConfirmGrasp}
                      className="bg-[#C73B3B] hover:bg-[#C73B3B]/90 border border-[#C73B3B]/20 rounded-full px-8 py-3 text-sm font-brush text-[#F4F0E6] font-bold tracking-[0.2em] cursor-pointer active:scale-95 transition-all flex items-center gap-2 shadow-lg hover:shadow-red-950/20"
                    >
                      <Sparkles size={13} /> 执笔落定 ‧ 探寻此卷
                    </button>
                    
                    <p className="text-[10px] text-gray-400 mt-2 max-w-md select-none leading-relaxed">
                      提示：请点击上方的简影（或双击直接进入）。<b>移动鼠标</b>可在背景划过，晕染出浮雕般的古楚简牍与古文字（模拟聚光灯效果）。
                    </p>
                  </div>

                </div>
              )}

              {/* STAGE B: HIGHLIGHT TRANSITIONAL FEEDBACK */}
              {selectionSubState === 'highlight' && (
                <motion.div 
                  className="text-center space-y-6 py-12"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="relative inline-block">
                    {/* Ring animation */}
                    <div className="absolute inset-0 rounded-full border border-white/30 animate-ping scale-150 opacity-20"></div>
                    <div 
                      className="w-24 h-24 rounded-full flex items-center justify-center border-2 border-dashed mx-auto relative animate-spin"
                      style={{ borderColor: currentPathData.visualStyle.color, animationDuration: '12s' }}
                    >
                    </div>
                    {/* Centered Icon */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-brush text-3xl text-white font-bold animate-pulse" style={{ color: currentPathData.visualStyle.color }}>
                        楚
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="font-sans text-[10px] tracking-widest text-gray-500 uppercase block">
                      ✊ GESTURE CONFIRMED ‧ 契契编联 ‧ 执简入境
                    </span>
                    <h3 className="font-brush text-3xl tracking-wide text-white">
                      已选定 ‧ {currentPathData.name}
                    </h3>
                    <p className="font-sans text-xs text-gray-400 max-w-md mx-auto">
                      落字如锤，非遗共振。正在解开荆楚记忆核心原文，带入时空情景...
                    </p>
                  </div>
                </motion.div>
              )}

              {/* STAGE C: COMPREHENSIVE DETAIL VIEW (As explicitly requested by user) */}
              {selectionSubState === 'detail' && (
                <motion.div 
                  className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch flex-1 relative"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {/* Outer glowing accents */}
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-[80px] opacity-10" style={{ backgroundColor: currentPathData.visualStyle.color }}></div>

                  {/* LEFT SIDE VISUAL: Translucent standing curved slip in themed ambient ripples */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center py-6 relative bg-black/35 rounded-xl border border-white/5 h-full overflow-hidden">
                    
                    {/* Ambient Waves / Ripples / Clouds Background */}
                    <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
                      {/* Swirling water rings */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-64 h-64 rounded-full border border-white/10 animate-spin" style={{ animationDuration: '20s' }}></div>
                        <div className="absolute w-44 h-44 rounded-full border border-dashed border-white/10 animate-spin" style={{ animationDuration: '10s', animationDirection: 'reverse' }}></div>
                      </div>

                      {/* Custom themed visual effects */}
                      {currentPathData.visualStyle.themeParticles === 'cosmicWhirl' && (
                        <div className="absolute inset-0 bg-radial-gradient flex items-center justify-center">
                          <div className="w-full h-full bg-[radial-gradient(#FFF_0.5px,transparent_0.5px)] bg-[size:10px_10px] opacity-40 animate-pulse"></div>
                        </div>
                      )}
                      {currentPathData.visualStyle.themeParticles === 'heartbeat' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Activity size={180} className="text-red-500/10 animate-pulse scale-110" />
                        </div>
                      )}
                      {currentPathData.visualStyle.themeParticles === 'weddingKnots' && (
                        <div className="absolute inset-0 flex flex-col justify-around items-center py-10">
                          <div className="w-10 h-10 rounded-full border-2 border-dashed border-red-500/20 animate-ping"></div>
                          <div className="w-16 h-16 rounded-full border border-white/10 animate-pulse"></div>
                        </div>
                      )}
                      {currentPathData.visualStyle.themeParticles === 'ironFire' && (
                        <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-orange-500/10 to-transparent animate-pulse"></div>
                      )}
                    </div>

                    {/* Standing curved bamboo slip */}
                    <motion.div 
                      className="relative w-28 h-64 bg-[#ebdcb2] border-2 border-[#a49162] shadow-2xl rounded-md flex flex-col items-center justify-between p-3 z-10"
                      initial={{ rotateY: 90, opacity: 0 }}
                      animate={{ rotateY: -10, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.8 }}
                      style={{ transformStyle: 'preserve-3d', perspective: 600 }}
                    >
                      {/* Inner water wave symbols or markings */}
                      <div className="absolute inset-x-0 top-8 h-0.5 bg-[#C73B3B]/30"></div>
                      <div className="absolute inset-x-0 bottom-8 h-0.5 bg-[#C73B3B]/30"></div>
                      
                      <div className="flex-1 flex items-center justify-center w-full my-6">
                        <p className="writing-vertical font-brush text-2xl md:text-2xl tracking-[0.2em] text-[#1a1a1a] select-none leading-none text-center font-bold">
                          {currentPathData.mainTitle}
                        </p>
                      </div>

                      <span className="w-full text-center font-mono text-[8px] text-gray-500 scale-75 mt-auto block">
                        楚 · SLIP
                      </span>
                    </motion.div>

                    {/* Ripple base */}
                    <div className="absolute bottom-4 w-44 h-8 opacity-65 pointer-events-none z-0">
                      <div className="w-full h-full rounded-full border border-white/20 animate-ping scale-y-[0.35]"></div>
                    </div>

                    {/* Left bottom: Small story guide */}
                    <div className="absolute bottom-3 left-4 right-4 bg-black/60 border border-white/5 backdrop-blur-sm p-2 rounded text-left z-20">
                      <p className="text-[9px] font-sans text-gray-400 font-bold tracking-widest uppercase mb-0.5">
                        ◆ 故事引路
                      </p>
                      <p className="text-[9px] font-sans text-[#A09984] leading-relaxed">
                        {currentPathData.storyGuide}
                      </p>
                    </div>

                  </div>

                  {/* RIGHT SIDE INFORMATION AREA (Highly readable text hierarchy with centered story narrative) */}
                  <div className="md:col-span-8 flex flex-col justify-between h-full gap-3 text-left relative overflow-hidden">
                    
                    {/* Watermark Calligraphy of the Original Text in the Background */}
                    <div className="absolute top-2 right-2 flex flex-row-reverse gap-4 pointer-events-none select-none opacity-[0.05] z-0">
                      {currentPathData.originalText.map((line, lidx) => (
                        <span 
                          key={lidx} 
                          className="writing-vertical font-brush text-5xl md:text-6xl text-white tracking-[0.25em] leading-none"
                        >
                          {line}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-4 z-10 relative">
                      {/* Upper small text */}
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C73B3B]"></span>
                        <span className="text-[10px] font-sans font-bold tracking-widest text-[#C73B3B] uppercase">
                          {currentPathData.systemTitle}
                        </span>
                      </div>

                      {/* Main Title */}
                      <h3 className="font-brush text-3xl tracking-wide text-white">
                        {currentPathData.mainTitle}
                      </h3>

                      {/* Prominent Atmospheric Scene block (NOW THE ABSOLUTE VISUAL STAR & CENTERPIECE) */}
                      {currentPathData.sceneText && (
                        <div className="bg-[#1C1A17] border-l-4 border-[#D4AF37] p-3 rounded-r-lg text-sm leading-relaxed text-[#F4F0E6] font-sans tracking-wide relative shadow-lg my-2">
                          <span className="absolute -top-2.5 left-3 bg-[#C73B3B] text-white px-2 py-0.5 text-[8px] font-sans font-bold uppercase tracking-widest rounded shadow-sm">
                            时空意境 ‧ 荆楚历史重现
                          </span>
                          <p className="italic font-normal text-gray-200 mt-1">
                            “{currentPathData.sceneText}”
                          </p>
                        </div>
                      )}

                      {/* Compact & elegant readable original text */}
                      <div className="bg-black/40 border border-white/5 rounded-lg p-2 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="w-1 h-1 bg-[#D4AF37] rounded-full"></span>
                          <span className="text-[10px] font-sans text-[#D4AF37] tracking-widest uppercase font-semibold">
                            楚简原文 ‧ 古法记载
                          </span>
                        </div>
                        <div className="flex gap-4 flex-wrap">
                          {currentPathData.originalText.map((line, lidx) => (
                            <span key={lidx} className="font-brush text-sm text-[#ebdcb2] tracking-widest border-r border-white/10 pr-4 last:border-0 last:pr-0">
                              {line}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* White explanation */}
                      <div className="space-y-1 bg-white/5 p-2 rounded border border-white/5">
                        <span className="text-[9px] font-sans text-gray-400 tracking-wider block">白话释义 ──</span>
                        <p className="font-sans text-xs text-[#d6cdb7] leading-relaxed font-light">
                          {currentPathData.translation}
                        </p>
                      </div>

                      {/* Keyword tags */}
                      <div className="flex gap-2 flex-wrap pt-1">
                        {currentPathData.tags.map((tag, tidx) => (
                          <span 
                            key={tidx} 
                            className="text-[9px] font-sans px-2.5 py-1 bg-white/5 rounded-full border border-white/5 text-gray-400 uppercase tracking-wider"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Action Row */}
                    <div className="border-t border-white/5 pt-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      
                      <button
                        onClick={handleGoBackToCarousel}
                        className="font-sans text-xs text-[#7a7a7a] hover:text-[#1a1a1a] hover:bg-white/10 px-3.5 py-1.5 rounded-full border border-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw size={11} /> 返回重选
                      </button>

                      <div className="flex flex-col items-end gap-1">
                        <button
                          onClick={handleEnterCraftProcess}
                          className="bg-[#C73B3B] hover:bg-[#C73B3B]/90 text-[#F4F0E6] font-brush text-base tracking-widest px-6 py-2.5 rounded-full shadow-lg hover:shadow-red-950/20 cursor-pointer transition-all flex items-center gap-2 active:scale-95"
                        >
                          进入沉浸工艺 <ArrowRight size={15} />
                        </button>
                        <span className="text-[9px] font-sans text-gray-500 uppercase tracking-wider">
                          即将进入楚简制作工艺的体验之旅
                        </span>
                      </div>

                    </div>

                  </div>

                </motion.div>
              )}

            </div>

            {/* Footer notice bar */}
            <div className="flex justify-between items-center text-[10px] font-sans text-gray-500 border-t border-white/5 pt-3">
              <span>无论文字刻于荆楚绿竹之上，还是流淌于光电屏幕之间，人类组织生命、连接世界的心未尝改变。</span>
              {selectionSubState === 'carousel' && (
                <div className="flex items-center gap-1.5 text-[#C73B3B] font-bold tracking-widest animate-pulse">
                  移动鼠标或启动下方手势手电筒在暗室中划动，显现散落楚简
                </div>
              )}
            </div>

            {selectionSubState === 'carousel' && (
              <div className="absolute bottom-16 right-6 z-30 pointer-events-auto">
                {/* Hidden video element to allow frame processing in the background */}
                {cameraEnabled && (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
                  />
                )}
                <button
                  onClick={toggleCamera}
                  className={`px-4 py-2 border rounded-full text-xs font-sans tracking-widest transition-all duration-300 flex items-center gap-2 shadow-2xl cursor-pointer ${
                    cameraEnabled 
                      ? 'bg-[#C73B3B] text-white border-[#C73B3B] hover:bg-[#C73B3B]/90 font-semibold' 
                      : 'bg-black/95 text-[#F4F0E6] border-white/10 hover:border-white/30'
                  }`}
                >
                  {cameraLoading ? (
                    <>
                      <RefreshCw size={12} className="animate-spin text-white" />
                      <span>正在启动...</span>
                    </>
                  ) : (
                    <>
                      <Camera size={13} className={cameraEnabled ? "animate-pulse" : ""} />
                      <span>{cameraEnabled ? '📴 关闭手势手电筒' : '📷 开启手势手电筒'}</span>
                    </>
                  )}
                </button>
              </div>
            )}

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
