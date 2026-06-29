import React, { useState } from 'react';

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
      <div>
        <p className="font-semibold text-gray-800 text-sm">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none ${
          checked ? 'bg-indigo-500' : 'bg-gray-200'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

function SettingsPage({ settings, onSave, onReset }) {
  const [local, setLocal] = useState({ ...settings });
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = (key, value) => setLocal(s => ({ ...s, [key]: value }));

  const handleSave = () => {
    onSave(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    onReset();
    setShowResetConfirm(false);
  };

  return (
    <div className="flex flex-col gap-5 pb-8">

      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-base font-bold text-gray-800 mb-4">Player</h2>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Player name (optional)
          </label>
          <input
            type="text"
            value={local.playerName}
            onChange={e => set('playerName', e.target.value)}
            placeholder="e.g. Emma"
            className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-base font-bold text-gray-800 mb-2">Practice options</h2>

        <Toggle
          label="Include sharps & flats"
          description="Adds C♯, D♯, F♯, G♯, A♯ to the practice set"
          checked={local.includeAccidentals}
          onChange={v => set('includeAccidentals', v)}
        />

        <Toggle
          label="Sound effects"
          description="Play piano sounds when keys are pressed"
          checked={local.soundEnabled}
          onChange={v => set('soundEnabled', v)}
        />

        <div className="py-4">
          <p className="font-semibold text-gray-800 text-sm">Show hint after</p>
          <p className="text-xs text-gray-500 mb-3">Highlight the correct key after this many wrong attempts</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map(n => (
              <button
                key={n}
                onClick={() => set('hintAfterWrong', n)}
                className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all border-2 ${
                  local.hintAfterWrong === n
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
                }`}
              >
                {n}×
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        className={`w-full py-3 rounded-2xl font-bold text-white transition-all shadow ${
          saved ? 'bg-green-500' : 'bg-indigo-600 hover:bg-indigo-700'
        }`}
      >
        {saved ? '✅ Saved!' : 'Save Settings'}
      </button>

      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-base font-bold text-gray-800 mb-1">Reset data</h2>
        <p className="text-xs text-gray-500 mb-4">
          Clears all practice history and progress. This cannot be undone.
        </p>
        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full py-2 rounded-xl text-sm font-semibold text-red-500 border-2 border-red-200 hover:bg-red-50 transition-colors"
          >
            Reset all progress
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="flex-1 py-2 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 transition-colors"
            >
              Yes, reset
            </button>
            <button
              onClick={() => setShowResetConfirm(false)}
              className="flex-1 py-2 rounded-xl text-sm font-bold text-gray-600 border-2 border-gray-200 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

export default SettingsPage;
