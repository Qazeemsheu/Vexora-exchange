
import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  RotateCcw,
  Search,
  Zap
} from 'lucide-react';

import SectionHeading from '../components/SectionHeading';
import {
  engineeringModules,
  unitGroups,
  convertUnit
} from '../calculators/engineering';
import { numberFormat } from '../utils/format';

const categories = [
  ...Object.keys(engineeringModules),
  'Number Systems'
];

const optionalFields = ['r3', 'c3'];

const baseOptions = [
  { value: '2', label: 'Binary (2)' },
  { value: '8', label: 'Octal (8)' },
  { value: '10', label: 'Decimal (10)' },
  { value: '16', label: 'Hexadecimal (16)' }
];

const searchAliases = {
  ohm: [
    'ohms law', 'ohm law', 'voltage', 'current', 'resistance',
    'electrical resistance', 'voltage calculation', 'v ir',
    'v=ir', 'i=v/r', 'r=v/i'
  ],
  power: [
    'electrical power', 'power calculation', 'watts', 'wattage',
    'p=vi', 'voltage current power'
  ],
  energy: [
    'electrical energy', 'energy consumption', 'energy usage',
    'watt hours', 'kilowatt hours', 'electricity consumption'
  ],
  series: [
    'series resistance', 'resistors in series',
    'total series resistance', 'equivalent resistance series'
  ],
  parallel: [
    'parallel resistance', 'resistors in parallel',
    'equivalent parallel resistance', 'total parallel resistance'
  ],
  'voltage-divider': [
    'voltage divider rule', 'output voltage', 'potential divider',
    'resistor voltage divider'
  ],
  'current-divider': [
    'current divider rule', 'parallel current',
    'current through resistor'
  ],
  conductance: [
    'electrical conductance', 'siemens', 'reciprocal resistance'
  ],
  'capacitive-reactance': [
    'capacitive reactance', 'capacitor reactance', 'xc',
    'ac capacitor resistance'
  ],
  'inductive-reactance': [
    'inductive reactance', 'inductor reactance', 'xl',
    'ac inductor resistance'
  ],
  'frequency-period': [
    'frequency', 'period', 'cycles per second', 'hertz',
    'time period', 'frequency from time'
  ],
  'cap-series': [
    'series capacitance', 'capacitors in series',
    'equivalent capacitance series'
  ],
  'cap-parallel': [
    'parallel capacitance', 'capacitors in parallel',
    'equivalent capacitance parallel'
  ],
  charge: [
    'electric charge', 'charge calculation', 'coulombs', 'q=it'
  ],
  'capacitor-energy': [
    'capacitor energy', 'energy stored in capacitor',
    'stored electrical energy'
  ],
  'inductor-energy': [
    'inductor energy', 'magnetic energy', 'energy stored in inductor'
  ],
  'rl-impedance': [
    'rl circuit', 'series rl circuit', 'impedance',
    'resistor inductor impedance'
  ],
  wavelength: [
    'electromagnetic wavelength', 'wave length',
    'light wavelength', 'frequency wavelength'
  ],
  concrete: [
    'concrete volume', 'concrete quantity', 'concrete measurement',
    'cement volume', 'concrete calculation'
  ],
  'brick-area': [
    'wall area', 'wall surface area', 'wall measurement',
    'wall area calculation'
  ],
  'tank-volume': [
    'tank capacity', 'water tank volume', 'rectangular tank capacity'
  ],
  'surface-load': [
    'surface load', 'load intensity', 'distributed load',
    'load per square metre'
  ],
  'roof-pitch': [
    'roof pitch', 'roof angle', 'roof slope', 'roof inclination'
  ],
  'earthwork-volume': [
    'earthwork', 'excavation volume', 'soil excavation',
    'digging volume', 'excavation calculation'
  ],
  'plaster-volume': [
    'plaster volume', 'wall plaster', 'plastering material',
    'plaster thickness'
  ],
  force: [
    'newtons', 'force calculation', 'mass acceleration', 'f=ma'
  ],
  pressure: [
    'pressure calculation', 'mechanical pressure', 'force per area',
    'pascal', 'pa', 'p=f/a'
  ],
  work: [
    'mechanical work', 'work done', 'energy transferred', 'w=fd'
  ],
  density: [
    'mass density', 'material density', 'density calculation',
    'mass per volume'
  ],
  velocity: [
    'average velocity', 'speed calculation', 'displacement over time'
  ],
  torque: [
    'moment of force', 'turning force', 'rotational force',
    'torque calculation'
  ],
  acceleration: [
    'acceleration', 'rate of change of velocity',
    'change in velocity', 'a=(v-u)/t'
  ],
  displacement: [
    'displacement', 'distance under acceleration',
    'motion equation', 's=ut+half at squared'
  ],
  'kinetic-energy': [
    'kinetic energy', 'moving object energy', 'energy of motion',
    'ke', 'half mv squared'
  ],
  'potential-energy': [
    'potential energy', 'gravitational energy',
    'gravitational potential energy', 'mgh'
  ],
  momentum: [
    'linear momentum', 'momentum calculation', 'mass times velocity'
  ],
  impulse: [
    'impulse', 'change in momentum', 'force times time'
  ],
  'centripetal-force': [
    'centripetal force', 'circular motion force',
    'inward force', 'mv squared over r'
  ],
  'angular-velocity': [
    'angular velocity', 'rpm to rad per second',
    'rotational speed', 'radians per second'
  ],
  'angular-acceleration': [
    'angular acceleration', 'rotational acceleration'
  ],
  'spring-force': [
    'spring force', 'hookes law', 'restoring force',
    'spring constant'
  ],
  'friction-force': [
    'friction', 'frictional force', 'coefficient of friction',
    'normal reaction'
  ],
  efficiency: [
    'mechanical efficiency', 'machine efficiency',
    'percentage efficiency', 'output input ratio'
  ],
  circle: [
    'circle area', 'circle circumference', 'area of a circle',
    'perimeter of circle'
  ],
  rectangle: [
    'rectangle area', 'rectangle perimeter', 'area of rectangle'
  ],
  square: [
    'square area', 'square perimeter', 'area of square'
  ],
  cylinder: [
    'cylinder volume', 'volume of a cylinder'
  ],
  triangle: [
    'triangle area', 'area of triangle'
  ],
  sphere: [
    'sphere volume', 'sphere surface area', 'surface area of sphere'
  ],
  cone: [
    'cone volume', 'volume of a cone'
  ],
  'trapezoid-area': [
    'trapezoid area', 'trapezium area', 'area of trapezoid',
    'area of trapezium'
  ],
  'parallelogram-area': [
    'parallelogram area', 'area of parallelogram'
  ],
  'triangular-prism': [
    'triangular prism', 'prism volume',
    'triangular prism volume'
  ],
  'square-pyramid': [
    'square pyramid', 'pyramid volume',
    'square based pyramid volume'
  ]
};

function normalizeSearch(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[²]/g, '2')
    .replace(/[³]/g, '3')
    .replace(/[µμ]/g, 'u')
    .replace(/[=]/g, ' ')
    .replace(/[^a-z0-9./\s-]/g, ' ')
    .replace(/[-_/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreSearchResult(item, query) {
  const normalizedQuery = normalizeSearch(query);
  const queryWords = normalizedQuery.split(' ').filter(Boolean);

  if (!normalizedQuery) {
    return 0;
  }

  const aliases = searchAliases[item.id] || [];

  const searchableFields = [
    item.name,
    item.description,
    item.category,
    item.id,
    ...aliases
  ].map(normalizeSearch);

  const searchableText = searchableFields.join(' ');

  let score = 0;

  if (searchableFields[0] === normalizedQuery) {
    score += 120;
  }

  if (searchableFields.some((field) => field === normalizedQuery)) {
    score += 100;
  }

  if (searchableText.includes(normalizedQuery)) {
    score += 45;
  }

  queryWords.forEach((word) => {
    if (word.length < 2) {
      return;
    }

    if (searchableFields[0].includes(word)) {
      score += 12;
    } else if (searchableFields.some((field) => field.includes(word))) {
      score += 8;
    }
  });

  const matchedWords = queryWords.filter((word) =>
    searchableText.includes(word)
  );

  if (queryWords.length > 0) {
    score += (matchedWords.length / queryWords.length) * 20;
  }

  return score;
}

function convertBaseNumber(input, fromBase, toBase) {
  const value = input.trim().replace(/\s+/g, '').toUpperCase();

  if (!value) {
    throw new Error('Enter a number to convert.');
  }

  const base = Number(fromBase);
  const targetBase = Number(toBase);

  if (
    ![2, 8, 10, 16].includes(base) ||
    ![2, 8, 10, 16].includes(targetBase)
  ) {
    throw new Error('Select a supported number base.');
  }

  let sign = 1n;
  let digits = value;

  if (digits.startsWith('-')) {
    sign = -1n;
    digits = digits.slice(1);
  } else if (digits.startsWith('+')) {
    digits = digits.slice(1);
  }

  if (!digits) {
    throw new Error('Enter a valid number.');
  }

  const characters = '0123456789ABCDEF';
  let result = 0n;

  for (const character of digits) {
    const digit = characters.indexOf(character);

    if (digit < 0 || digit >= base) {
      throw new Error(`"${character}" is not valid in base ${base}.`);
    }

    result = result * BigInt(base) + BigInt(digit);
  }

  result *= sign;

  return result.toString(targetBase).toUpperCase();
}

export default function EngineeringCalculator() {
  const [category, setCategory] = useState('Electrical');
  const [toolId, setToolId] = useState('ohm');

  const [searchQuery, setSearchQuery] = useState('');
  const [values, setValues] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const [unitCategory, setUnitCategory] = useState('Length');
  const [unitAmount, setUnitAmount] = useState('1');
  const [unitFrom, setUnitFrom] = useState('m');
  const [unitTo, setUnitTo] = useState('km');
  const [unitResult, setUnitResult] = useState(null);
  const [unitError, setUnitError] = useState('');

  const [numberInput, setNumberInput] = useState('1010');
  const [numberFrom, setNumberFrom] = useState('2');
  const [numberTo, setNumberTo] = useState('10');
  const [numberResult, setNumberResult] = useState('');
  const [numberError, setNumberError] = useState('');

  const tool = useMemo(() => {
    if (category === 'Number Systems') {
      return null;
    }

    const modules = engineeringModules[category] || [];

    return modules.find((item) => item.id === toolId) || modules[0] || null;
  }, [category, toolId]);

  const allTools = useMemo(() => {
    return Object.entries(engineeringModules).flatMap(
      ([moduleCategory, tools]) =>
        tools.map((item) => ({
          ...item,
          category: moduleCategory
        }))
    );
  }, []);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim();

    if (!query) {
      return [];
    }

    return allTools
      .map((item) => ({
        ...item,
        score: scoreSearchResult(item, query)
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        return a.name.localeCompare(b.name);
      })
      .slice(0, 15);
  }, [searchQuery, allTools]);

  const groups = unitGroups[unitCategory] || {};

  const units = unitCategory === 'Temperature'
    ? ['°C', '°F', 'K']
    : Object.keys(groups);

  const changeCategory = (nextCategory) => {
    setCategory(nextCategory);

    if (nextCategory !== 'Number Systems') {
      const firstTool = engineeringModules[nextCategory]?.[0];
      setToolId(firstTool?.id || '');
    }

    setValues({});
    setResult(null);
    setError('');
    setNumberResult('');
    setNumberError('');
  };

  const selectTool = (selectedTool) => {
    setCategory(selectedTool.category);
    setToolId(selectedTool.id);
    setValues({});
    setResult(null);
    setError('');
    setSearchQuery('');
  };

  const calculate = () => {
    if (category === 'Number Systems') {
      try {
        const converted = convertBaseNumber(
          numberInput,
          numberFrom,
          numberTo
        );

        setNumberResult(converted);
        setNumberError('');
      } catch (calculationError) {
        setNumberResult('');
        setNumberError(
          calculationError.message || 'Unable to convert this number.'
        );
      }

      return;
    }

    if (!tool) {
      setError('Select a calculation first.');
      return;
    }

    try {
      // Each calculation validates its own required and optional inputs.
      // This is important for calculations such as Ohm's law.
      const calculation = tool.calculate(values);

      if (
        !Array.isArray(calculation) ||
        calculation.length !== 3
      ) {
        throw new Error('This calculation returned an unexpected result.');
      }

      const [label, value, unit] = calculation;

      if (!Number.isFinite(value)) {
        throw new Error(
          'The calculation did not produce a valid result.'
        );
      }

      setResult({ label, value, unit });
      setError('');
    } catch (calculationError) {
      setResult(null);
      setError(
        calculationError.message || 'Unable to calculate.'
      );
    }
  };

  const changeUnitCategory = (nextCategory) => {
    const nextUnits = nextCategory === 'Temperature'
      ? ['°C', '°F', 'K']
      : Object.keys(unitGroups[nextCategory] || {});

    setUnitCategory(nextCategory);
    setUnitFrom(nextUnits[0] || '');
    setUnitTo(nextUnits[1] || nextUnits[0] || '');
    setUnitResult(null);
    setUnitError('');
  };

  const doUnitConvert = () => {
    try {
      const converted = convertUnit(
        unitCategory,
        unitAmount,
        unitFrom,
        unitTo
      );

      setUnitResult(converted);
      setUnitError('');
    } catch (conversionError) {
      setUnitResult(null);
      setUnitError(
        conversionError.message || 'Unable to convert units.'
      );
    }
  };

  const swapUnits = () => {
    setUnitFrom(unitTo);
    setUnitTo(unitFrom);
    setUnitResult(null);
    setUnitError('');
  };

  const resetCalculation = () => {
    setValues({});
    setResult(null);
    setError('');
  };

  const resetNumberConverter = () => {
    setNumberInput('');
    setNumberResult('');
    setNumberError('');
  };

  return (
    <div>
      <SectionHeading
        eyebrow="TECHNICAL TOOLS"
        title="Engineering calculator"
        description="Search engineering calculations, explore formulas and solve technical problems."
      />

      <section className="panel engineering-search">
        <div className="engineering-search-heading">
          <div>
            <div className="eyebrow">ENGINEERING SEARCH</div>
            <h3>What do you want to calculate?</h3>
            <p>
              Search by calculation name, formula, abbreviation or
              engineering concept.
            </p>
          </div>

          <Search size={23} />
        </div>

        <div className="engineering-search-input">
          <Search size={19} />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Try voltage, V=IR, pressure, force..."
            aria-label="Search engineering calculations"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <RotateCcw size={15} />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="engineering-search-results">
            <div className="engineering-search-results-heading">
              <strong>Matching calculations</strong>
              <span>{searchResults.length} found</span>
            </div>

            {searchResults.length > 0 ? (
              <div className="tool-choice-grid">
                {searchResults.map((item) => (
                  <button
                    type="button"
                    key={`${item.category}-${item.id}`}
                    className="choice-card"
                    onClick={() => selectTool(item)}
                  >
                    <span className="eyebrow">{item.category}</span>
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="inline-feedback">
                No matching calculation was found in the current
                offline catalogue. Try another keyword or a related
                engineering term.
              </p>
            )}
          </div>
        )}
      </section>

      <div className="engineering-tabs">
        {categories.map((name) => (
          <button
            type="button"
            key={name}
            className={category === name ? 'active' : ''}
            onClick={() => changeCategory(name)}
          >
            {name === 'Electrical' ? (
              <Zap size={16} />
            ) : (
              <Calculator size={16} />
            )}

            {name}
          </button>
        ))}
      </div>

      <div className="engineering-grid">
        <section className="panel engineering-panel">
          {category === 'Number Systems' ? (
            <>
              <div className="panel-head">
                <div>
                  <div className="eyebrow">NUMBER SYSTEMS</div>
                  <h3>Number base converter</h3>
                  <p>
                    Convert numbers between binary, decimal, octal
                    and hexadecimal.
                  </p>
                </div>
              </div>

              <label className="field-label">
                Number

                <input
                  value={numberInput}
                  onChange={(event) => {
                    setNumberInput(event.target.value);
                    setNumberResult('');
                    setNumberError('');
                  }}
                  placeholder="Enter number"
                />
              </label>

              <div className="unit-select-row number-base-row">
                <label className="field-label">
                  From base

                  <select
                    value={numberFrom}
                    onChange={(event) => {
                      setNumberFrom(event.target.value);
                      setNumberResult('');
                      setNumberError('');
                    }}
                  >
                    {baseOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <ArrowLeftRight size={16} />

                <label className="field-label">
                  To base

                  <select
                    value={numberTo}
                    onChange={(event) => {
                      setNumberTo(event.target.value);
                      setNumberResult('');
                      setNumberError('');
                    }}
                  >
                    {baseOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="button-primary"
                  onClick={calculate}
                >
                  <Calculator size={16} />
                  Convert number
                </button>

                <button
                  type="button"
                  className="button-secondary"
                  onClick={resetNumberConverter}
                >
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>

              {numberError && (
                <div className="inline-feedback">{numberError}</div>
              )}

              {numberResult && (
                <div className="result-panel">
                  <div className="eyebrow">CONVERSION RESULT</div>
                  <strong>{numberResult}</strong>
                  <small>
                    Base {numberFrom} converted to base {numberTo}.
                  </small>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="panel-head">
                <div>
                  <div className="eyebrow">
                    {category.toUpperCase()} MODULE
                  </div>
                  <h3>Available calculations</h3>
                  <p>Select a calculation or search for one above.</p>
                </div>
              </div>

              <div className="tool-choice-grid">
                {(engineeringModules[category] || []).map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`choice-card ${
                      toolId === item.id ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setToolId(item.id);
                      resetCalculation();
                    }}
                  >
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </button>
                ))}
              </div>

              <div className="form-divider" />

              {tool && (
                <>
                  <div className="calc-form-heading">
                    <div>
                      <h3>{tool.name}</h3>
                      <p>{tool.description}</p>
                    </div>

                    <span className="formula-chip">FORMULA TOOL</span>
                  </div>

                  <div className="input-grid">
                    {tool.fields.map((field) => {
                      const isOptional = optionalFields.includes(field.key);

                      return (
                        <label className="field-label" key={field.key}>
                          {field.label}

                          {isOptional && (
                            <small className="optional-field-note">
                              Optional
                            </small>
                          )}

                          <input
                            type="number"
                            step="any"
                            value={values[field.key] ?? ''}
                            onChange={(event) => {
                              setValues((oldValues) => ({
                                ...oldValues,
                                [field.key]: event.target.value
                              }));

                              setResult(null);
                              setError('');
                            }}
                            placeholder={
                              isOptional ? 'Leave blank if not needed' : 'Enter value'
                            }
                          />
                        </label>
                      );
                    })}
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="button-primary"
                      onClick={calculate}
                    >
                      <Calculator size={16} />
                      Calculate
                    </button>

                    <button
                      type="button"
                      className="button-secondary"
                      onClick={resetCalculation}
                    >
                      <RotateCcw size={15} />
                      Reset
                    </button>
                  </div>

                  {error && (
                    <div className="inline-feedback">{error}</div>
                  )}

                  {result && (
                    <div className="result-panel">
                      <div className="eyebrow">CALCULATION RESULT</div>
                      <span>{result.label}</span>

                      <strong>
                        {numberFormat(result.value, 10)} {result.unit}
                      </strong>

                      <small>
                        Calculated using the selected formula. Check units
                        and assumptions before practical application.
                      </small>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>

        <aside className="panel unit-panel">
          <div className="panel-head">
            <div>
              <div className="eyebrow">QUICK CONVERSION</div>
              <h3>Unit converter</h3>
              <p>Convert common engineering measurements.</p>
            </div>

            <div className="unit-symbol">
              <ArrowLeftRight size={19} />
            </div>
          </div>

          <label className="field-label">
            Measurement category

            <select
              value={unitCategory}
              onChange={(event) => changeUnitCategory(event.target.value)}
            >
              {[...Object.keys(unitGroups), 'Temperature'].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="field-label">
            Amount

            <input
              type="number"
              step="any"
              value={unitAmount}
              onChange={(event) => {
                setUnitAmount(event.target.value);
                setUnitResult(null);
                setUnitError('');
              }}
            />
          </label>

          <div className="unit-select-row">
            <label className="field-label">
              From

              <select
                value={unitFrom}
                onChange={(event) => {
                  setUnitFrom(event.target.value);
                  setUnitResult(null);
                  setUnitError('');
                }}
              >
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="swap-small"
              onClick={swapUnits}
              aria-label="Swap units"
            >
              <ArrowLeftRight size={16} />
            </button>

            <label className="field-label">
              To

              <select
                value={unitTo}
                onChange={(event) => {
                  setUnitTo(event.target.value);
                  setUnitResult(null);
                  setUnitError('');
                }}
              >
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="button"
            className="button-primary full-button"
            onClick={doUnitConvert}
          >
            Convert units
            <ArrowLeftRight size={15} />
          </button>

          {unitError && (
            <div className="inline-feedback">{unitError}</div>
          )}

          {unitResult !== null && (
            <div className="unit-result">
              <span>Converted value</span>
              <strong>
                {numberFormat(unitResult, 10)} <small>{unitTo}</small>
              </strong>
            </div>
          )}

          <div className="unit-tip">
            Temperature conversions use dedicated formulas. Other units
            use standard SI conversion factors.
          </div>
        </aside>
      </div>

      <div className="disclaimer-panel engineering-disclaimer">
        <Zap size={18} />

        <div>
          <strong>Engineering note</strong>
          <p>
            These tools provide simplified calculations for learning and
            preliminary estimation. Always verify formulas, units,
            tolerances and applicable standards before using results in
            real-world engineering work.
          </p>
        </div>
      </div>
    </div>
  );
}
