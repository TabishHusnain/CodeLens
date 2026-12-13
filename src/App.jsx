import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Code2,
  Cpu,
  Database,
  GitFork,
  Network,
  Share2,
  Sparkles,
} from 'lucide-react';
import { PRESETS } from './engine/presets.js';
import { runAndTrace } from './engine/astTracer.js';
import { buildHashUrl, readStateFromUrl } from './utils/shareState.js';
import CodeEditor from './components/CodeEditor.jsx';
import SortingCanvas from './components/SortingCanvas.jsx';
import GraphCanvas from './components/GraphCanvas.jsx';
import BstCanvas from './components/BstCanvas.jsx';
import MemoryCanvas from './components/MemoryCanvas.jsx';
import InspectorPanel from './components/InspectorPanel.jsx';
import PlaybackBar from './components/PlaybackBar.jsx';
import ShareModal from './components/ShareModal.jsx';
import ScenariosDrawer from './components/ScenariosDrawer.jsx';

const MODE_TABS = [
  { id: 'sorting', label: 'Sorting & Search', icon: BarChart3 },
  { id: 'graph', label: 'Interactive Graph', icon: Network },
  { id: 'bst', label: 'Binary Tree', icon: GitFork },
  { id: 'memory', label: 'Memory Heap', icon: Cpu },
  { id: 'sandbox', label: 'JS Sandbox', icon: Code2 },
];

export default function App() {
  const initialPreset = PRESETS[0];

  const [mode, setMode] = useState(initialPreset.mode);
  const [algorithm, setAlgorithm] = useState(initialPreset.algorithm);
  const [scenarioTitle, setScenarioTitle] = useState(initialPreset.title);
  const [scenarioDesc, setScenarioDesc] = useState(initialPreset.description);
  const [code, setCode] = useState(initialPreset.code);
  const [isDirty, setIsDirty] = useState(false);
  const [stateJson, setStateJson] = useState(initialPreset.state);

  const [steps, setSteps] = useState([]);
  const [traceError, setTraceError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.5);

  const [dbMode, setDbMode] = useState('connecting...');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState('');

  const playTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  const executeTrace = useCallback(
    (targetCode, targetMode, targetState, autoResetIndex = true) => {
      setIsPlaying(false);
      const res = runAndTrace(targetCode, { mode: targetMode, state: targetState });
      if (!res.ok) {
        setTraceError(res.error || 'Execution error');
        if (res.steps && res.steps.length > 0) {
          setSteps(res.steps);
        }
      } else {
        setTraceError('');
        setSteps(res.steps);
        if (autoResetIndex) setCurrentIndex(0);
      }
      setIsDirty(false);
    },
    []
  );

  // Check API health + load URL scenario or hash state
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setDbMode(d.database === 'postgresql' ? 'PostgreSQL' : 'Local Store (PG-Ready)'))
      .catch(() => setDbMode('Offline (Client Mode)'));

    const { scenarioSlug, hashState } = readStateFromUrl();

    if (scenarioSlug) {
      fetch(`/api/scenarios/${encodeURIComponent(scenarioSlug)}`)
        .then((r) => {
          if (!r.ok) throw new Error('Scenario not found');
          return r.json();
        })
        .then(({ scenario }) => {
          setMode(scenario.mode);
          setAlgorithm(scenario.algorithm);
          setScenarioTitle(scenario.title);
          setScenarioDesc(scenario.description || '');
          setCode(scenario.code);
          const nextState = scenario.state_json || {};
          setStateJson(nextState);
          executeTrace(scenario.code, scenario.mode, nextState);
          showToast(`Loaded shared scenario: ${scenario.title}`);
        })
        .catch(() => {
          executeTrace(initialPreset.code, initialPreset.mode, initialPreset.state);
        });
    } else if (hashState && hashState.code && hashState.mode) {
      setMode(hashState.mode);
      setAlgorithm(hashState.algorithm || hashState.mode);
      setScenarioTitle(hashState.title || 'Shared URL Scenario');
      setScenarioDesc(hashState.description || '');
      setCode(hashState.code);
      const nextState = hashState.state || {};
      setStateJson(nextState);
      executeTrace(hashState.code, hashState.mode, nextState);
      showToast('Restored scenario from shared URL');
    } else {
      executeTrace(initialPreset.code, initialPreset.mode, initialPreset.state);
    }
  }, [executeTrace, initialPreset, showToast]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
      return;
    }
    const intervalMs = Math.max(45, Math.round(480 / speed));
    playTimerRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying, speed, steps.length]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length]);

  const modePresets = useMemo(() => PRESETS.filter((p) => p.mode === mode), [mode]);

  const selectPreset = (preset) => {
    setMode(preset.mode);
    setAlgorithm(preset.algorithm);
    setScenarioTitle(preset.title);
    setScenarioDesc(preset.description);
    setCode(preset.code);
    setStateJson(preset.state);
    executeTrace(preset.code, preset.mode, preset.state);
  };

  const handleModeSwitch = (nextMode) => {
    const first = PRESETS.find((p) => p.mode === nextMode);
    if (first) selectPreset(first);
  };

  const handleUpdateArray = (nextArr) => {
    const nextState = { ...stateJson, array: nextArr };
    setStateJson(nextState);
    executeTrace(code, mode, nextState);
  };

  const handleUpdateTarget = (nextTarget) => {
    const nextState = { ...stateJson, target: nextTarget };
    setStateJson(nextState);
    executeTrace(code, mode, nextState);
  };

  const handleUpdateGraph = (nextGraph, retrace) => {
    setStateJson(nextGraph);
    if (retrace) {
      executeTrace(code, mode, nextGraph);
    }
  };

  const handleUpdateBst = (nextBst) => {
    setStateJson(nextBst);
    executeTrace(code, mode, nextBst);
  };

  const handleAppendMemoryOp = (lineStr) => {
    const nextCode = `${code.trimEnd()}\n${lineStr}`;
    setCode(nextCode);
    executeTrace(nextCode, mode, stateJson);
  };

  const handleSelectSavedScenario = (item) => {
    setMode(item.mode);
    setAlgorithm(item.algorithm);
    setScenarioTitle(item.title);
    setScenarioDesc(item.description || '');
    setCode(item.code);
    const nextState = item.state_json || {};
    setStateJson(nextState);
    executeTrace(item.code, item.mode, nextState);
    showToast(`Loaded "${item.title}"`);
  };

  const handleSaveToDatabase = async ({ title, description }) => {
    const res = await fetch('/api/scenarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description,
        mode,
        algorithm,
        code,
        state_json: stateJson,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to save scenario');
    }
    const fullUrl = `${window.location.origin}/${data.shareQuery}`;
    window.history.replaceState(null, '', data.shareQuery);
    showToast('Scenario saved! Short share link generated.');
    return fullUrl;
  };

  const currentStep = steps[currentIndex] || steps[0] || null;
  const isFinalStep = steps.length > 0 && currentIndex === steps.length - 1;

  const hashUrl = useMemo(() => {
    if (!isShareOpen) return '';
    return buildHashUrl({
      mode,
      algorithm,
      title: scenarioTitle,
      description: scenarioDesc,
      code,
      state: stateJson,
    });
  }, [isShareOpen, mode, algorithm, scenarioTitle, scenarioDesc, code, stateJson]);

  return (
    <div className="min-h-screen flex flex-col bg-[#090d16] text-slate-100">
      {/* Top Header */}
      <header className="border-b border-slate-800/90 bg-[#0c111d]/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-[1680px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="w-4 h-4 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">CodeLens</h1>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  LIVE TRACE IDE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Real-time JavaScript AST stepper, interactive graphs & memory visualizer
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <nav className="flex flex-wrap items-center gap-1 bg-[#090d16] p-1 rounded-xl border border-slate-800/90">
            {MODE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeSwitch(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <div
              title="Scenario storage backend"
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#090d16] border border-slate-800 text-[11px] font-mono text-slate-400"
            >
              <Database className="w-3 h-3 text-emerald-400" />
              <span>{dbMode}</span>
            </div>

            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700/70 transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              Scenarios
            </button>

            <button
              type="button"
              onClick={() => setIsShareOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500 hover:bg-violet-400 text-xs font-semibold text-white shadow-sm shadow-violet-500/20 transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share
            </button>
          </div>
        </div>
      </header>

      {/* Subheader: Preset Pills & Scenario Title */}
      <div className="border-b border-slate-800/70 bg-[#0b101b]">
        <div className="max-w-[1680px] mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mr-1">
              Presets:
            </span>
            {modePresets.map((p) => {
              const active = algorithm === p.algorithm;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  {p.title}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 truncate max-w-xl">{scenarioDesc}</p>
        </div>
      </div>

      {/* Main 3-Column IDE Workspace */}
      <main className="flex-1 max-w-[1680px] w-full mx-auto p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3.5 overflow-hidden">
        {/* Left: Live Code Editor (4 cols) */}
        <section className="lg:col-span-4 min-h-[380px] lg:h-[calc(100vh-145px)]">
          <CodeEditor
            code={code}
            onChange={(next) => {
              setCode(next);
              setIsDirty(true);
            }}
            activeLine={currentStep?.line}
            isDirty={isDirty}
            error={traceError}
            onRunTrace={() => executeTrace(code, mode, stateJson)}
            onResetPreset={() => {
              const match = PRESETS.find((p) => p.algorithm === algorithm) || PRESETS[0];
              selectPreset(match);
            }}
          />
        </section>

        {/* Center: Interactive Visualizer + Playback Bar (5 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-3 min-h-[440px] lg:h-[calc(100vh-145px)]">
          <div className="flex-1 min-h-0">
            {mode === 'sorting' && (
              <SortingCanvas
                step={currentStep}
                isFinalStep={isFinalStep}
                arrayInput={stateJson?.array}
                onUpdateArray={handleUpdateArray}
                targetValue={stateJson?.target}
                onUpdateTarget={handleUpdateTarget}
                algorithm={algorithm}
              />
            )}

            {mode === 'graph' && (
              <GraphCanvas
                graphState={stateJson}
                onUpdateGraph={handleUpdateGraph}
                step={currentStep}
              />
            )}

            {mode === 'bst' && (
              <BstCanvas
                bstState={stateJson}
                onUpdateBst={handleUpdateBst}
                step={currentStep}
              />
            )}

            {mode === 'memory' && (
              <MemoryCanvas step={currentStep} onAppendOp={handleAppendMemoryOp} />
            )}

            {mode === 'sandbox' && (
              <div className="flex flex-col h-full gap-3">
                {currentStep?.array && currentStep.array.length > 0 ? (
                  <SortingCanvas
                    step={currentStep}
                    isFinalStep={isFinalStep}
                    arrayInput={currentStep.array}
                    onUpdateArray={handleUpdateArray}
                    algorithm="sandbox"
                  />
                ) : (
                  <MemoryCanvas step={currentStep} />
                )}
              </div>
            )}
          </div>

          <PlaybackBar
            currentIndex={currentIndex}
            totalSteps={steps.length}
            isPlaying={isPlaying}
            speed={speed}
            stepMessage={currentStep?.message}
            activeLine={currentStep?.line}
            onTogglePlay={() => {
              if (currentIndex >= steps.length - 1) setCurrentIndex(0);
              setIsPlaying((p) => !p);
            }}
            onStepForward={() => {
              setIsPlaying(false);
              setCurrentIndex((i) => Math.min(steps.length - 1, i + 1));
            }}
            onStepBackward={() => {
              setIsPlaying(false);
              setCurrentIndex((i) => Math.max(0, i - 1));
            }}
            onSeek={(idx) => {
              setIsPlaying(false);
              setCurrentIndex(idx);
            }}
            onJumpStart={() => {
              setIsPlaying(false);
              setCurrentIndex(0);
            }}
            onJumpEnd={() => {
              setIsPlaying(false);
              setCurrentIndex(Math.max(0, steps.length - 1));
            }}
            onChangeSpeed={setSpeed}
          />
        </section>

        {/* Right: Stack, Variables, Console & Metrics Inspector (3 cols) */}
        <aside className="lg:col-span-3 min-h-[340px] lg:h-[calc(100vh-145px)]">
          <InspectorPanel step={currentStep} />
        </aside>
      </main>

      {/* Modals & Drawers */}
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        hashUrl={hashUrl}
        onSaveToDatabase={handleSaveToDatabase}
        defaultTitle={scenarioTitle}
        defaultDescription={scenarioDesc}
        dbMode={dbMode}
      />

      <ScenariosDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSelectScenario={handleSelectSavedScenario}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 border border-cyan-500/50 text-xs font-medium text-cyan-200 shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
