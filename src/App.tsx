import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageId } from './types';
import LandingPage from './components/LandingPage';
import SystemEntrance from './components/SystemEntrance';
import MacroOverview from './components/MacroOverview';
import MicroCrafting from './components/MicroCrafting';
import BindingClimax from './components/BindingClimax';
import SceneImmersion from './components/SceneImmersion';
import EmotionalResonance from './components/EmotionalResonance';
import EpilogueUgc from './components/EpilogueUgc';
import { playWaterRipple, playGuqinPluck } from './utils/audio';
import { Compass } from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('landing');
  const [activeBrushColor, setActiveBrushColor] = useState<string>('#1A1A1A');
  const [selectedPath, setSelectedPath] = useState<'individual' | 'social' | 'state' | 'civilization'>('individual');

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    playWaterRipple();
  };

  const handleRestart = () => {
    setCurrentPage('landing');
    setSelectedPath('individual');
    playWaterRipple();
  };

  // 8-Step Progressive Narrative Steppers
  const STEPS: { id: PageId; label: string; number: string }[] = [
    { id: 'landing', label: '引子 ‧ 执笔入简', number: '壹' },
    { id: 'entrance', label: '启章 ‧ 系统入口', number: '贰' },
    { id: 'overview', label: '总览 ‧ 意笔拆解', number: '叁' },
    { id: 'crafting', label: '技艺 ‧ 楚竹治平', number: '肆' },
    { id: 'binding', label: '编联 ‧ 丝丝入扣', number: '伍' },
    { id: 'scene', label: '沉入 ‧ 织言成简', number: '陆' },
    { id: 'resonance', label: '回响 ‧ 古今接通', number: '柒' },
    { id: 'epilogue', label: '尾声 ‧ 留白题跋', number: '捌' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F0E6] text-[#1a1a1a] flex flex-col items-center py-6 px-4 md:px-12 relative overflow-x-hidden">
      
      {/* 1. Global Decorative Borders & Zen Background Ambient (Immersive UI Theme) */}
      <div className="absolute inset-0 opacity-20 pointer-events-none z-0" style={{ backgroundImage: 'radial-gradient(#7A7A7A 0.5px, transparent 0.5px)', backgroundSize: '3px 3px' }}></div>
      <div className="absolute top-10 left-10 w-64 h-64 blur-[80px] rounded-full opacity-30 bg-[#1A1A1A] pointer-events-none z-0"></div>
      <div className="absolute bottom-20 right-40 w-96 h-96 blur-[120px] rounded-full opacity-20 bg-[#7A7A7A] pointer-events-none z-0"></div>
      <div className="absolute top-0 right-0 w-64 h-64 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-20%] w-[150%] h-[150%] opacity-10" style={{ background: 'radial-gradient(circle at center, #1A1A1A 0%, transparent 70%)', transform: 'scaleY(0.4) rotate(45deg)' }}></div>
      </div>

      {/* 2. Unified Header */}
      <header className="w-full max-w-5xl flex flex-col md:flex-row justify-between items-center gap-4 z-10 mb-6">
        <div className="flex items-center gap-3">
          {/* Stylized Red cinnabar logo box */}
          <div 
            onClick={handleRestart}
            className="w-10 h-10 border-2 border-[#C73B3B] bg-transparent flex flex-col items-center justify-center p-0.5 cursor-pointer hover:bg-[#C73B3B]/5 transition-colors shadow-sm active:scale-95"
          >
            <span className="font-brush text-lg text-[#C73B3B] font-bold leading-none select-none">
              楚
            </span>
            <span className="font-brush text-[8px] text-[#C73B3B] leading-none font-bold scale-75 select-none mt-0.5">
              简
            </span>
          </div>

          <div>
            <h1 className="font-brush text-2xl tracking-wide text-[#1a1a1a] flex items-center gap-1.5 select-none animate-fade-in">
              墨染楚简 <span className="font-sans text-xs text-[#7a7a7a] font-normal tracking-widest uppercase">‧ 楚简文化的数字叙事体验</span>
            </h1>
            <p className="font-sans text-[10px] text-[#7a7a7a] tracking-wider select-none">
              Chu Culture Information System ─ Interactive Experiential Scroll Exhibition
            </p>
          </div>
        </div>
      </header>

      {/* 3. Navigation Stepper Timeline */}
      <nav className="w-full max-w-5xl bg-[#F4F0E6]/80 backdrop-blur-sm border border-black/10 rounded-xl py-3 px-6 shadow-sm z-10 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <span className="text-[10px] font-sans text-[#7a7a7a] tracking-widest uppercase flex items-center gap-1">
            <Compass size={11} className="text-[#C73B3B]" />
            叙 事 卷 轴 进 度 ──
          </span>

          <div className="flex items-center gap-1 md:gap-3 flex-wrap justify-center">
            {STEPS.map((step, index) => {
              const isActive = currentPage === step.id;
              const stepIndex = STEPS.findIndex((s) => s.id === currentPage);
              const isPast = index < stepIndex;

              return (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => handleNavigate(step.id)}
                    className={`flex items-center gap-1.5 font-sans text-xs px-2.5 py-1 rounded transition-all cursor-pointer ${
                      isActive
                        ? 'text-[#C73B3B] font-bold bg-[#C73B3B]/5 border border-[#C73B3B]/30'
                        : isPast
                        ? 'text-[#1a1a1a] hover:text-[#C73B3B] font-medium animate-pulse'
                        : 'text-gray-400 hover:text-[#1a1a1a]'
                    }`}
                  >
                    <span className="font-brush text-[10px] text-[#C73B3B] scale-95 font-semibold bg-[#C73B3B]/5 border border-[#C73B3B]/20 px-1 rounded-sm">
                      {step.number}
                    </span>
                    <span>{step.label.split(' ‧ ')[0].split(' · ')[0]}</span>
                  </button>

                  {index < STEPS.length - 1 && (
                    <span className="text-gray-300 font-sans mx-1 text-[10px]">→</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* 4. Active Page Stage with Layout Transitions */}
      <main className="w-full max-w-5xl z-10 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {currentPage === 'landing' && (
              <LandingPage onNext={() => handleNavigate('entrance')} activeBrushColor={activeBrushColor} />
            )}
            {currentPage === 'entrance' && (
              <SystemEntrance 
                onSelectPath={(pathId) => {
                  setSelectedPath(pathId);
                  handleNavigate('overview');
                }}
                selectedPath={selectedPath}
              />
            )}
            {currentPage === 'overview' && (
              <MacroOverview
                onNext={() => handleNavigate('crafting')}
                onPrev={() => handleNavigate('entrance')}
                onSelectStep={(stepId) => handleNavigate('crafting')}
              />
            )}
            {currentPage === 'crafting' && (
              <MicroCrafting
                onNext={() => handleNavigate('binding')}
                onPrev={() => handleNavigate('overview')}
              />
            )}
            {currentPage === 'binding' && (
              <BindingClimax
                onNext={() => handleNavigate('scene')}
                onPrev={() => handleNavigate('crafting')}
              />
            )}
            {currentPage === 'scene' && (
              <SceneImmersion
                selectedPath={selectedPath}
                onNext={() => handleNavigate('resonance')}
                onPrev={() => handleNavigate('binding')}
              />
            )}
            {currentPage === 'resonance' && (
              <EmotionalResonance
                selectedPath={selectedPath}
                onNext={() => handleNavigate('epilogue')}
                onResetToEntrance={() => handleNavigate('entrance')}
              />
            )}
            {currentPage === 'epilogue' && (
              <EpilogueUgc
                onPrev={() => handleNavigate('resonance')}
                onRestart={handleRestart}
                activeBrushColor={activeBrushColor}
                selectedPath={selectedPath}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 5. Immersive UI Palette & Status Info */}
      <div className="w-full max-w-5xl z-10 flex flex-col sm:flex-row gap-6 justify-between items-center mt-10 pb-4 border-b border-black/10">
        <div className="flex gap-8 items-end">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-[#C73B3B]"></div>
              <span className="text-[10px] uppercase tracking-widest opacity-50 font-sans">Brush Palette</span>
            </div>
            <div className="flex gap-1.5">
              {[
                { hex: '#1A1A1A', name: 'Dense Charcoal Ink', label: '玄墨' },
                { hex: '#7A7A7A', name: 'Medium Mist Ink', label: '烟墨' },
                { hex: '#C73B3B', name: 'Vermilion Cinnabar', label: '朱砂' },
                { hex: '#D4AF37', name: 'Royal Gold Leaf', label: '金墨' }
              ].map((color) => {
                const isSelected = activeBrushColor === color.hex;
                return (
                  <button
                    key={color.hex}
                    onClick={() => {
                      setActiveBrushColor(color.hex);
                      playWaterRipple();
                    }}
                    className={`w-7 h-7 rounded-full shadow-sm cursor-pointer transition-all flex items-center justify-center border-2 ${
                      isSelected 
                        ? 'border-[#C73B3B] scale-110 ring-2 ring-[#C73B3B]/20' 
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={`${color.name} (${color.label})`}
                  >
                    {isSelected && (
                      <span className="text-[10px] font-bold text-white mix-blend-difference">✓</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="h-10 w-[1px] bg-black/10"></div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest opacity-50 font-sans">Exhibition Status</span>
            <span className="text-xs font-bold tracking-wider text-[#1a1a1a]">
              {currentPage === 'landing' && "引子 · 执笔入简（ENTERING THE CHU SLIPS）"}
              {currentPage === 'entrance' && "启章 ‧ 系统入口 (CHU MEMORY ECOSYSTEMS)"}
              {currentPage === 'overview' && "总览 ‧ 意笔拆解 (CHU SLIPS DISMANTLING)"}
              {currentPage === 'crafting' && "技艺 ‧ 楚竹治平 (CHU BAMBOO TRANSLATING)"}
              {currentPage === 'binding' && "朱丝 ‧ 双契口编联 (RED THREAD ASSEMBLY)"}
              {currentPage === 'scene' && "场景 ‧ 织言成简 (CHU SCENE ASSEMBLY)"}
              {currentPage === 'resonance' && "回响 ‧ 古今对偶 (CHU EMOTIONAL ECHO)"}
              {currentPage === 'epilogue' && "楚篆 ‧ 题跋印玺 (CHU CALLIGRAPHY UGC)"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-[#1A1A1A] text-[#F4F0E6] px-4 py-2 rounded-lg text-xs shadow-md">
          <div className="w-2 h-2 rounded-full bg-[#C73B3B] animate-ping"></div>
          <span className="font-sans font-medium tracking-wide">
            {currentPage === 'landing' && "等待破题解锁荆楚简帛秘境"}
            {currentPage === 'entrance' && "选择探寻的荆楚记忆维度（个体/社会/国家/文明）"}
            {currentPage === 'overview' && "拖动滚轮剖析楚简工艺骨架与简背划痕（写意解构）"}
            {currentPage === 'crafting' && "请在工艺台上进行烤制去绿、修平与楚式双契口雕刻"}
            {currentPage === 'binding' && "点击竹片将其以红丝线编联成册，引发五声琴音共鸣"}
            {currentPage === 'scene' && "点击漂浮的说词碎片，按照特定的秩序织成永恒简册"}
            {currentPage === 'resonance' && "于古今双面屏前，体悟穿透两千年的温情与情感共鸣"}
            {currentPage === 'epilogue' && "键入落款或点按主题词，烙下朱红楚篆玺印印章并保存"}
          </span>
        </div>
      </div>

      {/* 6. Footer copyright */}
      <footer className="w-full max-w-5xl z-10 mt-12 mb-6 border-t border-[#d3caa9]/30 pt-4 flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-[#a09984] tracking-[0.15em] gap-2 text-center">
        <span>© 2026 CHU BAMBOO SLIPS METAPHORIC INFORMATION SYSTEM SPECIAL EXHIBITION</span>
        <span>CRAFTED IN MODERN REACT & WEB AUDIO SOUND ENGINE</span>
      </footer>
    </div>
  );
}
