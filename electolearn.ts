export type NavRoute =
  | 'home'
  | 'learn'
  | 'explore'
  | 'components'
  | 'laws'
  | 'practice'
  | 'virtual-lab'
  | 'my-learning';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type AnimationKind =
  | 'current-flow'
  | 'voltage-potential'
  | 'resistor-behavior'
  | 'capacitor-rc'
  | 'inductor-magnetic'
  | 'diode-bias'
  | 'led-recombination'
  | 'transistor-npn'
  | 'ac-sine'
  | 'transformer-flux'
  | 'logic-gate';

export interface QuizQuestion {
  id: string;
  mode:
    | 'Topic-wise MCQs'
    | 'Numerical Problems'
    | 'Identify the Component'
    | 'Find the Mistake'
    | 'Formula Challenges'
    | 'Mixed Tests'
    | 'Semester Preparation';
  topicId: string;
  topicTitle: string;
  difficulty: DifficultyLevel;
  question: string;
  visualHint?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FormulaItem {
  id: string;
  topic: string;
  formula: string;
  plainNotation: string;
  unit: string;
  variables: { symbol: string; meaning: string; unit: string }[];
  category: string;
}

export interface ElectricalQuantityRow {
  no: number;
  quantity: string;
  symbol: string;
  unit: string;
}

export interface LessonData {
  id: string;
  pathId: string;
  order: number;
  title: string;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  category: string;
  keywords: string[];
  introduction: string;
  definition: string;
  explanation: string[];
  animationKind: AnimationKind;
  animationCaption: string;
  formulas: { expression: string; units: string; description: string }[];
  realWorldExamples: string[];
  practicalApplications: string[];
  commonDoubts: { question: string; answer: string }[];
  relatedLessonIds: string[];
  quiz: QuizQuestion[];
}

export interface LearningPath {
  id: string;
  title: string;
  subtitle: string;
  difficulty: DifficultyLevel;
  estimatedHours: number;
  lessonIds: string[];
  description: string;
}

export interface ExploreCategory {
  id: string;
  title: string;
  summary: string;
  partReference: string;
  subtopics: {
    groupTitle: string;
    items: string[];
  }[];
  relatedLessonIds: string[];
  relatedComponentIds: string[];
  relatedLawIds: string[];
}

export interface ComponentData {
  id: string;
  name: string;
  category:
    | 'Passive Components'
    | 'Semiconductor Components'
    | 'Electromechanical & Switching'
    | 'Electromagnetic Components'
    | 'Sensors & Transducers';
  subcategory: string;
  summary: string;
  keywords: string[];
  photoUrl?: string;
  symbolType: 'resistor' | 'capacitor' | 'inductor' | 'diode' | 'led' | 'transistor' | 'mosfet' | 'switch' | 'transformer' | 'ic';
  animationKind: AnimationKind;
  introduction: {
    whatIsIt: string;
    whyUsed: string;
    purpose: string;
    realLifeLocations: string[];
    problemSolved: string;
  };
  physicalIdentification: {
    packages: string[];
    pinIdentification: string[];
    terminalLabels: string[];
    symbolDescription: string;
  };
  internalConstruction: {
    summary: string;
    materials: string[];
    layers: { label: string; detail: string; accent: string }[];
  };
  workingPrinciple: {
    steps: string[];
    inputChangeBehavior: string;
  };
  characteristics: {
    parameters: { name: string; typicalValue: string; meaning: string }[];
    operatingRegions: string[];
    curveTitle: string;
    curveXLabel: string;
    curveYLabel: string;
    curvePoints: { x: number; y: number }[];
  };
  practicalApplications: string[];
  testing: {
    instrument: string;
    procedure: string[];
    expectedReadings: string;
    faultySigns: string[];
    commonMistakes: string[];
  };
  practice: QuizQuestion[];
}

export type LawCategory =
  | 'Electrical Laws'
  | 'Magnetic Laws'
  | 'Semiconductor Laws'
  | 'Network Theorems'
  | 'Network Principles';

export interface LawTheoremData {
  id: string;
  name: string;
  category: LawCategory;
  shortIdea: string;
  keywords: string[];
  interactiveDemoType: 'ohms-law' | 'thevenin' | 'kcl' | 'superposition' | 'max-power' | 'faraday' | 'none';
  statement: string;
  simpleExplanation: string;
  formula: string;
  symbolMeanings: { symbol: string; meaning: string; unit: string }[];
  diagramType: 'ohms' | 'kcl' | 'kvl' | 'thevenin' | 'norton' | 'superposition' | 'maxpower' | 'faraday' | 'shockley';
  conditions: string[];
  derivationSteps: string[];
  solvedExample: {
    problem: string;
    given: string[];
    steps: string[];
    answer: string;
  };
  realWorldApplication: string;
  commonMistakes: string[];
  practice: QuizQuestion[];
}

export interface ProjectData {
  id: string;
  title: string;
  difficulty: DifficultyLevel;
  estimatedTime: string;
  introduction: string;
  componentsRequired: string[];
  circuitOverview: string;
  workingPrinciple: string;
  buildingSteps: string[];
  expectedOutput: string;
  applications: string[];
  commonMistakes: string[];
  extensionChallenges: string[];
  virtualLabPresetId?: string;
}

export type BreadboardComponentType =
  | 'resistor'
  | 'led'
  | 'capacitor'
  | 'inductor'
  | 'diode'
  | 'transistor-npn'
  | 'push-button'
  | 'slide-switch'
  | 'potentiometer'
  | 'dc-motor'
  | 'vibration-motor'
  | 'battery';

export interface BreadboardTerminal {
  label: string;
  holeId: string;
}

export interface PlacedComponent {
  id: string;
  type: BreadboardComponentType;
  label: string;
  value: number; // Ohms, uF, mH, V, or wiper ratio 0..1
  color?: 'cyan' | 'amber' | 'emerald' | 'red';
  closed?: boolean; // for switch/button
  wiperRatio?: number; // for potentiometer 0.02..0.98
  rotation: 0 | 90;
  terminals: BreadboardTerminal[];
}

export interface BreadboardWire {
  id: string;
  fromHole: string;
  toHole: string;
  color: 'cyan' | 'red' | 'slate' | 'amber' | 'emerald';
}

export interface CircuitComponentMeasurement {
  componentId: string;
  voltageDrop: number;
  currentMa: number;
  powerMw: number;
  stateLabel: string;
  isLit?: boolean;
  brightness?: number;
  overCurrent?: boolean;
  capacitorVoltage?: number;
  motorRpm?: number;
}

export interface CircuitSimulationResult {
  nodeVoltages: Record<string, number>;
  holeToNet: Record<string, string>;
  componentMeasurements: Record<string, CircuitComponentMeasurement>;
  totalSupplyCurrentMa: number;
  equivalentResistanceOhm: number | null;
  warnings: string[];
  isShortCircuit: boolean;
  hasClosedLoop: boolean;
}

export interface GuidedExperiment {
  id: string;
  title: string;
  difficulty: DifficultyLevel;
  objective: string;
  steps: string[];
  expectedBehavior: string;
  supplyVoltage: number;
  components: PlacedComponent[];
  wires: BreadboardWire[];
}

export interface StudentBookmark {
  id: string;
  itemId: string;
  itemType: 'lesson' | 'component' | 'law' | 'topic' | 'project';
  title: string;
  category: string;
  createdAt: string;
}

export interface StudentNote {
  id: string;
  topicId: string;
  topicTitle: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuizAttemptRecord {
  id: string;
  mode: string;
  topicId: string;
  topicTitle: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  durationSeconds: number;
  weakTopics: string[];
  createdAt: string;
}

export interface SavedCircuitRecord {
  id: string;
  name: string;
  description: string;
  supplyVoltage: number;
  components: PlacedComponent[];
  wires: BreadboardWire[];
  updatedAt: string;
}

export interface ActivityDayRecord {
  dateKey: string;
  minutes: number;
  actionsCount: number;
}

export interface StudentProgressState {
  displayName: string;
  email: string | null;
  photoURL: string | null;
  level: DifficultyLevel;
  dailyGoalMinutes: number;
  totalLearningMinutes: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  joinedAt: string;
  enrolledPathIds: string[];
  completedLessonIds: string[];
  completedExperimentIds: string[];
  startedProjectIds: string[];
  completedProjectIds: string[];
  unlockedBadgeIds: string[];
  recentTopicIds: string[];
  bookmarks: StudentBookmark[];
  notes: StudentNote[];
  quizAttempts: QuizAttemptRecord[];
  savedCircuits: SavedCircuitRecord[];
  activityDays: Record<string, ActivityDayRecord>;
}
