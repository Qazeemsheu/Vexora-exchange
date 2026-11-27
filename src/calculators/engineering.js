export const engineeringModules = {
  Electrical: [
    { id: 'ohm', name: "Ohm's law", description: 'Calculate voltage, current or resistance.', fields: [{ key: 'voltage', label: 'Voltage (V)' }, { key: 'current', label: 'Current (A)' }, { key: 'resistance', label: 'Resistance (Ω)' }], calculate: (v) => { const n = Object.values(v).filter((x) => x !== '' && Number.isFinite(Number(x))); if (n.length !== 2) throw Error('Enter exactly two values to calculate the third.'); const [V, I, R] = ['voltage', 'current', 'resistance'].map((k) => v[k] == null || v[k] === '' ? null : Number(v[k])); if (V === null) return ['Voltage', I * R, 'V']; if (I === null) { if (R === 0) throw Error('Resistance cannot be zero.'); return ['Current', V / R, 'A']; } if (R === null) { if (I === 0) throw Error('Current cannot be zero.'); return ['Resistance', V / I, 'Ω']; } return ['Check', V, 'V']; } },
    { id: 'power', name: 'Electrical power', description: 'Power from voltage and current.', fields: [{ key: 'voltage', label: 'Voltage (V)' }, { key: 'current', label: 'Current (A)' }], calculate: (v) => ['Power', Number(v.voltage) * Number(v.current), 'W'] },
    { id: 'energy', name: 'Electrical energy', description: 'Energy equals power multiplied by time.', fields: [{ key: 'power', label: 'Power (W)' }, { key: 'time', label: 'Time (hours)' }], calculate: (v) => ['Energy', Number(v.power) * Number(v.time), 'Wh'] },
    { id: 'series', name: 'Series resistance', description: 'Total resistance in a series circuit.', fields: [{ key: 'r1', label: 'Resistor 1 (Ω)' }, { key: 'r2', label: 'Resistor 2 (Ω)' }, { key: 'r3', label: 'Resistor 3 (Ω)' }], calculate: (v) => ['Total resistance', ['r1','r2','r3'].reduce((s,k)=>s+(Number(v[k])||0),0), 'Ω'] },
    { id: 'parallel', name: 'Parallel resistance', description: 'Equivalent resistance of parallel resistors.', fields: [{ key: 'r1', label: 'Resistor 1 (Ω)' }, { key: 'r2', label: 'Resistor 2 (Ω)' }, { key: 'r3', label: 'Resistor 3 (Ω)' }], calculate: (v) => { const a=['r1','r2','r3'].map(k=>Number(v[k])).filter(n=>n>0); if(a.length<2) throw Error('Enter at least two positive resistances.'); return ['Equivalent resistance',1/a.reduce((s,n)=>s+1/n,0),'Ω']; } }
  ],
  Electronics: [
    { id: 'cap-series', name: 'Series capacitance', description: 'Equivalent capacitance for capacitors connected in series.', fields: [{ key: 'c1', label: 'Capacitor 1 (µF)' }, { key: 'c2', label: 'Capacitor 2 (µF)' }, { key: 'c3', label: 'Capacitor 3 (µF, optional)' }], calculate: (v) => { const a=['c1','c2','c3'].map(k=>Number(v[k])).filter(n=>n>0); if(a.length<2) throw Error('Enter at least two positive capacitance values.'); return ['Equivalent capacitance',1/a.reduce((s,n)=>s+1/n,0),'µF']; } },
    { id: 'cap-parallel', name: 'Parallel capacitance', description: 'Equivalent capacitance for capacitors connected in parallel.', fields: [{ key: 'c1', label: 'Capacitor 1 (µF)' }, { key: 'c2', label: 'Capacitor 2 (µF)' }, { key: 'c3', label: 'Capacitor 3 (µF, optional)' }], calculate: (v) => ['Equivalent capacitance',['c1','c2','c3'].reduce((s,k)=>s+(Number(v[k])||0),0),'µF'] },
    { id: 'charge', name: 'Electric charge', description: 'Charge equals current multiplied by time.', fields: [{ key: 'current', label: 'Current (A)' }, { key: 'time', label: 'Time (seconds)' }], calculate: (v) => ['Electric charge',Number(v.current)*Number(v.time),'C'] }
  ],
  Civil: [
    { id: 'concrete', name: 'Concrete volume', description: 'Estimate the volume of a rectangular concrete pour.', fields: [{ key: 'length', label: 'Length (m)' }, { key: 'width', label: 'Width (m)' }, { key: 'thickness', label: 'Thickness (m)' }], calculate: (v) => ['Concrete volume',Number(v.length)*Number(v.width)*Number(v.thickness),'m³'] },
    { id: 'brick-area', name: 'Wall surface area', description: 'Calculate gross wall area before openings are deducted.', fields: [{ key: 'length', label: 'Wall length (m)' }, { key: 'height', label: 'Wall height (m)' }], calculate: (v) => ['Wall area',Number(v.length)*Number(v.height),'m²'] },
    { id: 'tank-volume', name: 'Rectangular tank volume', description: 'Calculate internal volume of a rectangular tank.', fields: [{ key: 'length', label: 'Length (m)' }, { key: 'width', label: 'Width (m)' }, { key: 'height', label: 'Height (m)' }], calculate: (v) => ['Tank volume',Number(v.length)*Number(v.width)*Number(v.height),'m³'] }
  ],
  Mechanical: [
    { id: 'force', name: 'Force', description: 'Newton’s second law: force equals mass times acceleration.', fields: [{ key: 'mass', label: 'Mass (kg)' }, { key: 'acceleration', label: 'Acceleration (m/s²)' }], calculate: (v) => ['Force', Number(v.mass)*Number(v.acceleration), 'N'] },
    { id: 'pressure', name: 'Pressure', description: 'Pressure equals force divided by area.', fields: [{ key: 'force', label: 'Force (N)' }, { key: 'area', label: 'Area (m²)' }], calculate: (v) => { if(Number(v.area)===0) throw Error('Area must be greater than zero.'); return ['Pressure',Number(v.force)/Number(v.area),'Pa']; } },
    { id: 'work', name: 'Mechanical work', description: 'Work equals force multiplied by displacement.', fields: [{ key: 'force', label: 'Force (N)' }, { key: 'distance', label: 'Distance (m)' }], calculate: (v) => ['Work',Number(v.force)*Number(v.distance),'J'] },
    { id: 'density', name: 'Density', description: 'Density equals mass divided by volume.', fields: [{ key: 'mass', label: 'Mass (kg)' }, { key: 'volume', label: 'Volume (m³)' }], calculate: (v) => { if(Number(v.volume)===0) throw Error('Volume must be greater than zero.'); return ['Density',Number(v.mass)/Number(v.volume),'kg/m³']; } },
    { id: 'velocity', name: 'Average velocity', description: 'Velocity equals displacement divided by time.', fields: [{ key: 'distance', label: 'Displacement (m)' }, { key: 'time', label: 'Time (s)' }], calculate: (v) => { if(Number(v.time)===0) throw Error('Time must be greater than zero.'); return ['Velocity',Number(v.distance)/Number(v.time),'m/s']; } },
    { id: 'torque', name: 'Torque', description: 'Torque from force applied at a perpendicular distance.', fields: [{ key: 'force', label: 'Force (N)' }, { key: 'distance', label: 'Lever arm (m)' }], calculate: (v) => ['Torque',Number(v.force)*Number(v.distance),'N·m'] }
  ],
  Geometry: [
    { id: 'circle', name: 'Circle', description: 'Area and circumference from radius.', fields: [{ key: 'radius', label: 'Radius (m)' }], calculate: (v) => { const r=Number(v.radius); return [`Area: ${(Math.PI*r*r).toFixed(6)} m² · Circumference: ${(2*Math.PI*r).toFixed(6)} m`, Math.PI*r*r, 'm²']; } },
    { id: 'rectangle', name: 'Rectangle', description: 'Area and perimeter from length and width.', fields: [{ key: 'length', label: 'Length (m)' }, { key: 'width', label: 'Width (m)' }], calculate: (v) => [`Area: ${(Number(v.length)*Number(v.width)).toFixed(6)} m² · Perimeter: ${(2*(Number(v.length)+Number(v.width))).toFixed(6)} m`, Number(v.length)*Number(v.width), 'm²'] },
    { id: 'square', name: 'Square', description: 'Area and perimeter from side length.', fields: [{ key: 'side', label: 'Side length (m)' }], calculate: (v) => { const side=Number(v.side); return [`Area: ${(side*side).toFixed(6)} m² · Perimeter: ${(4*side).toFixed(6)} m`,side*side,'m²']; } },
    { id: 'cylinder', name: 'Cylinder volume', description: 'Volume from radius and height.', fields: [{ key: 'radius', label: 'Radius (m)' }, { key: 'height', label: 'Height (m)' }], calculate: (v) => ['Volume',Math.PI*Number(v.radius)**2*Number(v.height),'m³'] },
    { id: 'triangle', name: 'Triangle area', description: 'Area from base and perpendicular height.', fields: [{ key: 'base', label: 'Base (m)' }, { key: 'height', label: 'Height (m)' }], calculate: (v) => ['Area',0.5*Number(v.base)*Number(v.height),'m²'] },
    { id: 'sphere', name: 'Sphere', description: 'Volume and surface area from radius.', fields: [{ key: 'radius', label: 'Radius (m)' }], calculate: (v) => { const r=Number(v.radius); return [`Volume: ${(4/3*Math.PI*r**3).toFixed(6)} m³ · Surface area: ${(4*Math.PI*r*r).toFixed(6)} m²`,4/3*Math.PI*r**3,'m³']; } },
    { id: 'cone', name: 'Cone volume', description: 'Volume from radius and perpendicular height.', fields: [{ key: 'radius', label: 'Radius (m)' }, { key: 'height', label: 'Height (m)' }], calculate: (v) => ['Volume',Math.PI*Number(v.radius)**2*Number(v.height)/3,'m³'] }
  ]
};

export const unitGroups = {
  Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 },
  Mass: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, tonne: 1000 },
  Area: { 'm²': 1, 'km²': 1000000, 'cm²': 0.0001, 'ft²': 0.09290304, 'acre': 4046.8564224 },
  Volume: { L: 1, mL: 0.001, m3: 1000, gal: 3.785411784 },
  Speed: { 'm/s': 1, 'km/h': 0.277777778, mph: 0.44704 },
  Pressure: { Pa: 1, kPa: 1000, bar: 100000, psi: 6894.757 },
  Energy: { J: 1, kJ: 1000, Wh: 3600, kWh: 3600000, cal: 4.184 },
  Power: { W: 1, kW: 1000, hp: 745.7 }
};

export function convertUnit(category, amount, from, to) {
  const value = Number(amount);
  if (!Number.isFinite(value)) throw Error('Enter a valid number.');
  if (category === 'Temperature') {
    const c = from === '°C' ? value : from === '°F' ? (value-32)*5/9 : value-273.15;
    return to === '°C' ? c : to === '°F' ? c*9/5+32 : c+273.15;
  }
  const group = unitGroups[category];
  if (!group || !group[from] || !group[to]) throw Error('Unsupported unit selection.');
  return value * group[from] / group[to];
}
