import React, { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Settings2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DsaControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onReset: () => void;
  onGenerateNew: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  canStepForward: boolean;
  canStepBackward: boolean;
  array: number[];
  onArrayChange: (a: number[]) => void;
  onSizeChange: (n: number) => void;
}

export function DsaControls({
  isPlaying,
  onPlayPause,
  onStepForward,
  onStepBackward,
  onReset,
  onGenerateNew,
  speed,
  onSpeedChange,
  canStepForward,
  canStepBackward,
  array,
  onArrayChange,
  onSizeChange
}: DsaControlsProps) {
  const [text, setText] = useState(array.join(', '));
  const [error, setError] = useState('');
  // keep the box in step with a new random array
  const [shown, setShown] = useState(array);
  if (shown !== array) { setShown(array); setText(array.join(', ')); setError(''); }

  const apply = () => {
    const nums = text.split(/[\s,]+/).filter(Boolean).map(Number);
    if (nums.length < 2 || nums.length > 16) return setError('Enter between 2 and 16 numbers.');
    if (nums.some((n) => !Number.isInteger(n) || Math.abs(n) > 999)) return setError('Use whole numbers from -999 to 999.');
    setError('');
    onArrayChange(nums);
  };

  return (
    <div className="bg-card rounded-2xl border-[1.5px] border-hair p-4 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 w-full">
      
      {/* Playback Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onStepBackward}
          aria-label="Step back"
          disabled={!canStepBackward || isPlaying}
          className="p-2 text-mute hover:text-ink hover:bg-card-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SkipBack className="w-5 h-5" />
        </button>
        
        <button
          onClick={onPlayPause}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          disabled={!canStepForward && !isPlaying}
          className={cn(
            "p-3 rounded-full flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed",
            isPlaying 
              ? "bg-warning-soft text-warning hover:bg-warning-line" 
              : "bg-ink text-paper hover:bg-ink/85 hover:shadow-[4px_5px_0_var(--hard)]"
          )}
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
        </button>
        
        <button
          onClick={onStepForward}
          aria-label="Step forward"
          disabled={!canStepForward || isPlaying}
          className="p-2 text-mute hover:text-ink hover:bg-card-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SkipForward className="w-5 h-5" />
        </button>
        
        <div className="w-px h-8 bg-ink/10 mx-2"></div>
        
        <button
          onClick={onReset}
          className="p-2 text-mute hover:text-ink hover:bg-card-2 rounded-full transition-colors flex items-center gap-2"
          title="Reset animation"
          aria-label="Reset animation"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      {/* Settings */}
      <div className="flex items-center gap-4 text-sm w-full sm:w-auto">
        <div className="flex items-center gap-2 bg-paper-2 px-3 py-1.5 rounded-lg border-[1.5px] border-hair flex-1 sm:flex-none">
          <Settings2 className="w-4 h-4 text-mute" />
          <span className="text-body font-medium">Speed:</span>
          <select 
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="bg-transparent border-none text-ink font-semibold focus:outline-none cursor-pointer"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1.0x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2.0x</option>
          </select>
        </div>

        <button
          onClick={onGenerateNew}
          className="px-4 py-1.5 text-sm font-medium text-accent-ink bg-accent-soft border border-accent-line hover:bg-accent-soft rounded-lg transition-colors whitespace-nowrap"
        >
          New Data
        </button>
      </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); apply(); }} className="flex flex-col gap-2 border-t border-hair pt-4 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1 text-[13px]">
          <span className="font-semibold text-ink">Your own numbers</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            inputMode="numeric"
            aria-invalid={!!error}
            aria-describedby={error ? 'dsa-array-error' : undefined}
            placeholder="e.g. 9, 4, 7, 1, 8"
            className="rounded-lg border-[1.5px] border-hair bg-card px-3 py-2 font-mono text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </label>
        <button type="submit" className="rounded-lg border-[1.5px] border-hair px-4 py-2 text-[13px] font-semibold text-ink hover:border-line">Use these</button>
        <label className="flex items-center gap-2 text-[13px] text-body">
          Random size
          <select value={array.length} onChange={(e) => onSizeChange(Number(e.target.value))} className="rounded-lg border-[1.5px] border-hair bg-card px-2 py-2 font-semibold text-ink">
            {[5, 8, 10, 12, 16].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </form>
      {error && <p id="dsa-array-error" role="alert" className="-mt-2 text-[12.5px] text-danger">{error}</p>}
    </div>
  );
}
