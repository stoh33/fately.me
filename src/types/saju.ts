export type ElementKeyKo = '목' | '화' | '토' | '금' | '수';
export type ElementKeyEn = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

export type HideGanItem = {
  hanja: string;
  hangul: string;
  element: ElementKeyKo;
};

export type PillarValue = {
  stem: string;
  stemHanja: string;
  stemElement: ElementKeyKo;
  stemShiShen?: string;
  branch: string;
  branchHanja: string;
  branchElement: ElementKeyKo;
  branchShiShen?: string;
  symbol: string;
  hideGan: HideGanItem[];
};

export type FourPillars = {
  year: PillarValue;
  month: PillarValue;
  day: PillarValue;
  hour: PillarValue | { unknown: true; label: string };
};

export type FiveElementsMeta = Record<ElementKeyKo, { count: number; strength: string }>;

export type TojeongMeta = {
  targetYear: number;
  yearGanjiKo: string;
  yearGanjiHanja: string;
  koreanAge: number;
  lunarBirthDate: string;
  upper: number;
  middle: number;
  lower: number;
  code: string;
  upperTrigramKo: string;
  upperTrigramEn: string;
  themeKo: string;
  themeEn: string;
  summaryKo: string;
  summaryEn: string;
};

export type DaewoonItemMeta = {
  index: number;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  ganjiHanja: string;
  ganjiHangul: string;
  stem: string;
  branch: string;
  stemElement: ElementKeyKo;
  branchElement: ElementKeyKo;
  stemShiShen: string;
  branchShiShen: string;
  isCurrent: boolean;
};

export type DaewoonMeta = {
  direction: '순행' | '역행';
  directionEn: 'Forward' | 'Reverse';
  genderUsed: 'male' | 'female';
  startAge: number;
  items: DaewoonItemMeta[];
  current: DaewoonItemMeta | null;
};

export type YearInteractionMeta = {
  scope: '원국' | '대운';
  pillarLabel: string;
  type: string;
  name: string;
  pair: string;
  meaningKo: string;
  meaningEn: string;
};

export type StrengthAnalysisMeta = {
  level: string;
  levelEn: string;
  supportRatio: number;
  deukRyeong: boolean;
  deukJi: boolean;
  deukSe: boolean;
  yongsin: ElementKeyKo;
  huisin: ElementKeyKo;
  gisin: ElementKeyKo;
  johuNoteKo: string;
  johuNoteEn: string;
  summaryKo: string;
  summaryEn: string;
};

export type TargetYearAnalysisMeta = {
  year: number;
  stemShiShen: string;
  branchShiShen: string;
  interactions: YearInteractionMeta[];
  interactionSummaryKo: string;
  interactionSummaryEn: string;
};

export type ReportResponse = {
  reportMarkdown?: string;
  meta?: {
    fourPillars?: FourPillars;
    fiveElements?: Record<string, { count?: number; strength?: string }>;
    shiShenCounts?: Record<string, number>;
    strengthAnalysis?: StrengthAnalysisMeta;
    daewoon?: DaewoonMeta;
    targetYearAnalysis?: TargetYearAnalysisMeta;
    estimatedMBTI?: string;
    dayMasterStem?: string;
    targetYear?: number;
    targetYearLabelKo?: string;
    targetYearLabelEn?: string;
    tojeong?: TojeongMeta;
    generatedAt?: string;
    provider?: string;
  };
  error?: string;
  detail?: string;
};

export type ApiResponse = {
  report?: string;
  meta?: {
    fourPillars?: FourPillars;
    fiveElements?: Record<string, { count?: number; strength?: string }>;
    shiShenCounts?: Record<string, number>;
    strengthAnalysis?: StrengthAnalysisMeta;
    daewoon?: DaewoonMeta;
    targetYearAnalysis?: TargetYearAnalysisMeta;
    estimatedMBTI?: string;
    dayMasterStem?: string;
    targetYear?: number;
    targetYearLabelKo?: string;
    targetYearLabelEn?: string;
    tojeong?: TojeongMeta;
    generatedAt?: string;
  };
  error?: string;
  detail?: string;
};

export type Pillar = {
  gan: string;
  ji: string;
  hidden?: string[];
  element: string;
};

export type SajuChartData = {
  pillars: {
    year: Pillar;
    month: Pillar;
    day: Pillar;
    hour: Pillar;
  };
  fiveElements: Record<string, number>;
  yongsin: string;
  gisin: string;
  daewoon: Array<{ age: number; gan: string; ji: string; current?: boolean }>;
  lifeSeason: string;
  lifeSeasonAge: {
    spring: [number, number];
    summer: [number, number];
    autumn: [number, number];
    winter: [number, number];
  };
};

export type BloodType = 'A' | 'B' | 'O' | 'AB' | 'unknown';
export type ZodiacSign = string;
export type CalendarType = 'solar' | 'lunar' | 'lunar-leap';
export type Gender = 'male' | 'female' | 'other';

