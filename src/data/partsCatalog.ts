export interface CarPartInfo {
  id: string;
  name: string;
  zone: 'Top of Engine' | 'Front Belts & Pulleys' | 'Battery & Starting' | 'Cooling System' | 'Brakes & Suspension';
  emoji: string;
  looksLike: string;
  whatItDoesBeginner: string;
  whatItDoesPro: string;
  failureSigns: string[];
}

export const UNDER_HOOD_ZONES = [
  'Top of Engine',
  'Front Belts & Pulleys',
  'Battery & Starting',
  'Cooling System',
  'Brakes & Suspension',
] as const;

export const PARTS_CATALOG: CarPartInfo[] = [
  {
    id: 'alternator',
    name: 'Alternator',
    zone: 'Front Belts & Pulleys',
    emoji: '⚡',
    looksLike: 'Silver metal cylinder with cooling vents, a pulley wheel on the front driven by a rubber belt, and thick wires bolted to the back.',
    whatItDoesBeginner: 'Acts like a mini power plant while your engine runs—it recharges your battery and powers your headlights, radio, and dashboard.',
    whatItDoesPro: 'Belt-driven 3-phase AC generator with internal rectifier bridge and voltage regulator maintaining 13.8V–14.4V charging output.',
    failureSigns: ['Battery warning light on dash', 'Headlights dimming or flickering', 'Car dies shortly after a jump-start'],
  },
  {
    id: 'serpentine-belt',
    name: 'Serpentine Belt',
    zone: 'Front Belts & Pulleys',
    emoji: '➰',
    looksLike: 'Long black grooved rubber belt snaking around multiple pulleys on the front or side of the engine.',
    whatItDoesBeginner: 'Transfers spinning power from your engine to run your alternator, power steering, water pump, and A/C.',
    whatItDoesPro: 'Multi-ribbed EPDM drive belt driven by crankshaft harmonic balancer; inspect ribs for cracking, glazing, or tensioner deflection.',
    failureSigns: ['Loud squealing noise on startup', 'Cracks or missing chunks on rubber ribs', 'Sudden loss of power steering & battery charge'],
  },
  {
    id: 'ignition-coil',
    name: 'Ignition Coil & Spark Plug',
    zone: 'Top of Engine',
    emoji: '🔥',
    looksLike: 'Black plastic boot/pack bolted straight into the top of the engine valve cover with a small wiring plug clipped into it.',
    whatItDoesBeginner: 'Creates the high-voltage electrical spark that ignites the fuel inside each engine cylinder to make the car move.',
    whatItDoesPro: 'Coil-on-plug (COP) step-up transformer converting 12V primary pulses into 25,000V–45,000V secondary spark discharge.',
    failureSigns: ['Engine shaking/misfiring at idle', 'Flashing or solid Check Engine Light', 'Sluggish acceleration'],
  },
  {
    id: 'maf-sensor',
    name: 'Mass Air Flow (MAF) Sensor',
    zone: 'Top of Engine',
    emoji: '🌬️',
    looksLike: 'Small black plastic sensor plugged into the thick black air intake tube right next to the air filter box.',
    whatItDoesBeginner: 'Measures how much air is entering your engine so the car computer knows the exact right amount of gas to spray.',
    whatItDoesPro: 'Hot-wire or vane airflow meter reporting intake air mass (g/s) to ECM for primary fuel injector pulse-width calculation.',
    failureSigns: ['Rough idle or stalling after startup', 'Poor fuel economy', 'Check Engine Light (codes P0101 / P0171)'],
  },
  {
    id: 'starter-motor',
    name: 'Starter Motor',
    zone: 'Battery & Starting',
    emoji: '🔑',
    looksLike: 'Heavy metal cylinder with a smaller cylinder (solenoid) piggybacked on top, mounted low where the engine meets the transmission.',
    whatItDoesBeginner: 'Uses battery power to physically crank/spin the engine over when you turn the key or push Start.',
    whatItDoesPro: 'High-torque DC electric motor with Bendix drive pinion engaging flywheel/flexplate ring gear via solenoid relay.',
    failureSigns: ['Single loud click with no crank when battery is full', 'Grinding noise while starting', 'Intermittent no-crank when engine is hot'],
  },
  {
    id: 'radiator-thermostat',
    name: 'Radiator & Thermostat Housing',
    zone: 'Cooling System',
    emoji: '🌡️',
    looksLike: 'Large metal finned panel at the very front bumper with two thick black rubber hoses connected to the engine.',
    whatItDoesBeginner: 'Cools down hot engine coolant using outside air so your engine does not overheat and melt internal parts.',
    whatItDoesPro: 'Cross-flow aluminum heat exchanger paired with wax-pellet thermostat valve regulating coolant flow at 180°F–195°F.',
    failureSigns: ['Temperature gauge climbing into the red', 'Green, orange, or pink puddles under front bumper', 'Steam coming from hood'],
  },
  {
    id: 'brake-caliper-pads',
    name: 'Brake Caliper, Pads & Rotor',
    zone: 'Brakes & Suspension',
    emoji: '🛑',
    looksLike: 'Round metal disc behind your wheel spokes with a heavy metal clamp (caliper) hugging the edge of the disc.',
    whatItDoesBeginner: 'Squeezes the spinning metal disc attached to your wheel using friction pads to slow and stop your car safely.',
    whatItDoesPro: 'Hydraulic floating/fixed caliper clamping friction pads against ventilated cast-iron rotor; inspect pad thickness and rotor runout.',
    failureSigns: ['High-pitched squealing or grinding when braking', 'Steering wheel shaking while stopping', 'Soft or spongy brake pedal'],
  },
];
