import type { SyllabusModuleId, SyllabusModuleInfo } from '@/types/exam';

export const OFFICIAL_EXAM_SPEC = {
  commission: 'Kerala Public Service Commission (Kerala PSC)',
  postName: 'Motor Vehicle Inspector / Assistant Motor Vehicle Inspector (AMVI)',
  department: 'Motor Vehicles Department (Govt. of Kerala)',
  examMode: 'OMR / Objective Multiple Choice',
  totalQuestions: 100,
  totalMarks: 100,
  durationMinutes: 90,
  durationSeconds: 5400,
  marksPerCorrect: 1,
  negativeMarkFraction: '1/3',
  negativeMarkPerWrong: 1 / 3,
  medium: 'English',
  officialWebsite: 'https://www.keralapsc.gov.in',
  omrKeyPortal: 'https://www.keralapsc.gov.in/answerkey_omrexams',
  previousPapersPortal: 'https://www.keralapsc.gov.in/previous-question-papers',
  lastCheckedNote:
    'Exam pattern (100 Qs, 100 Marks, 90 Minutes, 1/3 negative marking, English medium, 10 units × 10 marks) aligned with Kerala PSC AMVI Question Booklet & Final Key.',
};

export const SYLLABUS_MODULES: Record<SyllabusModuleId, SyllabusModuleInfo> = {
  'fluid-mechanics': {
    id: 'fluid-mechanics',
    unitNo: 1,
    name: 'Fluid Mechanics & Hydraulic Machines',
    shortName: 'Fluid Mechanics',
    officialWeightage: '10 Marks (Unit 1)',
    color: '#FFB020',
    description:
      'Viscosity, Newtonian fluids, flash/fire point, Bernoulli & Venturimeter, notches, Chezy formula, pipe friction losses, centrifugal pumps & hydraulic turbines.',
    keyTopics: [
      'Viscosity vs Temperature & Newtonian Shear Law',
      'Venturimeter vs Orifice Meter & Hydraulic Radius',
      'Chezy Formula & Major/Minor Pipe Head Losses',
      'Centrifugal Pumps & Pelton/Francis/Kaplan Turbines',
    ],
    improvementFocus:
      'Drill fluid property definitions, flow classification (steady/uniform), Chezy units (m½/s), and turbine types.',
  },
  'thermal-engineering': {
    id: 'thermal-engineering',
    unitNo: 2,
    name: 'Thermal Engineering',
    shortName: 'Thermal Engineering',
    officialWeightage: '10 Marks (Unit 2)',
    color: '#FF6B4A',
    description:
      'Laws of thermodynamics, cycles (Carnot, isothermal/adiabatic compression), Kelvin-Celsius conversion, IC engine efficiency, Morse test & heat transfer modes.',
    keyTopics: [
      '0th/1st/2nd Laws & Clausius Statement (Refrigerator)',
      'Carnot Cycle & Isothermal Air Compression',
      'Brake Power, Indicated Power & Morse Test',
      'Thermal Conductivity & Natural/Forced Convection',
    ],
    improvementFocus:
      'Revise thermodynamics statements (Clausius vs Kelvin-Planck), Carnot processes, and heat transfer modes.',
  },
  'machine-elements-boilers': {
    id: 'machine-elements-boilers',
    unitNo: 3,
    name: 'Machine Elements, Materials & Boilers',
    shortName: 'Machine Elements',
    officialWeightage: '10 Marks (Unit 3)',
    color: '#F7E06B',
    description:
      'Hydrostatic/hydrodynamic & roller bearings, spur gear geometry (module, backlash, Lewis equation), bearing characteristic number, Watt governor & boiler mountings.',
    keyTopics: [
      'Hydrostatic vs Needle Roller Bearings',
      'Spur Gear Module (D/T), Backlash & Lewis Equation',
      'Bearing Characteristic Number (ZN/p) & Watt Governor (895/N²)',
      'Steel Properties & Boiler Fusible Plug',
    ],
    improvementFocus:
      'Memorize gear terminology (module, backlash), bearing selection (piston pin -> needle roller), and Watt governor height formula.',
  },
  'strength-of-materials': {
    id: 'strength-of-materials',
    unitNo: 4,
    name: 'Strength of Materials',
    shortName: 'Strength of Materials',
    officialWeightage: '10 Marks (Unit 4)',
    color: '#B18CFF',
    description:
      'Elastic constants (Young’s modulus, Poisson’s ratio), centroid & moment of inertia, bending moment diagrams (UDL), riveted/welded joints & spring stiffness.',
    keyTopics: [
      'Hooke’s Law & Poisson’s Ratio',
      'Centroid & Moment of Inertia of Triangle (bh³/36)',
      'Simply Supported UDL Max Bending Moment (wl²/8)',
      'Rivet Shear Value, Fillet Weld Strength & Spring Stiffness',
    ],
    improvementFocus:
      'Keep area/MOI formulas (bh³/12 vs bh³/36) and UDL vs point-load max bending moment formulas crisp.',
  },
  'engine-systems': {
    id: 'engine-systems',
    unitNo: 5,
    name: 'Engine Construction & Related Systems',
    shortName: 'Engine Systems',
    officialWeightage: '10 Marks (Unit 5)',
    color: '#2BD576',
    description:
      '2-stroke vs 4-stroke cycle, distributor & firing order, piston compression rings, carburettor venturi, turbocharger, thermostat cooling, dry sump lubrication & VVT.',
    keyTopics: [
      '2-Stroke Ports vs 4-Stroke Alternate Revolution Power',
      'Compression Ring Cross-Section & Wheel Track',
      'Carburettor Venturi, Turbocharger & Thermostat',
      'Dry Sump Lubrication & Variable Valve Timing (VVT)',
    ],
    improvementFocus:
      'Contrast 2-stroke/4-stroke cycles, lubrication types (wet vs dry sump), and engine acronyms (VVT, CRDI, DOHC).',
  },
  'chassis-brakes': {
    id: 'chassis-brakes',
    unitNo: 6,
    name: 'Chassis — Frame, Suspension, Steering & Brakes',
    shortName: 'Chassis & Brakes',
    officialWeightage: '10 Marks (Unit 6)',
    color: '#35C9DD',
    description:
      'Chassis cross-members, vertical bending, semi-elliptic leaf springs & shackles, recirculating ball steering, camber, master cylinder, parking brake & tyre aspect ratio.',
    keyTopics: [
      'Cross Members, Vertical Bending & Spring Shackle',
      'Semi-Elliptic Leaf Spring & Recirculating Ball Steering',
      'Camber Angle vs Caster & Tyre Aspect Ratio',
      'Master Cylinder Primary Piston & Rear Parking Brake',
    ],
    improvementFocus:
      'Review master cylinder internal parts (primary/secondary piston), steering gear linkages, and chassis loads.',
  },
  'transmission-electrical': {
    id: 'transmission-electrical',
    unitNo: 7,
    name: 'Transmission & Electrical Systems',
    shortName: 'Transmission & Electrical',
    officialWeightage: '10 Marks (Unit 7)',
    color: '#4FA8FF',
    description:
      'Clutch placement, cone clutch angle (<20°), constant-mesh gearbox, universal joint, steering geometry, magneto vs battery ignition, ply rating & wire wheels.',
    keyTopics: [
      'Clutch, Cone Clutch (<20°) & Constant-Mesh Gearbox',
      'Universal Joint for Inclined Shafts',
      'Magneto Poor Starting Spark & Battery Ignition Parts',
      'Tyre Ply Rating & Wire Wheels vs Tubeless Tyres',
    ],
    improvementFocus:
      'Compare gearbox types (sliding, constant-mesh, synchromesh) and magneto vs battery ignition trade-offs.',
  },
  'modern-tech-emissions': {
    id: 'modern-tech-emissions',
    unitNo: 8,
    name: 'Transport Management & Modern Automobile Technologies',
    shortName: 'Modern Tech & Emissions',
    officialWeightage: '10 Marks (Unit 8)',
    color: '#FF5DA2',
    description:
      'Conductor licence rules, exhaust emissions (NOx, PM, photochemical smog), Rhodium catalyst, MPFI/EFI/CRDI injection pressures, sensors & EV history.',
    keyTopics: [
      'Rhodium NOx Reduction & Photochemical Smog (NOx + HC)',
      'MPFI (Port & Throttle Body) & EFI Precision Control',
      'CRDI Rail Pressure (~1500 bar) & Engine Speed Sensor',
      'Electric Vehicle History (1832) & Conductor Licence Refusal',
    ],
    improvementFocus:
      'Pair catalytic converter metals accurately (Pt/Pd oxidize CO/HC; Rhodium reduces NOx) and revise CRDI/MPFI basics.',
  },
  'driving-regulations': {
    id: 'driving-regulations',
    unitNo: 9,
    name: 'Driving Regulations & Licensing',
    shortName: 'Driving Regulations',
    officialWeightage: '10 Marks (Unit 9)',
    color: '#A3E635',
    description:
      'MV Driving Regulations 2017 & MV Act Ch. II: breakdown warning triangle (50 m), emergency vehicle priority, left overtaking, fog lights, licence validity & renewal.',
    keyTopics: [
      '50 m Warning Triangle & Emergency Priority (Fire > Amb > Police)',
      'Left-Side Overtaking Exceptions & Fog Light + Dipped Beam',
      'Transport Learner Eligibility (1 yr LMV) & Hazardous DL (3 yrs)',
      'LMV Validity (Age 40), 1-Year Renewal Retest & Sec 10(2)',
    ],
    improvementFocus:
      'Memorize 2019 MV Act DL validity tiers (under 30 -> till 40; hazardous -> 3 yrs; renewal grace -> 1 yr) and Driving Regulations 2017 numbers.',
  },
  'mv-act-taxation': {
    id: 'mv-act-taxation',
    unitNo: 10,
    name: 'MV Act, Taxation & Job-Related Topics',
    shortName: 'MV Act & Taxation',
    officialWeightage: '10 Marks (Unit 10)',
    color: '#DCE5F0',
    description:
      'Transport vehicle definitions, Maxi Cab (>6–12 passengers), juvenile offence (Sec 199A), GVW classes, Kerala MV Taxation (lifetime tax, green tax, JRTO auction) & helmets.',
    keyTopics: [
      'Maxi Cab vs Motor Cab & GVW Medium Vehicle (7,500–12,000 kg)',
      'Juvenile Offence (Sec 199A) & Helmet Exemptions (Sec 129)',
      'Lifetime Tax Purchase Value Exclusions (Dealer Discount)',
      'JRTO Tax Seizure/Auction, Green Tax & Registration Cancellation',
    ],
    improvementFocus:
      'Focus on Kerala MV Taxation Act definitions (purchase value, JRTO powers, green tax) alongside Central MV Act GVW & passenger slabs.',
  },
  'general-knowledge': {
    id: 'general-knowledge',
    unitNo: 11,
    name: 'General Knowledge & Kerala Renaissance',
    shortName: 'GK & Renaissance',
    officialWeightage: '2015 PYQ Part I',
    color: '#94A3B8',
    description:
      'Indian Geography, Constitution, Modern History, Kerala Renaissance leaders and national current affairs featured in the 084/2015 AMVI paper.',
    keyTopics: [
      'Kerala Renaissance Reformers (Vaikunda Swamikal, Sahodaran Ayyappan, Sree Narayana Guru)',
      'Indian Freedom Movement & Geography',
      'National Projects, Rivers & Indices',
    ],
    improvementFocus:
      'Review Kerala Renaissance social reformers, their works/slogans, and key Indian river/geography facts for older PYQ coverage.',
  },
  'industrial-production': {
    id: 'industrial-production',
    unitNo: 12,
    name: 'Industrial Engineering & Manufacturing Processes',
    shortName: 'Industrial & Mfg.',
    officialWeightage: 'MTSI 059/2025 Part I',
    color: '#F59E0B',
    description:
      'Operations research (PERT/CPM, EOQ, transportation), quality control (QA/QC, control charts), foundry, welding, metal cutting, gear hobbing & NDT.',
    keyTopics: [
      'PERT/CPM, EOQ, Time Study & Quality Control Charts',
      'Metal Cutting, Machining Time & Gear Hobbing',
      'Foundry, Welding Warping & Ultrasonic NDT',
    ],
    improvementFocus:
      'Practice basic Industrial Engineering formulas (EOQ, Normal Time, Lathe Machining Time) and manufacturing process definitions.',
  },
};

export const SYLLABUS_MODULE_LIST: SyllabusModuleInfo[] = Object.values(SYLLABUS_MODULES).sort(
  (a, b) => a.unitNo - b.unitNo
);

export const CORE_AMVI_MODULES: SyllabusModuleInfo[] = SYLLABUS_MODULE_LIST.filter(
  (m) => m.unitNo <= 10
);
