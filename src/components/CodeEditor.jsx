import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Play, RotateCcw } from 'lucide-react';

const LINE_HEIGHT = 22;
const PADDING_TOP = 14;

export default function CodeEditor({
  code,
  onChange,
  activeLine,
  isDirty,
  error,
  onRunTrace,
  onResetPreset,
}) {
  const textareaRef = useRef(null);
  const gutterRef = useRef(null);
  const highlightRef = useRef(null);

  const lines = code.split('\n');

  useEffect(() => {
    if (!activeLine || !textareaRef.current) return;
    const ta = textareaRef.current;
    const targetY = PADDING_TOP + (activeLine - 1) * LINE_HEIGHT;
    const viewTop = ta.scrollTop;
    const viewBottom = viewTop + ta.clientHeight - 40;
    if (targetY < viewTop + 20 || targetY > viewBottom) {
      ta.scrollTo({
        top: Math.max(0, targetY - ta.clientHeight * 0.35),
        behavior: 'smooth',
      });
    }
  }, [activeLine]);

  const handleScroll = () => {
    if (!textareaRef.current) return;
    const { scrollTop, scrollLeft } = textareaRef.current;
    if (gutterRef.current) gutterRef.current.scrollTop = scrollTop;
    if (highlightRef.current) {
      highlightRef.current.style.transform = `translateY(${-scrollTop}px)`;
      highlightRef.current.style.marginLeft = `${-scrollLeft}px`;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.target;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunTrace();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0c111d] border border-slate-800/90 rounded-xl overflow-hidden shadow-xl">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#0f1626] border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="text-xs font-mono text-slate-300 font-medium">algorithm.js</span>
          {isDirty && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium">
              Modified
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetPreset}
            title="Reset code to template default"
            className="flex items-center gap-1 px-2 py-1 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 rounded-md transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={onRunTrace}
            title="Compile & trace execution (Ctrl/Cmd + Enter)"
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-500/20 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run & Trace
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-start gap-2 px-3.5 py-2 bg-rose-950/70 border-b border-rose-500/40 text-rose-200 text-xs">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span className="font-mono break-all">{error}</span>
        </div>
      )}

      {/* Code Area */}
      <div className="relative flex-1 flex overflow-hidden">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          className="w-12 shrink-0 bg-[#0a0f1a] border-r border-slate-800/70 select-none overflow-hidden text-right pr-2.5 font-mono text-[12px] text-slate-500"
          style={{ paddingTop: `${PADDING_TOP}px`, lineHeight: `${LINE_HEIGHT}px` }}
        >
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const isActive = activeLine === lineNum;
            return (
              <div
                key={lineNum}
                className={`relative h-[22px] ${
                  isActive ? 'text-cyan-300 font-semibold' : ''
                }`}
              >
                {isActive && (
                  <span
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"
                    aria-hidden="true"
                  />
                )}
                {lineNum}
              </div>
            );
          })}
        </div>

        {/* Scrollable Textarea + Active Line Band */}
        <div className="relative flex-1 overflow-hidden">
          {/* Active Line Highlight Overlay */}
          {activeLine && activeLine <= lines.length && (
            <div
              ref={highlightRef}
              className="pointer-events-none absolute inset-x-0 z-0"
              style={{ top: 0 }}
            >
              <div
                className="w-full bg-cyan-500/12 border-l-2 border-cyan-400 transition-all duration-150"
                style={{
                  marginTop: `${PADDING_TOP + (activeLine - 1) * LINE_HEIGHT}px`,
                  height: `${LINE_HEIGHT}px`,
                }}
              />
            </div>
          )}

          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="code-font relative z-10 w-full h-full resize-none bg-transparent text-slate-100 px-3.5 outline-none text-[13px] whitespace-pre overflow-auto caret-cyan-400"
            style={{
              paddingTop: `${PADDING_TOP}px`,
              paddingBottom: '24px',
              lineHeight: `${LINE_HEIGHT}px`,
              tabSize: 2,
            }}
          />
        </div>
      </div>

      {/* Footer Hint */}
      <div className="px-3.5 py-1.5 bg-[#0a0f1a] border-t border-slate-800/70 flex items-center justify-between text-[11px] text-slate-500">
        <span>AST-instrumented live JS sandbox</span>
        <span className="font-mono">Ctrl+Enter to trace</span>
      </div>
    </div>
  );
}
