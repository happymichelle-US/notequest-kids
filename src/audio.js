import * as Tone from 'tone';

let synth = null;

function getSynth() {
  if (!synth) {
    synth = new Tone.Sampler({
      urls: {
        C4: 'C4.mp3',
        'D#4': 'Ds4.mp3',
        'F#4': 'Fs4.mp3',
        A4: 'A4.mp3',
      },
      baseUrl: 'https://tonejs.github.io/audio/salamander/',
      onload: () => {},
    }).toDestination();
  }
  return synth;
}

// Map note name to frequency
function noteNameToFreq(note) {
  // note like "C4", "F#4", "Bb3"
  const normalized = note.replace('b', 'b'); // Tone.js handles flats as 'b'
  return Tone.Frequency(normalized).toFrequency();
}

export async function playNote(noteName) {
  try {
    await Tone.start();
    const s = getSynth();
    // Convert accidentals for Tone.js: C#4 -> C#4, Bb3 -> Bb3
    const toneNote = noteName.replace(/b(\d)/, 'b$1');
    s.triggerAttackRelease(toneNote, '4n');
  } catch (e) {
    console.warn('Audio playback error', e);
  }
}

export async function playSuccess() {
  try {
    await Tone.start();
    const vol = new Tone.Volume(-6).toDestination();
    const s = new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.01, decay: 0.1, sustain: 0.3, release: 0.5 } }).connect(vol);
    s.triggerAttackRelease('E5', '16n', Tone.now());
    s.triggerAttackRelease('G5', '16n', Tone.now() + 0.1);
    s.triggerAttackRelease('B5', '8n', Tone.now() + 0.2);
  } catch (e) {}
}

export async function playTryAgain() {
  try {
    await Tone.start();
    const vol = new Tone.Volume(-10).toDestination();
    const s = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.1 } }).connect(vol);
    s.triggerAttackRelease('C4', '8n');
  } catch (e) {}
}
