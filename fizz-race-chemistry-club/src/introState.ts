export const INTRO_VIDEO_URL =
  'https://d23j1yojw6x37d.cloudfront.net/w188hv%2Ffile%2F15e35c8df091e3514d3528ed0e811b05_eae1da8a6546594ff2a403278e3cd857.mp4?response-content-disposition=inline%3Bfilename%3D%2215e35c8df091e3514d3528ed0e811b05_eae1da8a6546594ff2a403278e3cd857.mp4%22%3B&response-content-type=video%2Fmp4&Expires=1796999782&Signature=KylKusV6lIHglwN~bXJBbmY-BtatbAIKixQpbZGG~G7yrq87rguoDJahiiWomcsebUNR1bi-qE4EgrFfoHu0JMTiPmXqwUfdR5U2VfWuffvwfgZyy1QudIZ7b3F~MXyiG2LZariPDOGn9ajf4smtQe5mmKbOLN4Gm7C4u4vE8zZ9xdV8DznNz07sc989b1PXMxJOVYvkvA4X0xX4KrBT~3aXnPTyQ9iAiV-iIWAvKfxZq8jSaND47imUN9EzZrFE3kw5oD1GoSXo17g9aF1FeysrbcBeGWPiEkB~parOEAnRzWvepI3aWFu93L6lB3I2UyXSmC9gWaWkbq7EeSkMSg__&Key-Pair-Id=APKAJT5WQLLEOADKLHBQ';

export const REVEAL_IMAGE_SRC =
  '/assets/aistudio/24655bee-0f5e-463b-91a6-15b1ff0bf202_c5f32938.png';

export const PLAY_NOW_URL = 'https://fizz-race-3-cups-4.onrender.com/';

export const REVEAL_TIME_SECONDS = 40;

export type IntroPhase =
  | 'playing'
  | 'awaiting_gesture'
  | 'revealed'
  | 'skipped';

export interface IntroState {
  phase: IntroPhase;
  audioPlaying: boolean;
}

export type IntroAction =
  | { type: 'AUTOPLAY_STARTED' }
  | { type: 'AUTOPLAY_BLOCKED' }
  | { type: 'START_WITH_AUDIO' }
  | { type: 'TIME_UPDATE'; currentTime: number }
  | { type: 'SKIP' }
  | { type: 'VIDEO_ENDED' };

export function createInitialIntroState(autostart = false): IntroState {
  if (autostart) {
    return { phase: 'skipped', audioPlaying: false };
  }
  return { phase: 'playing', audioPlaying: true };
}

export function transitionIntroState(
  state: IntroState,
  action: IntroAction
): IntroState {
  switch (action.type) {
    case 'AUTOPLAY_STARTED': {
      if (state.phase === 'skipped' || state.phase === 'revealed') {
        return state;
      }
      return { phase: 'playing', audioPlaying: true };
    }
    case 'AUTOPLAY_BLOCKED': {
      if (state.phase !== 'playing') {
        return state;
      }
      return { phase: 'awaiting_gesture', audioPlaying: false };
    }
    case 'START_WITH_AUDIO': {
      if (state.phase === 'skipped' || state.phase === 'revealed') {
        return state;
      }
      return { phase: 'playing', audioPlaying: true };
    }
    case 'TIME_UPDATE': {
      if (
        state.phase === 'playing' &&
        Number.isFinite(action.currentTime) &&
        action.currentTime >= REVEAL_TIME_SECONDS
      ) {
        return {
          phase: 'revealed',
          audioPlaying: state.audioPlaying,
        };
      }
      return state;
    }
    case 'SKIP': {
      if (state.phase === 'revealed' || state.phase === 'skipped') {
        return state;
      }
      return { phase: 'skipped', audioPlaying: false };
    }
    case 'VIDEO_ENDED': {
      if (state.phase === 'playing') {
        return { phase: 'revealed', audioPlaying: false };
      }
      if (state.phase === 'revealed') {
        return { phase: 'revealed', audioPlaying: false };
      }
      return { ...state, audioPlaying: false };
    }
    default:
      return state;
  }
}

export function isEndScreenVisible(phase: IntroPhase): boolean {
  return phase === 'revealed' || phase === 'skipped';
}

export function isVideoVisualVisible(phase: IntroPhase): boolean {
  return phase === 'playing' || phase === 'awaiting_gesture';
}

export function isSkipHintVisible(phase: IntroPhase): boolean {
  return phase === 'playing';
}

export function parseAutostartParam(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1';
}
