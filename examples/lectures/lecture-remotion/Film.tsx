import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { fonts } from '../../kit';
import storyboard from '../../storyboard.json';

type Beat = { label: string; text: string };
type Storyboard = {
  title: string;
  source: string;
  beats: Beat[];
  facts: string[];
  numbers: string[];
};

const sb = storyboard as Storyboard;
const FPS = 60;

function slideList() {
  const facts = sb.facts;
  const half = Math.ceil(facts.length / 2);
  const slides: { kind: string; frames: number; data: unknown }[] = [
    { kind: 'title', frames: 3 * FPS, data: sb.title },
    { kind: 'facts', frames: 4 * FPS, data: facts.slice(0, half) },
    { kind: 'facts', frames: 4 * FPS, data: facts.slice(half) },
    ...sb.beats.map(b => ({ kind: 'beat', frames: Math.round(3.5 * FPS), data: b })),
    { kind: 'numbers', frames: 5 * FPS, data: sb.numbers },
  ];
  return slides;
}

const SLIDES = slideList();
const TOTAL = SLIDES.reduce((a, s) => a + s.frames, 0);
export const duration = TOTAL;

function offsets() {
  const out: { start: number; frames: number }[] = [];
  let at = 0;
  for (const s of SLIDES) { out.push({ start: at, frames: s.frames }); at += s.frames; }
  return out;
}
const OFF = offsets();

const ease = (FPS: number, f: number, from: number, to: number) =>
  interpolate(f, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

const Shell: React.FC<{ children: React.ReactNode; accent?: string; at?: number; frames?: number }> = ({ children, accent = '#2563EB', at = 0, frames = 1 }) => {
  const f = useCurrentFrame();
  const progress = frames > 1 ? (f - at) / frames : 0;
  const idle = 1 + 0.012 * Math.sin(progress * Math.PI * 2);
  return (
    <AbsoluteFill style={{ background: '#F4F5F7', padding: '96px 120px', boxSizing: 'border-box', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 14, height: '100%', background: accent }} />
      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 48, height: 4, background: '#E5E7EB', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%`, height: '100%', background: accent, opacity: 0.7 }} />
      </div>
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: fonts.inter, color: '#111827', transform: `scale(${idle})`, transformOrigin: 'center center' }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

const TitleSlide: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at;
  const o = ease(FPS, f, 0, 24);
  const y = interpolate(o, [0, 1], [28, 0]);
  return (
    <Shell at={at} frames={3 * FPS}>
      <div style={{ opacity: o, transform: `translateY(${y}px)` }}>
        <div style={{ fontSize: 30, fontWeight: 600, color: '#2563EB', letterSpacing: '0.02em', marginBottom: 28 }}>VISUAL LECTURE</div>
        <div style={{ fontSize: 76, fontWeight: 560, lineHeight: 1.12, letterSpacing: '-0.02em', maxWidth: 1580 }}>{sb.title.replace(/^Visual Lecture:\s*/i, '')}</div>
        <div style={{ fontSize: 24, lineHeight: 1.4, color: '#4B5563', marginTop: 42, maxWidth: 1500 }}>{sb.source}</div>
      </div>
    </Shell>
  );
};

const BulletsSlide: React.FC<{ at: number; items: string[]; heading: string }> = ({ at, items, heading }) => {
  const f = useCurrentFrame() - at;
  return (
    <Shell at={at} frames={4 * FPS}>
      <div style={{ fontSize: 30, fontWeight: 600, color: '#2563EB', marginBottom: 30 }}>{heading}</div>
      {items.map((it, i) => {
        const o = ease(FPS, f, i * 8, i * 8 + 22);
        const y = interpolate(o, [0, 1], [20, 0]);
        return (
          <div key={i} style={{ display: 'flex', gap: 22, marginBottom: 22, opacity: o, transform: `translateY(${y}px)` }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: '#2563EB', marginTop: 17, flexShrink: 0 }} />
            <div style={{ fontSize: 34, lineHeight: 1.35, fontWeight: 450, maxWidth: 1540 }}>{it}</div>
          </div>
        );
      })}
    </Shell>
  );
};

const BeatSlide: React.FC<{ at: number; beat: Beat; index: number; total: number }> = ({ at, beat, index, total }) => {
  const f = useCurrentFrame() - at;
  const o = ease(FPS, f, 0, 22);
  const y = interpolate(o, [0, 1], [30, 0]);
  return (
    <Shell at={at} frames={3 * FPS}>
      <div style={{ opacity: o, transform: `translateY(${y}px)` }}>
        <div style={{ fontSize: 28, fontWeight: 600, color: '#2563EB', letterSpacing: '0.04em', marginBottom: 26 }}>
          {beat.label.toUpperCase()} <span style={{ color: '#9CA3AF', fontWeight: 500 }}>{index + 1} / {total}</span>
        </div>
        <div style={{ fontSize: 68, fontWeight: 540, lineHeight: 1.18, letterSpacing: '-0.018em', maxWidth: 1560 }}>{beat.text.charAt(0).toUpperCase() + beat.text.slice(1)}</div>
      </div>
    </Shell>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const slideIndex = OFF.findIndex((s, i) => f >= s.start && f < s.start + s.frames);
  const i = slideIndex === -1 ? OFF.length - 1 : slideIndex;
  const slide = SLIDES[i];
  const at = OFF[i].start;
  if (slide.kind === 'title') return <TitleSlide at={at} />;
  if (slide.kind === 'facts') return <BulletsSlide at={at} items={slide.data as string[]} heading="VERIFIED FACTS" />;
  if (slide.kind === 'numbers') return <BulletsSlide at={at} items={slide.data as string[]} heading="KEY NUMBERS" />;
  const beat = slide.data as Beat;
  const beatIndex = SLIDES.slice(0, i).filter(s => s.kind === 'beat').length;
  return <BeatSlide at={at} beat={beat} index={beatIndex} total={sb.beats.length} />;
};
