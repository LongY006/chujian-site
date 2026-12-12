import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { playGuqinPluck, playWaterRipple } from '../utils/audio';
import { Sparkles, Heart, Users, Shield, Compass, ArrowRight, Smartphone, RefreshCw } from 'lucide-react';

interface EmotionalResonanceProps {
  selectedPath: 'individual' | 'social' | 'state' | 'civilization';
  onNext: () => void;
  onResetToEntrance: () => void;
}

interface ResonanceData {
  echoText: string;
  civilizationLabel: string;
  emotionalMirror: string;
  ancientIcon: any;
  ancientTitle: string;
  ancientRecord: string;
  modernIcon: any;
  modernTitle: string;
  modernDesc: string;
}

const RESONANCE_MAP: Record<'individual' | 'social' | 'state' | 'civilization', ResonanceData> = {
  individual: {
    echoText: "你刚刚处理的，是一个人在病痛中对生的执念。",
    civilizationLabel: "「强烈的生命感」",
    emotionalMirror: "原来两千年前的人，和我一样在面对疾病时感到惶恐，在脆弱中拼命记录肉身痛苦，执着地祈求生命能够延续。",
    ancientIcon: Heart,
    ancientTitle: "包山楚简 ‧ 疾病祝祷册",
    ancientRecord: "疾发心腹，高热反复。巫祝秉笔，于竹片之上写下病情与向太一神祇、少司命的禳祷辞，以文字为锚，对抗肉身毁灭的无常。",
    modernIcon: Smartphone,
    modernTitle: "医疗病历 / 智能健康 App",
    modernDesc: "今天，我们在智能手机上打开健康 App，记录下心率脉搏、反复发热的病历。纸张变为了电子屏幕，但我们对肉体痛苦的记录、对生的渴望，从未改变。"
  },
  social: {
    echoText: "你刚刚编组的，是一段两千年前的婚姻温度。",
    civilizationLabel: "「被仪式见证的亲密联结」",
    emotionalMirror: "原来两千年前的人，和我一样需要承诺、渴望维系持久的关系，在成家立约时备齐聘金礼帛，在书信来往中确认彼此心意。",
    ancientIcon: Users,
    ancientTitle: "包山楚简 ‧ 聘礼文书契据",
    ancientRecord: "良辰吉日，两姓合姻。宗族长老汇聚一堂，一笔一划在极薄竹简侧边刻下三角契口。双面丝线一收，红线八字打结。婚约即成，秩序始立。",
    modernIcon: Smartphone,
    modernTitle: "电子结婚证 / 家庭云相册",
    modernDesc: "今天，我们在微信上发送大红色的电子请柬，在云端相册保存全家福，在微信聊天记录里维系着家庭日常与交往契约。界面变了，但两心永结的承诺始终如一。"
  },
  state: {
    echoText: "你刚刚拼接的，是一场无法确定的边境紧张。",
    civilizationLabel: "「稳固的权力流」",
    emotionalMirror: "原来两千年前的人，和我一样在组织体系里执行指令、应对突发危机、扮演国家或机构齿轮的角色，急骤而精准地传递信息。",
    ancientIcon: Shield,
    ancientTitle: "云梦楚简 ‧ 边境军防调兵令",
    ancientRecord: "十万火急，边告紧迫。斥候飞马奔驰。竹简文书卡死封泥朱印，上面写着精兵速调、戌时出发、迟误斩首的最高政令，齿轮紧锁，推动战争机器。",
    modernIcon: Smartphone,
    modernTitle: "行政办公通知 / 紧急警报推送",
    modernDesc: "今天，我们在钉钉或企业微信收到十万火急的系统推送，在手机屏幕上刷出红色的紧急警报通知。高压、速度与服从的逻辑，穿透两千年，依旧在算法中回响。"
  },
  civilization: {
    echoText: "你刚刚拼接的，是一场对未知天命的庄严求索。",
    civilizationLabel: "「浪漫的宇宙观」",
    emotionalMirror: "原来两千年前的人，和我一样在寂静的深夜仰望浩瀚星空，心怀敬畏，写下对宇宙起源与万物运转规律的追问，试图用理论驯服未知。",
    ancientIcon: Compass,
    ancientTitle: "郭店楚简 ‧ 《太一生水》",
    ancientRecord: "学者静思。饱蘸漆墨，以修长如悬针的楚篆将“太一生水，地辅天成”的玄理写在楚简上，超越时空，构建思想界万物自宾的永恒模型。",
    modernIcon: Smartphone,
    modernTitle: "科学播客 / 维基百科知识网课",
    modernDesc: "今天，我们戴上耳机听一档关于天体物理或意识起源的播客，在维基百科检索着人类共识的知识。媒介升了级，但人类对星空的浩瀚好奇、对未知的探索，万代流传。"
  }
};

export default function EmotionalResonance({ selectedPath, onNext, onResetToEntrance }: EmotionalResonanceProps) {
  const res = RESONANCE_MAP[selectedPath];
  const AncientIcon = res.ancientIcon;
  const ModernIcon = res.modernIcon;

  useEffect(() => {
    playGuqinPluck(164.81); // Warm contemplative chord on mount
  }, [selectedPath]);

  return (
    <div className="relative w-full h-[650px] select-none overflow-hidden flex flex-col justify-between py-10 px-6 border border-black/10 rounded-xl shadow-md"
      style={{
        backgroundImage: selectedPath === 'social' ? 'url(/bg-marriage-resonance.png)' : selectedPath === 'state' ? 'url(/bg-state-resonance.png)' : selectedPath === 'civilization' ? 'url(/bg-civilization-echo.png)' : 'url(/bg-resonance.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
      
      {/* 四角波点 + 中间晕影效果 */}
      <div 
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(244, 240, 230, 0.55) 1px, transparent 1px), radial-gradient(rgba(244, 240, 230, 0.45) 1px, transparent 1px)',
          backgroundSize: '8px 8px, 8px 8px',
          backgroundPosition: '0 0, 4px 4px',
          maskImage: 'radial-gradient(ellipse at center, transparent 60%, transparent 85%, black 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 60%, transparent 85%, black 100%)',
        }}
      ></div>

      {/* Top Header */}
      <div className="flex justify-between items-center z-10 w-full border-b border-black/10 pb-2">
        <div className="flex gap-2">
          <button
            onClick={onResetToEntrance}
            className="font-sans text-xs text-[#7a7a7a] hover:text-[#1a1a1a] transition-colors border border-black/10 bg-[#F4F0E6]/80 backdrop-blur-sm px-3 py-1 rounded-full cursor-pointer flex items-center gap-1"
          >
            <RefreshCw size={11} /> 换个世界入口
          </button>
        </div>

        <div className="text-center">
          <span className="font-brush text-xs text-[#C73B3B] tracking-[0.15em] font-semibold uppercase">
            肆 ‧ 情感沉淀 & 情感回响
          </span>
          <h2 className="font-brush text-3xl tracking-wide text-[#1a1a1a]">
            古 今 重 逢 ‧ 情感回声
          </h2>
        </div>

        <button
          onClick={onNext}
          className="font-sans text-xs text-[#C73B3B] hover:text-[#C73B3B]/80 font-semibold transition-colors border border-black/20 bg-[#F4F0E6]/80 backdrop-blur-sm px-4 py-1 rounded-full cursor-pointer"
        >
          留下墨宝 ‧ 尾声 →
        </button>
      </div>

      {/* Main Emotion Display Stage */}
      <div className="flex-1 w-full relative flex flex-col justify-center items-center py-2 max-w-4xl mx-auto">
        
        {/* Step 1: Poetic Emotional Card */}
        <div className="w-full text-center space-y-4 mb-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2 }}
            className="inline-block px-4 py-1 rounded border border-[#C73B3B]/30 bg-[#C73B3B]/5"
          >
            <span className="font-brush text-xl text-[#C73B3B] font-bold tracking-widest">
              {res.civilizationLabel}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="font-brush text-2xl text-stone-800 tracking-wide select-none"
          >
            “{res.echoText}”
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1.2 }}
            className="font-sans text-sm text-[#4a4a4a] leading-relaxed max-w-2xl mx-auto italic font-light border-l-2 border-r-2 border-dashed border-[#7a7a7a]/25 px-6"
          >
            {res.emotionalMirror}
          </motion.p>
        </div>

        {/* Step 2: Ancient-Modern Comparison Side-by-Side (古今对偶) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl mt-2">
          
          {/* Ancient Slip Side */}
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="bg-[#ebdcb2]/40 border border-[#a49162]/35 p-4 rounded-xl flex gap-3 shadow-sm relative overflow-hidden"
          >
            {/* Subtle bamboo stalk drawing behind */}
            <div className="absolute right-2 bottom-0 w-12 h-32 opacity-10 flex gap-1">
              <div className="w-1.5 h-full bg-[#a49162]"></div>
              <div className="w-1.5 h-full bg-[#a49162]"></div>
            </div>

            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-amber-100 border border-amber-200 shrink-0 text-amber-800">
              <AncientIcon size={18} />
            </div>
            <div className="space-y-1.5 relative z-10">
              <h4 className="font-sans font-bold text-xs text-[#1a1a1a]">
                两千年前 ── {res.ancientTitle}
              </h4>
              <p className="font-sans text-[11px] text-[#5a5a5a] leading-relaxed">
                {res.ancientRecord}
              </p>
            </div>
          </motion.div>

          {/* Modern Smart Screen Side */}
          <motion.div
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="bg-white/65 border border-slate-200 p-4 rounded-xl flex gap-3 shadow-sm relative overflow-hidden"
          >
            {/* Subtle smartphone outline drawing behind */}
            <div className="absolute right-4 bottom-2 w-12 h-20 border-2 border-slate-100 rounded opacity-15"></div>

            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-50 border border-blue-100 shrink-0 text-blue-600">
              <ModernIcon size={18} />
            </div>
            <div className="space-y-1.5 relative z-10">
              <h4 className="font-sans font-bold text-xs text-slate-800">
                此时此刻 ── {res.modernTitle}
              </h4>
              <p className="font-sans text-[11px] text-slate-600 leading-relaxed">
                {res.modernDesc}
              </p>
            </div>
          </motion.div>

        </div>

        {/* Dynamic transition text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 1.5 }}
          className="font-sans text-[11px] text-gray-400 tracking-[0.2em] uppercase mt-6 font-semibold animate-pulse"
        >
          「 今天，竹变为了别的界面。但信息里的呼吸，始终在传承。 」
        </motion.p>

      </div>

      {/* Footer navigation */}
      <div className="flex justify-between items-center z-10 w-full mt-4 text-[10px] font-sans text-[#7a7a7a] border-t border-black/10 pt-3">
        <span>无论文字刻于荆楚绿竹之上，还是流淌于光电屏幕之间，人类组织生命、连接世界的心未尝改变。</span>
        <button
          onClick={onNext}
          className="text-[#C73B3B] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
        >
          进入终章留白 ‧ 自拟一卷题跋
          <ArrowRight size={10} />
        </button>
      </div>

    </div>
  );
}
