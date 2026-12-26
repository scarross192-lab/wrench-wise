export interface RepairGuide {
  id: string;
  title: string;
  system: string;
  partKeyword: string;
  symptoms: string[];
  possibleCauses: string[];
  safetyWarning: string;
  beginnerSummary: string;
  proDiagnostics: string;
  specsAndTools: string[];
  steps: {
    title: string;
    beginnerText: string;
    proText: string;
  }[];
}

export const REPAIR_GUIDES: RepairGuide[] = [
  {
    id: 'no-start-clicking',
    title: 'Car Won’t Start (Clicking Sound)',
    system: 'Starting & Charging',
    partKeyword: 'Battery',
    symptoms: ['Rapid clicking when turning key', 'Dim dashboard lights', 'Slow crank'],
    possibleCauses: ['Weak or dead 12V battery', 'Corroded battery terminals', 'Failing starter motor or solenoid', 'Bad alternator'],
    safetyWarning: 'Wear eye protection and gloves. Always disconnect the NEGATIVE (-) black battery cable first to prevent electrical sparks.',
    beginnerSummary: 'Nine times out of ten, rapid clicking means your battery does not have enough power to spin the engine. Cleaning the battery posts or jump-starting usually gets you moving.',
    proDiagnostics: 'Perform open-circuit voltage test (target 12.6V static) and loaded cranking voltage drop test (<0.5V across positive and ground circuits). Verify starter relay trigger signal (12V at S-terminal).',
    specsAndTools: ['10mm wrench / socket', 'Wire battery terminal brush', 'Digital multimeter', 'Terminal torque: 5–7 Nm (44–62 in-lbs)'],
    steps: [
      {
        title: '1. Check Battery Voltage',
        beginnerText: 'Turn on your headlights. If they look very dim or yellow, your battery is likely drained.',
        proText: 'Measure resting battery voltage across posts with a multimeter: 12.6V = 100%, 12.2V = 50%, <12.0V = discharged.',
      },
      {
        title: '2. Inspect & Clean Terminals',
        beginnerText: 'Look for white or bluish crusty buildup on the battery clamps. Loosen the black cable first, clean with a wire brush, and reconnect.',
        proText: 'Disconnect negative terminal first, clean lead posts and clamps to bare metal, apply dielectric grease, and torque clamps to spec.',
      },
      {
        title: '3. Jump-Start & Test Charging',
        beginnerText: 'Jump-start the car using jumper cables or a jump pack. If it dies again right after disconnecting, your alternator may be bad.',
        proText: 'With engine idling after jump, verify charging output at battery terminals reads 13.8V–14.4V under load.',
      },
    ],
  },
  {
    id: 'squealing-brakes',
    title: 'Squealing or Grinding When Braking',
    system: 'Brakes',
    partKeyword: 'Brake Pads & Rotors',
    symptoms: ['High-pitched squeal on brake pedal press', 'Metal-on-metal grinding', 'Longer stopping distance'],
    possibleCauses: ['Worn brake pad wear indicators', 'Pads worn completely down to backing plate', 'Glazed brake rotors', 'Stuck caliper slide pins'],
    safetyWarning: 'NEVER work under a car supported only by a jack. Always secure the vehicle on rated jack stands on flat ground and chock the rear wheels.',
    beginnerSummary: 'Brake pads have a tiny metal tab built in that squeals on purpose to warn you they are getting thin. If it turns into a harsh grinding sound, replace pads and rotors immediately.',
    proDiagnostics: 'Measure minimum pad friction thickness (replace at <=3mm) and rotor thickness with a micrometer against minimum discard spec stamped on rotor hat. Check caliper piston retraction and slide pin lubrication.',
    specsAndTools: ['Lug wrench & torque wrench', 'C-clamp or caliper piston tool', '14mm & 17mm sockets', 'High-temp silicone brake grease'],
    steps: [
      {
        title: '1. Safely Lift & Remove Wheel',
        beginnerText: 'Loosen lug nuts slightly while the tire is on the ground, jack up the corner, place a jack stand underneath, and remove the wheel.',
        proText: 'Break lug torque on ground, lift at OEM pinch weld/frame point, support on jack stands, and remove wheel assembly.',
      },
      {
        title: '2. Remove Old Pads & Compress Piston',
        beginnerText: 'Unbolt the brake caliper, slide out the worn pads, and use a C-clamp with an old pad to gently push the caliper piston back in.',
        proText: 'Remove caliper guide pin bolts, inspect boots, clean bracket abutment clips, and retract piston slowly while monitoring master cylinder reservoir level.',
      },
      {
        title: '3. Install New Pads & Torque',
        beginnerText: 'Clip in the new pads, bolt the caliper back on, put the wheel on, and pump the brake pedal 3–4 times BEFORE driving.',
        proText: 'Lubricate slide pins and pad ears, torque caliper bolts (typically 25–35 ft-lbs) and lug nuts in star pattern to OEM spec, then burnish pads.',
      },
    ],
  },
  {
    id: 'check-engine-rough-idle',
    title: 'Check Engine Light & Rough Idle',
    system: 'Engine & Ignition',
    partKeyword: 'Spark Plugs',
    symptoms: ['Solid or flashing Check Engine Light', 'Engine shaking at red lights', 'Poor gas mileage or hesitation'],
    possibleCauses: ['Worn spark plugs or failing ignition coil', 'Loose gas cap (EVAP leak)', 'Dirty Mass Air Flow (MAF) sensor', 'Vacuum hose leak'],
    safetyWarning: 'If the Check Engine Light is FLASHING, pull over safely and turn off the engine—raw fuel can overheat and damage your catalytic converter.',
    beginnerSummary: 'A shaky engine usually means one cylinder is misfiring—often caused by old spark plugs or a bad ignition coil. Start by checking that your gas cap clicks tight, then scan the computer code.',
    proDiagnostics: 'Retrieve OBD-II DTCs (P0300–P0308 misfire codes, P0171/P0174 lean trims). Inspect short-term/long-term fuel trims and swap suspected ignition coil to confirm if misfire follows coil.',
    specsAndTools: ['OBD-II code scanner', '5/8" or 14mm magnetic spark plug socket', 'Torque wrench', 'Plug torque: ~15–20 ft-lbs (check OEM)'],
    steps: [
      {
        title: '1. Check Gas Cap & Scan OBD-II Code',
        beginnerText: 'Tighten your gas cap until it clicks. Plug a basic OBD-II scanner under your steering wheel (or get a free scan at an auto parts store) to read the exact code.',
        proText: 'Pull stored and pending DTCs plus freeze-frame data. Check fuel trim PIDs at idle vs. 2,500 RPM to isolate vacuum leaks from fuel/ignition faults.',
      },
      {
        title: '2. Inspect Ignition Coils & Spark Plugs',
        beginnerText: 'Unplug and lift out the ignition coil on top of the engine, unscrew the spark plug carefully, and check if the tip is blackened or worn down.',
        proText: 'Inspect coil boots for carbon tracking, check spark plug electrode gap and porcelain condition, and verify coil primary/secondary resistance.',
      },
      {
        title: '3. Install New Plugs & Clear Code',
        beginnerText: 'Thread new spark plugs in by hand first so you do not strip the threads, tighten snug with a wrench, reconnect the coil, and clear the code.',
        proText: 'Hand-thread plugs, torque to OEM specification (do not over-torque crush washers), reassemble coils, and clear DTCs to verify monitor readiness.',
      },
    ],
  },
  {
    id: 'engine-overheating',
    title: 'Engine Overheating / Temperature Gauge High',
    system: 'Cooling System',
    partKeyword: 'Thermostat',
    symptoms: ['Temp needle climbing toward H / Red', 'Steam from under hood', 'Sweet smell of antifreeze'],
    possibleCauses: ['Low coolant level or external leak', 'Stuck-closed thermostat', 'Cooling fan not turning on', 'Failing water pump'],
    safetyWarning: 'DANGER: NEVER open a hot radiator or coolant reservoir cap! Pressurized boiling coolant will erupt and cause severe burns. Wait at least 45 minutes until completely cool.',
    beginnerSummary: 'If your temperature gauge climbs into the red, turn ON your cabin heater to max heat (it pulls heat away from the engine) and pull over safely to let the car cool completely.',
    proDiagnostics: 'Verify radiator fan operation with A/C on and at coolant temp threshold (~205–220°F). Pressure-test cooling system (15–18 psi) for leaks and compare upper/lower radiator hose temps with IR thermometer.',
    specsAndTools: ['50/50 OEM-compatible coolant', 'Cooling system pressure tester', 'Infrared thermometer', 'Funnel & drain pan'],
    steps: [
      {
        title: '1. Pull Over & Cool Down Safely',
        beginnerText: 'Turn off the A/C, crank the heater to full hot, pull over safely, and shut off the engine. Wait until the upper radiator hose feels cool to the touch.',
        proText: 'Shut down engine immediately before cylinder head warpage occurs. Allow system pressure to drop to 0 psi before inspecting.',
      },
      {
        title: '2. Check Coolant Level & Fans',
        beginnerText: 'Once cool, check the plastic coolant overflow tank. If it is empty, look underneath the car for puddles and top off with the right 50/50 coolant.',
        proText: 'Inspect reservoir and radiator core level, check for weeping at water pump weep hole, and test cooling fan relay/motor circuit.',
      },
      {
        title: '3. Test Thermostat Flow',
        beginnerText: 'Start the cool engine and let it warm up for 10 minutes. Both thick rubber hoses going to the radiator should eventually feel warm—if one stays ice cold, the thermostat is stuck.',
        proText: 'Monitor ECT sensor data while warming up; verify thermostat opens at rated temp (typically 180°F–195°F) with rapid temperature rise in upper radiator hose.',
      },
    ],
  },
];
