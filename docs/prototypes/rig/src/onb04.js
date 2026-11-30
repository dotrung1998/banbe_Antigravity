/**
 * Day 4 · onboarding rhythm study.
 *
 * Every frame here is a real 390×844 capture of
 * docs/prototypes/day-04-motion/onboarding (same 9 V3 states as the deliverable).
 * The rig only moves those stills; it never draws a made-up screen.
 *
 * Timing comes from decisions/day-04.json + the day-4 brief:
 *   enter 320ms · press 90ms · step 360ms · reveal 760ms (cinematic).
 * At 30fps: 320ms = 9.6f (10), 90ms = 2.7f (3), 360ms = 10.8f (11),
 * 760ms = 22.8f (23). Holds are 1.4s so the eye can read each screen.
 */
export const FPS = 30;
export const HOLD = 42; // 1.4s per step
export const STEP_IN = 11; // 360ms
export const ENTER = 10; // 320ms
export const PRESS = 3; // 90ms
export const REVEAL = 23; // 760ms

export const SHOTS = [
  { id: '01', src: 'screens/onb04/step-01.png', label: '01 · Chào', beat: 'Vào màn', ms: 320, frames: ENTER },
  { id: '02', src: 'screens/onb04/step-02.png', label: '02 · Sở thích', beat: 'Bấm ô · phản hồi', ms: 90, frames: PRESS },
  { id: '03', src: 'screens/onb04/step-03.png', label: '03 · Thời gian', beat: 'Chuyển bước', ms: 360, frames: STEP_IN },
  { id: '04', src: 'screens/onb04/step-04.png', label: '04 · Ngân sách', beat: 'Chuyển bước', ms: 360, frames: STEP_IN },
  { id: '05', src: 'screens/onb04/step-05.png', label: '05 · Dành cho bạn', beat: 'Reveal', ms: 760, frames: REVEAL },
  { id: '06', src: 'screens/onb04/step-06.png', label: '06 · Bản tin', beat: 'Chuyển bước', ms: 360, frames: STEP_IN },
  { id: '07', src: 'screens/onb04/step-07.png', label: '07 · Tổ chức', beat: 'Chuyển bước', ms: 360, frames: STEP_IN },
  { id: '08', src: 'screens/onb04/step-08.png', label: '08 · Đăng nhập', beat: 'Chuyển bước', ms: 360, frames: STEP_IN },
  { id: '09', src: 'screens/onb04/step-09.png', label: '09 · Xong', beat: 'Chuyển bước', ms: 360, frames: STEP_IN },
];

export const totalFrames = SHOTS.length * HOLD;

/* Frames used for the four proof stills (start of the relevant beat). */
export const STILL_FRAMES = {
  enter: 5,
  press: HOLD * 1 + 19,
  step: HOLD * 2 + 5,
  reveal: HOLD * 4 + 12,
};
