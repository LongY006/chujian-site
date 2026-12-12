import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playWaterRipple, playGuqinPluck } from '../utils/audio';

interface LandingPageProps {
  onNext: () => void;
  activeBrushColor?: string;
}

interface BrushParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  maxLife: number;
  life: number;
}

export default function LandingPage({ onNext, activeBrushColor = '#8c9675' }: LandingPageProps) {
  const [particles, setParticles] = useState<BrushParticle[]>([]);
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [isInside, setIsInside] = useState(false);
  const [pressProgress, setPressProgress] = useState(0);
  const [isPressing, setIsPressing] = useState(false);
  const [showCondensedBamboo, setShowCondensedBamboo] = useState(false);

  // The Ritual Ceremony States: 'blank' | 'ink-falling' | 'brush-grown' | 'complete'
  const [ceremonyState, setCeremonyState] = useState<'blank' | 'ink-falling' | 'brush-grown' | 'complete'>('blank');
  const [clickPos, setClickPos] = useState({ x: 400, y: 300 });

  const containerRef = useRef<HTMLDivElement>(null);
  const pressTimerRef = useRef<number | null>(null);
  const particleIdRef = useRef(0);

  // Handle the initial xuan paper click ceremony to spawn the brush and elements
  const handlePaperClick = (e: React.MouseEvent) => {
    if (ceremonyState !== 'blank') return;

    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setClickPos({ x, y });
    setCeremonyState('ink-falling');
    
    // Play deep ancient chord and splash water sound
    playWaterRipple();
    playGuqinPluck(110); // Low G2

    // Grow brush from ink spot after a short delay
    setTimeout(() => {
      setCeremonyState('brush-grown');
      playWaterRipple();
      playGuqinPluck(164.81); // Warm E3
    }, 2200);

    // Complete ceremony and reveal the title + seal
    setTimeout(() => {
      setCeremonyState('complete');
      playGuqinPluck(220); // Harmonious A3
    }, 4200);
  };

  // Mouse move: record cursor position and emit ink trail particles
  const handleMouseMove = (e: React.MouseEvent) => {
    if (ceremonyState !== 'complete') return;
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setMousePos({ x, y });

    // Spawn a particle every few pixels or mouse movements to prevent overcrowding
    if (Math.random() < 0.6) {
      const newParticle: BrushParticle = {
        id: ++particleIdRef.current,
        x,
        y,
        size: Math.random() * 20 + 10, // 10px to 30px brush marks
        maxLife: 1500, // 1.5 seconds lifespan
        life: 1500,
      };

      setParticles((prev) => [...prev.slice(-30), newParticle]); // Maintain max 30 particles
      
      // Gentle water ripple sound occasionally
      if (Math.random() < 0.08) {
        playWaterRipple();
      }
    }
  };

  // Age particles
  useEffect(() => {
    const interval = setInterval(() => {
      setParticles((prev) =>
        prev
          .map((p) => ({ ...p, life: p.life - 100 }))
          .filter((p) => p.life > 0)
      );
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // Handle Long Press Interaction on the Seal
  const startPress = () => {
    setIsPressing(true);
    setPressProgress(0);
    playGuqinPluck(196); // Sol (G3) pitch when starting

    const tickRate = 25; // ms
    const increment = 100 / (1500 / tickRate); // 1.5 seconds to full charge

    pressTimerRef.current = window.setInterval(() => {
      setPressProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          if (pressTimerRef.current) clearInterval(pressTimerRef.current);
          handleTriggerSuccess();
          return 100;
        }
        return next;
      });
    }, tickRate);
  };

  const cancelPress = () => {
    if (pressTimerRef.current) {
      clearInterval(pressTimerRef.current);
    }
    setIsPressing(false);
    if (pressProgress < 100) {
      setPressProgress(0);
    }
  };

  const handleTriggerSuccess = () => {
    setIsPressing(false);
    setShowCondensedBamboo(true);
    playGuqinPluck(293.66); // High Re (D4) sound on success
    
    // Auto transition to page 2 after showing the condensed bamboo
    setTimeout(() => {
      onNext();
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (pressTimerRef.current) clearInterval(pressTimerRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="landing-container"
      className="relative w-full h-[650px] select-none overflow-hidden flex flex-col justify-between items-center py-10 px-6 border border-black/10 rounded-xl shadow-md cursor-none"
      style={{
        backgroundImage: 'radial-gradient(rgba(244, 240, 230, 0.55) 1px, transparent 1px), radial-gradient(rgba(244, 240, 230, 0.45) 1px, transparent 1px), url(/bg-landing.png)',
        backgroundSize: '8px 8px, 8px 8px, cover',
        backgroundPosition: '0 0, 4px 4px, center',
        backgroundColor: '#f4f0e6',
      }}
      onClick={handlePaperClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        if (ceremonyState === 'complete') {
          setIsInside(true);
        }
      }}
      onMouseLeave={() => {
        setIsInside(false);
        cancelPress();
      }}
    >
      {/* 1. Standard SVG Filter for ink displacement effects */}
      <svg className="absolute w-0 h-0">
        <defs>
          <filter id="ink-bleed-filter">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* RITUAL CEREMONY STAGES OVERLAY */}
      <AnimatePresence>
        {ceremonyState === 'blank' && (
          <motion.div
            key="blank-stage"
            className="absolute inset-0 flex flex-col justify-center items-center z-30 bg-[#F4F0E6]/10 cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.0 } }}
          >
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className="font-brush text-4xl tracking-[0.25em] text-[#1a1a1a]"
            >
              执笔入简 · 开卷见楚
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 1.5 }}
              className="font-sans text-xs tracking-[0.1em] text-[#7a7a7a] mt-6"
            >
              「点击落墨 —— 成为执简者，进入楚简世界」
            </motion.p>

            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.0, duration: 1.0 }}
              onClick={(e) => {
                e.stopPropagation(); // prevent parent click duplication
                handlePaperClick(e);
              }}
              className="absolute bottom-8 right-8 bg-[#C73B3B] hover:bg-[#C73B3B]/90 text-[#F4F0E6] font-brush text-sm tracking-widest px-5 py-2 rounded-full shadow-md cursor-pointer transition-all flex items-center gap-1.5 z-40 active:scale-95"
            >
              点击落墨，启程入简 →
            </motion.button>
          </motion.div>
        )}

        {(ceremonyState === 'ink-falling' || ceremonyState === 'brush-grown') && (
          <motion.div
            key="ceremony-text-overlay"
            className="absolute inset-x-8 top-1/4 flex flex-col items-center text-center z-30 pointer-events-none"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
          >
            <span className="font-brush text-xs text-[#C73B3B] tracking-[0.2em] font-semibold uppercase mb-2">
              执 简 入 境 · 以 手 续 文
            </span>
            <p className="font-brush text-2xl text-[#1a1a1a] tracking-[0.1em] leading-relaxed max-w-xl">
              在古代，一卷楚简，曾承载楚人的生活、秩序与世界想象。
            </p>
            <p className="font-sans text-xs text-[#5a5a5a] tracking-[0.15em] leading-loose max-w-lg mt-4 px-4 bg-[#F4F0E6]/90 py-3 rounded border border-black/5 backdrop-blur-sm">
              这支笔代表你的<strong>“执简者”</strong>身份。接下来，你将通过择简、书写、排简与编联，亲手完成一卷楚简；也将在这卷简中，进入楚人的生活、秩序与世界想象。
            </p>
          </motion.div>
        )}

        {ceremonyState === 'ink-falling' && (
          <motion.div
            key="ink-spot"
            className="absolute pointer-events-none z-20 mix-blend-multiply"
            style={{
              left: clickPos.x,
              top: clickPos.y,
              transform: 'translate(-50%, -50%)',
              filter: 'url(#ink-bleed-filter)'
            }}
            initial={{ scale: 0.1, opacity: 0 }}
            animate={{ scale: [1, 1.2, 1.1], opacity: 0.95 }}
            exit={{ scale: 1.0, opacity: 0.8 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
          >
            {/* Bleeding round ink drops */}
            <svg width="120" height="120" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="30" fill="#8c9675" opacity="0.85" />
              <circle cx="45" cy="48" r="18" fill="#1a1a1a" opacity="0.9" />
              <circle cx="53" cy="52" r="12" fill="#1a1a1a" opacity="0.95" />
            </svg>
          </motion.div>
        )}

        {ceremonyState === 'brush-grown' && (
          <div key="brush-growth-assembly" className="absolute inset-0 pointer-events-none z-20">
            {/* The growing brush and the underlying ink stain */}
            <motion.div
              className="absolute pointer-events-none z-20 mix-blend-multiply"
              style={{
                left: clickPos.x,
                top: clickPos.y,
                transform: 'translate(-50%, -50%)',
                filter: 'url(#ink-bleed-filter)'
              }}
              initial={{ scale: 1.1, opacity: 0.8 }}
              animate={{ scale: 1.15, opacity: 0.9 }}
            >
              <svg width="120" height="120" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="35" fill="#8c9675" opacity="0.75" />
                <circle cx="45" cy="48" r="22" fill="#1a1a1a" opacity="0.85" />
                <circle cx="53" cy="52" r="16" fill="#1a1a1a" opacity="0.95" />
              </svg>
            </motion.div>

            {/* Brush sliding down and centering on the ink drop */}
            <motion.div
              className="absolute pointer-events-none z-40"
              style={{
                left: clickPos.x,
                top: clickPos.y,
              }}
              initial={{ y: -300, x: 200, rotate: 45, opacity: 0, scale: 2 }}
              animate={{ y: -36, x: -12, rotate: -15, opacity: 1, scale: 1 }}
              transition={{ duration: 1.8, ease: 'easeOut' }}
            >
              <svg width="40" height="80" viewBox="0 0 40 80">
                <path d="M 18 0 L 22 0 L 21 50 L 19 50 Z" fill="#c3b091" />
                <path d="M 18.5 50 L 21.5 50 L 21 55 L 19 55 Z" fill="#8f7d63" />
                <path d="M 19 55 Q 12 65 19 78 Q 28 65 21 55 Z" fill="#eeeeee" stroke="#dddddd" strokeWidth="0.5" />
                {/* Wet brush tip matches the greenish-ink represent raw bamboo stain */}
                <path d="M 19 65 Q 14 71 19 78 Q 24 71 21 65 Z" fill="#8c9675" />
              </svg>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RENDER NORMAL PAGE CONTENT ONLY ONCE CEREMONY IS COMPLETE */}
      {ceremonyState === 'complete' && (
        <>
          {/* 2. Top Header Callouts */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 15 }}
            className="z-10 text-center pointer-events-none mt-2"
          >
            <h1 className="font-brush text-5xl tracking-[0.25em] text-[#1a1a1a] select-none">
              楚 简 意 境
            </h1>
            <p className="font-sans text-xs tracking-[0.4em] text-[#7a7a7a] mt-3">
              CHINESE SOUTHERN CHU BAMBOO SLIPS
            </p>
          </motion.div>

          {/* 3. Ink Bleed Bamboo Forest Shadow (Background Graphic) */}
          <div 
            className="absolute inset-0 flex justify-center items-end pointer-events-none transition-all duration-1000"
            style={{
              filter: 'url(#ink-bleed-filter)',
              transform: isPressing ? `scale(${1 - (pressProgress / 300)})` : 'scale(1)',
              opacity: showCondensedBamboo ? 0.15 : 1
            }}
          >
            {/* Deep background ink mist */}
            <div className="absolute inset-0 bg-radial-gradient from-transparent to-[#f4f0e6] opacity-70"></div>
            
            {/* Soft, hand-drawn vector bamboo shadows */}
            <svg 
              viewBox="0 0 800 600" 
              className="w-full h-full max-w-4xl object-cover opacity-80"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Far Bamboo - Light ink */}
              <g fill="#c9c3b2" opacity="0.35">
                <path d="M 120 600 L 125 0 Q 130 300 135 600 Z" />
                <path d="M 120 300 Q 150 250 180 280 Q 150 290 120 300 Z" />
                <path d="M 125 150 Q 80 120 50 150 Q 90 150 125 150 Z" />
                
                <path d="M 620 600 L 625 0 Q 615 300 610 600 Z" />
                <path d="M 622 250 Q 660 210 690 230 Q 650 245 622 250 Z" />
              </g>

              {/* Middle Bamboo - Mid ink */}
              <g fill="#7a7a7a" opacity="0.55">
                <path d="M 280 600 L 286 0 Q 284 300 282 600 Z" />
                <path d="M 284 350 Q 320 310 360 330 Q 320 340 284 350 Z" />
                <path d="M 283 200 Q 230 180 190 220 Q 230 210 283 200 Z" />

                <path d="M 500 600 L 505 0 Q 510 300 515 600 Z" />
                <path d="M 503 280 Q 450 240 410 270 Q 450 275 503 280 Z" />
                <path d="M 508 160 Q 550 120 590 140 Q 540 150 508 160 Z" />
              </g>

              {/* Near Bamboo - Dense ink */}
              <g fill="#2d2d2d" opacity="0.85">
                <path d="M 390 600 L 398 0 L 406 600 Z" />
                <path d="M 394 400 Q 450 360 500 390 Q 440 405 394 400 Z" />
                <path d="M 398 250 Q 330 210 270 260 Q 330 250 398 250 Z" />
                <path d="M 401 120 Q 460 70 510 110 Q 450 115 401 120 Z" />
              </g>
            </svg>
          </div>

          {/* 4. Condensed Single Ink Bamboo (Appears on successful hold transition) */}
          <AnimatePresence>
            {showCondensedBamboo && (
              <motion.div
                initial={{ opacity: 0, scale: 0.1, y: 150 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                transition={{ type: 'spring', damping: 15, stiffness: 80 }}
                className="absolute bottom-16 flex flex-col items-center justify-center z-10"
                style={{ filter: 'url(#ink-bleed-filter)' }}
              >
                {/* The single, highly-detailed realistic green-ink bamboo stalk */}
                <svg viewBox="0 0 200 450" className="w-[180px] h-[350px]">
                  <g stroke="#1a1a1a" strokeWidth="12" fill="none" strokeLinecap="round">
                    {/* Bamboo Stalk segments */}
                    <path d="M 100 450 L 100 355" />
                    <path d="M 100 350 L 100 255" />
                    <path d="M 100 250 L 100 155" />
                    <path d="M 100 150 L 100 55" />
                    <path d="M 100 50 L 100 5" />
                  </g>
                  <g stroke="#1a1a1a" strokeWidth="3" fill="#1a1a1a" strokeLinecap="round">
                    {/* Joints (节) */}
                    <path d="M 90 352 Q 100 354 110 352" strokeWidth="5" fill="none" />
                    <path d="M 90 252 Q 100 254 110 252" strokeWidth="5" fill="none" />
                    <path d="M 90 152 Q 100 154 110 152" strokeWidth="5" fill="none" />
                    <path d="M 90 52 Q 100 54 110 52" strokeWidth="5" fill="none" />
                  </g>
                  {/* Bamboo leaves (Dense ink - 工笔) */}
                  <g fill="#1a1a1a" opacity="0.95">
                    {/* Group 1 */}
                    <path d="M 100 350 Q 140 330 160 350 Q 130 355 100 350 Z" />
                    <path d="M 100 350 Q 155 310 180 320 Q 145 330 100 350 Z" />
                    {/* Group 2 */}
                    <path d="M 100 250 Q 60 220 30 240 Q 60 250 100 250 Z" />
                    <path d="M 100 250 Q 50 200 20 210 Q 55 225 100 250 Z" />
                    {/* Group 3 */}
                    <path d="M 100 150 Q 145 120 170 140 Q 135 150 100 150 Z" />
                    <path d="M 100 150 Q 155 100 185 110 Q 140 125 100 150 Z" />
                    {/* Group 4 top */}
                    <path d="M 100 50 Q 70 20 50 40 Q 75 45 100 50 Z" />
                    <path d="M 100 50 Q 125 15 150 30 Q 120 40 100 50 Z" />
                  </g>
                </svg>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-[#1a1a1a] font-sans text-sm tracking-[0.3em] font-medium mt-1"
                >
                  楚 简 破 空 ‧ 简 帛 凝 墨
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 5. Brush Trail Particles (Water simulation) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {particles.map((p) => {
              const lifeRatio = p.life / p.maxLife; // 1 to 0
              return (
                <div
                  key={p.id}
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    left: p.x - p.size / 2,
                    top: p.y - p.size / 2,
                    width: p.size,
                    height: p.size,
                    backgroundColor: activeBrushColor,
                    opacity: lifeRatio * 0.18,
                    filter: 'blur(8px)',
                    transform: `scale(${1.5 - lifeRatio * 0.5})`,
                    transition: 'opacity 0.1s linear, transform 0.1s linear',
                  }}
                />
              );
            })}
          </div>

          {/* 6. Vermilion Seal - Center Interaction Button */}
          {!showCondensedBamboo && (
            <div className="z-10 flex flex-col items-center my-auto">
              {/* Circular progress orbit around the seal */}
              <div className="relative p-6 flex justify-center items-center animate-[fade-in_1s_ease-out]">
                {isPressing && (
                  <svg className="absolute w-[150px] h-[150px] -rotate-90 pointer-events-none">
                    <circle
                      cx="75"
                      cy="75"
                      r="64"
                      stroke="#C73B3B"
                      strokeWidth="3"
                      fill="transparent"
                      strokeDasharray="402"
                      strokeDashoffset={402 - (402 * pressProgress) / 100}
                      className="transition-all duration-75"
                      opacity="0.8"
                    />
                  </svg>
                )}

                {/* Square vermilion seal "长按破题" */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onMouseDown={startPress}
                  onMouseUp={cancelPress}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    startPress();
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    cancelPress();
                  }}
                  className="w-24 h-24 border-4 border-[#C73B3B] bg-[#f4f0e6]/95 hover:bg-[#C73B3B]/5 active:bg-[#C73B3B]/10 flex flex-col items-center justify-center p-2 shadow-md hover:shadow-lg transition-colors cursor-pointer select-none"
                  style={{
                    boxShadow: isPressing 
                      ? 'inset 0 0 16px rgba(199, 59, 59, 0.2), 0 0 8px rgba(199, 59, 59, 0.15)' 
                      : '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
                  }}
                >
                  {/* Seal Chinese Text */}
                  <div className="writing-vertical font-brush text-2xl tracking-[0.2em] text-[#C73B3B] font-bold select-none leading-none">
                    长按破题
                  </div>
                  
                  {/* Tiny decorative border dots representing carved corner wear */}
                  <div className="absolute top-1 left-1 w-1.5 h-1.5 bg-[#C73B3B]/20"></div>
                  <div className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-[#C73B3B]/20"></div>
                </motion.div>
              </div>

              <p className="font-sans text-xs tracking-wider text-[#7a7a7a] mt-2 animate-pulse">
                {isPressing ? "荆楚墨染凝结中..." : "按下朱砂印章，晕开楚竹卷轴"}
              </p>
            </div>
          )}

          {/* 7. Footer metadata */}
          <div className="z-10 text-center pointer-events-none text-[10px] font-mono text-[#a09984] tracking-[0.15em] animate-[fade-in_1s_ease-out_delay-300ms]">
            CRAFT & COGNITIVE ARTIFACT ── SOUTHERN CHU BAMBOO EXHIBITION
          </div>

          {/* 8. Floating Ink Brush head that replaces cursor */}
          {isInside && (
            <div
              className="absolute pointer-events-none z-50 mix-blend-multiply flex items-center justify-center animate-pulse-slow"
              style={{
                left: mousePos.x,
                top: mousePos.y,
                transform: `translate(-12px, -36px) rotate(-15deg)`,
                transition: 'transform 0.05s ease-out'
              }}
            >
              {/* Bamboo brush vector shaft with white hair tipped in wet green ink representing raw bamboo stain */}
              <svg width="40" height="80" viewBox="0 0 40 80">
                {/* Brush Shaft - Bamboo colors */}
                <path d="M 18 0 L 22 0 L 21 50 L 19 50 Z" fill="#c3b091" />
                <path d="M 18.5 50 L 21.5 50 L 21 55 L 19 55 Z" fill="#8f7d63" />
                {/* Brush Hair (Brush head) */}
                <path d="M 19 55 Q 12 65 19 78 Q 28 65 21 55 Z" fill="#eeeeee" stroke="#dddddd" strokeWidth="0.5" />
                {/* Wet Brush Tip: matches current active brush color */}
                <path d="M 19 65 Q 14 71 19 78 Q 24 71 21 65 Z" fill={activeBrushColor} />
              </svg>
            </div>
          )}
        </>
      )}
    </div>
  );
}
