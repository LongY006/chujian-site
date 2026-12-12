import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SEVEN_STEPS, CraftStep } from '../types';
import { playGuqinPluck, playWaterRipple } from '../utils/audio';
import { Info, HelpCircle } from 'lucide-react';

interface MacroOverviewProps {
  onNext: () => void;
  onPrev: () => void;
  onSelectStep: (stepId: number) => void;
}

export default function MacroOverview({ onNext, onPrev, onSelectStep }: MacroOverviewProps) {
  const [scrollProgress, setScrollProgress] = useState(0); // 0 (unified bamboo) to 100 (exploded strokes)
  const [hoveredStepId, setHoveredStepId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle trackpad/wheel scroll over the area to change deconstruction progress
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      setScrollProgress((prev) => {
        const next = Math.max(0, Math.min(100, prev + e.deltaY * 0.1));
        return next;
      });
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
    }
    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
    };
  }, []);

  // Trigger sound when fully exploded
  useEffect(() => {
    if (scrollProgress >= 95 && scrollProgress <= 98) {
      playGuqinPluck(220); // Play low A3 when slips fully explode
    }
  }, [scrollProgress]);

  // Coordinates for the 7 strokes in unified state vs exploded state
  // Unified: all aligned vertically like segments of a single bamboo stem
  // Exploded: scattered dynamically on the canvas
  const getStrokeStyle = (index: number) => {
    const stepNum = index + 1;
    const progress = scrollProgress / 100;

    // Base positions when unified (forming a vertical bamboo)
    const unifiedY = -120 + index * 55; // aligned vertically
    const unifiedX = 0;
    const unifiedRotate = 0;
    const unifiedScale = 1.0;

    // Scattered positions when exploded
    // 7 steps arranged beautifully
    const explodedPositions = [
      { x: -180, y: -160, r: -12, scale: 1.1 }, // 1. 截竹 (top-left)
      { x: 170, y: -130, r: 15, scale: 1.05 },  // 2. 剖简 (top-right)
      { x: -210, y: -20, r: 8, scale: 1.15 },  // 3. 杀青 (mid-left)
      { x: 220, y: 10, r: -18, scale: 1.1 },   // 4. 治平 (mid-right)
      { x: -160, y: 140, r: -5, scale: 1.05 },  // 5. 刻契 (bottom-left)
      { x: 180, y: 160, r: 22, scale: 1.15 },  // 6. 编联 (bottom-right)
      { x: 0, y: 220, r: 0, scale: 1.2 },      // 7. 书写 (bottom-center)
    ];

    const target = explodedPositions[index];

    const currentX = unifiedX + (target.x - unifiedX) * progress;
    const currentY = unifiedY + (target.y - unifiedY) * progress;
    const currentRotate = unifiedRotate + (target.r - unifiedRotate) * progress;
    const currentScale = unifiedScale + (target.scale - unifiedScale) * progress;

    return {
      x: currentX,
      y: currentY,
      rotate: currentRotate,
      scale: currentScale,
    };
  };

  const handleStepHover = (id: number | null) => {
    setHoveredStepId(id);
    if (id !== null) {
      playWaterRipple();
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[650px] xuan-paper select-none overflow-hidden flex flex-col justify-between py-10 px-6 border border-black/10 rounded-xl shadow-md"
    >
      {/* Background ink bleed filter */}
      <svg className="absolute w-0 h-0">
        <defs>
          <filter id="ink-bleed-macro">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Top Bar with Navigation & Title */}
      <div className="flex justify-between items-center z-10 w-full">
        <button
          onClick={onPrev}
          className="font-sans text-xs text-[#7a7a7a] hover:text-[#1a1a1a] transition-colors border border-black/10 bg-[#F4F0E6]/80 backdrop-blur-sm px-3 py-1 rounded-full cursor-pointer"
        >
          ← 返回引子
        </button>

        <div className="text-center">
          <h2 className="font-brush text-3xl tracking-wider text-[#1a1a1a]">
            意 笔 拆 解
          </h2>
          <p className="font-sans text-[10px] tracking-[0.2em] text-[#7a7a7a] uppercase mt-1">
            Macro Pen-Stroke Deconstruction
          </p>
        </div>

        <button
          onClick={onNext}
          className="font-sans text-xs text-[#C73B3B] hover:text-[#C73B3B]/80 font-semibold transition-colors border border-black/20 bg-[#F4F0E6]/80 backdrop-blur-sm px-4 py-1 rounded-full cursor-pointer"
        >
          开启沉浸工艺 →
        </button>
      </div>

      {/* Main Interactive Stage */}
      <div className="flex-1 w-full relative flex items-center justify-center">
        {/* Interactive scroll instruction */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center z-10 bg-[#f4f0e6]/90 p-2 rounded-lg pointer-events-none">
          <p className="font-sans text-xs text-[#7a7a7a] flex items-center gap-1">
            <HelpCircle size={14} className="text-[#7a7a7a]" />
            滚动鼠标滚轮 或 拖拽右侧控制条 触发 <span className="font-semibold text-[#1a1a1a]">“滚动解体”</span>
          </p>
        </div>

        {/* Vertical Classic Index of Steps (竖排古书目录) */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 h-3/4 flex items-center z-10">
          <div className="flex gap-4">
            {/* Guide labels in vertical orientation */}
            <div className="writing-vertical border-l border-black/10 pl-4 flex flex-col items-start gap-4">
              <span className="font-brush text-sm text-[#7a7a7a] tracking-[0.3em]">
                工 艺 见 录 ──
              </span>
              <span className="font-brush text-xl text-[#C73B3B] font-bold tracking-[0.1em]">
                楚 简 七 步 法
              </span>
            </div>

            {/* List of Kai-style text steps from right to left */}
            <div className="flex gap-3 flex-row-reverse select-none">
              {SEVEN_STEPS.map((step, idx) => (
                <div
                  key={step.id}
                  onClick={() => {
                    setScrollProgress(100);
                    onSelectStep(step.id);
                  }}
                  onMouseEnter={() => handleStepHover(step.id)}
                  onMouseLeave={() => handleStepHover(null)}
                  className={`writing-vertical text-center cursor-pointer py-3 px-1.5 border border-dashed rounded-md transition-all duration-300 ${
                    hoveredStepId === step.id
                      ? 'border-[#C73B3B] bg-[#F4F0E6] shadow-sm scale-105'
                      : 'border-black/10 hover:border-black/40 bg-transparent'
                  }`}
                >
                  <span className="font-brush text-xs text-[#C73B3B] mb-1 font-bold">
                    {idx + 1}.
                  </span>
                  <span className="font-sans text-sm font-semibold tracking-wide text-[#1a1a1a]">
                    {step.name}
                  </span>
                  <span className="font-sans text-[10px] text-[#7a7a7a] mt-1.5 border-t border-black/5 pt-1.5 opacity-80">
                    {step.classicalName}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Core Deconstruction Canvas */}
        <div className="relative w-full h-[380px] max-w-4xl flex items-center justify-center">
          {/* Static circle behind representing Zen state (留白圆) */}
          <div 
            className="absolute w-[240px] h-[240px] rounded-full border border-[#e4dec9]/40 bg-[#fbf9f4]/30 pointer-events-none transition-all duration-700"
            style={{
              transform: `scale(${1 + scrollProgress / 200})`,
              opacity: 0.8 - scrollProgress / 200
            }}
          ></div>

          {/* Unified Stalk / Deconstructed Strokes Layer */}
          <div className="absolute w-full h-full flex items-center justify-center">
            {SEVEN_STEPS.map((step, idx) => {
              const state = getStrokeStyle(idx);
              const isSelected = hoveredStepId === step.id;
              const isOtherSelected = hoveredStepId !== null && hoveredStepId !== step.id;

              return (
                <motion.div
                  key={step.id}
                  animate={{
                    x: state.x,
                    y: state.y,
                    rotate: state.rotate,
                    scale: isSelected ? state.scale * 1.15 : state.scale,
                  }}
                  transition={{ type: 'spring', damping: 18, stiffness: 60 }}
                  className="absolute cursor-pointer select-none"
                  onMouseEnter={() => handleStepHover(step.id)}
                  onMouseLeave={() => handleStepHover(null)}
                  onClick={() => onSelectStep(step.id)}
                >
                  <div
                    className="transition-all duration-300 flex flex-col items-center"
                    style={{
                      opacity: isOtherSelected ? 0.22 : 1.0,
                      filter: isSelected ? 'url(#ink-bleed-macro) drop-shadow(0 4px 10px rgba(0,0,0,0.1))' : 'none'
                    }}
                  >
                    {/* The Visual Stroke Segment - designed to fit together vertically in 0% state */}
                    <div className="relative flex flex-col items-center justify-center">
                      {/* Cursive Number stamp on stroke when exploded */}
                      {scrollProgress > 20 && (
                        <span className="absolute -top-3 -left-3 font-cursive text-lg text-[#C73B3B] opacity-80">
                          {idx + 1}
                        </span>
                      )}

                      {/* Custom Calligraphy stroke graphic */}
                      <svg 
                        viewBox="0 0 160 80" 
                        className={`w-[120px] h-[60px] transition-transform duration-300 ${isSelected ? 'scale-110' : ''}`}
                      >
                        {/* Beautiful procedural ink stroke paths */}
                        <path 
                          d={
                            // Different organic stroke path for each of the 7 steps
                            idx === 0 ? "M 15 40 Q 55 10 145 35 Q 110 50 15 40 Z" : // Horizontal sweep
                            idx === 1 ? "M 20 20 Q 80 55 140 30 Q 80 35 20 20 Z" : // Concave sweep
                            idx === 2 ? "M 35 15 Q 75 60 125 65 Q 85 40 35 15 Z" : // Dynamic diagonal
                            idx === 3 ? "M 10 35 Q 80 15 150 45 Q 80 50 10 35 Z" : // Balanced flat
                            idx === 4 ? "M 25 50 Q 75 10 135 25 Q 75 45 25 50 Z" : // Uplifting check
                            idx === 5 ? "M 30 15 Q 60 65 130 50 Q 80 30 30 15 Z" : // Thick wave
                                        "M 15 35 Q 75 55 145 25 Q 80 20 15 35 Z"   // Standard swipe
                          }
                          fill={idx % 2 === 0 ? "#1a1a1a" : "#4a4a4a"}
                          opacity={0.9}
                          style={{ filter: isSelected ? 'blur(2px)' : 'none' }}
                        />
                      </svg>

                      {/* Hover Overlay Callout Text (only when exploded & hovered) */}
                      {scrollProgress > 30 && isSelected && (
                        <div className="absolute top-[65px] bg-[#fbf9f4] border border-[#d3caa9] p-3.5 rounded-lg shadow-lg z-40 w-[240px] pointer-events-none animate-ink-bleed">
                          <p className="font-brush text-sm text-[#C73B3B] border-b border-[#e4dec9] pb-1 font-bold">
                            第 {idx + 1} 步 · {step.name} ({step.classicalName})
                          </p>
                          <p className="font-sans text-[11px] text-[#4a4a4a] leading-relaxed mt-1.5">
                            {step.description}
                          </p>
                          <p className="font-sans text-[10px] text-[#C73B3B] mt-2 pt-1.5 border-t border-[#e4dec9]/40 leading-relaxed font-medium">
                            <span className="font-semibold">【考证】</span>{step.historicalInsight}
                          </p>
                        </div>
                      )}

                      {/* Fallback label when not hovered, but visible after deconstruction */}
                      {scrollProgress > 35 && !isSelected && (
                        <span className="absolute bottom-[-15px] font-sans text-[10px] text-[#7a7a7a] tracking-wider opacity-80">
                          {step.name}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Explode Progress Controller Slider (Right side vertically aligned) */}
        <div className="absolute left-0 bottom-4 flex flex-col items-start gap-1 w-48 bg-[#F4F0E6]/80 backdrop-blur-sm p-3 border border-black/10 rounded-lg shadow-sm">
          <div className="flex justify-between w-full text-[10px] font-sans text-[#7a7a7a]">
            <span>聚 (合一青竹)</span>
            <span>散 (意笔拆解)</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={scrollProgress}
            onChange={(e) => setScrollProgress(Number(e.target.value))}
            className="w-full accent-[#C73B3B] cursor-ew-resize h-1 bg-black/10 rounded-lg appearance-none"
          />
          <div className="flex justify-between w-full text-[9px] font-mono text-[#a09984] mt-1">
            <span>Progress</span>
            <span>{Math.round(scrollProgress)}%</span>
          </div>
        </div>
      </div>

      {/* Footer hint */}
      <div className="flex justify-between items-center z-10 w-full mt-4 text-[10px] font-sans text-[#7a7a7a] border-t border-black/10 pt-3">
        <span>七步精纯，融汇荆楚：截竹、剖简、杀青、刮摩划痕、契口定位、朱丝编联、楚篆书写。</span>
        <span className="text-[#C73B3B] font-semibold">战国楚简之美，皆系于这七道古法之中。</span>
      </div>
    </div>
  );
}
