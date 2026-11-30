import React from 'react';
import { Composition } from 'remotion';
import { OnboardingScreens, totalFrames } from './OnboardingScreens.jsx';
import { OnboardingRhythm, totalFrames as rhythmFrames } from './OnboardingRhythm.jsx';
import { HostPush } from './HostPush.jsx';
import { FPS, TOTAL_FRAMES as HOST_PUSH_FRAMES } from './hostPush.js';
import { FPS as SHOT_FPS, SHOTS } from './shots.js';

export const RemotionRoot = () => (
  <>
    <Composition
      id="OnboardingWide"
      component={OnboardingScreens}
      durationInFrames={totalFrames()}
      fps={FPS}
      width={1440}
      height={900}
      defaultProps={{ shots: SHOTS }}
    />
    <Composition
      id="OnboardingPhone"
      component={OnboardingScreens}
      durationInFrames={totalFrames()}
      fps={FPS}
      width={390}
      height={844}
      defaultProps={{ shots: SHOTS }}
    />
    <Composition
      id="OnboardingRhythm"
      component={OnboardingRhythm}
      durationInFrames={rhythmFrames}
      fps={FPS}
      width={720}
      height={960}
    />
    {/* Day 4 · host push: the 400 ms claim, on a 30 fps frame grid. */}
    <Composition
      id="HostPush"
      component={HostPush}
      durationInFrames={HOST_PUSH_FRAMES}
      fps={SHOT_FPS}
      width={720}
      height={960}
    />
  </>
);
