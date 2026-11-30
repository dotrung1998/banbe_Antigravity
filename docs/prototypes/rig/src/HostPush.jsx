import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Easing } from 'remotion';
import { FPS, OFFSET_PX, PUSH_FROM, PUSH_FRAMES, PUSH_TO, SHOTS } from './hostPush.js';

/* Same curve as the CSS (`cubic-bezier(.22,.61,.36,1)`), same distance, same opacity. */
const ease = Easing.bezier(0.22, 0.61, 0.36, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

const INK = '#f7f4ec';
const ACTIVE = '#e9d29a';
const MUTED = 'rgba(247,244,236,.5)';

export const HostPush = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [PUSH_FROM, PUSH_TO], [OFFSET_PX, 0], { ...clamp, easing: ease });
  const opacity = interpolate(frame, [PUSH_FROM, PUSH_TO], [0, 1], { ...clamp, easing: ease });

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 34%, #2a2a28 0%, #14120e 72%)' }}>
      <div style={{ position: 'absolute', top: 30, left: 0, right: 0, textAlign: 'center' }}>
        <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11, letterSpacing: '.18em', color: ACTIVE }}>
          BANBE · NHỊP HOST · 390
        </span>
      </div>

      {/* The real device, clipped like `.bb-screen` (overflow hidden). */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: (720 - 390) / 2,
          width: 390,
          height: 844,
          borderRadius: 26,
          overflow: 'hidden',
          background: '#f7f4ec',
          boxShadow: '0 34px 70px rgba(0,0,0,.5), 0 0 0 1px rgba(247,244,236,.12)',
        }}
      >
        <Img src={staticFile(SHOTS.from)} style={{ position: 'absolute', inset: 0, width: 390, height: 844 }} />
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${x}px)`, opacity }}>
          <Img src={staticFile(SHOTS.to)} style={{ width: 390, height: 844, display: 'block' }} />
        </div>
      </div>

      <div style={{ position: 'absolute', left: 70, right: 70, bottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 }}>
          <span style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 22, color: INK, letterSpacing: '-.02em' }}>
            #b1 Nháp → #b2 Chờ duyệt
          </span>
          <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: 17, color: ACTIVE }}>400 ms</span>
        </div>
        <div style={{ marginTop: 6, fontFamily: 'ui-monospace, monospace', fontSize: 10.5, color: MUTED, lineHeight: 1.5 }}>
          30 px · frame {String(PUSH_FROM).padStart(2, '0')} → {String(PUSH_TO).padStart(2, '0')} = {PUSH_FRAMES} frame @ {FPS} fps
          {' · '}đo bằng `npm run measure:host` (frame 18 trùng pixel với frame cuối)
        </div>
      </div>
    </AbsoluteFill>
  );
};
