import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Easing, interpolate } from 'remotion';
import { HOLD, SHOTS, STEP_IN, ENTER, PRESS, REVEAL, totalFrames } from './onb04.js';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const ACTIVE = '#e9d29a';
const INK = '#f7f4ec';
const MUTED = 'rgba(247,244,236,.52)';
const LINE = 'rgba(247,244,236,.16)';

/** One real screen, moved at the measured beat. */
const Shot = ({ shot, index, showCaption = true }) => {
  const frame = useCurrentFrame();
  const isEnter = index === 0;
  const inFrames = isEnter ? ENTER : STEP_IN;

  const opacity = isEnter
    ? interpolate(frame, [0, inFrames], [0, 1], { ...clamp, easing: ease })
    : interpolate(frame, [0, inFrames], [0.35, 1], { ...clamp, easing: ease });
  const y = interpolate(frame, [0, inFrames], [isEnter ? 10 : 14, 0], { ...clamp, easing: ease });

  /* The press study is the real card shrinking 1.5% for 90ms, held briefly,
     then released. It mirrors the CSS `:active` rule on the tile. */
  let scale = 1;
  if (index === 1) {
    const at = 16;
    if (frame >= at && frame < at + PRESS) scale = interpolate(frame, [at, at + PRESS], [1, 0.985], { ...clamp, easing: ease });
    else if (frame >= at + PRESS && frame < at + PRESS + 4) scale = 0.985;
    else if (frame >= at + PRESS + 4 && frame < at + PRESS + 8) scale = interpolate(frame, [at + PRESS + 4, at + PRESS + 8], [0.985, 1], { ...clamp, easing: ease });
  }

  const pct = Math.min(1, frame / Math.max(1, shot.frames));

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          position: 'absolute',
          top: 112,
          width: 330,
          height: 714,
          borderRadius: 26,
          overflow: 'hidden',
          opacity,
          transform: `translateY(${y}px) scale(${scale})`,
          boxShadow: '0 34px 70px rgba(0,0,0,.5), 0 0 0 1px rgba(247,244,236,.12)',
          background: '#f7f4ec',
        }}
      >
        <Img src={staticFile(shot.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>

      {showCaption ? <div style={{ position: 'absolute', left: 100, right: 100, bottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 20 }}>
          <span style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 24, color: INK, letterSpacing: '-.02em' }}>{shot.beat}</span>
          <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 18, color: ACTIVE }}>{shot.ms}ms</span>
        </div>
        <div style={{ height: 3, marginTop: 10, background: LINE, overflow: 'hidden' }}>
          <div style={{ width: `${pct * 100}%`, height: '100%', background: ACTIVE }} />
        </div>
        <div style={{ display: 'flex', gap: 18, marginTop: 10, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 11, color: MUTED }}>
          <span style={{ color: isEnter ? ACTIVE : MUTED }}>vào 320</span>
          <span style={{ color: index === 1 ? ACTIVE : MUTED }}>bấm 90</span>
          <span style={{ color: index > 0 && index !== 1 && index !== 4 ? ACTIVE : MUTED }}>bước 360</span>
          <span style={{ color: index === 4 ? ACTIVE : MUTED }}>reveal 760</span>
        </div>
      </div> : null}
    </AbsoluteFill>
  );
};

/** The reveal is one lead + six rows; this diagram shows its real offsets. */
const RevealDiagram = () => {
  const frame = useCurrentFrame();
  const rows = [
    { label: 'tiêu đề', from: 0, to: 320 },
    { label: 'lead', from: 140, to: 560 },
    { label: 'hàng', from: 190, to: 710 },
  ];
  return (
    <div style={{ position: 'absolute', left: 100, right: 100, bottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 24, color: INK, letterSpacing: '-.02em' }}>Reveal</span>
        <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: 18, color: ACTIVE }}>760ms</span>
      </div>
      {rows.map((r) => (
        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
          <span style={{ width: 52, fontFamily: 'ui-monospace, monospace', fontSize: 10, color: MUTED }}>{r.label}</span>
          <div style={{ position: 'relative', flex: 1, height: 4, background: LINE }}>
            <div style={{ position: 'absolute', left: `${(r.from / 760) * 100}%`, width: `${((r.to - r.from) / 760) * 100}%`, height: '100%', background: ACTIVE, opacity: frame >= r.from / (1000 / 30) ? 1 : 0.3 }} />
          </div>
          <span style={{ width: 74, textAlign: 'right', fontFamily: 'ui-monospace, monospace', fontSize: 10, color: MUTED }}>{r.from}–{r.to}</span>
        </div>
      ))}
    </div>
  );
};

export const OnboardingRhythm = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 38%, #2a2a28 0%, #14120e 70%)' }}>
    <div style={{ position: 'absolute', top: 38, left: 0, right: 0, textAlign: 'center' }}>
      <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11, letterSpacing: '.18em', color: ACTIVE }}>BANBE · NHỊP ONBOARDING · 390</div>
    </div>
    {SHOTS.map((shot, index) => (
      <Sequence key={shot.id} from={index * HOLD} durationInFrames={HOLD} name={shot.id}>
        <Shot shot={shot} index={index} showCaption={index !== 4} />
        {index === 4 ? <RevealDiagram /> : null}
        <div style={{ position: 'absolute', top: 62, left: 0, right: 0, textAlign: 'center', color: INK, fontFamily: 'Georgia, serif', fontSize: 20 }}>
          {shot.label}
        </div>
      </Sequence>
    ))}
  </AbsoluteFill>
);

export { totalFrames };
