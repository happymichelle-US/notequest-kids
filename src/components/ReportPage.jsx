import React, { useState } from 'react';
import { getDailyReport, getWeeklyReport, todayStr, formatDate } from '../utils/reportUtils';
import { displayNote } from '../utils/notes';

function AccuracyBar({ label, accuracy, total }) {
  const pct = total > 0 ? accuracy : 0;
  const color =
    total === 0    ? 'bg-gray-200' :
    pct >= 80      ? 'bg-green-400' :
    pct >= 50      ? 'bg-yellow-400' :
                     'bg-red-400';

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs font-bold text-gray-600 h-5">
        {total > 0 ? `${pct}%` : ''}
      </span>
      <div className="w-9 bg-gray-100 rounded-t-md relative" style={{ height: 80 }}>
        <div
          className={`absolute bottom-0 w-full rounded-t-md transition-all ${color}`}
          style={{ height: `${Math.max(pct, total > 0 ? 4 : 0)}%` }}
        />
      </div>
      <span className="text-xs font-semibold text-gray-600">{label}</span>
      <span className="text-xs text-gray-400">{total > 0 ? total : '—'}</span>
    </div>
  );
}

function StatChip({ label, value, sub, color }) {
  return (
    <div className={`rounded-2xl p-3 text-center ${color}`}>
      <div className="text-2xl font-black">{value}</div>
      {sub && <div className="text-xs opacity-70 mt-0.5">{sub}</div>}
      <div className="text-xs font-medium mt-1">{label}</div>
    </div>
  );
}

function DailyReport({ attempts }) {
  const today = todayStr();
  const report = getDailyReport(attempts, today);
  const { total, correct, accuracy, noteBreakdown } = report;

  const notesWithData = Object.entries(noteBreakdown)
    .sort((a, b) => (a[1].correct / a[1].attempts) - (b[1].correct / b[1].attempts));

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-gray-500">{formatDate(today)}</p>

      {total === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-5xl mb-3">🎹</div>
          <p className="font-semibold">No practice yet today!</p>
          <p className="text-sm mt-1">Head to Practice to get started.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <StatChip label="Attempts"  value={total}    color="bg-indigo-50 text-indigo-700" />
            <StatChip label="Correct"   value={correct}  color="bg-green-50 text-green-700" />
            <StatChip label="Accuracy"  value={`${accuracy}%`} color={accuracy >= 70 ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'} />
          </div>

          {notesWithData.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-700 mb-3">Notes practiced today</h3>
              <div className="flex flex-col gap-2">
                {notesWithData.map(([note, s]) => {
                  const acc = Math.round((s.correct / s.attempts) * 100);
                  const color = acc >= 80 ? 'bg-green-400' : acc >= 50 ? 'bg-yellow-400' : 'bg-red-400';
                  return (
                    <div key={note} className="flex items-center gap-3">
                      <span className="w-8 font-bold text-sm text-gray-800 text-center">
                        {displayNote(note)}
                      </span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4 relative overflow-hidden">
                        <div
                          className={`h-full ${color} rounded-full transition-all`}
                          style={{ width: `${acc}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-gray-600 w-12 text-right">
                        {acc}% ({s.correct}/{s.attempts})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function WeeklyReport({ attempts }) {
  const weekData = getWeeklyReport(attempts);
  const weekTotal   = weekData.reduce((s, d) => s + d.total, 0);
  const weekCorrect = weekData.reduce((s, d) => s + d.correct, 0);
  const weekAcc = weekTotal > 0 ? Math.round((weekCorrect / weekTotal) * 100) : null;
  const practiceDays = weekData.filter(d => d.total > 0).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-3">
        <StatChip label="Days practiced" value={`${practiceDays}/7`} color="bg-indigo-50 text-indigo-700" />
        <StatChip label="Total attempts" value={weekTotal || '—'}   color="bg-blue-50 text-blue-700" />
        <StatChip label="Weekly accuracy" value={weekAcc !== null ? `${weekAcc}%` : '—'} color="bg-green-50 text-green-700" />
      </div>

      {/* Bar chart */}
      <div>
        <h3 className="text-sm font-bold text-gray-700 mb-3">Daily accuracy (last 7 days)</h3>
        <div className="flex items-end justify-around bg-white rounded-2xl p-4 shadow-sm">
          {weekData.map(({ label, accuracy, total }) => (
            <AccuracyBar key={label} label={label} accuracy={accuracy} total={total} />
          ))}
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">
          Numbers below bars = total attempts that day
        </p>
      </div>

      {weekTotal === 0 && (
        <div className="text-center py-6 text-gray-400">
          <p className="text-sm">No practice data for this week yet.</p>
        </div>
      )}
    </div>
  );
}

function ReportPage({ attempts }) {
  const [tab, setTab] = useState('daily');

  return (
    <div className="flex flex-col gap-5 pb-8">
      {/* Tab switcher */}
      <div className="flex gap-2 bg-white rounded-2xl shadow-sm p-1">
        {['daily', 'weekly'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
              tab === t
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'daily' ? '📅 Today' : '📈 This Week'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5">
        {tab === 'daily'
          ? <DailyReport attempts={attempts} />
          : <WeeklyReport attempts={attempts} />
        }
      </div>
    </div>
  );
}

export default ReportPage;
