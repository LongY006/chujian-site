import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  playWoodScrape, 
  playStampThud, 
  playMetalDing, 
  playGuqinPluck, 
  playWaterRipple 
} from '../utils/audio';
import { RefreshCw, Zap, Flame, ShieldAlert, Sparkles, CheckCircle, Hand, Camera, Mic } from 'lucide-react';

interface MicroCraftingProps {
  onNext: () => void;
  onPrev: () => void;
}

interface VaporParticle {
  id: number;
  x: number;
  y: number;
  opacity: number;
  scale: number;
}

export default function MicroCrafting({ onNext, onPrev }: MicroCraftingProps) {
  const [activeTab, setActiveTab] = useState<'shaqing' | 'jiepian' | 'keqi'>('shaqing');
  
  // RANDOMIZED BAMBOO SPECIFICS (Rich historical game mechanics)
  const [bambooMoisture, setBambooMoisture] = useState(() => Math.floor(Math.random() * 45) + 75); // 75% to 120% raw moisture
  const [bambooHardness, setBambooHardness] = useState(() => Number((Math.random() * 0.5 + 0.85).toFixed(2))); // 0.85 to 1.35 density index
  const [draftWind, setDraftWind] = useState(0); // active draft wind cooling (-30°C to +10°C)
  const [draftWindName, setDraftWindName] = useState(""); // name of draft event
  
  // SHAQING (杀青) STATE
  const [roastProgress, setRoastProgress] = useState(0);
  const [bellowsPower, setBellowsPower] = useState(0); // bellows power slider (0-100)
  const [roastTemp, setRoastTemp] = useState(25); // actual fluctuating temperature
  const [scorchProgress, setScorchProgress] = useState(0); // danger of charring (goes up if >175°C)
  const [isScorched, setIsScorched] = useState(false); // ruined scorched state
  const [vapors, setVapors] = useState<VaporParticle[]>([]);
  const vaporIdRef = useRef(0);

  // JIEPIAN (解片) STATE
  const [knifeY, setKnifeY] = useState(50);
  const [isCutting, setIsCutting] = useState(false);
  const [cutFailed, setCutFailed] = useState(false);
  const [cutSuccess, setCutSuccess] = useState(false);
  const [splatPos, setSplatPos] = useState({ x: 0, y: 0 });
  const [shakeContainer, setShakeContainer] = useState(false);
  const [tremorX, setTremorX] = useState(0); // knife hand tremor simulation offset
  const [currentDev, setCurrentDev] = useState(0); // tracks real-time cumulative drift deviation
  const cuttingLineX = 200; // mid of 400px wide box
  
  // Custom splitting parameters
  const [splitSpeed, setSplitSpeed] = useState(0);
  const lastYRef = useRef<number>(50);
  const [isHoveringTop, setIsHoveringTop] = useState(false);
  
  // Bamboo Knots (竹节) randomness
  const [knotY] = useState(() => Math.floor(Math.random() * 110) + 170); // random hard knot between Y=170 and Y=280
  const [knotHitNotice, setKnotHitNotice] = useState(false);

  // KEQI (刻契) STATE
  // Define 4 independent offsets for Upper Left, Upper Right, Lower Left, and Lower Right notches
  const [notchOffsets] = useState(() => [
    Math.floor(Math.random() * 20) - 10, // Upper Left
    Math.floor(Math.random() * 20) - 10, // Upper Right
    Math.floor(Math.random() * 20) - 10, // Lower Left
    Math.floor(Math.random() * 20) - 10, // Lower Right
  ]);
  const [lensPos, setLensPos] = useState({ x: 200, y: 150 });
  const [isHoveringLens, setIsHoveringLens] = useState(false);
  const [notchesCarved, setNotchesCarved] = useState<boolean[]>([false, false]); // Two notches
  const [lensSway, setLensSway] = useState({ x: 0, y: 0 });
  
  // Custom sawing parameters
  const [sawProgress, setSawProgress] = useState<number[]>([0, 0]);
  const lastSawXRef = useRef<number | null>(null);

  // Camera State (Real Webcam integration for 3 stages)
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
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
        alert("未检测到可用的摄像头或浏览器未授权摄像头权限。系统已为您自动启动【高精生涩红外手势模拟】，您可以继续通过鼠标/触控板平滑滑动来代替手势，体验完全一致！");
        setCameraEnabled(true); // fall back to simulated visual feed
      } finally {
        setCameraLoading(false);
      }
    }
  };

  // Voice trigger logic for "Copper Knife Slicing" (Step 2)
  const [isListeningSpeech, setIsListeningSpeech] = useState(false);
  const [speechLog, setSpeechLog] = useState("");
  const [speechError, setSpeechError] = useState<string | null>(null);

  const triggerKnifeStart = () => {
    resetJiepian();
    setIsCutting(true);
    playMetalDing();
    setSpeechLog("✨ 已通过声音激活！手刀已锁定中轴顶部，请立刻滑动向下劈片！");
  };

  const triggerSimulatedVoice = () => {
    setSpeechLog("🎤 正在自动执行模拟声控...「开始！」");
    setTimeout(() => {
      triggerKnifeStart();
    }, 1000);
  };

  const startSpeechRecognition = () => {
    const SpeechLib = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechLib) {
      setSpeechError("当前浏览器暂不兼容 Web Speech API。系统已自动为您完成【声控模拟激活】！");
      triggerSimulatedVoice();
      return;
    }

    try {
      const recognition = new SpeechLib();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'zh-CN';

      recognition.onstart = () => {
        setIsListeningSpeech(true);
        setSpeechLog("🎙️ 正在倾听... 请对麦克风大声、清晰地说出：「开始」");
        setSpeechError(null);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSpeechLog(`听到声音指令: "${transcript}"`);
        if (transcript.includes("开始") || transcript.toLowerCase().includes("start") || transcript.includes("开")) {
          triggerKnifeStart();
        } else {
          setSpeechLog(`识别指令为「${transcript}」，请再清晰地试一次说「开始」`);
        }
      };

      recognition.onerror = (err: any) => {
        console.error("Speech recognition error:", err);
        setSpeechError("语音权限或环境受限（如 iframe 隔离）。系统已自动为您模拟声控启动！");
        triggerSimulatedVoice();
        recognition.stop();
      };

      recognition.onend = () => {
        setIsListeningSpeech(false);
      };

      recognition.start();
    } catch (e) {
      console.error("Speech API exception:", e);
      triggerSimulatedVoice();
    }
  };

  // Auto-trigger voice recognition when in 'jiepian' tab
  useEffect(() => {
    let active = true;
    if (activeTab === 'jiepian' && !isCutting && !cutFailed && !cutSuccess && !isListeningSpeech) {
      // Delay slightly to let resources settle
      const timer = setTimeout(() => {
        if (active) {
          startSpeechRecognition();
        }
      }, 800);
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }
  }, [activeTab, isCutting, cutFailed, cutSuccess, isListeningSpeech]);

  // Camera Hand Tracking Loop for All Three Crafting Steps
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
            const rawCX = sumX / count;
            const rawCY = sumY / count;
            const normX = rawCX / 80;
            const normY = rawCY / 60;
            
            setTrackedHand(prevHand => {
              const smoothX = prevHand.x + (normX - prevHand.x) * 0.25;
              const smoothY = prevHand.y + (normY - prevHand.y) * 0.25;
              
              // Apply tracking controls relative to the active steps
              if (activeTab === 'shaqing') {
                const power = Math.max(0, Math.min(100, Math.round(smoothX * 100)));
                setBellowsPower(power);
              } else if (activeTab === 'jiepian') {
                const scaledX = smoothX * 320;
                const scaledY = smoothY * 400;
                
                // If hand is at the top center, start slicing
                if (!isCutting && !cutFailed && !cutSuccess && Math.abs(scaledX - cuttingLineX) < 40 && scaledY < 100) {
                  setIsCutting(true);
                  playMetalDing();
                }
                if (isCutting) {
                  processKnifeMove(scaledX, scaledY);
                }
              } else if (activeTab === 'keqi') {
                const scaledX = smoothX * 320;
                const scaledY = smoothY * 400;
                setIsHoveringLens(true);
                processLensMove(scaledX, scaledY);
              }
              
              return { x: smoothX, y: smoothY, active: true };
            });
          } else {
            setTrackedHand(prevHand => ({ ...prevHand, active: false }));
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
  }, [cameraEnabled, activeTab, isCutting, cutFailed, cutSuccess]);

  useEffect(() => {
    if (cameraEnabled && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraEnabled, activeTab]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const lensBoxRef = useRef<HTMLDivElement>(null);

  // KEQI ALIGNMENT CHECKS (Targets: Upper Y=140 + offset, Lower Y=260 + offset, X=160 in calibrated coordinates)
  const targetUpperLeftY = 140 + notchOffsets[0];
  const targetUpperRightY = 140 + notchOffsets[1];
  const targetLowerLeftY = 260 + notchOffsets[2];
  const targetLowerRightY = 260 + notchOffsets[3];

  const targetUpperY = (targetUpperLeftY + targetUpperRightY) / 2;
  const targetLowerY = (targetLowerLeftY + targetLowerRightY) / 2;
  const isUpperAligned = Math.abs(lensPos.x - 160) < 48 && Math.abs(lensPos.y - targetUpperY) < 35;
  const isLowerAligned = Math.abs(lensPos.x - 160) < 48 && Math.abs(lensPos.y - targetLowerY) < 35;

  // Gentle breathing sway for magnifier to simulate deep craftsman focus
  useEffect(() => {
    if (activeTab !== 'keqi' || !isHoveringLens) return;
    const interval = setInterval(() => {
      const time = Date.now() / 650;
      setLensSway({
        x: Math.sin(time) * 4.2,
        y: Math.cos(time * 0.9) * 4.2
      });
    }, 35);
    return () => clearInterval(interval);
  }, [activeTab, isHoveringLens]);

  // TEMPERATURE SIMULATION LOOP FOR SHAQING (Roasting with wind draft randomness)
  useEffect(() => {
    if (activeTab !== 'shaqing' || roastProgress >= 100 || isScorched) return;

    const timer = setInterval(() => {
      // Occasional random drafting wind gust
      if (Math.random() < 0.05 && draftWind === 0) {
        const gustType = Math.random() < 0.5 ? "【穿堂竹风】" : "【灶灶晚烟】";
        const coolingIntensity = Math.floor(Math.random() * 20) + 15; // Cool fire down by 15-35°C
        setDraftWindName(gustType);
        setDraftWind(-coolingIntensity);
        playWaterRipple(); // Soft breeze sound cue
        // clear wind after 2.5 seconds
        setTimeout(() => {
          setDraftWind(0);
          setDraftWindName("");
        }, 2500);
      }

      // Bellows power sets target baseline, affected by wind draft and bamboo density
      const targetTemp = 25 + (bellowsPower * 2.2) + draftWind;
      
      setRoastTemp((prev) => {
        // Thermal drift representing raw charcoal combustion fluctuation
        const drift = (Math.random() - 0.5) * 9;
        // Adjust heat responsiveness by bamboo density (hardness)
        let heatRate = 0.14 / bambooHardness;
        let nextTemp = prev + (targetTemp - prev) * heatRate + drift;
        nextTemp = Math.max(20, Math.min(270, nextTemp));

        // Progress Calculations based on temperature
        if (nextTemp >= 120 && nextTemp <= 165) {
          // Optimal sweating zone
          setRoastProgress((prog) => {
            // Sweat speed is inversely proportional to raw moisture content! (Speed up to complete in ~5s)
            const moistureFactor = 85 / bambooMoisture;
            const updated = Math.min(100, prog + 3.0 * moistureFactor);
            if (updated >= 100 && prog < 100) {
              playGuqinPluck(293.66); // success sound
            }
            return updated;
          });
          // Cool down scorching
          setScorchProgress((sp) => Math.max(0, sp - 1.8));
        } else if (nextTemp > 175) {
          // Excessive heat, accumulate charring
          setScorchProgress((sp) => {
            const updated = Math.min(100, sp + 2.8);
            if (updated >= 100) {
              setIsScorched(true);
              playStampThud(); // Charred crash
            }
            return updated;
          });
        } else {
          setScorchProgress((sp) => Math.max(0, sp - 0.9));
        }

        return nextTemp;
      });
    }, 150);

    return () => clearInterval(timer);
  }, [activeTab, bellowsPower, roastProgress, isScorched, draftWind, bambooMoisture, bambooHardness]);

  // VAPOR LOOP FOR SHAQING (Roasting - steam output scales with bamboo moisture!)
  useEffect(() => {
    // Only emit steam if temperature is in the cooking/sweating zone
    if (activeTab === 'shaqing' && roastTemp >= 110 && roastProgress < 100 && !isScorched) {
      const interval = setInterval(() => {
        const newVapor: VaporParticle = {
          id: ++vaporIdRef.current,
          x: Math.random() * 80 + 120, // within the bamboo width
          y: 280,
          opacity: Math.random() * 0.4 + 0.3,
          scale: Math.random() * 0.8 + 0.6
        };
        setVapors((prev) => [...prev, newVapor]);
        
        // Sizzling wood scrape sound
        if (Math.random() < 0.4) {
          playWoodScrape();
        }
      }, 160);

      return () => clearInterval(interval);
    }
  }, [activeTab, roastTemp, roastProgress, isScorched]);

  // ANIMATE VAPORS
  useEffect(() => {
    const timer = setInterval(() => {
      setVapors((prev) =>
        prev
          .map((v) => ({
            ...v,
            y: v.y - 4, // floating up
            opacity: v.opacity - 0.02, // fading
            scale: v.scale + 0.02 // expanding
          }))
          .filter((v) => v.opacity > 0)
      );
    }, 30);
    return () => clearInterval(timer);
  }, []);

  // JIEPIAN Knife dragging
  const handleKnifeDown = () => {
    if (cutFailed || cutSuccess) return;
    setIsCutting(true);
    playMetalDing();
    lastYRef.current = knifeY;
  };

  const processKnifeMove = (x: number, y: number) => {
    if (!isCutting || cutFailed || cutSuccess) return;

    // Constrain Y inside cutting range (50px to 350px).
    const nextY = Math.max(50, Math.min(350, y + 65));
    setKnifeY(nextY);

    // Calculate splitting speed and corresponding physical friction resistance
    const speed = Math.abs(nextY - lastYRef.current);
    lastYRef.current = nextY;
    setSplitSpeed(speed);

    // Speed increases hand tremble (wood friction resistance)
    const speedFriction = Math.min(12, speed * 0.95);
    let nextTremor = tremorX + (Math.random() - 0.5) * (3 + speedFriction);
    
    // Check if crossing a hard bamboo grain knot
    const isOverKnot = Math.abs(nextY - knotY) < 18;
    if (isOverKnot) {
      setKnotHitNotice(true);
      // Spike the tremor of the hand violently!
      nextTremor += (Math.random() - 0.5) * (14 + speed * 0.3);
      if (Math.random() < 0.28) {
        playWoodScrape();
      }
    } else {
      setKnotHitNotice(false);
    }

    // Force a warning tremor if user drags way too fast
    if (speed > 16) {
      nextTremor += (Math.random() - 0.5) * 8;
    }

    // Increase general tremor as the knife cuts deeper
    const depthRatio = (nextY - 50) / 300;
    nextTremor += (Math.random() - 0.5) * (depthRatio * 3.5);
    nextTremor = Math.max(-18, Math.min(18, nextTremor));
    setTremorX(nextTremor);

    // Total deviation includes user's hand offset + random wood grain tremor deflection!
    const totalDeviation = (x + nextTremor) - cuttingLineX;
    setCurrentDev(totalDeviation);
    const deviation = Math.abs(totalDeviation);
    
    // EXTREMELY ENHANCED FORGIVENESS: Increased deviation limit to 45px (was 22px) so users can easily succeed!
    if (deviation > 45) {
      // Failed! Knife slipped!
      setIsCutting(false);
      setCutFailed(true);
      setSplatPos({ x: x + nextTremor, y: nextY });
      setShakeContainer(true);
      setKnotHitNotice(false);
      setSplitSpeed(0);
      playStampThud(); // Heavy thud
      setTimeout(() => setShakeContainer(false), 500);
    } else {
      // Occasional friction sound
      if (Math.random() < 0.15 + (speed * 0.05)) {
        playWoodScrape();
      }

      // Successful boundary check
      if (nextY >= 340) {
        setIsCutting(false);
        setCutSuccess(true);
        setKnotHitNotice(false);
        setSplitSpeed(0);
        playGuqinPluck(293.66); // Re (D4) success sound
      }
    }
  };

  const resetJiepian = () => {
    setKnifeY(50);
    lastYRef.current = 50;
    setSplitSpeed(0);
    setTremorX(0);
    setCurrentDev(0);
    setCutFailed(false);
    setCutSuccess(false);
    setIsCutting(false);
    setKnotHitNotice(false);
  };

  // KEQI Magnifier tracking & Sawing (拉锯) interaction
  // Safe hook to process notch carving when saw progress is completed (prevents React stale closure batching issues)
  useEffect(() => {
    sawProgress.forEach((prog, index) => {
      if (prog >= 100 && !notchesCarved[index]) {
        setNotchesCarved(prev => {
          if (prev[index]) return prev;
          const copy = [...prev];
          copy[index] = true;
          return copy;
        });
        playWoodScrape();
        playMetalDing();
      }
    });
  }, [sawProgress, notchesCarved]);

  const processLensMove = (x: number, y: number) => {
    setLensPos({ x, y });

    // Active sawing boundaries inside the lens area - GIVING GENEROUS TOLERANCE FOR GESTURE CONTROLS
    const isUpper = Math.abs(x - 160) < 68 && Math.abs(y - targetUpperY) < 45;
    const isLower = Math.abs(x - 160) < 68 && Math.abs(y - targetLowerY) < 45;

    if (isUpper && !notchesCarved[0]) {
      if (lastSawXRef.current !== null) {
        const diff = x - lastSawXRef.current;
        // Require horizontal movement to register sawing (Multiplier increased to 2.2 for perfect responsiveness)
        if (Math.abs(diff) > 1.2) {
          setSawProgress((prev) => {
            const nextVal = Math.min(100, prev[0] + Math.abs(diff) * 2.2);
            if (Math.round(nextVal) % 12 === 0 && Math.random() < 0.35) {
              playWoodScrape();
            }
            return [nextVal, prev[1]];
          });
        }
      }
      lastSawXRef.current = x;
    } else if (isLower && !notchesCarved[1]) {
      if (lastSawXRef.current !== null) {
        const diff = x - lastSawXRef.current;
        if (Math.abs(diff) > 1.2) {
          setSawProgress((prev) => {
            const nextVal = Math.min(100, prev[1] + Math.abs(diff) * 2.2);
            if (Math.round(nextVal) % 12 === 0 && Math.random() < 0.35) {
              playWoodScrape();
            }
            return [prev[0], nextVal];
          });
        }
      }
      lastSawXRef.current = x;
    } else {
      lastSawXRef.current = null;
    }
  };

  const carveNotch = (index: number) => {
    setSawProgress(prev => {
      if (prev[index] === 100) return prev;
      const copy = [...prev];
      copy[index] = 100;
      return copy;
    });
  };

  return (
    <div className="relative w-full h-[650px] select-none overflow-hidden flex flex-col justify-between py-10 px-6 border border-black/10 rounded-xl shadow-md"
      style={{
        backgroundImage: 'radial-gradient(rgba(244, 240, 230, 0.55) 1px, transparent 1px), radial-gradient(rgba(244, 240, 230, 0.45) 1px, transparent 1px), url(/bg-crafting.png)',
        backgroundSize: '8px 8px, 8px 8px, cover',
        backgroundPosition: '0 0, 4px 4px, center',
        backgroundColor: '#f4f0e6',
      }}>
      
      {/* Tab Navigation header */}
      <div className="flex justify-between items-center z-10 w-full border-b border-black/10 pb-3">
        <button
          onClick={onPrev}
          className="font-sans text-xs text-[#7a7a7a] hover:text-[#1a1a1a] transition-colors border border-black/10 bg-[#F4F0E6]/80 backdrop-blur-sm px-3 py-1 rounded-full cursor-pointer"
        >
          ← 简牍拆解
        </button>

        {/* Workspace selector tabs */}
        <div className="flex gap-2">
          {[
            { id: 'shaqing', label: '壹 · 楚竹汗青 (脱水去绿)' },
            { id: 'jiepian', label: '贰 · 铜刀解片 (楚式劈简)' },
            { id: 'keqi', label: '叁 · 契口刻槽 (双面定位)' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                playWaterRipple();
              }}
              className={`font-brush text-sm px-4 py-1.5 rounded-md border transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#C73B3B] bg-[#C73B3B] text-[#F4F0E6] shadow-md font-semibold'
                  : 'border-black/10 hover:border-black/40 text-[#7a7a7a] hover:text-[#1a1a1a] bg-[#F4F0E6]/40 backdrop-blur-sm'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={onNext}
          className="font-sans text-xs text-[#C73B3B] hover:text-[#C73B3B]/80 font-semibold transition-colors border border-black/20 bg-[#F4F0E6]/80 backdrop-blur-sm px-4 py-1 rounded-full cursor-pointer"
        >
          进行编联绑定 →
        </button>
      </div>

      {/* Workspace Display Area */}
      <div className="flex-1 w-full flex items-center justify-center py-4">
        
        {/* ============================================================= */}
        {/* TAB 1: SHAQING (杀青控温) */}
        {/* ============================================================= */}
        {activeTab === 'shaqing' && (
          <div className="flex w-full max-w-4xl h-full items-center justify-around">
            
            {/* Control Sidebar */}
            <div className="w-80 flex flex-col gap-2">
              <span className="font-brush text-[10px] text-[#C73B3B] tracking-wider uppercase">
                工 艺 壹 · 楚 竹 汗 青
              </span>
              <h3 className="font-brush text-xl text-[#1a1a1a] tracking-wide">
                火烤汗青 ‧ 去绿杀青
              </h3>
              <p className="font-sans text-[10px] text-[#5a5a5a] leading-relaxed">
                新鲜水竹含有水分与天然竹油，将其置于炭火烘烤（“汗青”）使绿色汁液如汗液渗出。脱水后呈淡雅暖黄色，性质温润且千年不霉，为后续书写提供完美的吸墨底色。
              </p>
              
              {/* Temperature heating progress controller */}
              <div className="bg-[#F4F0E6]/90 backdrop-blur-sm border border-black/10 p-2.5 rounded-lg flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10.5px] font-sans">
                  <span className="text-[#7a7a7a]">烘烤进度 / 脱水率</span>
                  <span className={roastProgress >= 100 ? "text-[#C73B3B] font-bold" : "text-[#1a1a1a]"}>
                    {Math.round(roastProgress)}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-[#d3caa9]/30 h-1 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#C73B3B] h-full transition-all duration-150"
                    style={{ width: `${roastProgress}%` }}
                  ></div>
                </div>
                
                {/* Simulated Hand Gesture Camera Controller */}
                <div className="flex flex-col gap-1.5 border border-dashed border-[#C73B3B]/30 bg-[#C73B3B]/5 p-2 rounded-lg relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-sans font-medium text-gray-700 flex items-center gap-1">
                      <Camera size={11} className="text-[#C73B3B]" />
                      摄像头手势感应 (以手控温)
                    </span>
                    <span className="text-[9px] bg-[#C73B3B]/10 text-[#C73B3B] px-1.5 py-0.5 rounded-full font-mono font-bold">
                      {bellowsPower}% 火力
                    </span>
                  </div>
                  
                  {/* Interactive Gesture Trackpad with a waving Hand Icon */}
                  <div 
                    className={`relative w-full h-10 bg-[#F4F0E6] border border-black/15 rounded-md flex items-center justify-center overflow-hidden cursor-ew-resize ${
                      roastProgress >= 100 || isScorched ? 'opacity-50 pointer-events-none' : ''
                    }`}
                    onMouseMove={(e) => {
                      if (roastProgress >= 100 || isScorched) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = e.clientX - rect.left;
                      const power = Math.max(0, Math.min(100, Math.round((x / rect.width) * 100)));
                      setBellowsPower(power);
                    }}
                    onTouchStart={(e) => {
                      if (roastProgress >= 100 || isScorched) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const touch = e.touches[0];
                      const x = touch.clientX - rect.left;
                      const power = Math.max(0, Math.min(100, Math.round((x / rect.width) * 100)));
                      setBellowsPower(power);
                    }}
                    onTouchMove={(e) => {
                      if (roastProgress >= 100 || isScorched) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const touch = e.touches[0];
                      const x = touch.clientX - rect.left;
                      const power = Math.max(0, Math.min(100, Math.round((x / rect.width) * 100)));
                      setBellowsPower(power);
                    }}
                  >
                    {/* Floating hand icon moving horizontally with the power */}
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-75 text-[#C73B3B] pointer-events-none flex flex-col items-center gap-0.5"
                      style={{ left: `${bellowsPower}%` }}
                    >
                      <Hand size={14} className="animate-bounce" />
                    </div>
                    
                    {/* Dynamic thermal laser or fire glow effect in the trackpad */}
                    <div 
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-500/10 to-orange-500/5 pointer-events-none transition-all duration-100"
                      style={{ width: `${bellowsPower}%` }}
                    />
                    
                    {/* Prompt instructions inside */}
                    <span className="text-[8px] text-gray-400 select-none tracking-widest pointer-events-none font-medium">
                      ← 左右摆动小手调节活力 →
                    </span>
                  </div>
                  <p className="text-[8px] text-gray-500 leading-tight">
                    * 手掌对准镜头左右平移摆动（或在此滑动鼠标）控制火力，锁在黄金温区。
                  </p>
                  
                  {/* Assist / Cheat Button */}
                  {roastProgress < 100 && (
                    <button
                      onClick={() => {
                        if (roastProgress >= 100 || isScorched) return;
                        let dir = 1;
                        let currentP = bellowsPower;
                        const interval = setInterval(() => {
                          currentP += dir * 5;
                          if (currentP >= 80) dir = -1;
                          if (currentP <= 20) dir = 1;
                          setBellowsPower(Math.max(15, Math.min(85, currentP)));
                        }, 50);
                        setTimeout(() => clearInterval(interval), 8000);
                      }}
                      className="mt-0.5 w-full border border-[#C73B3B]/30 hover:border-[#C73B3B]/60 text-[#C73B3B] bg-[#C73B3B]/5 hover:bg-[#C73B3B]/10 rounded py-0.5 text-[9px] font-sans transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      👋 一键模拟手势平移鼓风 (极速温和控火完成)
                    </button>
                  )}
                </div>

                {/* Live Heat Thermometer Bar */}
                <div className="flex flex-col gap-1 border-t border-black/5 pt-1.5">
                  <div className="flex justify-between items-center text-[9px] font-mono text-gray-500">
                    <span>LIVE HEAT LEVEL</span>
                    <span className={`font-semibold ${roastTemp >= 120 && roastTemp <= 165 ? 'text-green-700' : roastTemp > 175 ? 'text-red-600 animate-pulse' : 'text-gray-600'}`}>
                      {Math.round(roastTemp)}°C
                    </span>
                  </div>
                  
                  {/* Thermometer scale */}
                  <div className="relative w-full h-2 bg-gray-200/50 rounded overflow-hidden border border-black/5 flex">
                    <div className="w-[45%] h-full bg-blue-100/40 text-[7px] flex items-center justify-center text-blue-500/60 font-sans">生涩</div>
                    <div className="w-[20%] h-full bg-green-200/40 border-x border-green-300 text-[7px] flex items-center justify-center text-green-700 font-bold font-sans">汗青</div>
                    <div className="w-[35%] h-full bg-red-100/40 text-[7px] flex items-center justify-center text-red-500/60 font-sans">焦黑</div>

                    {/* Indicator pin */}
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-[#C73B3B] shadow-sm transition-all duration-150"
                      style={{ left: `${((roastTemp - 20) / 240) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Bamboo Spec and Wind draft indicators */}
                <div className="border-t border-black/5 pt-1 flex flex-col gap-0.5 text-[9px] font-sans text-[#7a7a7a]">
                  <div className="flex justify-between">
                    <span>竹材生涩含水率:</span>
                    <span className="font-mono text-[#1a1a1a] font-semibold">{bambooMoisture}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>竹纤维致密硬度:</span>
                    <span className="font-mono text-[#1a1a1a] font-semibold">{bambooHardness}x</span>
                  </div>
                  {draftWind !== 0 && (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="mt-0.5 bg-blue-50 border border-blue-200 px-1 py-0.5 rounded text-[8px] text-blue-700 font-semibold flex items-center gap-1"
                    >
                      <span className="inline-block w-1 h-1 bg-blue-500 rounded-full animate-ping"></span>
                      <span>气象：{draftWindName} 骤冷 {Math.abs(draftWind)}°C！</span>
                    </motion.div>
                  )}
                </div>

                <div className="flex items-start gap-1 text-[8.5px] font-sans text-[#7a7a7a]">
                  <Flame size={10} className="text-[#C73B3B] shrink-0 mt-0.5" />
                  <span>
                    拖拽或挥手使温度维持在黄金 <strong className="text-green-700">120°C - 165°C</strong>。&gt;175°C 会导致焦黑。
                  </span>
                </div>
              </div>

              {/* Scorch danger warning */}
              {scorchProgress > 0 && !isScorched && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-red-50 border border-red-300 p-2.5 rounded-lg flex items-center gap-1.5 text-[11px] text-red-700 font-sans"
                >
                  <ShieldAlert size={14} className="animate-bounce" />
                  <div>
                    <span className="font-bold">高温焦炭警告：</span>
                    竹身正在变黑炭化（{Math.round(scorchProgress)}%）！请立刻调小风箱！
                  </div>
                </motion.div>
              )}

              {/* Status display */}
              {roastProgress >= 100 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-50 border border-green-600/50 p-3 rounded-lg flex items-center gap-2"
                >
                  <CheckCircle size={18} className="text-green-700" />
                  <div className="text-xs">
                    <p className="font-sans font-semibold text-green-700">汗青脱水大成！</p>
                    <p className="text-[#5a5a5a] text-[10px]">绿色刮退，竹片呈现淡雅熟黄色，质地紧致。</p>
                  </div>
                </motion.div>
              )}

              {/* Scorched Ruined State */}
              {isScorched && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 border border-red-600 p-3 rounded-lg flex flex-col gap-2.5"
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert size={18} className="text-red-700" />
                    <p className="font-sans font-bold text-red-700 text-xs">竹片已被烤焦脆化！</p>
                  </div>
                  <p className="text-[10px] text-gray-600 leading-relaxed">
                    炉温过高未及调理，水竹纤维变性焦黑，无法承载书写或劈片。
                  </p>
                  <button
                    onClick={() => {
                      setRoastProgress(0);
                      setBellowsPower(0);
                      setRoastTemp(25);
                      setScorchProgress(0);
                      setIsScorched(false);
                      playWaterRipple();
                    }}
                    className="bg-red-700 hover:bg-red-800 text-[#F4F0E6] font-brush text-xs py-1.5 rounded shadow-sm cursor-pointer"
                  >
                    重选好竹 ‧ 重新杀青
                  </button>
                </motion.div>
              )}
            </div>

            {/* Visual Canvas Stage */}
            <div className="relative w-80 h-full bg-[#F4F0E6]/40 backdrop-blur-sm border border-black/10 rounded-xl shadow-md flex flex-col items-center justify-between py-10 overflow-hidden">
              
              {/* Floating vapor particles */}
              <div className="absolute inset-0 pointer-events-none">
                {vapors.map((v) => (
                  <div
                    key={v.id}
                    className="absolute bg-white rounded-full pointer-events-none"
                    style={{
                      left: v.x,
                      top: v.y,
                      width: 24,
                      height: 24,
                      opacity: v.opacity * 0.4,
                      filter: 'blur(12px)',
                      transform: `scale(${v.scale})`
                    }}
                  />
                ))}
              </div>

              {/* Decorative thermometer callout */}
              <div className="absolute top-4 right-4 flex flex-col items-end gap-1 pointer-events-none">
                <span className="font-mono text-[9px] text-[#7a7a7a]">HEAT LEVEL</span>
                <span className={`font-sans text-xs font-semibold ${roastTemp >= 120 && roastTemp <= 165 ? 'text-green-700' : roastTemp > 175 ? 'text-red-600' : 'text-[#1a1a1a]'}`}>
                  {roastTemp < 40 ? "室温 24°C" : roastTemp < 110 ? `烘暖 ${Math.round(roastTemp)}°C` : roastTemp <= 165 ? `黄金汗青 ${Math.round(roastTemp)}°C` : `高热炭烧 ${Math.round(roastTemp)}°C`}
                </span>
              </div>

              {/* The Bamboo Segment being cured */}
              <div className="relative w-20 h-72 flex justify-center items-center">
                <motion.div
                  className="w-16 h-64 rounded-md shadow-md border overflow-hidden relative transition-colors duration-300"
                  style={{
                    // Green when uncooked, nice yellowish-tan when cured, charred black when scorched
                    backgroundColor: isScorched 
                      ? '#1c1711' 
                      : roastProgress >= 100 
                      ? '#dfca93' 
                      : `mix(#56623c, #dfca93, ${roastProgress}%)`,
                    borderColor: isScorched ? '#111' : '#a49162',
                    boxShadow: roastProgress < 100 ? 'inset 0 0 15px rgba(255,255,255,0.05)' : 'none'
                  }}
                  animate={{
                    // Transition green tone to nice dry bamboo color as progress increases
                    backgroundColor: isScorched 
                      ? '#111111' 
                      : roastProgress >= 100 
                      ? '#dfcb97'
                      : roastProgress > 50
                      ? '#bbaf78'
                      : '#616c47',
                    filter: `brightness(${isScorched ? 0.2 : 1 - (scorchProgress / 180)})`
                  }}
                >
                  {/* Grain lines that become more detailed as it dries */}
                  <div className="absolute inset-y-0 left-4 w-0.5 bg-black/10"></div>
                  <div className="absolute inset-y-0 left-8 w-0.5 bg-black/15"></div>
                  <div className="absolute inset-y-0 left-12 w-0.5 bg-black/10"></div>

                  {/* Bamboo nodes (节) */}
                  <div className="absolute top-20 inset-x-0 h-1 bg-black/30 border-y border-white/5"></div>
                  <div className="absolute bottom-20 inset-x-0 h-1 bg-black/30 border-y border-white/5"></div>

                  {/* Crazing or wood dryness splits that appear at high heat */}
                  {roastProgress > 60 && !isScorched && (
                    <motion.div 
                       initial={{ opacity: 0 }}
                       animate={{ opacity: (roastProgress - 60) / 40 }}
                       className="absolute inset-0 flex flex-col justify-around px-2"
                    >
                      <div className="w-0.5 h-6 bg-yellow-900/40 ml-4 rounded"></div>
                      <div className="w-0.5 h-10 bg-yellow-900/30 ml-8 rounded"></div>
                    </motion.div>
                  )}

                  {/* Charred lines if scorching */}
                  {scorchProgress > 10 && (
                    <div 
                      className="absolute inset-0 bg-black/85 transition-opacity duration-200"
                      style={{ opacity: scorchProgress / 100 }}
                    ></div>
                  )}

                  {/* Wet Gloss Sheen that fades */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12"
                    style={{
                      opacity: Math.max(0, 1 - roastProgress / 80)
                    }}
                    animate={{
                      x: roastProgress < 100 ? [-100, 200] : 0
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.5,
                      ease: 'linear'
                    }}
                  />
                </motion.div>
              </div>

              {/* Fire below made of brush strokes "飞白" */}
              <div className="flex flex-col items-center">
                <div className="flex gap-1 justify-center relative w-24 h-12">
                  <motion.svg
                    viewBox="0 0 100 50"
                    className="w-16 h-10"
                    animate={{
                      scaleY: bellowsPower > 0 ? [1 + (bellowsPower / 200), 1.4 + (bellowsPower / 200), 0.9, 1.2, 1] : 0.8,
                      opacity: bellowsPower > 0 ? [0.85, 1, 0.75, 1, 0.85] : 0.4
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.5,
                      ease: 'easeInOut'
                    }}
                  >
                    <path d="M 10 50 C 15 20, 25 10, 30 50 Z" fill="#C73B3B" opacity="0.9" />
                    <path d="M 30 50 C 40 5, 55 15, 60 50 Z" fill="#C73B3B" opacity="0.8" />
                    <path d="M 50 50 C 65 10, 75 25, 90 50 Z" fill="#C73B3B" opacity="0.95" />
                    <path d="M 35 50 C 45 25, 50 30, 55 50 Z" fill="#ECA234" opacity="0.75" /> {/* inner core */}
                  </motion.svg>
                </div>
                <span className="font-brush text-[11px] text-[#7a7a7a] mt-1 tracking-wider">
                  {bellowsPower > 0 ? "「风箱引炭 ‧ 烈焰生辉」" : "「微火静燃 ‧ 待风送劲」"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 2: JIEPIAN (解片运刀) */}
        {/* ============================================================= */}
        {activeTab === 'jiepian' && (
          <div className="flex w-full max-w-4xl h-full items-center justify-around">
            
            {/* Control Sidebar */}
            <div className="w-80 flex flex-col gap-2">
              <span className="font-brush text-[10px] text-[#C73B3B] tracking-wider uppercase">
                工 艺 贰 · 铜 刀 解 片
              </span>
              <h3 className="font-brush text-xl text-[#1a1a1a] tracking-wide">
                楚式劈简 ‧ 削劈极薄
              </h3>
              <p className="font-sans text-[10px] text-[#5a5a5a] leading-relaxed">
                楚简特征在于极窄、极薄。使用战国特制青铜劈刀，将竹筒破成均匀窄细的简片（厚度控制在1毫米左右，宽约5-8毫米）。运刀需屏息凝神，手心相合，稍有偏颇晃动，竹片即纵向开裂作废。
              </p>

              {/* Status report */}
              <div className="bg-[#F4F0E6]/90 backdrop-blur-sm border border-black/10 p-3 rounded-lg flex flex-col gap-2">
                <p className="font-sans text-[10.5px] font-semibold text-[#1a1a1a] flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Camera size={12} className="text-[#C73B3B] animate-pulse" />
                    手势手刀感应准则 (以手代刀)：
                  </span>
                </p>
                <ul className="text-[10px] font-sans text-[#7a7a7a] list-disc pl-4 space-y-1">
                  <li>在屏幕前立起手掌作<b>【手刀】</b>状（或直接在此移动鼠标）。</li>
                  <li>将手掌悬停于竹片顶部的 <span className="text-[#C73B3B] font-semibold">START</span> 红色起切点即可合成。</li>
                  <li>沿 <span className="font-mono bg-amber-50 px-1 border border-amber-200">红色中线</span> 缓缓<b>向下滑动</b>将竹材劈开。</li>
                  <li>必须保持平稳，若左右偏离中线（晃动），竹简立即断裂。</li>
                </ul>

                <div className="border-t border-black/5 pt-1.5 mt-1 flex items-center justify-between text-[9px] font-sans text-amber-900/80">
                  <span className="flex items-center gap-1">
                    <Mic size={10} className="text-[#C73B3B]" />
                    支持大声呼喊 <b>“开始”</b> 直接解禁劈刀
                  </span>
                  {isListeningSpeech && (
                    <span className="text-green-700 font-semibold animate-pulse flex items-center gap-0.5">
                      <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                      已在监听
                    </span>
                  )}
                </div>
              </div>

              {/* Buttons and controls */}
              {!cutSuccess && (
                <button
                  onClick={() => {
                    resetJiepian();
                    setIsCutting(true);
                    playMetalDing();
                    // Smoothly increment Y from 50 to 350, with deviation locked at exactly 0 (perfect!)
                    let currentY = 50;
                    const interval = setInterval(() => {
                      currentY += 8;
                      if (currentY >= 350) {
                        clearInterval(interval);
                        setIsCutting(false);
                        setCutSuccess(true);
                        setKnotHitNotice(false);
                        setSplitSpeed(0);
                        playGuqinPluck(293.66);
                      } else {
                        // Keep x locked exactly at cuttingLineX to simulate a perfectly stable professional craftsman hand!
                        setKnifeY(currentY);
                        setSplitSpeed(8);
                        setCurrentDev(0);
                        // Occasional wood scrape sound
                        if (Math.random() < 0.15) {
                          playWoodScrape();
                        }
                      }
                    }, 40);
                  }}
                  className="mb-1 w-full border border-[#C73B3B]/30 hover:border-[#C73B3B]/60 text-[#C73B3B] bg-[#C73B3B]/5 hover:bg-[#C73B3B]/10 rounded py-1 text-[9px] font-sans transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  🖐️ 启动【红外稳健手刀】自动稳健运刀
                </button>
              )}

              {(cutFailed || cutSuccess) && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col gap-2"
                >
                  {cutFailed ? (
                    <div className="border border-[#C73B3B] bg-[#C73B3B]/5 p-3 rounded-lg">
                      <div className="flex items-center gap-1 text-[#C73B3B] font-sans text-xs font-bold">
                        <ShieldAlert size={14} />
                        报废！手抖偏离，竹片劈裂。
                      </div>
                      <p className="text-[10px] text-[#7a7a7a] mt-1">
                        一刀偏则满盘损，古法对稳重追求极高。
                      </p>
                      <button
                        onClick={resetJiepian}
                        className="mt-2.5 flex items-center justify-center gap-1 w-full bg-[#C73B3B] hover:bg-[#C73B3B]/90 text-[#f4f0e6] font-brush text-sm py-1.5 rounded cursor-pointer"
                      >
                        <RefreshCw size={12} /> 翻转契印 ‧ 重头再来
                      </button>
                    </div>
                  ) : (
                    <div className="border border-green-600 bg-green-50/50 p-3 rounded-lg">
                      <div className="flex items-center gap-1 text-green-700 font-sans text-xs font-bold">
                        <CheckCircle size={14} />
                        分毫不差！剖简大成。
                      </div>
                      <p className="text-[10px] text-[#7a7a7a] mt-1">
                        两枚锋利的青竹骨牌整齐分割，无一丝毛刺。
                      </p>
                      <button
                        onClick={resetJiepian}
                        className="mt-2.5 flex items-center justify-center gap-1 w-full bg-[#1a1a1a] text-[#f4f0e6] font-sans text-xs py-1.5 rounded cursor-pointer hover:bg-black"
                      >
                        <RefreshCw size={12} /> 再次剖切练手
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* Visual Interactive Canvas */}
            <div 
              className={`relative w-80 h-full bg-[#F4F0E6]/40 backdrop-blur-sm border border-black/10 rounded-xl shadow-md flex flex-col items-center justify-center py-6 overflow-hidden ${
                shakeContainer ? 'animate-shake' : ''
              }`}
              style={{
                animation: shakeContainer ? 'shake 0.5s' : 'none',
                cursor: isHoveringTop && !cutSuccess && !cutFailed ? 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\'><text y=\'24\' font-size=\'22\'>🪓</text></svg>") 12 12, pointer' : 'default'
              }}
              onMouseMove={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - box.left;
                const y = e.clientY - box.top;
                setIsHoveringTop(Math.abs(x - cuttingLineX) < 45 && y < 140);
                
                // Camera hand-knife auto-arming when hand passes near the top of bamboo
                if (!isCutting && !cutFailed && !cutSuccess && Math.abs(x - cuttingLineX) < 40 && y < 100) {
                  setIsCutting(true);
                  playMetalDing();
                }

                if (isCutting) {
                  processKnifeMove(x, y);
                }
              }}
              onTouchStart={(e) => {
                if (cutFailed || cutSuccess) return;
                const box = e.currentTarget.getBoundingClientRect();
                const touch = e.touches[0];
                const x = touch.clientX - box.left;
                const y = touch.clientY - box.top;
                if (Math.abs(x - cuttingLineX) < 45 && y < 140) {
                  setIsCutting(true);
                  playMetalDing();
                }
              }}
              onTouchMove={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                const touch = e.touches[0];
                const x = touch.clientX - box.left;
                const y = touch.clientY - box.top;
                if (!isCutting && !cutFailed && !cutSuccess && Math.abs(x - cuttingLineX) < 40 && y < 100) {
                  setIsCutting(true);
                  playMetalDing();
                }
                if (isCutting) {
                  processKnifeMove(x, y);
                }
              }}
              onTouchEnd={() => {
                setIsCutting(false);
                setIsHoveringTop(false);
                setSplitSpeed(0);
              }}
              onMouseLeave={() => {
                setIsCutting(false);
                setIsHoveringTop(false);
                setSplitSpeed(0);
              }}
            >
              {/* Shake & Scan CSS inject */}
              <style>{`
                @keyframes shake {
                  0%, 100% { transform: translateX(0); }
                  10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
                  20%, 40%, 60%, 80% { transform: translateX(4px); }
                }
                .animate-shake {
                  animation: shake 0.5s;
                }
                @keyframes scan {
                  0% { top: 0%; }
                  50% { top: 100%; }
                  100% { top: 0%; }
                }
                .animate-scan {
                  animation: scan 3.5s linear infinite;
                }
              `}</style>

              {/* REAL-TIME NEEDLE OSCILLOSCOPE STABILITY INDICATOR */}
              {!cutFailed && !cutSuccess && isCutting && (
                <div className="absolute top-3 left-4 right-4 bg-[#F4F0E6]/90 border border-black/10 rounded-md px-3 py-1.5 flex flex-col gap-1 z-20 pointer-events-none">
                  <div className="flex justify-between items-center text-[9px] font-sans text-gray-500">
                    <span>刀刃倾侧 (切记防手抖)</span>
                    <span className={`font-mono font-bold ${Math.abs(currentDev) > 15 ? 'text-red-600 animate-pulse' : 'text-[#C73B3B]'}`}>
                      {Math.abs(currentDev) > 20 ? '崩裂边缘' : `${Math.abs(Math.round(currentDev))}px`}
                    </span>
                  </div>
                  {/* Gauge Bar */}
                  <div className="relative w-full h-2 bg-gray-200/50 rounded overflow-hidden flex">
                    {/* Left danger zone */}
                    <div className="w-[30%] h-full bg-red-100/35 border-r border-red-300"></div>
                    {/* Safe zone */}
                    <div className="w-[40%] h-full bg-green-100/35"></div>
                    {/* Right danger zone */}
                    <div className="w-[30%] h-full bg-red-100/35 border-l border-red-300"></div>
                    
                    {/* Center mark */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-gray-400"></div>
                    
                    {/* Moving needle mark */}
                    <div 
                      className="absolute top-0 bottom-0 w-1 bg-[#C73B3B] shadow-sm transition-all duration-75"
                      style={{ left: `${50 + (currentDev / 22) * 50}%`, transform: 'translateX(-50%)' }}
                    ></div>
                  </div>
                </div>
              )}

              <div className="relative w-[300px] h-[400px] bg-transparent border border-dashed border-[#d3caa9]/40 rounded flex items-center justify-center">
                {/* Dynamic SVG Splitting Bamboo */}
                <div className="absolute inset-y-8 w-16 overflow-hidden flex justify-center items-center pointer-events-none">
                  <svg width="64" height="336" className="absolute inset-0">
                    {cutSuccess ? (
                      <g>
                        {/* Two separate split bamboo slips */}
                        <path d="M 4 0 L 28 0 L 28 336 L 4 336 Z" fill="#b09c68" stroke="#7e6e44" strokeWidth="1.5" />
                        <path d="M 12 0 L 12 336" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
                        <path d="M 36 0 L 60 0 L 60 336 L 36 336 Z" fill="#b09c68" stroke="#7e6e44" strokeWidth="1.5" />
                        <path d="M 48 0 L 48 336" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
                      </g>
                    ) : (
                      <g>
                        {/* Unsplit bamboo body backdrop */}
                        <rect x="8" y="0" width="48" height="336" fill="#424c31" stroke="#252d1c" strokeWidth="1.5" rx="3" />
                        <path d="M 20 0 L 20 336 M 32 0 L 32 336 M 44 0 L 44 336" stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
                        
                        {/* Exposed Wood Color Inside Splitting Gap */}
                        {knifeY > 50 && (
                          <path 
                            d={`
                              M 32 0 
                              Q ${32 - Math.min(10, (knifeY - 50) * 0.045)} ${knifeY * 0.4} 
                              32 ${knifeY}
                              Q ${32 + Math.min(10, (knifeY - 50) * 0.045)} ${knifeY * 0.4}
                              32 0
                              Z
                            `}
                            fill="#eadcb2"
                            stroke="#8f7d53"
                            strokeWidth="1"
                          />
                        )}

                        {/* Splitting Left and Right dynamic bending paths */}
                        {knifeY > 50 && (
                          <>
                            {/* Left bending half */}
                            <path 
                              d={`
                                M 8 0 
                                Q ${8 - Math.min(6, (knifeY - 50) * 0.03) + (isCutting ? Math.sin(Date.now() / 25) * (splitSpeed * 0.15) : 0)} ${knifeY * 0.4}
                                32 ${knifeY}
                                L 8 ${knifeY}
                                Z
                              `}
                              fill="#424c31"
                              stroke="#252d1c"
                              strokeWidth="1"
                            />
                            {/* Right bending half */}
                            <path 
                              d={`
                                M 56 0 
                                Q ${56 + Math.min(6, (knifeY - 50) * 0.03) + (isCutting ? Math.cos(Date.now() / 25) * (splitSpeed * 0.15) : 0)} ${knifeY * 0.4}
                                32 ${knifeY}
                                L 56 ${knifeY}
                                Z
                              `}
                              fill="#424c31"
                              stroke="#252d1c"
                              strokeWidth="1"
                            />
                          </>
                        )}

                        {/* Bamboo Hard Knot */}
                        <rect x="8" y={knotY} width="48" height="3.5" fill="#1d2315" stroke="rgba(0,0,0,0.3)" strokeWidth="0.5" />

                        {/* Fiber splits or crack lines */}
                        {isCutting && (
                          <path 
                            d={`M 32 ${knifeY} L 32 ${knifeY + 24}`} 
                            stroke="#eadcb2" 
                            strokeWidth="1.5" 
                            strokeDasharray="2 2" 
                          />
                        )}
                      </g>
                    )}
                  </svg>
                </div>

                {/* Knot warning indicator */}
                {knotHitNotice && !cutFailed && !cutSuccess && (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute top-16 bg-[#C73B3B] text-white border border-red-500 px-3 py-1 rounded text-xs font-brush tracking-widest z-30 flex items-center gap-1.5 shadow-md"
                  >
                    <ShieldAlert size={12} className="animate-bounce" />
                    <span>触及硬结 ‧ 铜刀受阻 ‧ 稳住手抖！</span>
                  </motion.div>
                )}

                {/* Dotted Guideline */}
                {!cutFailed && !cutSuccess && (
                  <div className="absolute inset-y-12 left-1/2 -translate-x-1/2 w-[1px] border-l-2 border-dashed border-[#C73B3B]/40 pointer-events-none"></div>
                )}

                {/* Start Point Indicator */}
                {!cutFailed && !cutSuccess && (
                  <div className="absolute top-10 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
                    <div className="w-2 h-2 rounded-full bg-[#C73B3B] animate-ping"></div>
                    <span className="font-mono text-[8px] text-[#C73B3B] mt-1">START</span>
                  </div>
                )}

                 {/* Hand-Knife icon (以手代刀) with Camera Wave Glow */}
                 {!cutFailed && !cutSuccess && (
                   <div
                     onMouseDown={handleKnifeDown}
                     onTouchStart={handleKnifeDown}
                     className="absolute select-none pointer-events-none"
                     style={{
                       left: cuttingLineX - 25, // center the 50px-wide indicator
                       top: knifeY - 95, // tip at knifeY
                       transition: isCutting ? 'none' : 'top 0.2s, left 0.2s',
                     }}
                   >
                     {/* Hand Knife with ancient bronze blade overlay */}
                     <div className="relative flex flex-col items-center">
                       {/* Waving Hand Indicator above */}
                       <motion.div 
                         animate={{
                           y: isCutting ? [0, -3, 0] : [0, -6, 0],
                           scale: isCutting ? 1 : [0.95, 1.05, 0.95]
                         }}
                         transition={{
                           repeat: Infinity,
                           duration: isCutting ? 0.6 : 1.6,
                           ease: 'easeInOut'
                         }}
                         className="text-[#C73B3B] flex flex-col items-center drop-shadow-[0_2px_8px_rgba(199,59,59,0.4)]"
                       >
                         <Hand size={24} className="rotate-180" />
                         <span className="text-[8px] bg-black/85 text-white border border-black/20 px-1 py-0.5 rounded font-brush tracking-wider whitespace-nowrap mt-0.5">
                           {isCutting ? '🖐️ 手刀剖切中' : '🖐️ 移入起切点'}
                         </span>
                       </motion.div>

                       {/* Bronze blade connected directly below the hand icon */}
                       <svg width="30" height="70" viewBox="0 0 40 90" className="mt-1 opacity-90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">
                         {/* Blade */}
                         <path d="M 18 20 L 22 20 L 21 85 L 18 85 Z" fill="#8d9482" stroke="#5d6353" strokeWidth="1" />
                         <path d="M 21 20 Q 15 45 18 85 Q 22 50 21 20 Z" fill="#b2baa7" /> {/* Shimmer sharpen */}
                         {/* Collar guard */}
                         <path d="M 12 18 L 28 18 L 25 22 L 15 22 Z" fill="#c3b091" />
                       </svg>

                       {/* Pulsing radar sensor circle to simulate camera tracking */}
                       <span className="absolute top-0 w-8 h-8 rounded-full border-2 border-[#C73B3B]/40 animate-ping pointer-events-none"></span>
                     </div>
                   </div>
                 )}

                {/* Ink Blotted Fail splat */}
                {cutFailed && (
                  <div
                    className="absolute pointer-events-none filter blur-[1px]"
                    style={{
                      left: splatPos.x - 45,
                      top: splatPos.y - 45,
                    }}
                  >
                    {/* Organic ink splatter shape */}
                    <svg width="90" height="90" viewBox="0 0 100 100">
                      <path
                        d="M 50 50 Q 20 40 10 50 Q 40 70 50 90 Q 70 60 90 50 Q 60 20 50 50 Z"
                        fill="#1a1a1a"
                        opacity="0.9"
                      />
                      <circle cx="22" cy="30" r="4" fill="#1a1a1a" />
                      <circle cx="68" cy="74" r="6" fill="#1a1a1a" />
                      <circle cx="78" cy="32" r="3.5" fill="#1a1a1a" />
                    </svg>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-brush text-lg text-white font-bold select-none whitespace-nowrap bg-black/40 px-2 rounded">
                      劈裂！
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 3: KEQI (刻契定位) */}
        {/* ============================================================= */}
        {activeTab === 'keqi' && (
          <div className="flex w-full max-w-4xl h-full items-center justify-around">
            
            {/* Control Sidebar */}
            <div className="w-80 flex flex-col gap-2">
              <span className="font-brush text-xs text-[#C73B3B] tracking-wider uppercase">
                工 艺 叁 · 楚 式 契 口
              </span>
              <h3 className="font-brush text-2xl text-[#1a1a1a] tracking-wide">
                两端刻契 ‧ 楚简定位
              </h3>
              <p className="font-sans text-xs text-[#5a5a5a] leading-relaxed">
                湖北郭店、包山等楚墓出土竹简其最显着的工艺特征，即是竹简边缘微小的【刻契（契口）】。在竹片两侧雕刻出成对的倒三角凹槽（分上契口与下契口），编联时红朱丝线嵌入契口，使其卡死锁定，卷舒拉扯也绝不松散滑脱。
              </p>

              {/* Real-time Magnifier alignment controller panel */}
              <div className="bg-[#F4F0E6]/90 backdrop-blur-sm border border-black/10 p-3.5 rounded-lg flex flex-col gap-2.5">
                <span className="font-sans text-xs font-semibold text-[#1a1a1a] flex items-center gap-1">
                  <Sparkles size={12} className="text-[#C73B3B]" /> 精准契刻控制器：
                </span>

                {/* Simulated Hand Gesture for Carving */}
                <div className="flex flex-col gap-1 border border-dashed border-[#C73B3B]/30 bg-[#C73B3B]/5 p-2.5 rounded-lg">
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-700 font-semibold">
                    <Camera size={12} className="text-[#C73B3B] animate-pulse" />
                    <span>手势契刻感应 (以手代凿)</span>
                  </div>
                  <p className="text-[9px] text-gray-500 leading-normal">
                    * <b>左右挥手刻契</b>：工笔镜对准契点并处于<b>[🎯 锁定]</b>后，在屏幕摄像头前<b>左右挥动双手</b>（或在工笔镜内左右快速划动）即可瞬时雕琢契槽。
                  </p>
                </div>
                
                {/* Condition-based targeting logs */}
                <div className="p-2 bg-[#1a1a1a]/5 rounded border border-black/5 flex flex-col gap-1 font-sans text-[11px]">
                  <div className="flex justify-between items-center text-gray-500">
                    <span>工笔镜坐标</span>
                    <span className="font-mono text-gray-700">X: {Math.round(lensPos.x)} | Y: {Math.round(lensPos.y)}</span>
                  </div>
                  <div className="mt-1 flex flex-col gap-1.5 border-t border-black/5 pt-1.5">
                    {/* Upper alignment check */}
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">上契点瞄准</span>
                      {isUpperAligned ? (
                        <span className="text-green-700 font-bold animate-pulse">🎯 [锁定 Y=140]</span>
                      ) : (
                        <span className="text-gray-400">未入镜</span>
                      )}
                    </div>
                    {/* Lower alignment check */}
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">下契点瞄准</span>
                      {isLowerAligned ? (
                        <span className="text-green-700 font-bold animate-pulse">🎯 [锁定 Y=260]</span>
                      ) : (
                        <span className="text-gray-400">未入镜</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Micro-interactive Action buttons */}
                <div className="flex flex-col gap-2 pt-1.5 border-t border-black/5">
                  <button
                    onClick={() => {
                      if (isUpperAligned) carveNotch(0);
                    }}
                    disabled={!isUpperAligned || notchesCarved[0]}
                    className={`font-brush text-xs py-2 rounded flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                      notchesCarved[0]
                        ? 'bg-green-50 border border-green-300 text-green-700'
                        : isUpperAligned
                        ? 'bg-[#C73B3B] hover:bg-[#C73B3B]/90 text-[#F4F0E6] cursor-pointer'
                        : 'bg-gray-200 border border-gray-300 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {notchesCarved[0] ? '✓ 已成型 · 上契刻' : isUpperAligned ? '☄ 击雕 ‧ 上契凹槽' : '🔒 对准上部契点'}
                  </button>

                  <button
                    onClick={() => {
                      if (isLowerAligned) carveNotch(1);
                    }}
                    disabled={!isLowerAligned || notchesCarved[1]}
                    className={`font-brush text-xs py-2 rounded flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                      notchesCarved[1]
                        ? 'bg-green-50 border border-green-300 text-green-700'
                        : isLowerAligned
                        ? 'bg-[#C73B3B] hover:bg-[#C73B3B]/90 text-[#F4F0E6] cursor-pointer'
                        : 'bg-gray-200 border border-gray-300 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {notchesCarved[1] ? '✓ 已成型 · 下契刻' : isLowerAligned ? '☄ 击雕 ‧ 下契凹槽' : '🔒 对准下部契点'}
                  </button>

                  {/* Assist / Cheat Button */}
                  {(!notchesCarved[0] || !notchesCarved[1]) && (
                    <button
                      onClick={() => {
                        // Start an automated sequence:
                        // 1. Move lens to upper aligned point, saw till carved
                        // 2. Then move to lower aligned point, saw till carved
                        setLensPos({ x: 160, y: targetUpperY });
                        setIsHoveringLens(true);
                        
                        let currentStep = notchesCarved[0] ? 1 : 0; 
                        let oscillateX = 160;
                        let dir = 1;
                        
                        const interval = setInterval(() => {
                          if (currentStep === 0) {
                            if (notchesCarved[0]) {
                              currentStep = 1;
                              setLensPos({ x: 160, y: targetLowerY });
                            } else {
                              oscillateX += dir * 8;
                              if (oscillateX >= 185) dir = -1;
                              if (oscillateX <= 135) dir = 1;
                              setLensPos({ x: oscillateX, y: targetUpperY });
                              processLensMove(oscillateX, targetUpperY);
                            }
                          } else if (currentStep === 1) {
                            if (notchesCarved[1]) {
                              clearInterval(interval);
                            } else {
                              oscillateX += dir * 8;
                              if (oscillateX >= 185) dir = -1;
                              if (oscillateX <= 135) dir = 1;
                              setLensPos({ x: oscillateX, y: targetLowerY });
                              processLensMove(oscillateX, targetLowerY);
                            }
                          }
                        }, 35);
                        
                        // Stop safety check
                        setTimeout(() => clearInterval(interval), 7500);
                      }}
                      className="mt-1 w-full border border-[#C73B3B]/30 hover:border-[#C73B3B]/60 text-[#C73B3B] bg-[#C73B3B]/5 hover:bg-[#C73B3B]/10 rounded py-1.5 text-[10px] font-sans font-medium transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      👋 一键模拟左右快速拉锯契刻 (智能红外对焦完成)
                    </button>
                  )}
                </div>
              </div>

              {/* Completion status */}
              {notchesCarved[0] && notchesCarved[1] && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-green-50 border border-green-600/50 p-3 rounded flex items-center gap-2 animate-bounce"
                >
                  <CheckCircle size={18} className="text-green-700 shrink-0" />
                  <div className="text-xs">
                    <p className="font-sans font-semibold text-green-700">楚简制备大功告成！</p>
                    <p className="text-gray-600 text-[10px]">双契定位无差。整车齐整简牍准备妥当，即可进入朱朱丝线的高潮编联！</p>
                  </div>
                </motion.div>
              )}

              {/* Completion checks */}
              <div className="flex flex-col gap-2 mt-1">
                <span className="text-[11px] font-sans text-[#7a7a7a]">契口刻凿状况：</span>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5 text-xs">
                    <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${notchesCarved[0] ? 'border-green-600 bg-green-50 text-green-700' : 'border-[#d3caa9]'}`}>
                      {notchesCarved[0] ? '✓' : ''}
                    </div>
                    <span className="font-sans text-[#4a4a4a]">上契口</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${notchesCarved[1] ? 'border-green-600 bg-green-50 text-green-700' : 'border-[#d3caa9]'}`}>
                      {notchesCarved[1] ? '✓' : ''}
                    </div>
                    <span className="font-sans text-[#4a4a4a]">下契口</span>
                  </div>
                </div>

                {notchesCarved[0] && notchesCarved[1] && (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-[#C73B3B]/5 border border-[#C73B3B]/40 p-2 rounded text-center text-xs text-[#C73B3B] font-semibold mt-1"
                  >
                    契口功成！整车简牍已备，前往编联大礼！
                  </motion.div>
                )}
              </div>
            </div>

            {/* Magnifier Canvas Container */}
            <div 
              ref={lensBoxRef}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                processLensMove(x, y);
              }}
              onTouchStart={(e) => {
                setIsHoveringLens(true);
                const rect = e.currentTarget.getBoundingClientRect();
                const touch = e.touches[0];
                const x = touch.clientX - rect.left;
                const y = touch.clientY - rect.top;
                processLensMove(x, y);
              }}
              onTouchMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const touch = e.touches[0];
                const x = touch.clientX - rect.left;
                const y = touch.clientY - rect.top;
                processLensMove(x, y);
              }}
              onMouseEnter={() => setIsHoveringLens(true)}
              onMouseLeave={() => {
                setIsHoveringLens(false);
                lastSawXRef.current = null;
              }}
              onTouchEnd={() => {
                lastSawXRef.current = null;
              }}
              className="relative w-80 h-4/5 bg-[#F4F0E6]/40 backdrop-blur-sm border border-black/10 rounded-xl shadow-md flex flex-col items-center justify-center overflow-hidden cursor-crosshair"
            >
              {/* Background drawing - LO-FI Abstract Ink style (写意) */}
              <div className="absolute inset-0 flex items-center justify-center opacity-70 filter blur-[4px]">
                {/* Simulated abstract ink splotches */}
                <svg width="240" height="340" viewBox="0 0 240 340">
                  <path d="M 40 40 C 120 10, 200 80, 180 180 C 160 280, 80 300, 50 200 Z" fill="#a8a395" />
                  {/* Blurred rough line of bamboo */}
                  <rect x="100" y="20" width="40" height="300" rx="4" fill="#605c52" opacity="0.6" />
                </svg>
                {/* Interactive Prompt Overlay */}
                <span className="absolute top-4 text-[10px] font-sans text-[#7a7a7a] tracking-wider uppercase">
                  滑动鼠标 移动「工笔放大镜」
                </span>
              </div>

              {/* Red annotations visible outside but blurred */}
              <div className="absolute top-24 left-10 text-[9px] font-serif text-[#C73B3B]/40 transform -rotate-12 select-none">
                △ 上契深三分，防丝断
              </div>
              <div className="absolute bottom-24 right-10 text-[9px] font-serif text-[#C73B3B]/40 transform rotate-12 select-none">
                △ 下刻倒三角，平滑不伤
              </div>

              {/* Magnified Glass Lens (Hyper-detailed Gongbi 工笔) */}
              {isHoveringLens && (
                <div
                  className="absolute pointer-events-none rounded-full border-2 border-[#C73B3B] bg-[#fdfbf7] shadow-xl z-30"
                  style={{
                    left: lensPos.x + lensSway.x - 70, // center the 140px diameter lens with sway drift
                    top: lensPos.y + lensSway.y - 70,
                    width: 140,
                    height: 140,
                    overflow: 'hidden'
                  }}
                >
                  {/* Detailed detailed drawing inside (offset to keep matching layout) */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      width: 320, // matching parent width
                      height: 400, // matching parent height
                      left: -((lensPos.x + lensSway.x) * 1.5 - 70), // offset calibrated to scale (1.5x)
                      top: -((lensPos.y + lensSway.y) * 1.5 - 70),
                      transform: 'scale(1.5)',
                      transformOrigin: '0 0'
                    }}
                  >
                    {/* Hyper Detailed Sketch vectors representing traditional drawing */}
                    <div className="relative w-full h-full bg-[#fcf9f0]">
                      {/* Technical/craft drawing grid lines */}
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(199,59,59,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(199,59,59,0.03)_1px,transparent_1px)] bg-[size:16px_16px]"></div>

                      {/* Precise fine-outline bamboo segment */}
                      <svg viewBox="0 0 320 400" className="w-full h-full">
                        {/* Bamboo slip body */}
                        <rect x="130" y="30" width="60" height="340" rx="2" fill="#eae1cb" stroke="#5c4d37" strokeWidth="1" />
                        {/* Shading / wood grain fibers in super fine lines (Gongbi) */}
                        <path d="M 140 30 L 140 370 M 150 30 L 150 370 M 160 30 L 160 370 M 170 30 L 170 370 M 180 30 L 180 370" stroke="#a49377" strokeWidth="0.5" strokeDasharray="1 3" />
                        
                        {/* Detailed Joints */}
                        <path d="M 130 140 Q 160 144 190 140" stroke="#5c4d37" strokeWidth="1.5" fill="none" />
                        <path d="M 130 260 Q 160 264 190 260" stroke="#5c4d37" strokeWidth="1.5" fill="none" />

                        {/* Top Left Notch position (asymmetrical, organic) */}
                        <path 
                          d={`M 130 ${targetUpperLeftY - 6} L ${130 + (sawProgress[0] / 100 * 12)} ${targetUpperLeftY} L 130 ${targetUpperLeftY + 6} Z`} 
                          fill={sawProgress[0] > 0 ? '#C73B3B' : 'none'} 
                          stroke="#C73B3B" 
                          strokeWidth="1.5" 
                        />
                        {/* Top Right Notch position (asymmetrical, organic) */}
                        <path 
                          d={`M 190 ${targetUpperRightY - 6} L ${190 - (sawProgress[0] / 100 * 12)} ${targetUpperRightY} L 190 ${targetUpperRightY + 6} Z`} 
                          fill={sawProgress[0] > 0 ? '#C73B3B' : 'none'} 
                          stroke="#C73B3B" 
                          strokeWidth="1.5" 
                        />

                        {/* Bottom Left Notch position (asymmetrical, organic) */}
                        <path 
                          d={`M 130 ${targetLowerLeftY - 6} L ${130 + (sawProgress[1] / 100 * 12)} ${targetLowerLeftY} L 130 ${targetLowerLeftY + 6} Z`} 
                          fill={sawProgress[1] > 0 ? '#C73B3B' : 'none'} 
                          stroke="#C73B3B" 
                          strokeWidth="1.5" 
                        />
                        {/* Bottom Right Notch position (asymmetrical, organic) */}
                        <path 
                          d={`M 190 ${targetLowerRightY - 6} L ${190 - (sawProgress[1] / 100 * 12)} ${targetLowerRightY} L 190 ${targetLowerRightY + 6} Z`} 
                          fill={sawProgress[1] > 0 ? '#C73B3B' : 'none'} 
                          stroke="#C73B3B" 
                          strokeWidth="1.5" 
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Red sight crosshair representing precise magnifier */}
                  <div className="absolute inset-0 border border-[#C73B3B]/40 pointer-events-none flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#C73B3B]"></div>
                    <div className="absolute w-4 h-[1px] bg-[#C73B3B]"></div>
                    <div className="absolute h-4 w-[1px] bg-[#C73B3B]"></div>
                    
                    {/* Waving Hand gesture illustration inside the magnifying glass */}
                    {((isUpperAligned && !notchesCarved[0]) || (isLowerAligned && !notchesCarved[1])) && (
                      <motion.div 
                        animate={{ x: [-8, 8, -8] }}
                        transition={{ repeat: Infinity, duration: 0.6, ease: 'easeInOut' }}
                        className="absolute bottom-3 text-[#C73B3B] flex flex-col items-center gap-0.5 filter drop-shadow-[0_1px_4px_rgba(199,59,59,0.5)] pointer-events-none"
                      >
                        <Hand size={14} className="rotate-90 text-[#C73B3B] fill-current" />
                        <span className="text-[7px] bg-[#C73B3B] text-white px-1 py-0.5 rounded font-brush whitespace-nowrap scale-95 tracking-wide shadow-sm border border-white/10">
                          🖐️ 左右摆动挥手刻契
                        </span>
                      </motion.div>
                    )}
                  </div>
                </div>
              )}

              {/* Click triggers to actually carve */}
              <div className="absolute inset-0 flex flex-col justify-between items-center py-24 z-10 pointer-events-none">
                
                {/* Upper Carve trigger area */}
                <div 
                  onClick={() => carveNotch(0)}
                  className={`pointer-events-auto cursor-pointer flex flex-col items-center gap-1 bg-[#f4f0e6]/95 border border-dashed hover:border-[#C73B3B] p-2 rounded shadow-sm transition-all ${notchesCarved[0] ? 'border-green-600 bg-green-50/50' : 'border-[#d3caa9]'}`}
                >
                  <span className="font-sans text-[10px] text-[#7a7a7a]">
                    {notchesCarved[0] ? '✓ 上部契口刻成' : `左右拉锯 ‧ 契刻 (${Math.round(sawProgress[0])}%)`}
                  </span>
                  {!notchesCarved[0] && (
                    <div className="w-full flex items-center gap-1 mt-0.5">
                      <div className="w-16 bg-gray-200 h-1 rounded-full overflow-hidden">
                        <div className="bg-[#C73B3B] h-full" style={{ width: `${sawProgress[0]}%` }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Lower Carve trigger area */}
                <div 
                  onClick={() => carveNotch(1)}
                  className={`pointer-events-auto cursor-pointer flex flex-col items-center gap-1 bg-[#f4f0e6]/95 border border-dashed hover:border-[#C73B3B] p-2 rounded shadow-sm transition-all ${notchesCarved[1] ? 'border-green-600 bg-green-50/50' : 'border-[#d3caa9]'}`}
                >
                  <span className="font-sans text-[10px] text-[#7a7a7a]">
                    {notchesCarved[1] ? '✓ 下部契口刻成' : `左右拉锯 ‧ 契刻 (${Math.round(sawProgress[1])}%)`}
                  </span>
                  {!notchesCarved[1] && (
                    <div className="w-full flex items-center gap-1 mt-0.5">
                      <div className="w-16 bg-gray-200 h-1 rounded-full overflow-hidden">
                        <div className="bg-[#C73B3B] h-full" style={{ width: `${sawProgress[1]}%` }} />
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        )}

        {/* 荆楚非遗手势感应监视器 (Interactive Camera Gesture Tracker persistent for all 3 steps) */}
        <div className="absolute bottom-16 right-8 w-44 bg-[#F4F0E6] border border-black/20 rounded-lg shadow-lg overflow-hidden flex flex-col z-30 pointer-events-auto">
          <div className="bg-[#C73B3B] text-[#F4F0E6] text-[10px] font-brush px-2 py-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Camera size={11} className="text-white animate-pulse" />
              手势感应监视器
            </span>
            {cameraEnabled && (
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span>
            )}
          </div>
          
          <div className="relative h-28 bg-black flex items-center justify-center overflow-hidden">
            {cameraEnabled ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                
                {/* Glowing neon green hand skeleton tracker */}
                {trackedHand.active && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
                    {(() => {
                      // Convert 0..1 to local container bounds (w=176, h=112)
                      const cx = trackedHand.x * 176;
                      const cy = trackedHand.y * 112;
                      const time = Date.now() / 150;
                      
                      const w = { x: cx, y: cy + 22 };
                      const k1 = { x: cx - 26, y: cy + 4 }; // Thumb knuckle
                      const k2 = { x: cx - 12, y: cy - 4 }; // Index knuckle
                      const k3 = { x: cx, y: cy - 6 };     // Middle knuckle
                      const k4 = { x: cx + 12, y: cy - 4 }; // Ring knuckle
                      const k5 = { x: cx + 24, y: cy + 4 }; // Pinky knuckle
                      
                      const thumb = [
                        k1,
                        { x: cx - 34, y: cy - 4 },
                        { x: cx - 40 + Math.sin(time)*1.5, y: cy - 12 + Math.cos(time)*1.5 }
                      ];
                      const index = [
                        k2,
                        { x: cx - 15, y: cy - 18 },
                        { x: cx - 18 + Math.sin(time)*1.5, y: cy - 30 + Math.cos(time)*1.5 }
                      ];
                      const middle = [
                        k3,
                        { x: cx, y: cy - 22 },
                        { x: cx + Math.sin(time)*1.5, y: cy - 36 + Math.cos(time)*1.5 }
                      ];
                      const ring = [
                        k4,
                        { x: cx + 14, y: cy - 18 },
                        { x: cx + 16 + Math.sin(time)*1.5, y: cy - 31 + Math.cos(time)*1.5 }
                      ];
                      const pinky = [
                        k5,
                        { x: cx + 28, y: cy - 10 },
                        { x: cx + 32 + Math.sin(time)*1.5, y: cy - 22 + Math.cos(time)*1.5 }
                      ];
                      
                      return (
                        <g>
                          {/* Bones */}
                          <line x1={w.x} y1={w.y} x2={k1.x} y2={k1.y} stroke="#10B981" strokeWidth="1.5" strokeOpacity="0.8" />
                          <line x1={w.x} y1={w.y} x2={k2.x} y2={k2.y} stroke="#10B981" strokeWidth="1.5" strokeOpacity="0.8" />
                          <line x1={w.x} y1={w.y} x2={k3.x} y2={k3.y} stroke="#10B981" strokeWidth="1.5" strokeOpacity="0.8" />
                          <line x1={w.x} y1={w.y} x2={k4.x} y2={k4.y} stroke="#10B981" strokeWidth="1.5" strokeOpacity="0.8" />
                          <line x1={w.x} y1={w.y} x2={k5.x} y2={k5.y} stroke="#10B981" strokeWidth="1.5" strokeOpacity="0.8" />
                          
                          <line x1={k1.x} y1={k1.y} x2={thumb[1].x} y2={thumb[1].y} stroke="#10B981" strokeWidth="1.5" />
                          <line x1={thumb[1].x} y1={thumb[1].y} x2={thumb[2].x} y2={thumb[2].y} stroke="#10B981" strokeWidth="1.5" />
                          
                          <line x1={k2.x} y1={k2.y} x2={index[1].x} y2={index[1].y} stroke="#10B981" strokeWidth="1.5" />
                          <line x1={index[1].x} y1={index[1].y} x2={index[2].x} y2={index[2].y} stroke="#10B981" strokeWidth="1.5" />
                          
                          <line x1={k3.x} y1={k3.y} x2={middle[1].x} y2={middle[1].y} stroke="#10B981" strokeWidth="1.5" />
                          <line x1={middle[1].x} y1={middle[1].y} x2={middle[2].x} y2={middle[2].y} stroke="#10B981" strokeWidth="1.5" />
                          
                          <line x1={k4.x} y1={k4.y} x2={ring[1].x} y2={ring[1].y} stroke="#10B981" strokeWidth="1.5" />
                          <line x1={ring[1].x} y1={ring[1].y} x2={ring[2].x} y2={ring[2].y} stroke="#10B981" strokeWidth="1.5" />
                          
                          <line x1={k5.x} y1={k5.y} x2={pinky[1].x} y2={pinky[1].y} stroke="#10B981" strokeWidth="1.5" />
                          <line x1={pinky[1].x} y1={pinky[1].y} x2={pinky[2].x} y2={pinky[2].y} stroke="#10B981" strokeWidth="1.5" />

                          {/* Joint Circles */}
                          <circle cx={w.x} cy={w.y} r="3" fill="#34D399" stroke="#047857" strokeWidth="0.8" />
                          {[k1, k2, k3, k4, k5].map((k, i) => (
                            <circle key={i} cx={k.x} cy={k.y} r="2.5" fill="#34D399" stroke="#047857" strokeWidth="0.8" />
                          ))}
                          {[thumb[1], thumb[2], index[1], index[2], middle[1], middle[2], ring[1], ring[2], pinky[1], pinky[2]].map((p, i) => (
                            <circle key={i} cx={p.x} cy={p.y} r="2" fill="#6EE7B7" stroke="#047857" strokeWidth="0.8" />
                          ))}
                        </g>
                      );
                    })()}
                  </svg>
                )}

                {/* Dynamic scanning radar line */}
                <div className="absolute inset-x-0 h-[1.5px] bg-red-500/60 shadow-[0_0_8px_rgba(239,68,68,0.8)] top-0 animate-scan pointer-events-none"></div>
                {/* Crosshair */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                  <div className="w-4 h-4 border border-red-500/50 rounded-full"></div>
                  <div className="absolute w-10 h-[1px] bg-red-500/30"></div>
                  <div className="absolute h-10 w-[1px] bg-red-500/30"></div>
                </div>
                {/* Step specific gesture overlay hint */}
                <div className="absolute bottom-1 inset-x-1 bg-black/60 text-[8px] text-[#f4f0e6] py-0.5 px-1 rounded text-center font-sans tracking-wide z-25">
                  {activeTab === 'shaqing' && '🖐️ 左右平移 调节火力'}
                  {activeTab === 'jiepian' && '🖐️ 顶端起切 向下滑动'}
                  {activeTab === 'keqi' && '🖐️ 契点对齐 左右挥手'}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-3 text-gray-400">
                {cameraLoading ? (
                  <div className="flex flex-col items-center gap-1.5">
                    <RefreshCw size={14} className="animate-spin text-[#C73B3B]" />
                    <span className="text-[9px] font-sans">正在请求设备...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5">
                    <Hand size={20} className="text-[#C73B3B]/45 animate-bounce" />
                    <span className="text-[9px] font-sans leading-tight">手势识别未启动</span>
                    <span className="text-[7px] text-gray-500">将使用高精鼠标模拟</span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <button
            onClick={toggleCamera}
            className={`w-full py-1 text-[10px] font-brush text-center transition-all cursor-pointer ${
              cameraEnabled 
                ? 'bg-red-800/10 hover:bg-red-800/20 text-[#C73B3B] border-t border-black/10 font-bold' 
                : 'bg-[#C73B3B] hover:bg-[#C73B3B]/90 text-white font-medium'
            }`}
          >
            {cameraEnabled ? '📴 关闭摄像头' : '📷 启动摄像头交互'}
          </button>
        </div>

      </div>

      {/* Footer hint */}
      <div className="flex justify-between items-center z-10 w-full text-[10px] font-sans text-[#7a7a7a] border-t border-black/10 pt-3 mt-2">
        <span>治楚竹、制窄简、雕契口：还原楚墓出土竹简的古法锻造，脱水刮青、精雕双契。</span>
        <span className="text-[#C73B3B] font-semibold">荆楚工匠巧思，凝练于毫米契度之间。</span>
      </div>
    </div>
  );
}
