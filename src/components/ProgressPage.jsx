import React from 'react';
import {
  TREBLE_NATURALS, BASS_NATURALS,
  TREBLE_ACCIDENTALS, BASS_ACCIDENTALS,
  displayNote, getNoteStatus,
} from '../utils/notes';

const STATUS_STYLE = {
  mastered:  { border: 'border-green-400',  bg: 'bg-green-50',  bar: 'bg-green-400',  emoji: '⭐' },
  learning:  { border: 'border-yellow-400', bg: 'bg-yellow-50', bar: 'bg-yellow-400', emoji: '📚' },
  struggling:{ border: 'border-red-400',    bg: 'bg-red-50',    bar: 'bg-red-400',    emoji: '🎯' },
  new:       { border: 'border-gray-200',   bg: 'bg-gray-50',   bar: 'bg-gray-300',   emoji: '🆕' },
};

function NoteCard({ noteWithOct, stats }) {
  const status = getNoteStatus(stats);
  const { border, bg, bar, emoji } = STATUS_STYLE[status];
  const accuracy = stats?.attempts > 0
    ? Math.round((stats.correct / stats.attempts) * 100) : null;

  return (
    <div className={`border-2 ${border} ${bg} rounded-xl p-2 flex flex-col gap-1`}>
      <div className="text-2xl font-black text-center text-gray-800">
        {displayNote(noteWithOct)}
      </div>
      {accuracy !== null ? (
        <>
          <div className="text-xs font-bold text-center text-gray-700">{accuracy}% {emoji}</div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div className={`${bar} h-1.5 rounded-full`} style={{ width: `${accuracy}%` }} />
          </div>
          <div className="text-xs text-gray-500 text-center">{stats.correct}/{stats.attempts}</div>
        </>
      ) : (
        <div className="text-xs text-gray-400 text-center">Not yet</div>
      )}
    </div>
  );
}

function ClefSection({ title, clefEmoji, notes, noteStats }) {
  const totalAttempts = notes.reduce((s, n) => s + (noteStats[n]?.attempts || 0), 0);
  const totalCorrect  = notes.reduce((s, n) => s + (noteStats[n]?.correct  || 0), 0);
  const acc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-bold text-gray-700">{clefEmoji} {title}</h2>
        {acc !== null && (
          <span className="text-xs font-semibold text-indigo-600">{acc}% accuracy</span>
        )}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {notes.map(n => <NoteCard key={n} noteWithOct={n} stats={noteStats[n]} />)}
      </div>
    </div>
  );
}

function ProgressPage({ noteStats, settings }) {
  const trebleNotes = settings.includeAccidentals
    ? [...TREBLE_NATURALS, ...TREBLE_ACCIDENTALS]
    : TREBLE_NATURALS;
  const bassNotes = settings.includeAccidentals
    ? [...BASS_NATURALS, ...BASS_ACCIDENTALS]
    : BASS_NATURALS;

  const allNotes = [...trebleNotes, ...bassNotes];
  const totalAttempts = allNotes.reduce((s, n) => s + (noteStats[n]?.attempts || 0), 0);
  const totalCorrect  = allNotes.reduce((s, n) => s + (noteStats[n]?.correct  || 0), 0);
  const overallAcc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;
  const masteredCount = allNotes.filter(n => getNoteStatus(noteStats[n]) === 'mastered').length;
  const struggleNotes = allNotes.filter(n => getNoteStatus(noteStats[n]) === 'struggling');

  return (
    <div className="flex flex-col gap-4 pb-4">
      {/* Summary */}
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <h2 className="text-base font-bold text-gray-800 mb-3">Overall Progress</h2>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-indigo-50 rounded-xl p-3">
            <div className="text-2xl font-black text-indigo-600">{totalAttempts}</div>
            <div className="text-xs text-gray-500 mt-1">Total attempts</div>
          </div>
          <div className="bg-green-50 rounded-xl p-3">
            <div className="text-2xl font-black text-green-600">
              {overallAcc !== null ? `${overallAcc}%` : '—'}
            </div>
            <div className="text-xs text-gray-500 mt-1">Accuracy</div>
          </div>
          <div className="bg-yellow-50 rounded-xl p-3">
            <div className="text-2xl font-black text-yellow-600">{masteredCount}/{allNotes.length}</div>
            <div className="text-xs text-gray-500 mt-1">Mastered ⭐</div>
          </div>
        </div>
        {struggleNotes.length > 0 && (
          <div className="mt-3 p-2 bg-red-50 rounded-xl">
            <p className="text-xs font-semibold text-red-600 mb-1">🎯 Needs practice:</p>
            <p className="text-sm font-bold text-red-700">{struggleNotes.map(displayNote).join('  ')}</p>
          </div>
        )}
      </div>

      {/* Treble clef section */}
      <ClefSection
        title="Treble Clef (right hand · octave 4)"
        clefEmoji="𝄞"
        notes={trebleNotes}
        noteStats={noteStats}
      />

      {/* Bass clef section */}
      <ClefSection
        title="Bass Clef (left hand · octave 3)"
        clefEmoji="𝄢"
        notes={bassNotes}
        noteStats={noteStats}
      />

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs text-gray-500 pb-2">
        {Object.entries(STATUS_STYLE).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1">
            {v.emoji} {k.charAt(0).toUpperCase() + k.slice(1)}
          </span>
        ))}
      </div>
    </div>
  );
}

export default ProgressPage;
