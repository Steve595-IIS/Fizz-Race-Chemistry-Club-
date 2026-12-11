import { useCallback, useEffect, useReducer, useRef } from 'react';
import { Volume2 } from 'lucide-react';
import { RevealScreen } from './components/RevealScreen';
import {
  INTRO_VIDEO_URL,
  createInitialIntroState,
  isEndScreenVisible,
  isSkipHintVisible,
  isVideoVisualVisible,
  parseAutostartParam,
  transitionIntroState,
} from './introState';

export default function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [state, dispatch] = useReducer(
    transitionIntroState,
    undefined,
    () => createInitialIntroState(parseAutostartParam(window.location.search))
  );

  const stopMediaCompletely = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.muted = true;
    video.currentTime = 0;
  }, []);

  useEffect(() => {
    document.body.dataset.state = state.phase;
  }, [state.phase]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || state.phase !== 'playing') {
      return;
    }

    video.loop = false;
    video.muted = false;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          dispatch({ type: 'AUTOPLAY_STARTED' });
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          dispatch({ type: 'AUTOPLAY_BLOCKED' });
        });
    }
  }, []);

  const handleStartWithAudio = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.loop = false;
    video.muted = false;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore if interrupted by immediate skip
      });
    }
    dispatch({ type: 'START_WITH_AUDIO' });
  }, []);

  const handleSkip = useCallback(() => {
    stopMediaCompletely();
    dispatch({ type: 'SKIP' });
  }, [stopMediaCompletely]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    dispatch({ type: 'TIME_UPDATE', currentTime: video.currentTime });
  }, []);

  const handleEnded = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    dispatch({ type: 'VIDEO_ENDED' });
  }, []);

  const videoVisible = isVideoVisualVisible(state.phase);
  const skipHintVisible = isSkipHintVisible(state.phase);
  const endScreenVisible = isEndScreenVisible(state.phase);

  return (
    <div
      data-testid="intro-stage"
      data-phase={state.phase}
      data-audio-playing={String(state.audioPlaying)}
      className="relative h-screen w-screen overflow-hidden bg-[#0b0d14]"
    >
      <video
        ref={videoRef}
        src={state.phase === 'skipped' ? undefined : INTRO_VIDEO_URL}
        playsInline
        preload="auto"
        loop={false}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        data-testid="intro-video"
        aria-hidden={!videoVisible}
        className={`h-full w-full object-contain transition-opacity duration-300 ${
          videoVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {skipHintVisible && (
        <button
          type="button"
          onClick={handleSkip}
          data-testid="skip-overlay"
          aria-label="Click anywhere to skip"
          className="fixed inset-0 z-20 cursor-pointer bg-transparent focus-visible:outline-none"
        >
          <span className="fixed right-5 bottom-5 rounded bg-black/55 px-2.5 py-1 text-xs font-medium tracking-wide text-white/95 sm:right-7 sm:bottom-6 sm:text-sm">
            Click anywhere to skip
          </span>
        </button>
      )}

      {state.phase === 'awaiting_gesture' && (
        <div
          data-testid="autoplay-prompt"
          className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/65 px-6 text-center"
        >
          <button
            type="button"
            data-start="true"
            onClick={handleStartWithAudio}
            className="font-display inline-flex min-h-[52px] items-center gap-2.5 whitespace-nowrap rounded-2xl border-2 border-white bg-[#DB2777] px-8 py-3.5 text-lg font-bold tracking-wide text-white shadow-[0_6px_0_#9D174D,0_12px_24px_rgba(0,0,0,0.45)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#E11D74] active:translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
          >
            <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            Play Intro
          </button>
          <button
            type="button"
            onClick={handleSkip}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Skip to Play Now
          </button>
        </div>
      )}

      {endScreenVisible && <RevealScreen />}
    </div>
  );
}
