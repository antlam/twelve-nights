import type { DayContext } from '../types';
import { fitBox, h } from '../../lib/dom';
import { audio, isSoundOn, note, onSoundChange, setSoundOn, sfx } from '../../lib/sound';
import { confettiRain } from '../../lib/confetti';
import { SONGS } from './song';
import './day08.css';
import { icon, setLabel, withIcon } from '../../lib/icons';

// Eleven bells, one per keyboard key along the home row: C major from C5 up to F6.
const KEYS = [
  { key: 'KeyA', label: 'A', note: 'C5', color: '#c3402e' },
  { key: 'KeyS', label: 'S', note: 'D5', color: '#e88a3a' },
  { key: 'KeyD', label: 'D', note: 'E5', color: '#edc76a' },
  { key: 'KeyF', label: 'F', note: 'F5', color: '#9cbf8a' },
  { key: 'KeyG', label: 'G', note: 'G5', color: '#6f9a63' },
  { key: 'KeyH', label: 'H', note: 'A5', color: '#9fd3e6' },
  { key: 'KeyJ', label: 'J', note: 'B5', color: '#b58cff' },
  { key: 'KeyK', label: 'K', note: 'C6', color: '#f3c9c0' },
  { key: 'KeyL', label: 'L', note: 'D6', color: '#7fb7a8' },
  { key: 'Semicolon', label: ';', note: 'E6', color: '#d98fb0' },
  { key: 'Quote', label: "'", note: 'F6', color: '#c9a36a' },
];
/** How loud a wrong bell rings in the song, compared with the right one. */
const WRONG_LOUD = 0.25;

/** A bell: a few inharmonic sine partials that ring and fade. `loud` scales the volume (1 = full). */
function bell(freq: number, loud = 1) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const out = a.createGain();
  out.gain.value = 0.22 * loud;
  out.connect(a.destination);
  for (const [ratio, vol, decay] of [[1, 0.6, 1.6], [2, 0.25, 1.1], [2.76, 0.16, 0.8], [5.4, 0.08, 0.4]]) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'sine';
    o.frequency.value = freq * ratio;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + decay + 0.05);
  }
}

let cleanup: (() => void) | null = null;


export function mount(container: HTMLElement, ctx: DayContext) {
  const fit = fitBox(container, 1200, 640);
  const box = fit.box;
  box.classList.add('day08');

  let mode: 'song' | 'free' = 'song';
  let current = 0; // which of SONGS
  let SONG = SONGS[0].notes;
  let pos = 0;
  let stopConfetti: (() => void) | null = null;
  let finishTimer = 0;

  const lyric = h('div', { class: 'lyric', 'aria-live': 'polite' });
  // The song chooser: arrows to flip through the songs, and the song's name, which
  // also starts it again from the top.
  const prevSong = h('button', { class: 'btn arrow', type: 'button', 'aria-label': 'Previous song' }, [icon('left')]);
  const nextSong = h('button', { class: 'btn arrow', type: 'button', 'aria-label': 'Next song' }, [icon('right')]);
  const songBtn = h('button', { class: 'btn song-name', type: 'button' }, withIcon('note', SONGS[0].title));
  const freeBtn = h('button', { class: 'btn', type: 'button', }, withIcon('bell', 'Free play'));
  const restart = h('button', { class: 'btn', type: 'button', }, withIcon('again', 'Start again'));
  const soundNote = h('div', { class: 'sound-note' }, [
    h('span', { text: 'Bells need sound!' }),
    h('button', { class: 'btn primary', type: 'button', }, withIcon('soundOn', 'Turn sound on')),
  ]);
  soundNote.querySelector('button')!.addEventListener('click', () => setSoundOn(true));

  const keyEls = KEYS.map((k, i) => {
    const el = h('button', { class: 'bell-key', type: 'button', 'aria-label': `${k.note[0]} bell, key ${k.label}` }, [
      h('span', { class: 'key-letter', text: k.label }),
    ]);
    el.style.setProperty('--c', k.color);
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      press(i);
    });
    return el;
  });

  // The note lane above the keys: one column per key. The song's notes sit in a
  // column, the one to play now on the line at the bottom and the ones after it
  // stacked above. Each right key slides them all down one step.
  const pads = KEYS.map((k, i) => {
    const pad = h('div', { class: 'pad' });
    pad.style.setProperty('--lane', String(i));
    pad.style.setProperty('--c', k.color);
    return pad;
  });
  let noteEls: HTMLElement[] = [];
  const track = h('div', { class: 'track' });
  const lanes = h('div', { class: 'lanes', 'aria-hidden': 'true' }, [...pads, track]);

  /** Puts the chosen song's notes in the lane. */
  function loadSong(n: number) {
    current = n;
    SONG = SONGS[n].notes;
    pos = 0;
    noteEls = SONG.map(([n], i) => {
      const lane = KEYS.findIndex((k) => k.note === n);
      const el = h('div', { class: 'lane-note', text: KEYS[lane].label });
      el.style.setProperty('--lane', String(lane));
      el.style.setProperty('--i', String(i));
      el.style.setProperty('--c', KEYS[lane].color);
      return el;
    });
    // Jump straight to the start, without sliding the whole song past.
    track.style.transition = 'none';
    track.replaceChildren(...noteEls);
    track.style.setProperty('--pos', '0');
    void track.offsetWidth;
    track.style.transition = '';
  }
  loadSong(0);

  box.append(
    // While sound is off, the "turn sound on" note takes the lyric's place.
    h('div', { class: 'lyric-slot' }, [lyric, soundNote]),
    h('div', { class: 'keyboard' }, [
      lanes,
      h('div', { class: 'keys' }, [
        ...keyEls,
        // Black keys, just for looks, where a piano has them (C#, D#, F#, G#, A#, C#, D#).
        ...[0, 1, 3, 4, 5, 7, 8].map((i) => {
          const b = h('div', { class: 'black-key' });
          b.style.setProperty('--at', String(i + 1));
          return b;
        }),
      ]),
    ]),
    // Mode buttons sit under the keyboard, so the keys get the attention.
    h('div', { class: 'day08-top' }, [h('div', { class: 'tool-row modes' }, [h('div', { class: 'song-picker' }, [prevSong, songBtn, nextSong]), freeBtn, restart])]),
  );

  function paint() {
    songBtn.setAttribute('aria-pressed', String(mode === 'song'));
    setLabel(songBtn, 'note', SONGS[current].title);
    freeBtn.setAttribute('aria-pressed', String(mode === 'free'));
    restart.hidden = mode !== 'song';
    soundNote.hidden = isSoundOn();
    lyric.hidden = !isSoundOn();
    const next = mode === 'song' && pos < SONG.length ? KEYS.findIndex((k) => k.note === SONG[pos][0]) : -1;
    keyEls.forEach((el, i) => el.classList.toggle('next', i === next));
    lanes.classList.toggle('free', mode === 'free');
    track.style.setProperty('--pos', String(pos));
    noteEls.forEach((el, i) => {
      el.classList.toggle('done', i < pos);
      el.classList.toggle('now', i === pos);
      el.classList.toggle('soon', i === pos + 1);
    });
    if (mode === 'free') {
      lyric.innerHTML = '<span class="free">Play anything you like! 🔔</span>';
      return;
    }
    // Show the current line of the song with the word being sung highlighted.
    // A note with no word holds the word before it (a slur), so that word stays lit.
    const lineStart = SONG.findLastIndex((n, i) => i <= Math.min(pos, SONG.length - 1) && n[2]);
    let end = SONG.findIndex((n, i) => i > lineStart && n[2]);
    if (end < 0) end = SONG.length;
    const words = [];
    for (let i = lineStart; i < end; i++) {
      const word = SONG[i][1];
      if (!word) continue;
      let until = i + 1;
      while (until < end && !SONG[until][1]) until++;
      const cls = until <= pos ? 'sung' : i <= pos ? 'now' : '';
      words.push(h('span', { class: `${cls}${word.endsWith('-') ? ' join' : ''}`, text: word }));
    }
    lyric.replaceChildren(...words);
    if (pos >= SONG.length) lyric.innerHTML = `<span class="now">Hooray! You played ${SONGS[current].title}! 🎉</span>`;
  }

  const ringTimers = new Map<number, number>();

  /** Shows a key pressed for a moment (while its bell swings), then lets it back up. */
  function flash(i: number) {
    const el = keyEls[i];
    el.classList.remove('ring');
    void el.offsetWidth;
    el.classList.add('ring');
    pads[i].classList.remove('hit');
    void pads[i].offsetWidth;
    pads[i].classList.add('hit');
    clearTimeout(ringTimers.get(i));
    ringTimers.set(i, window.setTimeout(() => (el.classList.remove('ring'), pads[i].classList.remove('hit')), 600));
  }

  function press(i: number) {
    const inSong = mode === 'song' && pos < SONG.length;
    const right = inSong && KEYS[i].note === SONG[pos][0];
    // In the song, a wrong bell still rings, but softly, so the tune stands out.
    bell(note(KEYS[i].note), inSong && !right ? WRONG_LOUD : 1);
    flash(i);
    if (!inSong) return;
    if (right) {
      pos++;
      if (pos === SONG.length) finish();
    } else {
      // No wrong notes, just a wiggle of the note to play and its key.
      for (const el of [keyEls[KEYS.findIndex((k) => k.note === SONG[pos][0])], noteEls[pos]]) {
        el.classList.remove('nudge');
        void el.offsetWidth;
        el.classList.add('nudge');
      }
    }
    paint();
  }

  function finish() {
    finishTimer = window.setTimeout(() => {
      sfx.win();
      stopConfetti = confettiRain();
      ctx.complete();
    }, 500);
  }

  const pickSong = (n: number) => {
    mode = 'song';
    loadSong((n + SONGS.length) % SONGS.length);
    sfx.click();
    paint();
  };
  songBtn.addEventListener('click', () => pickSong(current));
  prevSong.addEventListener('click', () => pickSong(current - 1));
  nextSong.addEventListener('click', () => pickSong(current + 1));
  freeBtn.addEventListener('click', () => {
    mode = 'free';
    sfx.click();
    paint();
  });
  restart.addEventListener('click', () => {
    pos = 0;
    paint();
  });

  const onKey = (e: KeyboardEvent) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = KEYS.findIndex((k) => k.key === e.code);
    if (i < 0) return;
    e.preventDefault();
    press(i);
  };
  window.addEventListener('keydown', onKey);
  const offSound = onSoundChange(paint);

  paint();
  cleanup = () => {
    clearTimeout(finishTimer);
    stopConfetti?.();
    window.removeEventListener('keydown', onKey);
    offSound();
    fit.destroy();
  };
}

export function unmount() {
  cleanup?.();
  cleanup = null;
}
