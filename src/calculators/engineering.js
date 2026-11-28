
function getNumber(values, key, label, options = {}) {
  const rawValue = values[key];

  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === '') {
    throw new Error(`${label} is required.`);
  }

  const number = Number(rawValue);

  if (!Number.isFinite(number)) {
    throw new Error(`${label} must be a valid number.`);
  }

  if (options.positive && number <= 0) {
    throw new Error(`${label} must be greater than zero.`);
  }

  if (options.nonNegative && number < 0) {
    throw new Error(`${label} cannot be negative.`);
  }

  return number;
}

function getOptionalPositiveNumbers(values, keys) {
  return keys
    .filter((key) => {
      const value = values[key];
      return value !== undefined && value !== null && String(value).trim() !== '';
    })
    .map((key) => {
      const value = Number(values[key]);

      if (!Number.isFinite(value) || value <= 0) {
        throw new Error(`${key.toUpperCase()} must be a positive number.`);
      }

      return value;
    });
}

function createResult(label, value, unit) {
  if (!Number.isFinite(value)) {
    throw new Error('The calculation produced an invalid result. Check your input values.');
  }

  return [label, value, unit];
}

export const engineeringModules = {
  Electrical: [
    {
      id: 'ohm',
      name: "Ohm's law",
      description: 'Calculate voltage, current or resistance.',
      fields: [
        { key: 'voltage', label: 'Voltage (V)' },
        { key: 'current', label: 'Current (A)' },
        { key: 'resistance', label: 'Resistance (Ω)' }
      ],
      calculate: (values) => {
        const voltage = values.voltage === '' || values.voltage == null
          ? null
          : getNumber(values, 'voltage', 'Voltage');

        const current = values.current === '' || values.current == null
          ? null
          : getNumber(values, 'current', 'Current');

        const resistance = values.resistance === '' || values.resistance == null
          ? null
          : getNumber(values, 'resistance', 'Resistance', { positive: true });

        const suppliedValues = [voltage, current, resistance]
          .filter((value) => value !== null);

        if (suppliedValues.length !== 2) {
          throw new Error('Enter exactly two values to calculate the third.');
        }

        if (voltage === null) {
          return createResult('Voltage', current * resistance, 'V');
        }

        if (current === null) {
          return createResult('Current', voltage / resistance, 'A');
        }

        if (current === 0) {
          throw new Error('Current cannot be zero when calculating resistance.');
        }

        return createResult('Resistance', voltage / current, 'Ω');
      }
    },
    {
      id: 'power',
      name: 'Electrical power',
      description: 'Calculate electrical power from voltage and current.',
      fields: [
        { key: 'voltage', label: 'Voltage (V)' },
        { key: 'current', label: 'Current (A)' }
      ],
      calculate: (values) => {
        const voltage = getNumber(values, 'voltage', 'Voltage');
        const current = getNumber(values, 'current', 'Current');

        return createResult('Power', voltage * current, 'W');
      }
    },
    {
      id: 'energy',
      name: 'Electrical energy',
      description: 'Energy equals power multiplied by time.',
      fields: [
        { key: 'power', label: 'Power (W)' },
        { key: 'time', label: 'Time (hours)' }
      ],
      calculate: (values) => {
        const power = getNumber(values, 'power', 'Power', { nonNegative: true });
        const time = getNumber(values, 'time', 'Time', { nonNegative: true });

        return createResult('Energy', power * time, 'Wh');
      }
    },
    {
      id: 'series',
      name: 'Series resistance',
      description: 'Calculate total resistance in a series circuit.',
      fields: [
        { key: 'r1', label: 'Resistor 1 (Ω)' },
        { key: 'r2', label: 'Resistor 2 (Ω)' },
        { key: 'r3', label: 'Resistor 3 (Ω)' }
      ],
      calculate: (values) => {
        const resistances = getOptionalPositiveNumbers(values, ['r1', 'r2', 'r3']);

        if (resistances.length < 2) {
          throw new Error('Enter at least two positive resistance values.');
        }

        const total = resistances.reduce((sum, resistance) => sum + resistance, 0);

        return createResult('Total resistance', total, 'Ω');
      }
    },
    {
      id: 'parallel',
      name: 'Parallel resistance',
      description: 'Calculate equivalent resistance of parallel resistors.',
      fields: [
        { key: 'r1', label: 'Resistor 1 (Ω)' },
        { key: 'r2', label: 'Resistor 2 (Ω)' },
        { key: 'r3', label: 'Resistor 3 (Ω)' }
      ],
      calculate: (values) => {
        const resistances = getOptionalPositiveNumbers(values, ['r1', 'r2', 'r3']);

        if (resistances.length < 2) {
          throw new Error('Enter at least two positive resistance values.');
        }

        const reciprocalSum = resistances.reduce(
          (sum, resistance) => sum + 1 / resistance,
          0
        );

        return createResult('Equivalent resistance', 1 / reciprocalSum, 'Ω');
      }
    },
    {
      id: 'voltage-divider',
      name: 'Voltage divider',
      description: 'Calculate output voltage across a resistor in a series voltage divider.',
      fields: [
        { key: 'voltage', label: 'Input voltage (V)' },
        { key: 'r1', label: 'Resistor 1 (Ω)' },
        { key: 'r2', label: 'Resistor 2 (Ω)' }
      ],
      calculate: (values) => {
        const voltage = getNumber(values, 'voltage', 'Input voltage');
        const r1 = getNumber(values, 'r1', 'Resistor 1', { positive: true });
        const r2 = getNumber(values, 'r2', 'Resistor 2', { positive: true });

        return createResult('Output voltage', voltage * r2 / (r1 + r2), 'V');
      }
    },
    {
      id: 'current-divider',
      name: 'Current divider',
      description: 'Calculate current through one resistor in a two-resistor parallel circuit.',
      fields: [
        { key: 'current', label: 'Total current (A)' },
        { key: 'r1', label: 'Target resistor (Ω)' },
        { key: 'r2', label: 'Other resistor (Ω)' }
      ],
      calculate: (values) => {
        const current = getNumber(values, 'current', 'Total current');
        const r1 = getNumber(values, 'r1', 'Target resistor', { positive: true });
        const r2 = getNumber(values, 'r2', 'Other resistor', { positive: true });

        return createResult('Current through resistor 1', current * r2 / (r1 + r2), 'A');
      }
    },
    {
      id: 'conductance',
      name: 'Electrical conductance',
      description: 'Calculate conductance from electrical resistance.',
      fields: [
        { key: 'resistance', label: 'Resistance (Ω)' }
      ],
      calculate: (values) => {
        const resistance = getNumber(values, 'resistance', 'Resistance', { positive: true });

        return createResult('Conductance', 1 / resistance, 'S');
      }
    },
    {
      id: 'capacitive-reactance',
      name: 'Capacitive reactance',
      description: 'Calculate opposition to alternating current caused by a capacitor.',
      fields: [
        { key: 'frequency', label: 'Frequency (Hz)' },
        { key: 'capacitance', label: 'Capacitance (F)' }
      ],
      calculate: (values) => {
        const frequency = getNumber(values, 'frequency', 'Frequency', { positive: true });
        const capacitance = getNumber(values, 'capacitance', 'Capacitance', { positive: true });

        return createResult('Capacitive reactance', 1 / (2 * Math.PI * frequency * capacitance), 'Ω');
      }
    },
    {
      id: 'inductive-reactance',
      name: 'Inductive reactance',
      description: 'Calculate opposition to alternating current caused by an inductor.',
      fields: [
        { key: 'frequency', label: 'Frequency (Hz)' },
        { key: 'inductance', label: 'Inductance (H)' }
      ],
      calculate: (values) => {
        const frequency = getNumber(values, 'frequency', 'Frequency', { positive: true });
        const inductance = getNumber(values, 'inductance', 'Inductance', { positive: true });

        return createResult('Inductive reactance', 2 * Math.PI * frequency * inductance, 'Ω');
      }
    },
    {
      id: 'frequency-period',
      name: 'Frequency from period',
      description: 'Calculate frequency from the time taken for one complete cycle.',
      fields: [
        { key: 'time', label: 'Period (seconds)' }
      ],
      calculate: (values) => {
        const time = getNumber(values, 'time', 'Period', { positive: true });

        return createResult('Frequency', 1 / time, 'Hz');
      }
    }
  ],

  Electronics: [
    {
      id: 'cap-series',
      name: 'Series capacitance',
      description: 'Calculate equivalent capacitance for capacitors connected in series.',
      fields: [
        { key: 'c1', label: 'Capacitor 1 (µF)' },
        { key: 'c2', label: 'Capacitor 2 (µF)' },
        { key: 'c3', label: 'Capacitor 3 (µF, optional)' }
      ],
      calculate: (values) => {
        const capacitors = getOptionalPositiveNumbers(values, ['c1', 'c2', 'c3']);

        if (capacitors.length < 2) {
          throw new Error('Enter at least two positive capacitance values.');
        }

        const reciprocalSum = capacitors.reduce(
          (sum, capacitance) => sum + 1 / capacitance,
          0
        );

        return createResult('Equivalent capacitance', 1 / reciprocalSum, 'µF');
      }
    },
    {
      id: 'cap-parallel',
      name: 'Parallel capacitance',
      description: 'Calculate equivalent capacitance for capacitors connected in parallel.',
      fields: [
        { key: 'c1', label: 'Capacitor 1 (µF)' },
        { key: 'c2', label: 'Capacitor 2 (µF)' },
        { key: 'c3', label: 'Capacitor 3 (µF, optional)' }
      ],
      calculate: (values) => {
        const capacitors = getOptionalPositiveNumbers(values, ['c1', 'c2', 'c3']);

        if (capacitors.length < 2) {
          throw new Error('Enter at least two positive capacitance values.');
        }

        const total = capacitors.reduce((sum, capacitance) => sum + capacitance, 0);

        return createResult('Equivalent capacitance', total, 'µF');
      }
    },
    {
      id: 'charge',
      name: 'Electric charge',
      description: 'Calculate electric charge from current and time.',
      fields: [
        { key: 'current', label: 'Current (A)' },
        { key: 'time', label: 'Time (seconds)' }
      ],
      calculate: (values) => {
        const current = getNumber(values, 'current', 'Current');
        const time = getNumber(values, 'time', 'Time', { nonNegative: true });

        return createResult('Electric charge', current * time, 'C');
      }
    },
    {
      id: 'capacitor-energy',
      name: 'Capacitor stored energy',
      description: 'Calculate energy stored in a charged capacitor.',
      fields: [
        { key: 'capacitance', label: 'Capacitance (F)' },
        { key: 'voltage', label: 'Voltage (V)' }
      ],
      calculate: (values) => {
        const capacitance = getNumber(values, 'capacitance', 'Capacitance', { positive: true });
        const voltage = getNumber(values, 'voltage', 'Voltage');

        return createResult('Stored energy', 0.5 * capacitance * voltage ** 2, 'J');
      }
    },
    {
      id: 'inductor-energy',
      name: 'Inductor stored energy',
      description: 'Calculate energy stored in a magnetic field of an inductor.',
      fields: [
        { key: 'inductance', label: 'Inductance (H)' },
        { key: 'current', label: 'Current (A)' }
      ],
      calculate: (values) => {
        const inductance = getNumber(values, 'inductance', 'Inductance', { positive: true });
        const current = getNumber(values, 'current', 'Current');

        return createResult('Stored energy', 0.5 * inductance * current ** 2, 'J');
      }
    },
    {
      id: 'rl-impedance',
      name: 'Series RL impedance',
      description: 'Calculate impedance of a resistor and inductor connected in series in an AC circuit.',
      fields: [
        { key: 'resistance', label: 'Resistance (Ω)' },
        { key: 'inductance', label: 'Inductance (H)' },
        { key: 'frequency', label: 'Frequency (Hz)' }
      ],
      calculate: (values) => {
        const resistance = getNumber(values, 'resistance', 'Resistance', { nonNegative: true });
        const inductance = getNumber(values, 'inductance', 'Inductance', { positive: true });
        const frequency = getNumber(values, 'frequency', 'Frequency', { positive: true });
        const reactance = 2 * Math.PI * frequency * inductance;

        return createResult('Series RL impedance', Math.sqrt(resistance ** 2 + reactance ** 2), 'Ω');
      }
    },
    {
      id: 'wavelength',
      name: 'Electromagnetic wavelength',
      description: 'Calculate wavelength from frequency using the speed of light in a vacuum.',
      fields: [
        { key: 'frequency', label: 'Frequency (Hz)' }
      ],
      calculate: (values) => {
        const frequency = getNumber(values, 'frequency', 'Frequency', { positive: true });
        const speedOfLight = 299792458;

        return createResult('Wavelength', speedOfLight / frequency, 'm');
      }
    }
  ],

  Civil: [
    {
      id: 'concrete',
      name: 'Concrete volume',
      description: 'Calculate the volume of a rectangular concrete pour.',
      fields: [
        { key: 'length', label: 'Length (m)' },
        { key: 'width', label: 'Width (m)' },
        { key: 'thickness', label: 'Thickness (m)' }
      ],
      calculate: (values) => {
        const length = getNumber(values, 'length', 'Length', { positive: true });
        const width = getNumber(values, 'width', 'Width', { positive: true });
        const thickness = getNumber(values, 'thickness', 'Thickness', { positive: true });

        return createResult('Concrete volume', length * width * thickness, 'm³');
      }
    },
    {
      id: 'brick-area',
      name: 'Wall surface area',
      description: 'Calculate gross wall area before openings are deducted.',
      fields: [
        { key: 'length', label: 'Wall length (m)' },
        { key: 'height', label: 'Wall height (m)' }
      ],
      calculate: (values) => {
        const length = getNumber(values, 'length', 'Wall length', { positive: true });
        const height = getNumber(values, 'height', 'Wall height', { positive: true });

        return createResult('Wall area', length * height, 'm²');
      }
    },
    {
      id: 'tank-volume',
      name: 'Rectangular tank volume',
      description: 'Calculate the internal volume of a rectangular tank.',
      fields: [
        { key: 'length', label: 'Length (m)' },
        { key: 'width', label: 'Width (m)' },
        { key: 'height', label: 'Height (m)' }
      ],
      calculate: (values) => {
        const length = getNumber(values, 'length', 'Length', { positive: true });
        const width = getNumber(values, 'width', 'Width', { positive: true });
        const height = getNumber(values, 'height', 'Height', { positive: true });

        return createResult('Tank volume', length * width * height, 'm³');
      }
    },
    {
      id: 'surface-load',
      name: 'Surface load intensity',
      description: 'Calculate load distributed over a surface area.',
      fields: [
        { key: 'load', label: 'Total load (kN)' },
        { key: 'area', label: 'Area (m²)' }
      ],
      calculate: (values) => {
        const load = getNumber(values, 'load', 'Total load', { nonNegative: true });
        const area = getNumber(values, 'area', 'Area', { positive: true });

        return createResult('Load intensity', load / area, 'kN/m²');
      }
    },
    {
      id: 'roof-pitch',
      name: 'Roof pitch angle',
      description: 'Calculate roof angle from vertical rise and horizontal run.',
      fields: [
        { key: 'rise', label: 'Vertical rise (m)' },
        { key: 'run', label: 'Horizontal run (m)' }
      ],
      calculate: (values) => {
        const rise = getNumber(values, 'rise', 'Rise', { nonNegative: true });
        const run = getNumber(values, 'run', 'Run', { positive: true });

        return createResult('Roof pitch angle', Math.atan(rise / run) * 180 / Math.PI, '°');
      }
    },
    {
      id: 'earthwork-volume',
      name: 'Earthwork excavation volume',
      description: 'Estimate excavation volume for a rectangular excavation.',
      fields: [
        { key: 'length', label: 'Length (m)' },
        { key: 'width', label: 'Width (m)' },
        { key: 'depth', label: 'Depth (m)' }
      ],
      calculate: (values) => {
        const length = getNumber(values, 'length', 'Length', { positive: true });
        const width = getNumber(values, 'width', 'Width', { positive: true });
        const depth = getNumber(values, 'depth', 'Depth', { positive: true });

        return createResult('Excavation volume', length * width * depth, 'm³');
      }
    },
    {
      id: 'plaster-volume',
      name: 'Wall plaster volume',
      description: 'Calculate plaster material volume for a wall surface.',
      fields: [
        { key: 'area', label: 'Wall area (m²)' },
        { key: 'thickness', label: 'Plaster thickness (m)' }
      ],
      calculate: (values) => {
        const area = getNumber(values, 'area', 'Wall area', { positive: true });
        const thickness = getNumber(values, 'thickness', 'Plaster thickness', { positive: true });

        return createResult('Plaster volume', area * thickness, 'm³');
      }
    }
  ],

  Mechanical: [
    {
      id: 'force',
      name: 'Force',
      description: "Calculate force using Newton's second law.",
      fields: [
        { key: 'mass', label: 'Mass (kg)' },
        { key: 'acceleration', label: 'Acceleration (m/s²)' }
      ],
      calculate: (values) => {
        const mass = getNumber(values, 'mass', 'Mass', { nonNegative: true });
        const acceleration = getNumber(values, 'acceleration', 'Acceleration');

        return createResult('Force', mass * acceleration, 'N');
      }
    },
    {
      id: 'pressure',
      name: 'Pressure',
      description: 'Calculate pressure from force and area.',
      fields: [
        { key: 'force', label: 'Force (N)' },
        { key: 'area', label: 'Area (m²)' }
      ],
      calculate: (values) => {
        const force = getNumber(values, 'force', 'Force');
        const area = getNumber(values, 'area', 'Area', { positive: true });

        return createResult('Pressure', force / area, 'Pa');
      }
    },
    {
      id: 'work',
      name: 'Mechanical work',
      description: 'Calculate work from force and displacement.',
      fields: [
        { key: 'force', label: 'Force (N)' },
        { key: 'distance', label: 'Distance (m)' }
      ],
      calculate: (values) => {
        const force = getNumber(values, 'force', 'Force');
        const distance = getNumber(values, 'distance', 'Distance');

        return createResult('Work', force * distance, 'J');
      }
    },
    {
      id: 'density',
      name: 'Density',
      description: 'Calculate density from mass and volume.',
      fields: [
        { key: 'mass', label: 'Mass (kg)' },
        { key: 'volume', label: 'Volume (m³)' }
      ],
      calculate: (values) => {
        const mass = getNumber(values, 'mass', 'Mass', { nonNegative: true });
        const volume = getNumber(values, 'volume', 'Volume', { positive: true });

        return createResult('Density', mass / volume, 'kg/m³');
      }
    },
    {
      id: 'velocity',
      name: 'Average velocity',
      description: 'Calculate average velocity from displacement and time.',
      fields: [
        { key: 'distance', label: 'Displacement (m)' },
        { key: 'time', label: 'Time (s)' }
      ],
      calculate: (values) => {
        const distance = getNumber(values, 'distance', 'Displacement');
        const time = getNumber(values, 'time', 'Time', { positive: true });

        return createResult('Velocity', distance / time, 'm/s');
      }
    },
    {
      id: 'torque',
      name: 'Torque',
      description: 'Calculate torque from force and perpendicular lever arm distance.',
      fields: [
        { key: 'force', label: 'Force (N)' },
        { key: 'distance', label: 'Lever arm (m)' }
      ],
      calculate: (values) => {
        const force = getNumber(values, 'force', 'Force');
        const distance = getNumber(values, 'distance', 'Lever arm');

        return createResult('Torque', force * distance, 'N·m');
      }
    },
    {
      id: 'acceleration',
      name: 'Acceleration',
      description: 'Calculate acceleration from initial velocity, final velocity and time.',
      fields: [
        { key: 'initialVelocity', label: 'Initial velocity (m/s)' },
        { key: 'finalVelocity', label: 'Final velocity (m/s)' },
        { key: 'time', label: 'Time (s)' }
      ],
      calculate: (values) => {
        const initialVelocity = getNumber(values, 'initialVelocity', 'Initial velocity');
        const finalVelocity = getNumber(values, 'finalVelocity', 'Final velocity');
        const time = getNumber(values, 'time', 'Time', { positive: true });

        return createResult('Acceleration', (finalVelocity - initialVelocity) / time, 'm/s²');
      }
    },
    {
      id: 'displacement',
      name: 'Displacement under constant acceleration',
      description: 'Calculate displacement using initial velocity and constant acceleration.',
      fields: [
        { key: 'initialVelocity', label: 'Initial velocity (m/s)' },
        { key: 'acceleration', label: 'Acceleration (m/s²)' },
        { key: 'time', label: 'Time (s)' }
      ],
      calculate: (values) => {
        const initialVelocity = getNumber(values, 'initialVelocity', 'Initial velocity');
        const acceleration = getNumber(values, 'acceleration', 'Acceleration');
        const time = getNumber(values, 'time', 'Time', { nonNegative: true });

        return createResult(
          'Displacement',
          initialVelocity * time + 0.5 * acceleration * time ** 2,
          'm'
        );
      }
    },
    {
      id: 'kinetic-energy',
      name: 'Kinetic energy',
      description: 'Calculate energy possessed by a moving object.',
      fields: [
        { key: 'mass', label: 'Mass (kg)' },
        { key: 'velocity', label: 'Velocity (m/s)' }
      ],
      calculate: (values) => {
        const mass = getNumber(values, 'mass', 'Mass', { nonNegative: true });
        const velocity = getNumber(values, 'velocity', 'Velocity');

        return createResult('Kinetic energy', 0.5 * mass * velocity ** 2, 'J');
      }
    },
    {
      id: 'potential-energy',
      name: 'Gravitational potential energy',
      description: 'Calculate gravitational potential energy above a reference level.',
      fields: [
        { key: 'mass', label: 'Mass (kg)' },
        { key: 'height', label: 'Height (m)' }
      ],
      calculate: (values) => {
        const mass = getNumber(values, 'mass', 'Mass', { nonNegative: true });
        const height = getNumber(values, 'height', 'Height');

        return createResult('Potential energy', mass * 9.80665 * height, 'J');
      }
    },
    {
      id: 'momentum',
      name: 'Linear momentum',
      description: 'Calculate momentum from mass and velocity.',
      fields: [
        { key: 'mass', label: 'Mass (kg)' },
        { key: 'velocity', label: 'Velocity (m/s)' }
      ],
      calculate: (values) => {
        const mass = getNumber(values, 'mass', 'Mass', { nonNegative: true });
        const velocity = getNumber(values, 'velocity', 'Velocity');

        return createResult('Momentum', mass * velocity, 'kg·m/s');
      }
    },
    {
      id: 'impulse',
      name: 'Impulse',
      description: 'Calculate impulse from constant force and time.',
      fields: [
        { key: 'force', label: 'Force (N)' },
        { key: 'time', label: 'Time (s)' }
      ],
      calculate: (values) => {
        const force = getNumber(values, 'force', 'Force');
        const time = getNumber(values, 'time', 'Time', { nonNegative: true });

        return createResult('Impulse', force * time, 'N·s');
      }
    },
    {
      id: 'centripetal-force',
      name: 'Centripetal force',
      description: 'Calculate the inward force acting on an object moving in a circular path.',
      fields: [
        { key: 'mass', label: 'Mass (kg)' },
        { key: 'velocity', label: 'Velocity (m/s)' },
        { key: 'radius', label: 'Radius (m)' }
      ],
      calculate: (values) => {
        const mass = getNumber(values, 'mass', 'Mass', { nonNegative: true });
        const velocity = getNumber(values, 'velocity', 'Velocity');
        const radius = getNumber(values, 'radius', 'Radius', { positive: true });

        return createResult('Centripetal force', mass * velocity ** 2 / radius, 'N');
      }
    },
    {
      id: 'angular-velocity',
      name: 'Angular velocity from RPM',
      description: 'Convert rotational speed in revolutions per minute to radians per second.',
      fields: [
        { key: 'rpm', label: 'Rotational speed (RPM)' }
      ],
      calculate: (values) => {
        const rpm = getNumber(values, 'rpm', 'Rotational speed');

        return createResult('Angular velocity', rpm * 2 * Math.PI / 60, 'rad/s');
      }
    },
    {
      id: 'angular-acceleration',
      name: 'Angular acceleration',
      description: 'Calculate angular acceleration from change in angular velocity over time.',
      fields: [
        { key: 'initialVelocity', label: 'Initial angular velocity (rad/s)' },
        { key: 'finalVelocity', label: 'Final angular velocity (rad/s)' },
        { key: 'time', label: 'Time (s)' }
      ],
      calculate: (values) => {
        const initialVelocity = getNumber(values, 'initialVelocity', 'Initial angular velocity');
        const finalVelocity = getNumber(values, 'finalVelocity', 'Final angular velocity');
        const time = getNumber(values, 'time', 'Time', { positive: true });

        return createResult(
          'Angular acceleration',
          (finalVelocity - initialVelocity) / time,
          'rad/s²'
        );
      }
    },
    {
      id: 'spring-force',
      name: 'Spring force',
      description: "Calculate the restoring force of a spring using Hooke's law.",
      fields: [
        { key: 'springConstant', label: 'Spring constant (N/m)' },
        { key: 'displacement', label: 'Displacement (m)' }
      ],
      calculate: (values) => {
        const springConstant = getNumber(values, 'springConstant', 'Spring constant', { positive: true });
        const displacement = getNumber(values, 'displacement', 'Displacement');

        return createResult('Spring force', -springConstant * displacement, 'N');
      }
    },
    {
      id: 'friction-force',
      name: 'Frictional force',
      description: 'Calculate friction force using coefficient of friction and normal force.',
      fields: [
        { key: 'coefficient', label: 'Coefficient of friction' },
        { key: 'normalForce', label: 'Normal force (N)' }
      ],
      calculate: (values) => {
        const coefficient = getNumber(values, 'coefficient', 'Coefficient of friction', { nonNegative: true });
        const normalForce = getNumber(values, 'normalForce', 'Normal force', { nonNegative: true });

        return createResult('Frictional force', coefficient * normalForce, 'N');
      }
    },
    {
      id: 'efficiency',
      name: 'Mechanical efficiency',
      description: 'Calculate the percentage efficiency of a machine.',
      fields: [
        { key: 'output', label: 'Useful output energy (J)' },
        { key: 'input', label: 'Input energy (J)' }
      ],
      calculate: (values) => {
        const output = getNumber(values, 'output', 'Output energy', { nonNegative: true });
        const input = getNumber(values, 'input', 'Input energy', { positive: true });

        if (output > input) {
          throw new Error('Useful output energy cannot exceed input energy for this efficiency calculation.');
        }

        return createResult('Efficiency', output / input * 100, '%');
      }
    }
  ],

  Geometry: [
    {
      id: 'circle',
      name: 'Circle',
      description: 'Calculate area and circumference from radius.',
      fields: [
        { key: 'radius', label: 'Radius (m)' }
      ],
      calculate: (values) => {
        const radius = getNumber(values, 'radius', 'Radius', { positive: true });
        const area = Math.PI * radius ** 2;
        const circumference = 2 * Math.PI * radius;

        return createResult(
          `Area: ${area.toFixed(6)} m² · Circumference: ${circumference.toFixed(6)} m`,
          area,
          'm²'
        );
      }
    },
    {
      id: 'rectangle',
      name: 'Rectangle',
      description: 'Calculate area and perimeter from length and width.',
      fields: [
        { key: 'length', label: 'Length (m)' },
        { key: 'width', label: 'Width (m)' }
      ],
      calculate: (values) => {
        const length = getNumber(values, 'length', 'Length', { positive: true });
        const width = getNumber(values, 'width', 'Width', { positive: true });
        const area = length * width;
        const perimeter = 2 * (length + width);

        return createResult(
          `Area: ${area.toFixed(6)} m² · Perimeter: ${perimeter.toFixed(6)} m`,
          area,
          'm²'
        );
      }
    },
    {
      id: 'square',
      name: 'Square',
      description: 'Calculate area and perimeter from side length.',
      fields: [
        { key: 'side', label: 'Side length (m)' }
      ],
      calculate: (values) => {
        const side = getNumber(values, 'side', 'Side length', { positive: true });
        const area = side ** 2;
        const perimeter = 4 * side;

        return createResult(
          `Area: ${area.toFixed(6)} m² · Perimeter: ${perimeter.toFixed(6)} m`,
          area,
          'm²'
        );
      }
    },
    {
      id: 'cylinder',
      name: 'Cylinder volume',
      description: 'Calculate cylinder volume from radius and height.',
      fields: [
        { key: 'radius', label: 'Radius (m)' },
        { key: 'height', label: 'Height (m)' }
      ],
      calculate: (values) => {
        const radius = getNumber(values, 'radius', 'Radius', { positive: true });
        const height = getNumber(values, 'height', 'Height', { positive: true });

        return createResult('Volume', Math.PI * radius ** 2 * height, 'm³');
      }
    },
    {
      id: 'triangle',
      name: 'Triangle area',
      description: 'Calculate area from base and perpendicular height.',
      fields: [
        { key: 'base', label: 'Base (m)' },
        { key: 'height', label: 'Perpendicular height (m)' }
      ],
      calculate: (values) => {
        const base = getNumber(values, 'base', 'Base', { positive: true });
        const height = getNumber(values, 'height', 'Height', { positive: true });

        return createResult('Area', 0.5 * base * height, 'm²');
      }
    },
    {
      id: 'sphere',
      name: 'Sphere',
      description: 'Calculate volume and surface area from radius.',
      fields: [
        { key: 'radius', label: 'Radius (m)' }
      ],
      calculate: (values) => {
        const radius = getNumber(values, 'radius', 'Radius', { positive: true });
        const volume = (4 / 3) * Math.PI * radius ** 3;
        const surfaceArea = 4 * Math.PI * radius ** 2;

        return createResult(
          `Volume: ${volume.toFixed(6)} m³ · Surface area: ${surfaceArea.toFixed(6)} m²`,
          volume,
          'm³'
        );
      }
    },
    {
      id: 'cone',
      name: 'Cone volume',
      description: 'Calculate cone volume from radius and perpendicular height.',
      fields: [
        { key: 'radius', label: 'Radius (m)' },
        { key: 'height', label: 'Perpendicular height (m)' }
      ],
      calculate: (values) => {
        const radius = getNumber(values, 'radius', 'Radius', { positive: true });
        const height = getNumber(values, 'height', 'Height', { positive: true });

        return createResult('Volume', (Math.PI * radius ** 2 * height) / 3, 'm³');
      }
    },
    {
      id: 'trapezoid-area',
      name: 'Trapezoid area',
      description: 'Calculate area using the two parallel sides and perpendicular height.',
      fields: [
        { key: 'a', label: 'Parallel side A (m)' },
        { key: 'b', label: 'Parallel side B (m)' },
        { key: 'height', label: 'Perpendicular height (m)' }
      ],
      calculate: (values) => {
        const a = getNumber(values, 'a', 'Parallel side A', { nonNegative: true });
        const b = getNumber(values, 'b', 'Parallel side B', { nonNegative: true });
        const height = getNumber(values, 'height', 'Height', { positive: true });

        return createResult('Trapezoid area', 0.5 * (a + b) * height, 'm²');
      }
    },
    {
      id: 'parallelogram-area',
      name: 'Parallelogram area',
      description: 'Calculate area using base and perpendicular height.',
      fields: [
        { key: 'base', label: 'Base (m)' },
        { key: 'height', label: 'Perpendicular height (m)' }
      ],
      calculate: (values) => {
        const base = getNumber(values, 'base', 'Base', { positive: true });
        const height = getNumber(values, 'height', 'Height', { positive: true });

        return createResult('Parallelogram area', base * height, 'm²');
      }
    },
    {
      id: 'triangular-prism',
      name: 'Triangular prism volume',
      description: 'Calculate volume of a prism with a triangular cross-section.',
      fields: [
        { key: 'base', label: 'Triangle base (m)' },
        { key: 'height', label: 'Triangle height (m)' },
        { key: 'length', label: 'Prism length (m)' }
      ],
      calculate: (values) => {
        const base = getNumber(values, 'base', 'Triangle base', { positive: true });
        const height = getNumber(values, 'height', 'Triangle height', { positive: true });
        const length = getNumber(values, 'length', 'Prism length', { positive: true });

        return createResult('Prism volume', 0.5 * base * height * length, 'm³');
      }
    },
    {
      id: 'square-pyramid',
      name: 'Square pyramid volume',
      description: 'Calculate the volume of a square-based pyramid.',
      fields: [
        { key: 'side', label: 'Base side length (m)' },
        { key: 'height', label: 'Perpendicular height (m)' }
      ],
      calculate: (values) => {
        const side = getNumber(values, 'side', 'Base side length', { positive: true });
        const height = getNumber(values, 'height', 'Height', { positive: true });

        return createResult('Pyramid volume', side ** 2 * height / 3, 'm³');
      }
    }
  ]
};

export const unitGroups = {
  Length: {
    m: 1,
    km: 1000,
    cm: 0.01,
    mm: 0.001,
    mi: 1609.344,
    ft: 0.3048,
    in: 0.0254
  },

  Mass: {
    kg: 1,
    g: 0.001,
    mg: 0.000001,
    lb: 0.45359237,
    tonne: 1000
  },

  Area: {
    'm²': 1,
    'km²': 1000000,
    'cm²': 0.0001,
    'ft²': 0.09290304,
    acre: 4046.8564224
  },

  Volume: {
    L: 1,
    mL: 0.001,
    m3: 1000,
    gal: 3.785411784
  },

  Speed: {
    'm/s': 1,
    'km/h': 0.277777778,
    mph: 0.44704
  },

  Pressure: {
    Pa: 1,
    kPa: 1000,
    bar: 100000,
    psi: 6894.757293
  },

  Energy: {
    J: 1,
    kJ: 1000,
    Wh: 3600,
    kWh: 3600000,
    cal: 4.184
  },

  Power: {
    W: 1,
    kW: 1000,
    hp: 745.699872
  }
};

export function convertUnit(category, amount, from, to) {
  const value = Number(amount);

  if (amount === '' || amount === null || amount === undefined || !Number.isFinite(value)) {
    throw new Error('Enter a valid number.');
  }

  if (category === 'Temperature') {
    const supportedUnits = ['°C', '°F', 'K'];

    if (!supportedUnits.includes(from) || !supportedUnits.includes(to)) {
      throw new Error('Unsupported temperature unit.');
    }

    let celsius;

    if (from === '°C') {
      celsius = value;
    } else if (from === '°F') {
      celsius = (value - 32) * 5 / 9;
    } else {
      celsius = value - 273.15;
    }

    if (celsius < -273.15) {
      throw new Error('Temperature cannot be below absolute zero.');
    }

    if (to === '°C') {
      return celsius;
    }

    if (to === '°F') {
      return celsius * 9 / 5 + 32;
    }

    return celsius + 273.15;
  }

  const group = unitGroups[category];

  if (
    !group ||
    !Object.prototype.hasOwnProperty.call(group, from) ||
    !Object.prototype.hasOwnProperty.call(group, to)
  ) {
    throw new Error('Unsupported unit selection.');
  }

  const result = value * group[from] / group[to];

  if (!Number.isFinite(result)) {
    throw new Error('The conversion produced an invalid result.');
  }

  return result;
}
