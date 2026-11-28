
import { useEffect, useMemo, useState } from 'react';
import {
  Delete,
  Copy,
  History,
  RotateCcw,
  Calculator,
  ChevronDown,
  Clock,
  Keyboard,
  Sigma,
  Radical,
  FunctionSquare,
  Trash2
} from 'lucide-react';
import { evaluate, factorial } from 'mathjs';
import SectionHeading from '../components/SectionHeading';
import { usePersistentState } from '../hooks/usePersistentState';
import { numberFormat } from '../utils/format';

const functionKeys = [
  { label: 'sin', value: 'sin(' },
  { label: 'cos', value: 'cos(' },
  { label: 'tan', value: 'tan(' },
  { label: 'sin⁻¹', value: 'asin(' },
  { label: 'cos⁻¹', value: 'acos(' },
  { label: 'tan⁻¹', value: 'atan(' },
  { label: 'log', value: 'log(' },
  { label: 'ln', value: 'ln(' },
  { label: '√', value: 'sqrt(' },
  { label: '∛', value: 'cbrt(' },
  { label: 'x²', value: 'x²' },
  { label: 'xʸ', value: 'xʸ' },
  { label: '10ˣ', value: '10^(' },
  { label: 'eˣ', value: 'exp(' },
  { label: '1/x', value: '1/(' },
  { label: '|x|', value: 'abs(' },
  { label: 'n!', value: '!' },
  { label: 'π', value: 'π' },
  { label: 'e', value: 'e' },
  { label: '(', value: '(' },
  { label: ')', value: ')' },
  { label: 'Ans', value: 'Ans' }
];

const keypadRows = [
  [
    { label: 'AC', value: 'AC', type: 'danger' },
    { label: 'DEL', value: 'DEL', type: 'utility' },
    { label: '%', value: '%' , type: 'utility' },
    { label: '÷', value: '÷', type: 'operator' }
  ],
  [
    { label: '7', value: '7' },
    { label: '8', value: '8' },
    { label: '9', value: '9' },
    { label: '×', value: '×', type: 'operator' }
  ],
  [
    { label: '4', value: '4' },
    { label: '5', value: '5' },
    { label: '6', value: '6' },
    { label: '−', value: '−', type: 'operator' }
  ],
  [
    { label: '1', value: '1' },
    { label: '2', value: '2' },
    { label: '3', value: '3' },
    { label: '+', value: '+', type: 'operator' }
  ],
  [
    { label: '±', value: '±', type: 'utility' },
    { label: '0', value: '0' },
    { label: '.', value: '.' },
    { label: '=', value: '=', type: 'equals' }
  ]
];

function calculateExpression(expression, degree, answer) {
  let safe = expression
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('π', 'pi')
    .replaceAll('√(', 'sqrt(')
    .replaceAll('Ans', `(${answer})`)
    .replace(/(\d+(?:\.\d+)?)!/g, 'factorial($1)')
    .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

  const toRadians = (value) => degree ? value * Math.PI / 180 : value;
  const fromRadians = (value) => degree ? value * 180 / Math.PI : value;

  const scope = {
    sin: (value) => Math.sin(toRadians(value)),
    cos: (value) => Math.cos(toRadians(value)),
    tan: (value) => Math.tan(toRadians(value)),
    asin: (value) => fromRadians(Math.asin(value)),
    acos: (value) => fromRadians(Math.acos(value)),
    atan: (value) => fromRadians(Math.atan(value)),
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    abs: Math.abs,
    log: Math.log10,
    ln: Math.log,
    exp: Math.exp,
    factorial,
    pi: Math.PI,
    e: Math.E
  };

  const value = evaluate(safe, scope);

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error('The expression does not produce a valid real number.');
  }

  return value;
}

export default function ScientificCalculator() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [degree, setDegree] = useState(true);
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState(0);
  const [memory, setMemory] = useState(0);
  const [activeTab, setActiveTab] = useState('calculate');
  const [showFunctions, setShowFunctions] = useState(true);

  const [history, setHistory] = usePersistentState(
    'vexora_scientific_history',
    []
  );

  const preview = useMemo(() => {
    if (!expression) return '';

    try {
      return numberFormat(
        calculateExpression(expression, degree, answer),
        10
      );
    } catch {
      return '';
    }
  }, [expression, degree, answer]);

  const press = (key) => {
    setError('');

    if (key === '=') {
      if (!expression.trim()) return;

      try {
        const value = calculateExpression(expression, degree, answer);

        setResult(String(value));
        setAnswer(value);

        setHistory((old) => [
          {
            expression,
            result: value,
            createdAt: Date.now(),
            mode: degree ? 'DEG' : 'RAD'
          },
          ...old
        ].slice(0, 50));
      } catch (err) {
        setError(err.message || 'Unable to calculate this expression.');
      }

      return;
    }

    if (key === 'AC') {
      setExpression('');
      setResult('');
      setError('');
      return;
    }

    if (key === 'DEL') {
      setExpression((old) => old.slice(0, -1));
      setResult('');
      return;
    }

    if (key === 'x²') {
      setExpression((old) => old ? `${old}^2` : old);
      return;
    }

    if (key === 'xʸ') {
      setExpression((old) => old + '^');
      return;
    }

    if (key === '±') {
      setExpression((old) => old ? `-(${old})` : '-');
      return;
    }

    if (key === 'Ans') {
      setExpression((old) => old + 'Ans');
      return;
    }

    setExpression((old) => old + key);
    setResult('');
  };

  const onKey = (event) => {
    if (
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target?.tagName) ||
      event.target?.isContentEditable
    ) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      press('=');
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      press('DEL');
    } else if (event.key === 'Escape') {
      press('AC');
    } else if (/^[0-9.+\-*/()%()^!]$/.test(event.key)) {
      event.preventDefault();

      const key = event.key
        .replace('*', '×')
        .replace('/', '÷')
        .replace('-', '−');

      press(key);
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
    };
  });

  const memoryAction = (action) => {
    const current = Number(result || preview || 0);

    if (action === 'clear') setMemory(0);
    if (action === 'add') setMemory((old) => old + current);
    if (action === 'subtract') setMemory((old) => old - current);
    if (action === 'recall') {
      setExpression((old) => old + String(memory));
    }
  };

  const copyResult = async () => {
    const value = result || preview;

    if (!value) return;

    try {
      await navigator.clipboard.writeText(String(value));
      setError('Result copied to clipboard.');
    } catch {
      setError('Clipboard access is unavailable in this browser.');
    }
  };

  const restoreHistory = (item) => {
    setExpression(item.expression);
    setResult(String(item.result));
    setError('');
  };

  return (
    <div className="scientific-page">
      <SectionHeading
        eyebrow="MATHEMATICS"
        title="Scientific calculator"
        description="A precision calculation workspace for scientific, technical and mathematical operations."
      />

      <div className="scientific-toolbar">
        <div className="scientific-tabs">
          <button
            className={activeTab === 'calculate' ? 'active' : ''}
            onClick={() => setActiveTab('calculate')}
          >
            <Calculator size={16} />
            Calculate
          </button>

          <button
            className={activeTab === 'history' ? 'active' : ''}
            onClick={() => setActiveTab('history')}
          >
            <History size={16} />
            History
          </button>
        </div>

        <div className="scientific-angle-control">
          <span>Angle unit</span>
          <div className="mode-switch">
            <button
              className={degree ? 'selected' : ''}
              onClick={() => setDegree(true)}
            >
              DEG
            </button>
            <button
              className={!degree ? 'selected' : ''}
              onClick={() => setDegree(false)}
            >
              RAD
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'calculate' ? (
        <div className="scientific-workspace">
          <section className="panel scientific-panel">
            <div className="scientific-display">
              <div className="scientific-display-top">
                <div className="scientific-status">
                  <span className="scientific-status-dot" />
                  VEXORA SCIENTIFIC ENGINE
                </div>

                <span className="scientific-angle-label">
                  {degree ? 'DEG' : 'RAD'}
                </span>
              </div>

              <div className="scientific-expression">
                {expression || (
                  <span className="scientific-placeholder">
                    Enter a mathematical expression
                  </span>
                )}
              </div>

              <div className="scientific-answer">
                <span>Result</span>
                <strong>
                  {result
                    ? numberFormat(Number(result), 12)
                    : preview || '0'}
                </strong>
              </div>

              <div className="scientific-display-bottom">
                <span>MEMORY: {numberFormat(memory, 8)}</span>

                <div className="scientific-display-actions">
                  <button onClick={copyResult} title="Copy result">
                    <Copy size={15} />
                  </button>

                  <button onClick={() => press('AC')} title="Clear calculator">
                    <RotateCcw size={15} />
                  </button>
                </div>
              </div>
            </div>

            <div className="scientific-memory">
              <span>MEMORY</span>

              {[
                ['MC', 'clear'],
                ['M+', 'add'],
                ['M−', 'subtract'],
                ['MR', 'recall']
              ].map(([label, action]) => (
                <button key={label} onClick={() => memoryAction(action)}>
                  {label}
                </button>
              ))}
            </div>

            <div className="scientific-keypad-section">
              <div className="scientific-section-heading">
                <div>
                  <span>01</span>
                  <strong>Basic keypad</strong>
                </div>

                <small>Standard operations</small>
              </div>

              <div className="scientific-keypad">
                {keypadRows.flat().map((key) => (
                  <button
                    key={key.label}
                    className={`scientific-key ${key.type || ''}`}
                    onClick={() => press(key.value)}
                  >
                    {key.value === 'DEL' ? (
                      <Delete size={19} />
                    ) : (
                      key.label
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="scientific-functions">
              <button
                className="scientific-functions-toggle"
                onClick={() => setShowFunctions((old) => !old)}
              >
                <div>
                  <FunctionSquare size={17} />
                  <span>Scientific functions</span>
                  <small>Advanced operations</small>
                </div>

                <ChevronDown
                  size={18}
                  className={showFunctions ? 'rotated' : ''}
                />
              </button>

              {showFunctions && (
                <div className="scientific-function-grid">
                  {functionKeys.map((key) => (
                    <button
                      key={key.label}
                      onClick={() => press(key.value)}
                      className="scientific-function-key"
                    >
                      {key.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="scientific-keyboard-hint">
              <Keyboard size={15} />
              <span>
                Keyboard supported: Enter to calculate, Backspace to delete,
                Escape to clear.
              </span>
            </div>

            {error && (
              <div className="scientific-feedback">
                {error}
              </div>
            )}
          </section>

          <aside className="panel scientific-side-panel">
            <div className="scientific-side-heading">
              <div className="scientific-side-icon">
                <Sigma size={20} />
              </div>

              <div>
                <h3>Calculation settings</h3>
                <p>Current calculation environment</p>
              </div>
            </div>

            <div className="scientific-setting">
              <span>Angle measurement</span>
              <strong>{degree ? 'Degrees (DEG)' : 'Radians (RAD)'}</strong>
            </div>

            <div className="scientific-setting">
              <span>Calculation engine</span>
              <strong>Math.js</strong>
            </div>

            <div className="scientific-setting">
              <span>Memory value</span>
              <strong>{numberFormat(memory, 8)}</strong>
            </div>

            <div className="scientific-setting">
              <span>Previous answer</span>
              <strong>{numberFormat(answer, 10)}</strong>
            </div>

            <div className="scientific-side-divider" />

            <div className="scientific-quick-heading">
              <Radical size={17} />
              <strong>Quick reference</strong>
            </div>

            <div className="scientific-reference">
              <span>π</span>
              <small>Pi constant</small>
            </div>

            <div className="scientific-reference">
              <span>e</span>
              <small>Euler's number</small>
            </div>

            <div className="scientific-reference">
              <span>!</span>
              <small>Factorial</small>
            </div>

            <div className="scientific-reference">
              <span>^</span>
              <small>Exponentiation</small>
            </div>

            <div className="scientific-history-preview">
              <div>
                <Clock size={16} />
                <strong>Recent activity</strong>
              </div>

              {history.length ? (
                history.slice(0, 4).map((item, index) => (
                  <button
                    key={`${item.createdAt}-${index}`}
                    onClick={() => restoreHistory(item)}
                  >
                    <span>{item.expression}</span>
                    <strong>{numberFormat(item.result, 8)}</strong>
                  </button>
                ))
              ) : (
                <p>Your calculations will appear here.</p>
              )}

              <button
                className="scientific-view-history"
                onClick={() => setActiveTab('history')}
              >
                View all history
              </button>
            </div>
          </aside>
        </div>
      ) : (
        <section className="panel scientific-full-history">
          <div className="scientific-history-title">
            <div>
              <h3><History size={18} /> Calculation history</h3>
              <p>Your saved calculations on this device</p>
            </div>

            <button
              className="scientific-clear-history"
              onClick={() => setHistory([])}
              disabled={!history.length}
            >
              <Trash2 size={15} />
              Clear history
            </button>
          </div>

          {history.length ? (
            <div className="scientific-history-list">
              {history.map((item, index) => (
                <button
                  className="scientific-history-row"
                  key={`${item.createdAt}-${index}`}
                  onClick={() => {
                    restoreHistory(item);
                    setActiveTab('calculate');
                  }}
                >
                  <div>
                    <span>{item.expression}</span>
                    <small>
                      {item.mode || 'DEG'} ·{' '}
                      {new Date(item.createdAt).toLocaleString()}
                    </small>
                  </div>

                  <strong>{numberFormat(item.result, 12)}</strong>
                </button>
              ))}
            </div>
          ) : (
            <div className="scientific-empty-history">
              <History size={28} />
              <strong>No calculations yet</strong>
              <span>Your calculation history will appear here.</span>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
