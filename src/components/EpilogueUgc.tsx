import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playStampThud, playWaterRipple, playGuqinPluck } from '../utils/audio';
import { Download, Sparkles, RefreshCw, PenTool, CheckCircle, X } from 'lucide-react';

interface EpilogueUgcProps {
  onPrev: () => void;
  onRestart: () => void;
  activeBrushColor?: string;
  selectedPath?: 'individual' | 'social' | 'state' | 'civilization';
}

const INSCRIPTION_CORPUS = [
  "太一生水", "大器曼成", "性自命出", "上下求索", 
  "道恒无名", "楚泽兰芳", "金石流香", "反虚入静", 
  "至简至真", "路修远兮", "琴瑟友之", "德不孤邻", 
  "仁者不忧", "北冥有鱼", "心手双畅", "笔骨挺拔", 
  "墨色淋漓", "汗青不朽", "楚风流韵", "气象万千", 
  "万物自宾", "大朴无华", "润物无声", "笔墨凝香", 
  "岁月留痕", "九死无悔", "天命昭昭", "厚德载物"
];

const PATH_PRESETS: Record<'individual' | 'social' | 'state' | 'civilization', string[]> = {
  individual: ["少司命神", "保命保生", "无灾无恙", "身体康安", "长寿永昌", "吉福永驻"],
  social: ["两姓缔姻", "永结同心", "琴瑟友之", "宗族共证", "家书万金", "德不孤邻"],
  state: ["调兵速发", "法度严明", "边防安定", "号令必行", "天下太平", "强兵富国"],
  civilization: ["太一生水", "大道无名", "复归其根", "万物自宾", "上下求索", "至简至真"]
};

export default function EpilogueUgc({ onPrev, onRestart, activeBrushColor = '#1A1A1A', selectedPath = 'individual' }: EpilogueUgcProps) {
  const [presets, setPresets] = useState<string[]>(() => {
    return PATH_PRESETS[selectedPath];
  });
  const [inputText, setInputText] = useState(() => {
    return PATH_PRESETS[selectedPath][0];
  });
  const [displayedText, setDisplayedText] = useState("");
  const [isWriting, setIsWriting] = useState(false);
  const [stampSealed, setStampSealed] = useState(false);
  const [stampChar, setStampChar] = useState("水");
  const [shakePoster, setShakePoster] = useState(false);
  const [showSaveNotice, setShowSaveNotice] = useState(false);
  const [showPosterModal, setShowPosterModal] = useState(false);

  // Water-Ink Camera States and Refs
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const processCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const writeTimerRef = useRef<number | null>(null);

  // Auto trigger typewriter calligraphy on input change or mount
  const triggerWriteCalligraphy = (textToAnimate: string) => {
    if (writeTimerRef.current) clearInterval(writeTimerRef.current);
    
    setDisplayedText("");
    setStampSealed(false);
    setIsWriting(true);

    const text = textToAnimate.trim() || "印";
    // Extract last character for the seal stamp
    const lastChar = text.charAt(text.length - 1) || "印";
    setStampChar(lastChar);

    let currentIndex = 0;
    playWaterRipple();

    writeTimerRef.current = window.setInterval(() => {
      currentIndex++;
      setDisplayedText(text.slice(0, currentIndex));
      
      // Occasional soft sound
      if (Math.random() < 0.4) {
        playWaterRipple();
      }

      if (currentIndex >= text.length) {
        if (writeTimerRef.current) clearInterval(writeTimerRef.current);
        setIsWriting(false);
        
        // Auto trigger seal after a short delay
        setTimeout(() => {
          triggerStampSeal();
        }, 800);
      }
    }, 450); // Write rate of 450ms per vertical calligraphy character
  };

  const triggerStampSeal = () => {
    setStampSealed(true);
    playStampThud(); // Heavy thud sound
    setShakePoster(true);
    setTimeout(() => setShakePoster(false), 400); // end shake
  };

  // Web camera feed request hook
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (cameraActive) {
      navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play().catch(e => console.log("Video play failed:", e));
          }
        })
        .catch((err) => {
          console.error("Camera access failed:", err);
          setCameraActive(false);
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [cameraActive]);

  // Real-time Computer Vision Pixel-Differencing Motion Contour loop
  useEffect(() => {
    if (!cameraActive) return;
    
    let active = true;
    let prevFrameData: Uint8ClampedArray | null = null;
    
    const renderLoop = () => {
      if (!active) return;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const pCanvas = processCanvasRef.current;
      
      if (video && canvas && pCanvas && video.readyState >= 2) {
        const ctx = canvas.getContext('2d');
        const pCtx = pCanvas.getContext('2d');
        
        if (ctx && pCtx) {
          if (pCanvas.width !== video.videoWidth) {
            pCanvas.width = video.videoWidth;
            pCanvas.height = video.videoHeight;
          }
          if (canvas.width !== 180) {
            canvas.width = 180;
            canvas.height = 240;
          }
          
          // Render video frame on offscreen processor
          pCtx.drawImage(video, 0, 0, pCanvas.width, pCanvas.height);
          const frame = pCtx.getImageData(0, 0, pCanvas.width, pCanvas.height);
          const data = frame.data;
          
          // Slowly drying ink simulation (blend the black brush trails into the parchment slips)
          ctx.fillStyle = 'rgba(234, 220, 178, 0.012)'; 
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          if (prevFrameData) {
            ctx.fillStyle = 'rgba(26, 26, 26, 0.4)'; // thick deep ink color
            const step = 6;
            
            for (let y = 0; y < pCanvas.height; y += step) {
              for (let x = 0; x < pCanvas.width; x += step) {
                const idx = (y * pCanvas.width + x) * 4;
                
                const rDiff = Math.abs(data[idx] - prevFrameData[idx]);
                const gDiff = Math.abs(data[idx+1] - prevFrameData[idx+1]);
                const bDiff = Math.abs(data[idx+2] - prevFrameData[idx+2]);
                const motion = (rDiff + gDiff + bDiff) / 3;
                
                if (motion > 26) {
                  // Mirror horizontally and map to destination canvas coordinate space
                  const destX = canvas.width - (x / pCanvas.width) * canvas.width;
                  const destY = (y / pCanvas.height) * canvas.height;
                  
                  ctx.beginPath();
                  ctx.arc(destX, destY, 4.5 + Math.random() * 5, 0, Math.PI * 2);
                  ctx.fill();
                  
                  // Ink splatter drops
                  if (Math.random() < 0.02) {
                    ctx.beginPath();
                    ctx.arc(destX + (Math.random()-0.5)*12, destY + (Math.random()-0.5)*12, 1, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
              }
            }
          }
          
          prevFrameData = data;
        }
      }
      
      requestAnimationFrame(renderLoop);
    };
    
    renderLoop();
    return () => { active = false; };
  }, [cameraActive]);

  useEffect(() => {
    const defaultText = PATH_PRESETS[selectedPath][0];
    setPresets(PATH_PRESETS[selectedPath]);
    setInputText(defaultText);
    triggerWriteCalligraphy(defaultText);
    return () => {
      if (writeTimerRef.current) clearInterval(writeTimerRef.current);
    };
  }, [selectedPath]);

  const handlePresetClick = (preset: string) => {
    setInputText(preset);
    triggerWriteCalligraphy(preset);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerWriteCalligraphy(inputText);
  };

  const handleSavePoster = () => {
    playGuqinPluck(392); // Play clear G4 harmonic
    setShowPosterModal(true);
    setShowSaveNotice(true);
    setTimeout(() => {
      setShowSaveNotice(false);
    }, 2500);
  };

  const downloadPosterAsImage = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 900;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Background
      ctx.fillStyle = '#F4F0E6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Antique paper grain / radial pattern
      ctx.fillStyle = 'rgba(26,26,26,0.02)';
      for (let y = 0; y < canvas.height; y += 8) {
        for (let x = 0; x < canvas.width; x += 8) {
          if (Math.random() > 0.5) {
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }

      // Wooden rollers at top and bottom
      ctx.fillStyle = '#8f7d63';
      ctx.fillRect(0, 0, canvas.width, 30);
      ctx.fillRect(0, canvas.height - 30, canvas.width, 30);

      // Scroll border stripes
      ctx.fillStyle = 'rgba(143, 125, 99, 0.3)';
      ctx.fillRect(0, 30, 15, canvas.height - 60);
      ctx.fillRect(canvas.width - 15, 30, 15, canvas.height - 60);

      // Fine inner double borders
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 2;
      ctx.strokeRect(25, 45, canvas.width - 50, canvas.height - 90);

      // 2. Draw 5 Bamboo Slips on the Right Side
      const slipWidth = 52;
      const slipHeight = 620;
      const slipGap = 12;
      const startX = 240;
      const startY = 140;

      for (let i = 0; i < 5; i++) {
        const x = startX + i * (slipWidth + slipGap);
        const y = startY;

        // Base color
        ctx.fillStyle = '#eadcb2';
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(x, y, slipWidth, slipHeight, 4);
          ctx.fill();
        } else {
          ctx.fillRect(x, y, slipWidth, slipHeight);
        }

        // Bamboo slip vertical shadow gradient
        const grad = ctx.createLinearGradient(x, y, x + slipWidth, y);
        grad.addColorStop(0, 'rgba(255,255,255,0.15)');
        grad.addColorStop(0.15, 'rgba(0,0,0,0.03)');
        grad.addColorStop(0.85, 'rgba(0,0,0,0.03)');
        grad.addColorStop(1, 'rgba(0,0,0,0.15)');
        ctx.fillStyle = grad;
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(x, y, slipWidth, slipHeight, 4);
          ctx.fill();
        } else {
          ctx.fillRect(x, y, slipWidth, slipHeight);
        }

        // Stroke border
        ctx.strokeStyle = 'rgba(164, 145, 98, 0.7)';
        ctx.lineWidth = 1.5;
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(x, y, slipWidth, slipHeight, 4);
          ctx.stroke();
        } else {
          ctx.strokeRect(x, y, slipWidth, slipHeight);
        }

        // Bind red ties visually (top and bottom)
        ctx.fillStyle = '#C73B3B';
        ctx.beginPath();
        ctx.arc(x + slipWidth / 2, y + 50, 4, 0, Math.PI * 2);
        ctx.arc(x + slipWidth / 2, y + slipHeight - 50, 4, 0, Math.PI * 2);
        ctx.fill();

        // Draw dynamic preset text vertically
        const slipText = presets[i] || presets[0] || "太一生水";
        ctx.fillStyle = '#1a1a1a';
        ctx.font = 'bold 22px "Ma Shan Zheng", "Kaiti", "STKaiti", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let charIdx = 0; charIdx < slipText.length; charIdx++) {
          const char = slipText.charAt(charIdx);
          const charY = y + 100 + charIdx * 52;
          ctx.fillText(char, x + slipWidth / 2, charY);
        }
      }

      // 3. Draw Custom Calligraphy text on Left Column
      ctx.fillStyle = '#C73B3B';
      ctx.font = 'bold 16px "Inter", "Kaiti", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("丙寅岁次", 110, 160);

      // Calligraphy title boundary
      ctx.strokeStyle = 'rgba(199, 59, 59, 0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(85, 140, 50, 32);

      // Vertical written text characters
      ctx.fillStyle = activeBrushColor;
      ctx.font = '38px "Ma Shan Zheng", "Kaiti", "STKaiti", cursive, serif';
      ctx.textAlign = 'center';
      
      const textToDraw = displayedText || inputText;
      for (let charIdx = 0; charIdx < textToDraw.length; charIdx++) {
        const char = textToDraw.charAt(charIdx);
        const charY = 230 + charIdx * 55;
        ctx.fillText(char, 110, charY);
      }

      // 4. Draw Seal Stamp
      if (stampSealed) {
        const sealX = 85;
        const sealY = 620;
        const sealSize = 54;

        // Double border square
        ctx.strokeStyle = '#C73B3B';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sealX, sealY, sealSize, sealSize);
        ctx.lineWidth = 1;
        ctx.strokeRect(sealX + 3, sealY + 3, sealSize - 6, sealSize - 6);

        // Stamp character in center
        ctx.fillStyle = '#C73B3B';
        ctx.font = 'bold 26px "Ma Shan Zheng", "Kaiti", "STKaiti", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stampChar, sealX + sealSize / 2, sealY + 22);

        ctx.font = 'bold 11px "Ma Shan Zheng", "Kaiti", "STKaiti", serif';
        ctx.fillText("印", sealX + sealSize / 2, sealY + 42);

        // Distressed marks
        ctx.fillStyle = '#F4F0E6';
        ctx.fillRect(sealX + 1, sealY + 1, 2, 2);
        ctx.fillRect(sealX + sealSize - 3, sealY + sealSize - 3, 2, 2);
      }

      // 5. Aesthetic Footer watermark text
      ctx.fillStyle = '#a09984';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText("ARTISTIC CHU SLIPS · DESIGN WORK", canvas.width / 2, canvas.height - 50);

      // Trigger actual download of PNG file
      const link = document.createElement('a');
      link.download = `楚简题跋_${textToDraw || '古卷'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error("Canvas export failed:", e);
    }
  };

  return (
    <div className="relative w-full h-[650px] select-none overflow-hidden flex flex-col justify-between py-10 px-6 border border-black/10 rounded-xl shadow-md"
      style={{
        backgroundImage: 'radial-gradient(rgba(244, 240, 230, 0.55) 1px, transparent 1px), radial-gradient(rgba(244, 240, 230, 0.45) 1px, transparent 1px), url(/bg-landing.png)',
        backgroundSize: '8px 8px, 8px 8px, cover',
        backgroundPosition: '0 0, 4px 4px, center',
        backgroundColor: '#f4f0e6',
      }}>
      
      {/* Top Header */}
      <div className="flex justify-between items-center z-10 w-full border-b border-black/10 pb-2">
        <button
          onClick={onPrev}
          className="font-sans text-xs text-[#7a7a7a] hover:text-[#1a1a1a] transition-colors border border-black/10 bg-[#F4F0E6]/80 backdrop-blur-sm px-3 py-1 rounded-full cursor-pointer"
        >
          ← 返回编联
        </button>

        <div className="text-center">
          <span className="font-brush text-xs text-[#C73B3B] tracking-[0.15em] font-semibold uppercase">
            尾声 ‧ 题跋共创
          </span>
          <h2 className="font-brush text-3xl tracking-wide text-[#1a1a1a]">
            留 白 题 跋
          </h2>
        </div>

        <button
          onClick={() => {
            playGuqinPluck(196);
            onRestart();
          }}
          className="font-sans text-xs text-[#7a7a7a] hover:text-[#1a1a1a] transition-colors border border-black/10 bg-[#F4F0E6]/80 backdrop-blur-sm px-3 py-1 rounded-full cursor-pointer flex items-center gap-1"
        >
          <RefreshCw size={11} /> 重新体验
        </button>
      </div>

      {/* Main Split Interface */}
      <div className="flex-1 w-full flex items-center justify-center gap-12 py-4 overflow-hidden px-4">
        
        {/* Left Side: Controls & Input form (Symmetric, balanced and clean) */}
        <div className="w-[280px] flex flex-col gap-4 flex-shrink-0">
          <div className="flex flex-col gap-1">
            <span className="font-sans text-[10px] text-[#C73B3B] tracking-widest font-bold uppercase">
              楚篆落款 ‧ 金石留记
            </span>
            <h3 className="font-brush text-xl text-[#1a1a1a] tracking-wide">
              自拟题跋落款
            </h3>
            <p className="font-sans text-xs text-[#5a5a5a] leading-relaxed font-light">
              在下方拟定四至六字题词。毛笔将以挺拔流丽的楚系古风笔意，一笔一划在左侧落墨，并以题词末字化作朱砂玺印，永久封缄。
            </p>
          </div>

          {/* Preset buttons */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-sans text-[#7a7a7a] uppercase tracking-wider">
                传统雅词推荐：
              </span>
              <button
                type="button"
                onClick={() => {
                  playWaterRipple();
                  const shuffled = [...INSCRIPTION_CORPUS].sort(() => Math.random() - 0.5);
                  setPresets(shuffled.slice(0, 6));
                }}
                className="text-[10px] font-sans text-[#C73B3B] hover:text-[#b32b2b] cursor-pointer flex items-center gap-0.5"
              >
                <RefreshCw size={9} /> 换一批
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {presets.slice(0, 6).map((preset) => (
                <button
                  key={preset}
                  onClick={() => handlePresetClick(preset)}
                  className={`font-brush text-xs py-1.5 px-1 rounded border cursor-pointer transition-all ${
                    inputText === preset
                      ? 'border-[#C73B3B] bg-[#C73B3B]/5 text-[#C73B3B] font-semibold'
                      : 'border-black/10 hover:border-black/40 bg-[#F4F0E6]/40 text-[#5a5a5a] hover:text-[#1a1a1a]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Water-Ink Silhouette camera activation - only the beautiful, simple toggle button */}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCameraActive(!cameraActive);
                playWaterRipple();
              }}
              className={`w-full font-sans text-xs py-2 px-3 rounded flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                cameraActive 
                  ? 'bg-[#C73B3B] text-white hover:bg-[#C73B3B]/90 shadow-sm font-medium' 
                  : 'border border-[#C73B3B] text-[#C73B3B] hover:bg-[#C73B3B]/5 font-medium'
              }`}
            >
              {cameraActive ? '● 关闭水墨传感器' : '开启摄像头互动'}
            </button>
            
            {/* Hidden capture utilities */}
            <video ref={videoRef} className="hidden" playsInline muted />
            <canvas ref={processCanvasRef} className="hidden" />
          </div>

          {/* Form input - elegantly stacked with full-width aligned submission button */}
          <form onSubmit={handleCustomSubmit} className="flex flex-col gap-1.5">
            <span className="text-[10px] font-sans text-[#7a7a7a] uppercase tracking-wider">
              自定义题跋 (最多6字)：
            </span>
            <div className="flex flex-col gap-2">
              <input
                type="text"
                maxLength={6}
                value={inputText}
                onChange={(e) => setInputText(e.target.value.slice(0, 6))}
                placeholder="自拟题词，如：松影"
                className="w-full bg-white/70 border border-black/10 rounded px-3 py-1.5 font-sans text-xs focus:outline-none focus:ring-1 focus:ring-[#C73B3B] text-[#1a1a1a]"
              />
              <button
                type="submit"
                disabled={isWriting}
                className="w-full bg-[#1a1a1a] text-white hover:bg-black py-2 rounded font-brush text-xs cursor-pointer flex items-center justify-center gap-1 shadow-sm disabled:opacity-50 tracking-[0.1em]"
              >
                <PenTool size={11} /> 执 笔 落 墨
              </button>
            </div>
          </form>

          {/* Action Poster generation button */}
          <button
            onClick={handleSavePoster}
            className="w-full bg-[#C73B3B] hover:bg-[#C73B3B]/95 text-[#f4f0e6] font-brush text-xs py-2 rounded shadow cursor-pointer transition-all flex items-center justify-center gap-2 mt-1"
          >
            <Download size={13} /> 生成长轴海报
          </button>
        </div>

        {/* Right Side: Traditional Hanging Scroll Poster - Unfolding Scroll Animation */}
        <div className="w-[350px] h-[480px] flex items-center justify-center relative flex-shrink-0">
          
          <div 
            id="traditional-scroll-poster"
            className={`w-[350px] h-full flex items-stretch select-none relative ${
              shakePoster ? 'animate-scroll-shake' : ''
            }`}
            style={{
              animation: shakePoster ? 'shakePoster 0.3s' : 'none'
            }}
          >
            {/* Scroll Shake CSS keyframes */}
            <style>{`
              @keyframes shakePoster {
                0%, 100% { transform: translateY(0) scale(1); }
                20%, 60% { transform: translateY(6px) scale(0.99); }
                40%, 80% { transform: translateY(-4px) scale(1.01); }
              }
            `}</style>

            {/* Part 1: Flat scroll body that unrolls */}
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "315px", opacity: 1 }}
              transition={{ duration: 1.6, ease: "easeOut" }}
              className="h-full bg-[#F4F0E6] border-y-[10px] border-[#8f7d63] relative flex py-6 px-3.5 justify-between overflow-hidden shadow-lg flex-shrink-0"
              style={{
                backgroundImage: 'radial-gradient(rgba(26,26,26,0.015) 1px, transparent 1px)',
                backgroundSize: '4px 4px',
              }}
            >
              {/* Silk frame and mounting double lines */}
              <div className="absolute inset-y-1 inset-x-1 border border-black/5 pointer-events-none"></div>
              <div className="absolute inset-y-0 left-0 w-1.5 bg-[#8f7d63]/30 pointer-events-none"></div>
              <div className="absolute inset-y-0 right-0 w-1.5 bg-[#8f7d63]/25 pointer-events-none"></div>

              {/* Left Column: Vertical Typewriter Calligraphy & Cinnabar stamp */}
              <div className="w-[90px] flex flex-col justify-start items-center relative pt-8 flex-shrink-0">
                <div className="flex flex-col items-center">
                  <span className="font-serif text-[7px] text-[#C73B3B] mb-2 tracking-[0.2em] font-semibold border border-[#C73B3B]/30 px-0.5 rounded">
                    丙寅岁次
                  </span>
                  
                  <div 
                    className="writing-vertical font-cursive text-2xl tracking-[0.2em] select-none leading-none min-h-[140px]"
                    style={{ color: activeBrushColor }}
                  >
                    {displayedText}
                  </div>
                </div>

                {/* Private Cinnabar Seal (印章) */}
                <AnimatePresence>
                  {stampSealed && (
                    <motion.div
                      initial={{ scale: 2.2, y: -80, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 0.9 }}
                      transition={{ type: 'spring', damping: 12, stiffness: 120 }}
                      className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center select-none"
                    >
                      <div className="w-10 h-10 border-2 border-double border-[#C73B3B] bg-transparent flex flex-col items-center justify-center p-0.5 relative">
                        <span className="font-brush text-lg text-[#C73B3B] font-bold leading-none select-none">
                          {stampChar}
                        </span>
                        <span className="font-brush text-[7px] text-[#C73B3B] leading-none font-bold scale-75 select-none mt-0.5">
                          印
                        </span>
                        <div className="absolute top-0.5 left-0.5 w-1 h-1 bg-[#F4F0E6]"></div>
                        <div className="absolute bottom-0.5 right-0.5 w-1 h-1 bg-[#F4F0E6]"></div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Column: Dynamic Bamboo Slips representing the selected path's exact keywords (BIGGER & DETAILED) */}
              <div className="w-[190px] flex items-center justify-center pl-2 relative flex-shrink-0">
                <div className="flex gap-1 transform scale-[0.95] origin-center shadow-md bg-[#eadcb2]/40 p-1.5 rounded border border-[#a49162]/20 relative">
                  {[1, 2, 3, 4, 5].map((i) => {
                    const slipText = presets[i - 1] || presets[0] || "太一生水";
                    return (
                      <div
                        key={i}
                        className="w-[26px] h-60 rounded bg-[#eadcb2] border border-[#a49162]/70 relative flex flex-col items-center justify-center py-4 px-0.5 animate-pulse-slow shadow-sm"
                        style={{
                          backgroundImage: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.04) 15%, transparent 85%)'
                        }}
                      >
                        {/* Tiny tie knots */}
                        <div className="absolute top-[24px] left-1/2 -translate-x-1/2 w-1.2 h-1.2 rounded-full bg-[#C73B3B] opacity-80 shadow-[0_0_1px_rgba(0,0,0,0.3)]"></div>
                        <div className="absolute bottom-[24px] left-1/2 -translate-x-1/2 w-1.2 h-1.2 rounded-full bg-[#C73B3B] opacity-80 shadow-[0_0_1px_rgba(0,0,0,0.3)]"></div>

                        <span className="writing-vertical font-brush text-[10px] text-[#1a1a1a] font-semibold tracking-[0.1em] leading-relaxed select-none">
                          {slipText}
                        </span>
                      </div>
                    );
                  })}

                  {/* The Ink Canvas Overlay blending beautifully into the slips */}
                  {cameraActive && (
                    <canvas 
                      ref={canvasRef}
                      className="absolute inset-0 w-full h-full pointer-events-none rounded opacity-85 mix-blend-multiply"
                      style={{
                        mixBlendMode: 'multiply'
                      }}
                    />
                  )}
                </div>
              </div>
            </motion.div>

            {/* Part 2: Rolled scroll cylinder at the right side representing unrolled remainder */}
            <motion.div
              initial={{ x: -315 }}
              animate={{ x: 0 }}
              transition={{ duration: 1.6, ease: "easeOut" }}
              className="w-[35px] h-full flex-shrink-0 relative z-20"
            >
              {/* Scroll wood handle (top/bottom) */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-3 bg-[#5c4f3c] rounded-t shadow-md z-10"></div>
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-7 h-3 bg-[#5c4f3c] rounded-b shadow-md z-10"></div>

              {/* Rolled scroll shaft */}
              <div 
                className="w-full h-full border-y-[10px] border-[#8f7d63] shadow-xl relative"
                style={{
                  backgroundImage: 'linear-gradient(90deg, #bcae84 0%, #eadcb2 35%, #d9cb9e 70%, #a4966d 100%)'
                }}
              >
                {/* Fine vertical rolled pattern lines */}
                <div className="absolute inset-y-0 left-1 w-[1px] bg-black/10"></div>
                <div className="absolute inset-y-0 left-2 w-[1px] bg-black/5"></div>
                <div className="absolute inset-y-0 right-2 w-[1px] bg-white/20"></div>
                <div className="absolute inset-y-0 right-1 w-[2px] bg-black/15"></div>

                {/* Decorative red ribbon tying cord remaining */}
                <div className="absolute top-1/3 left-0 right-0 h-3 bg-[#C73B3B] opacity-90 shadow-inner"></div>
                <div className="absolute bottom-1/3 left-0 right-0 h-3 bg-[#C73B3B] opacity-90 shadow-inner"></div>
              </div>
            </motion.div>

          </div>
        </div>

      </div>

      {/* Interactive Save Poster Modal */}
      <AnimatePresence>
        {showPosterModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="max-w-md w-full bg-[#181716] border border-white/10 rounded-2xl p-6 flex flex-col items-center gap-5 relative shadow-2xl"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowPosterModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="text-center space-y-1 mt-1">
                <span className="font-sans text-[10px] text-[#C73B3B] font-bold tracking-widest uppercase block">
                  ─ 挂轴海报已编译生成 ─
                </span>
                <h3 className="font-brush text-xl text-amber-50/90 tracking-wide">
                  楚简挂轴 ‧ 题跋艺术图
                </h3>
              </div>

              {/* The gorgeous preview frame inside the modal */}
              <div className="w-[320px] h-[350px] flex items-stretch select-none relative scale-95">
                {/* Part 1: Flat scroll body */}
                <div
                  className="h-full bg-[#F4F0E6] border-y-[8px] border-[#8f7d63] relative flex py-4 px-2.5 justify-between overflow-hidden shadow-md flex-1"
                  style={{
                    backgroundImage: 'radial-gradient(rgba(26,26,26,0.015) 1px, transparent 1px)',
                    backgroundSize: '4px 4px',
                  }}
                >
                  <div className="absolute inset-y-0.5 inset-x-0.5 border border-black/5 pointer-events-none"></div>
                  <div className="absolute inset-y-0 left-0 w-1 bg-[#8f7d63]/25 pointer-events-none"></div>
                  <div className="absolute inset-y-0 right-0 w-1 bg-[#8f7d63]/20 pointer-events-none"></div>

                  {/* Left Column: Vertical Calligraphy */}
                  <div className="w-[75px] flex flex-col justify-start items-center relative pt-4 flex-shrink-0">
                    <span className="font-serif text-[6px] text-[#C73B3B] mb-1.5 tracking-[0.1em] font-semibold border border-[#C73B3B]/30 px-0.5 rounded scale-90">
                      丙寅岁次
                    </span>
                    
                    <div 
                      className="writing-vertical font-cursive text-xl tracking-[0.15em] leading-none min-h-[100px]"
                      style={{ color: activeBrushColor }}
                    >
                      {displayedText || inputText}
                    </div>

                    {/* Stamp */}
                    {stampSealed && (
                      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-8 h-8 border border-double border-[#C73B3B] flex flex-col items-center justify-center p-0.5">
                        <span className="font-brush text-xs text-[#C73B3B] font-bold leading-none">{stampChar}</span>
                        <span className="font-brush text-[5px] text-[#C73B3B] leading-none font-bold scale-75 mt-0.5">印</span>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Bamboo slips list */}
                  <div className="w-[170px] flex items-center justify-center pl-1 relative flex-shrink-0">
                    <div className="flex gap-0.5 transform scale-90 origin-center shadow-md bg-[#eadcb2]/40 p-1 rounded border border-[#a49162]/10 relative">
                      {[1, 2, 3, 4, 5].map((i) => {
                        const slipText = presets[i - 1] || presets[0] || "太一生水";
                        return (
                          <div
                            key={i}
                            className="w-5.5 h-40 rounded bg-[#eadcb2] border border-[#a49162]/70 relative flex flex-col items-center justify-center py-2 px-0.5"
                            style={{
                              backgroundImage: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.03) 15%, transparent 85%)'
                            }}
                          >
                            <div className="absolute top-[14px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#C73B3B] opacity-80"></div>
                            <div className="absolute bottom-[14px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#C73B3B] opacity-80"></div>
                            <span className="writing-vertical font-brush text-[8px] text-[#1a1a1a] font-semibold tracking-[0.05em] leading-normal">
                              {slipText}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Part 2: Rolled scroll cylinder */}
                <div className="w-[30px] h-full flex-shrink-0 relative z-20">
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-2 bg-[#5c4f3c] rounded-t shadow-md z-10"></div>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-2 bg-[#5c4f3c] rounded-b shadow-md z-10"></div>
                  <div 
                    className="w-full h-full border-y-[8px] border-[#8f7d63] shadow-md relative"
                    style={{
                      backgroundImage: 'linear-gradient(90deg, #bcae84 0%, #eadcb2 35%, #d9cb9e 70%, #a4966d 100%)'
                    }}
                  >
                    <div className="absolute inset-y-0 left-[2px] w-[1px] bg-black/10"></div>
                    <div className="absolute inset-y-0 right-[2px] w-[1px] bg-white/20"></div>
                    <div className="absolute top-1/3 left-0 right-0 h-2 bg-[#C73B3B] opacity-90"></div>
                    <div className="absolute bottom-1/3 left-0 right-0 h-2 bg-[#C73B3B] opacity-90"></div>
                  </div>
                </div>
              </div>

              {/* Action buttons & instructions */}
              <div className="w-full flex flex-col gap-2">
                <button
                  onClick={downloadPosterAsImage}
                  className="w-full bg-[#C73B3B] hover:bg-[#b32b2b] text-white font-sans font-medium text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-colors"
                >
                  <Download size={13} /> 💾 导出下载高清挂轴图片 (PNG)
                </button>
                <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                  💡 手机用户可<strong>长按图片保存</strong>，或直接进行<strong>手机截屏</strong>留存。<br />
                  高清图输出比例为 1:3 传统挂轴格式。
                </p>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save Success Alert Notification */}
      <AnimatePresence>
        {showSaveNotice && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute inset-x-8 bottom-12 bg-[#1a1a1a]/95 text-white p-3.5 rounded-lg shadow-xl border border-[#C73B3B]/50 flex items-center gap-2.5 z-50 text-xs"
          >
            <CheckCircle size={18} className="text-[#C73B3B]" />
            <div>
              <p className="font-brush text-sm text-[#C73B3B]">《楚简题跋图》海报生成成功！</p>
              <p className="font-sans text-[10px] text-gray-300 mt-0.5">
                1:3 楚系简帛艺术长挂轴已编译输出，适合添加进你的作品集 PDF 中！
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer credits */}
      <div className="flex justify-between items-center z-10 w-full text-[10px] font-sans text-[#7a7a7a] border-t border-black/10 pt-3">
        <span>落纸生根、入木三分：将数字印记熔铸成一纸古意楚简长轴，为楚墨谢幕。</span>
        <span className="text-[#C73B3B] font-semibold">楚简留香，薪火相传。</span>
      </div>
    </div>
  );
}
