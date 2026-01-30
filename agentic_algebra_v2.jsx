import React, { useState, useCallback } from 'react';

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function complete(systemPrompt, userMessage) {
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        // TODO: Add your API key here or use a backend proxy
        // "x-api-key": "YOUR_API_KEY",
        // "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }]
      })
    });
    const data = await response.json();
    return data.content?.[0]?.text || "No response";
  } catch (e) {
    return `Error: ${e.message}`;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// AGENTS
// ═══════════════════════════════════════════════════════════════════════════════

const AGENTS = {
  R: { name: "Researcher", prompt: "You are a meticulous researcher. Find 3 key facts. Be specific. Under 80 words." },
  A: { name: "Analyst", prompt: "You are a strategic analyst. Identify implications and trends. Under 80 words." },
  W: { name: "Writer", prompt: "Transform this into clear, elegant prose. One paragraph, under 60 words. No preamble." },
  O: { name: "Optimist", prompt: "Present the opportunity. Positive case, genuine conviction. 3 bullets, under 50 words." },
  P: { name: "Pessimist", prompt: "Present the risks. Legitimate concerns, direct. 3 bullets, under 50 words." },
  C: { name: "Critic", prompt: "Validate and constrain. Check accuracy, fix issues. Mark [VERIFIED] or [REVISED]. Under 60 words." },
  E: { name: "Executive", prompt: "Distill to key takeaways. 3 bullets max, under 50 words. Decision-ready." },
  Σ: { name: "Synthesizer", prompt: "Synthesize perspectives into one balanced view. One paragraph, under 60 words." },
  Ref: { name: "Refiner", prompt: "Improve: clarity, errors, style. Output only the refined text." }
};

// ═══════════════════════════════════════════════════════════════════════════════
// EQUATIONS
// ═══════════════════════════════════════════════════════════════════════════════

const EQUATIONS = {
  primitives: {
    label: "Primitives",
    description: "The four fundamental operators",
    items: [
      { 
        id: "chain", 
        notation: "R → W", 
        natural: "Research, then write",
        useCase: "Content creation",
        breakdown: [
          { symbol: "R", action: "Researcher finds key facts" },
          { symbol: "→", action: "Output becomes input" },
          { symbol: "W", action: "Writer transforms into prose" }
        ],
        input: "Why do octopuses have three hearts?",
        steps: [{ type: 'agent', id: 'R' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'W' }] 
      },
      { 
        id: "parallel", 
        notation: "O + P", 
        natural: "Dual perspectives, synthesized",
        useCase: "Balanced decisions",
        breakdown: [
          { symbol: "O", action: "Optimist presents opportunities" },
          { symbol: "+", action: "Run in parallel" },
          { symbol: "P", action: "Pessimist presents risks" },
          { symbol: "→ Σ", action: "Synthesize into balanced view" }
        ],
        input: "Should I quit my job to start a company?",
        steps: [{ type: 'parallel', ids: ['O', 'P'] }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'Σ' }] 
      },
      { 
        id: "filter", 
        notation: "W ÷ C", 
        natural: "Generate, then constrain",
        useCase: "Validated content",
        breakdown: [
          { symbol: "W", action: "Writer generates content" },
          { symbol: "÷", action: "Constrained by" },
          { symbol: "C", action: "Critic validates & fixes" }
        ],
        input: "The benefits of daily meditation",
        steps: [{ type: 'agent', id: 'W' }, { type: 'op', symbol: '÷' }, { type: 'agent', id: 'C' }] 
      },
      { 
        id: "iterate", 
        notation: "Ref³", 
        natural: "Refine until polished",
        useCase: "Text improvement",
        breakdown: [
          { symbol: "Ref", action: "Refiner improves text" },
          { symbol: "³", action: "Repeat 3 times" },
          { symbol: "→", action: "Each pass builds on previous" }
        ],
        input: "ai is cool. companys use it alot.",
        steps: [{ type: 'iterate', id: 'Ref', count: 3 }] 
      },
    ]
  },
  compositions: {
    label: "Compositions",
    description: "Combining operators for richer flows",
    items: [
      { 
        id: "research-chain", 
        notation: "R → A → E", 
        natural: "Research, analyze, decide",
        useCase: "Quick briefings",
        breakdown: [
          { symbol: "R", action: "Researcher gathers facts" },
          { symbol: "→ A", action: "Analyst extracts insights" },
          { symbol: "→ E", action: "Executive distills to action" }
        ],
        input: "The rise of remote work since 2020",
        steps: [{ type: 'agent', id: 'R' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'A' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'E' }] 
      },
      { 
        id: "debate", 
        notation: "(O + P)²", 
        natural: "Two rounds of debate",
        useCase: "Deep deliberation",
        breakdown: [
          { symbol: "O + P", action: "First round: initial positions" },
          { symbol: "→ Σ", action: "Synthesize round 1" },
          { symbol: "²", action: "Second round: refined positions" },
          { symbol: "→ Σ", action: "Final synthesis" }
        ],
        input: "Is social media net positive for society?",
        steps: [{ type: 'parallel', ids: ['O', 'P'] }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'Σ' }, { type: 'op', symbol: '²' }, { type: 'parallel', ids: ['O', 'P'] }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'Σ' }] 
      },
      { 
        id: "triple", 
        notation: "R + A + O", 
        natural: "Facts, analysis, opportunities",
        useCase: "Opportunity assessment",
        breakdown: [
          { symbol: "R", action: "Researcher: what's true" },
          { symbol: "+ A", action: "Analyst: what it means" },
          { symbol: "+ O", action: "Optimist: what's possible" },
          { symbol: "→ Σ", action: "Unified perspective" }
        ],
        input: "Electric vehicles market in 2025",
        steps: [{ type: 'parallel', ids: ['R', 'A', 'O'] }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'Σ' }] 
      },
      { 
        id: "safe-write", 
        notation: "(W ÷ C)²", 
        natural: "Double validated content",
        useCase: "Sensitive topics",
        breakdown: [
          { symbol: "W", action: "Writer creates draft" },
          { symbol: "÷ C", action: "Critic validates (pass 1)" },
          { symbol: "²", action: "Refine and validate again" },
          { symbol: "÷ C", action: "Critic confirms (pass 2)" }
        ],
        input: "How vaccines work to prevent disease",
        steps: [{ type: 'agent', id: 'W' }, { type: 'op', symbol: '÷' }, { type: 'agent', id: 'C' }, { type: 'op', symbol: '²' }, { type: 'agent', id: 'Ref' }, { type: 'op', symbol: '÷' }, { type: 'agent', id: 'C' }] 
      },
    ]
  },
  pipelines: {
    label: "Pipelines",
    description: "Full production workflows",
    items: [
      { 
        id: "editorial", 
        notation: "R → W → Ref² → C", 
        natural: "Full editorial flow",
        useCase: "Article production",
        breakdown: [
          { symbol: "R", action: "Research the topic" },
          { symbol: "→ W", action: "Write first draft" },
          { symbol: "→ Ref²", action: "Polish twice" },
          { symbol: "÷ C", action: "Final fact-check" }
        ],
        input: "The history of coffee cultivation",
        steps: [{ type: 'agent', id: 'R' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'W' }, { type: 'op', symbol: '→' }, { type: 'iterate', id: 'Ref', count: 2 }, { type: 'op', symbol: '÷' }, { type: 'agent', id: 'C' }] 
      },
      { 
        id: "decision", 
        notation: "(R + O + P) → A → E", 
        natural: "Research + debate → decision",
        useCase: "Strategic decisions",
        breakdown: [
          { symbol: "R + O + P", action: "Facts + optimist + pessimist" },
          { symbol: "→ Σ", action: "Merge perspectives" },
          { symbol: "→ A", action: "Strategic analysis" },
          { symbol: "→ E", action: "Executive recommendation" }
        ],
        input: "Should we expand into the European market?",
        steps: [{ type: 'parallel', ids: ['R', 'O', 'P'] }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'Σ' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'A' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'E' }] 
      },
      { 
        id: "balanced", 
        notation: "((O + P) → W) ÷ C", 
        natural: "Balanced reporting",
        useCase: "Journalism",
        breakdown: [
          { symbol: "O + P", action: "Gather both sides" },
          { symbol: "→ Σ", action: "Synthesize viewpoints" },
          { symbol: "→ W", action: "Write balanced article" },
          { symbol: "÷ C", action: "Verify claims" }
        ],
        input: "The four-day work week",
        steps: [{ type: 'parallel', ids: ['O', 'P'] }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'Σ' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'W' }, { type: 'op', symbol: '÷' }, { type: 'agent', id: 'C' }] 
      },
      { 
        id: "complex", 
        notation: "((R + A) → W)² ÷ C → E", 
        natural: "The full pipeline",
        useCase: "Executive reports",
        breakdown: [
          { symbol: "R + A", action: "Research + Analysis in parallel" },
          { symbol: "→ Σ", action: "Synthesize findings" },
          { symbol: "→ W", action: "Write comprehensive draft" },
          { symbol: "²", action: "Refine twice for quality" },
          { symbol: "÷ C", action: "Validate all claims" },
          { symbol: "→ E", action: "Executive summary" }
        ],
        input: "The impact of AI on creative jobs in the next decade",
        steps: [{ type: 'parallel', ids: ['R', 'A'] }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'Σ' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'W' }, { type: 'op', symbol: '²' }, { type: 'iterate', id: 'Ref', count: 2 }, { type: 'op', symbol: '÷' }, { type: 'agent', id: 'C' }, { type: 'op', symbol: '→' }, { type: 'agent', id: 'E' }] 
      },
    ]
  }
};

const ALL_EQUATIONS = [...EQUATIONS.primitives.items, ...EQUATIONS.compositions.items, ...EQUATIONS.pipelines.items];

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

function EquationCard({ eq, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`
        group relative w-full text-left p-4 rounded-xl transition-all duration-300
        ${selected 
          ? 'bg-black text-white shadow-xl scale-[1.02]' 
          : 'bg-gray-50 hover:bg-gray-100 text-gray-900'}
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <div className={`font-mono text-base mb-1 transition-colors ${selected ? 'text-white' : 'text-gray-900'}`}>
          {eq.notation}
        </div>
        <div className={`text-[10px] px-2 py-0.5 rounded-full ${selected ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-500'}`}>
          {eq.useCase}
        </div>
      </div>
      <div className={`text-xs transition-colors ${selected ? 'text-gray-300' : 'text-gray-500'}`}>
        {eq.natural}
      </div>
    </button>
  );
}

function EquationBreakdown({ eq }) {
  return (
    <div className="bg-gray-50 rounded-xl p-5 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="text-[10px] font-mono uppercase tracking-widest text-gray-400">
          How it works
        </div>
        <div className="flex-1 h-px bg-gray-200" />
        <div className="text-xs px-2 py-0.5 bg-gray-200 rounded-full text-gray-600">{eq.useCase}</div>
      </div>
      
      {/* Step breakdown */}
      <div className="space-y-2 mb-5">
        {eq.breakdown.map((step, i) => (
          <div key={i} className="flex items-center gap-3 group">
            <div className="w-14 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center font-mono text-sm text-gray-700 flex-shrink-0 group-hover:border-gray-300 group-hover:bg-gray-50 transition-colors">
              {step.symbol}
            </div>
            <svg className="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
            </svg>
            <div className="text-sm text-gray-600">{step.action}</div>
          </div>
        ))}
      </div>
      
      {/* Agent reference */}
      <div className="pt-4 border-t border-gray-200">
        <div className="text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-3">
          Agents
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(AGENTS).map(([id, agent]) => (
            <div key={id} className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="font-mono font-medium text-gray-700">{id}</span>
              <span>{agent.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EquationSelector({ selected, onSelect }) {
  return (
    <div className="space-y-8">
      {Object.entries(EQUATIONS).map(([key, group]) => (
        <div key={key}>
          <div className="mb-3">
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-gray-400">
              {group.label}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">{group.description}</div>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {group.items.map(eq => (
              <EquationCard
                key={eq.id}
                eq={eq}
                selected={selected.id === eq.id}
                onClick={() => onSelect(eq)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Node({ id, state, output }) {
  const agent = AGENTS[id];
  return (
    <div className={`transition-all duration-500 ${state === 'idle' ? 'opacity-25' : 'opacity-100'}`}>
      <div className="flex items-center gap-4">
        <div className={`
          w-12 h-12 rounded-2xl flex items-center justify-center
          font-mono text-sm font-semibold transition-all duration-300
          ${state === 'active' 
            ? 'bg-black text-white scale-105 shadow-xl' 
            : state === 'complete' 
              ? 'bg-black text-white' 
              : 'bg-gray-100 text-gray-300'}
        `}>
          {id}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-900">{agent?.name}</div>
          {state === 'active' && (
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex gap-1">
                <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
      </div>
      {output && state === 'complete' && (
        <div className="mt-3 ml-16 p-4 bg-gray-50 rounded-xl">
          <p className="text-sm text-gray-600 leading-relaxed">{output}</p>
        </div>
      )}
    </div>
  );
}

function ParallelNodes({ ids, states, outputs }) {
  return (
    <div className="relative">
      <div className="absolute left-6 top-6 bottom-6 w-px bg-gradient-to-b from-gray-200 via-gray-300 to-gray-200" />
      <div className="space-y-4 pl-4">
        {ids.map(id => (
          <Node key={id} id={id} state={states[id] || 'idle'} output={outputs[id]} />
        ))}
      </div>
      <div className="mt-4 ml-4 flex items-center gap-2">
        <div className="w-8 h-px bg-gray-200" />
        <span className="text-xs font-mono text-gray-300">+</span>
      </div>
    </div>
  );
}

function IterateNodes({ id, count, states, outputs }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => {
        const key = `${id}_${i}`;
        return (
          <div key={i} className="flex items-start gap-3">
            <div className="w-6 h-12 flex items-center justify-center">
              <span className="text-xs font-mono text-gray-300">{i + 1}</span>
            </div>
            <div className="flex-1">
              <Node id={id} state={states[key] || 'idle'} output={outputs[key]} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Operator({ symbol, active }) {
  return (
    <div className={`flex justify-center py-4 transition-all duration-300 ${active ? 'opacity-100' : 'opacity-10'}`}>
      <div className={`
        w-10 h-10 rounded-full flex items-center justify-center
        font-mono text-lg transition-all duration-300
        ${active ? 'bg-gray-100 text-gray-600' : 'bg-gray-50 text-gray-300'}
      `}>
        {symbol}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════════

export default function AgenticAlgebra() {
  const [eq, setEq] = useState(ALL_EQUATIONS[11]); // complex
  const [input, setInput] = useState(ALL_EQUATIONS[11].input);
  const [running, setRunning] = useState(false);
  const [states, setStates] = useState({});
  const [outputs, setOutputs] = useState({});
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState('');
  const [showSelector, setShowSelector] = useState(false);

  const reset = useCallback(() => {
    setStates({});
    setOutputs({});
    setStep(-1);
    setResult('');
  }, []);

  const select = (e) => {
    setEq(e);
    setInput(e.input);
    reset();
    setShowSelector(false);
  };

  const solve = async () => {
    reset();
    setRunning(true);
    await sleep(200);

    let current = input;
    let n = 0;

    for (const s of eq.steps) {
      setStep(n);

      if (s.type === 'agent') {
        setStates(p => ({ ...p, [s.id]: 'active' }));
        const out = await complete(AGENTS[s.id].prompt, current);
        setOutputs(p => ({ ...p, [s.id]: out }));
        setStates(p => ({ ...p, [s.id]: 'complete' }));
        current = out;
        await sleep(300);

      } else if (s.type === 'parallel') {
        const results = {};
        for (const id of s.ids) {
          setStates(p => ({ ...p, [id]: 'active' }));
          const out = await complete(AGENTS[id].prompt, current);
          results[id] = out;
          setOutputs(p => ({ ...p, [id]: out }));
          setStates(p => ({ ...p, [id]: 'complete' }));
          await sleep(200);
        }
        current = Object.entries(results)
          .map(([id, out]) => `${AGENTS[id].name}:\n${out}`)
          .join('\n\n');

      } else if (s.type === 'iterate') {
        for (let i = 0; i < s.count; i++) {
          const key = `${s.id}_${i}`;
          setStates(p => ({ ...p, [key]: 'active' }));
          const out = await complete(AGENTS[s.id].prompt, current);
          setOutputs(p => ({ ...p, [key]: out }));
          setStates(p => ({ ...p, [key]: 'complete' }));
          current = out;
          await sleep(300);
        }

      } else if (s.type === 'op') {
        await sleep(150);
      }

      n++;
    }

    setResult(current);
    setStep(999);
    setRunning(false);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-sm font-semibold text-gray-900">Agentic Algebra</h1>
              <p className="text-xs text-gray-400">Equations for intelligence</p>
            </div>
            <div className="flex items-center gap-6 text-xs font-mono text-gray-400">
              <span className="hidden sm:inline">→ chain</span>
              <span className="hidden sm:inline">+ parallel</span>
              <span className="hidden sm:inline">÷ filter</span>
              <span className="hidden sm:inline">² iterate</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-[320px,1fr] gap-8">
          {/* Sidebar - Equation Selector */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="hidden lg:block">
              <EquationSelector selected={eq} onSelect={select} />
            </div>
            
            {/* Mobile selector */}
            <div className="lg:hidden">
              <button
                onClick={() => setShowSelector(!showSelector)}
                className="w-full p-4 bg-black text-white rounded-xl flex items-center justify-between"
              >
                <div className="text-left">
                  <div className="font-mono text-lg">{eq.notation}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{eq.natural}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-1 bg-white/20 rounded-full">{eq.useCase}</span>
                  <svg className={`w-5 h-5 transition-transform ${showSelector ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>
              {showSelector && (
                <div className="mt-4 max-h-[60vh] overflow-y-auto">
                  <EquationSelector selected={eq} onSelect={select} />
                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="min-w-0">
            {/* Equation Display */}
            <div className="text-center mb-6 py-8 bg-gradient-to-b from-gray-50 to-white rounded-2xl">
              <div className="font-mono text-4xl md:text-5xl tracking-tight text-gray-900 mb-3">
                {eq.notation}
              </div>
              <p className="text-sm text-gray-500">{eq.natural}</p>
            </div>

            {/* Equation Breakdown */}
            <EquationBreakdown eq={eq} />

            {/* Input */}
            <div className="mb-8">
              <label className="block text-xs font-medium uppercase tracking-widest text-gray-400 mb-3">
                Input
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={running}
                rows={2}
                className="w-full bg-gray-50 rounded-xl p-5 text-sm text-gray-700 
                           border-0 focus:outline-none focus:ring-2 focus:ring-gray-200
                           resize-none disabled:opacity-50 transition-all"
              />
            </div>

            {/* Solve Button */}
            <div className="mb-10">
              <button
                onClick={solve}
                disabled={running || !input.trim()}
                className={`
                  w-full py-4 rounded-xl font-medium text-sm uppercase tracking-widest
                  transition-all duration-300
                  ${running || !input.trim()
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-black text-white hover:bg-gray-800 active:scale-[0.99] shadow-lg shadow-gray-200'}
                `}
              >
                {running ? (
                  <span className="flex items-center justify-center gap-3">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                    Solving
                  </span>
                ) : 'Solve'}
              </button>
            </div>

            {/* Execution Flow */}
            {(running || result) && (
              <div className="mb-8">
                <label className="block text-xs font-medium uppercase tracking-widest text-gray-400 mb-6">
                  Execution
                </label>
                <div className="space-y-2">
                  {eq.steps.map((s, i) => {
                    const active = step >= i;

                    if (s.type === 'op') {
                      return <Operator key={i} symbol={s.symbol} active={active} />;
                    }
                    if (s.type === 'agent') {
                      return <Node key={i} id={s.id} state={states[s.id] || 'idle'} output={outputs[s.id]} />;
                    }
                    if (s.type === 'parallel') {
                      return <ParallelNodes key={i} ids={s.ids} states={states} outputs={outputs} />;
                    }
                    if (s.type === 'iterate') {
                      return <IterateNodes key={i} id={s.id} count={s.count} states={states} outputs={outputs} />;
                    }
                    return null;
                  })}
                </div>
              </div>
            )}

            {/* Result */}
            {result && (
              <div className="p-6 bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl text-white">
                <label className="block text-xs font-medium uppercase tracking-widest text-gray-400 mb-3">
                  Solution
                </label>
                <p className="text-gray-100 leading-relaxed">{result}</p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-100 mt-12">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <p className="text-xs text-gray-400 text-center font-mono">
            The equation is the program. The runtime solves it.
          </p>
        </div>
      </footer>
    </div>
  );
}
