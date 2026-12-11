import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLAY_NOW_URL,
  REVEAL_TIME_SECONDS,
  createInitialIntroState,
  isEndScreenVisible,
  isSkipHintVisible,
  isVideoVisualVisible,
  parseAutostartParam,
  transitionIntroState,
} from './introState';

test('initial state boots into playing unless autostart=1', () => {
  const normal = createInitialIntroState(false);
  assert.equal(normal.phase, 'playing');
  assert.equal(normal.audioPlaying, true);
  assert.equal(isVideoVisualVisible(normal.phase), true);
  assert.equal(isSkipHintVisible(normal.phase), true);
  assert.equal(isEndScreenVisible(normal.phase), false);

  const autostart = createInitialIntroState(true);
  assert.equal(autostart.phase, 'skipped');
  assert.equal(autostart.audioPlaying, false);
  assert.equal(isEndScreenVisible(autostart.phase), true);
  assert.equal(isSkipHintVisible(autostart.phase), false);
});

test('transitions to revealed at 00:40 while keeping background audio alive until ended', () => {
  let state = createInitialIntroState(false);

  state = transitionIntroState(state, { type: 'TIME_UPDATE', currentTime: 39.9 });
  assert.equal(state.phase, 'playing');
  assert.equal(state.audioPlaying, true);
  assert.equal(isEndScreenVisible(state.phase), false);

  state = transitionIntroState(state, {
    type: 'TIME_UPDATE',
    currentTime: REVEAL_TIME_SECONDS,
  });
  assert.equal(state.phase, 'revealed');
  assert.equal(state.audioPlaying, true);
  assert.equal(isVideoVisualVisible(state.phase), false);
  assert.equal(isSkipHintVisible(state.phase), false);
  assert.equal(isEndScreenVisible(state.phase), true);

  state = transitionIntroState(state, { type: 'VIDEO_ENDED' });
  assert.equal(state.phase, 'revealed');
  assert.equal(state.audioPlaying, false);
});

test('skipping during video playback immediately stops audio and shows end screen', () => {
  let state = createInitialIntroState(false);
  state = transitionIntroState(state, { type: 'TIME_UPDATE', currentTime: 12.5 });
  assert.equal(state.phase, 'playing');

  state = transitionIntroState(state, { type: 'SKIP' });
  assert.equal(state.phase, 'skipped');
  assert.equal(state.audioPlaying, false);
  assert.equal(isVideoVisualVisible(state.phase), false);
  assert.equal(isSkipHintVisible(state.phase), false);
  assert.equal(isEndScreenVisible(state.phase), true);
});

test('handles autoplay blocked -> gesture start -> skip cleanly', () => {
  let state = createInitialIntroState(false);
  state = transitionIntroState(state, { type: 'AUTOPLAY_BLOCKED' });
  assert.equal(state.phase, 'awaiting_gesture');
  assert.equal(state.audioPlaying, false);
  assert.equal(isSkipHintVisible(state.phase), false);

  state = transitionIntroState(state, { type: 'START_WITH_AUDIO' });
  assert.equal(state.phase, 'playing');
  assert.equal(state.audioPlaying, true);
  assert.equal(isSkipHintVisible(state.phase), true);

  state = transitionIntroState(state, { type: 'SKIP' });
  assert.equal(state.phase, 'skipped');
  assert.equal(state.audioPlaying, false);
});

test('VIDEO_ENDED before 40s still reveals the end screen and stops audio', () => {
  let state = createInitialIntroState(false);
  state = transitionIntroState(state, { type: 'VIDEO_ENDED' });
  assert.equal(state.phase, 'revealed');
  assert.equal(state.audioPlaying, false);
  assert.equal(isEndScreenVisible(state.phase), true);
});

test('parses autostart query parameter and play now URL is exact', () => {
  assert.equal(parseAutostartParam('?autostart=1'), true);
  assert.equal(parseAutostartParam('?autostart=0'), false);
  assert.equal(parseAutostartParam(''), false);
  assert.equal(PLAY_NOW_URL, 'https://fizz-race-3-cups-4.onrender.com/');
});
