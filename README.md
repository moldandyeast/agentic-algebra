# Agentic Algebra

> The equation is the program. The runtime solves it.

A visual programming paradigm that lets you compose AI agents using mathematical notation. Chain, parallelize, filter, and iterate agents with simple algebraic expressions.

![Agentic Algebra](https://img.shields.io/badge/React-Component-blue) ![Claude](https://img.shields.io/badge/Powered%20by-Claude-orange)

## The Idea

What if orchestrating AI agents was as simple as writing an equation?

```
R → A → E          # Research, Analyze, Execute
O + P → Σ          # Optimist + Pessimist → Synthesize
(W ÷ C)²           # Write, Critic-filter, iterate twice
```

**Four operators. Infinite compositions.**

| Operator | Meaning | Example |
|----------|---------|---------|
| `→` | Chain (sequential) | `R → W` = Research, then Write |
| `+` | Parallel (concurrent) | `O + P` = Optimist and Pessimist together |
| `÷` | Filter (constrain) | `W ÷ C` = Writer constrained by Critic |
| `²` | Iterate (repeat) | `Ref³` = Refine 3 times |

## Agents

| Symbol | Name | Role |
|--------|------|------|
| `R` | Researcher | Finds key facts |
| `A` | Analyst | Identifies implications |
| `W` | Writer | Creates prose |
| `O` | Optimist | Presents opportunities |
| `P` | Pessimist | Presents risks |
| `C` | Critic | Validates and constrains |
| `E` | Executive | Distills to decisions |
| `Σ` | Synthesizer | Balances perspectives |
| `Ref` | Refiner | Improves iteratively |

## Example Equations

### Primitives
- `R → W` — Research, then write (content creation)
- `O + P` — Dual perspectives, synthesized (balanced decisions)
- `W ÷ C` — Generate, then constrain (validated content)
- `Ref³` — Refine until polished (text improvement)

### Compositions
- `R → A → E` — Research, analyze, decide (quick briefings)
- `(O + P)²` — Two rounds of debate (deep deliberation)
- `R + A + O` — Facts, analysis, opportunities (opportunity assessment)

### Pipelines
- `R → W → Ref² → C` — Full editorial flow (article production)
- `(R + O + P) → A → E` — Research + debate → decision (strategic decisions)
- `((R + A) → W)² ÷ C → E` — The full pipeline (executive reports)

## Setup

This is a React component that calls the Anthropic API. To use it:

### 1. Install in your React project

```bash
# Copy the component to your project
cp agentic_algebra_v2.jsx your-project/src/components/AgenticAlgebra.jsx
```

### 2. Configure API access

The component calls Claude's API directly. You'll need to either:

**Option A: Add API key to headers (for local development only)**

Edit the `complete()` function to include your API key:

```javascript
headers: { 
  "Content-Type": "application/json",
  "x-api-key": process.env.REACT_APP_ANTHROPIC_API_KEY,
  "anthropic-version": "2023-06-01"
},
```

**Option B: Use a backend proxy (recommended for production)**

Create a backend endpoint that adds your API key server-side to avoid exposing it in the browser.

### 3. Add Tailwind CSS

The component uses Tailwind CSS for styling:

```bash
npm install tailwindcss
npx tailwindcss init
```

### 4. Use the component

```jsx
import AgenticAlgebra from './components/AgenticAlgebra';

function App() {
  return <AgenticAlgebra />;
}
```

## How It Works

1. **Select an equation** from the sidebar (primitives, compositions, or pipelines)
2. **Enter your input** — the topic or question to process
3. **Click Solve** — watch the agents execute step by step
4. **Get the solution** — the final synthesized output

The UI visualizes the execution flow in real-time, showing each agent's state (idle → active → complete) and their outputs.

## Requirements

- React 18+
- Tailwind CSS
- Anthropic API key

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    AgenticAlgebra                    │
├─────────────────────────────────────────────────────┤
│  EquationSelector → Equation → Steps → Agents       │
│       ↓                           ↓                 │
│  EquationCard           ┌─────────┴─────────┐       │
│  EquationBreakdown      Node  ParallelNodes  │       │
│                         IterateNodes  Operator│       │
├─────────────────────────────────────────────────────┤
│  complete() → Anthropic API → Claude Sonnet         │
└─────────────────────────────────────────────────────┘
```

## License

MIT

---

*Built with Claude. Orchestrated algebraically.*
