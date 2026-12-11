import { Solar, Lunar, LunarMonth } from 'lunar-typescript'

export const DEFAULT_FORTUNE_YEAR = 2027

export type CalendarType = 'solar' | 'lunar' | 'lunar-leap'

export type SajuInput = {
  birthDate: string
  birthTime?: string | null
  birthHourBranch?: string | null
  timeUnknown: boolean
  calendarType: CalendarType
  timezone: string
  gender?: string | null
  bloodType?: string | null
  zodiac?: string | null
  mbtiSelfEI?: string | null
  mbtiSelfTF?: string | null
  targetYear?: number
}

type ElementKey = '목' | '화' | '토' | '금' | '수'

export type PillarValue = {
  stem: string
  stemHanja: string
  stemElement: ElementKey
  stemShiShen?: string
  branch: string
  branchHanja: string
  branchElement: ElementKey
  branchShiShen?: string
  symbol: string
  hideGan: Array<{ hanja: string; hangul: string; element: ElementKey }>
}

export type SexagenaryYearInfo = {
  year: number
  hanja: string
  hangul: string
  stemHangul: string
  branchHangul: string
  stemElement: ElementKey
  branchElement: ElementKey
  animalKo: string
  animalEn: string
  colorKo: string
  colorEn: string
  labelKo: string
  labelEn: string
}

export type TojeongResult = {
  targetYear: number
  yearGanjiKo: string
  yearGanjiHanja: string
  koreanAge: number
  lunarBirthDate: string
  upper: number
  middle: number
  lower: number
  code: string
  upperTrigramKo: string
  upperTrigramEn: string
  themeKo: string
  themeEn: string
  summaryKo: string
  summaryEn: string
  taeseNumber: number
  wolgeonNumber: number
  iljinNumber: number
}

export type DaewoonItem = {
  index: number
  startAge: number
  endAge: number
  startYear: number
  endYear: number
  ganjiHanja: string
  ganjiHangul: string
  stem: string
  branch: string
  stemElement: ElementKey
  branchElement: ElementKey
  stemShiShen: string
  branchShiShen: string
  isCurrent: boolean
}

export type DaewoonAnalysis = {
  direction: '순행' | '역행'
  directionEn: 'Forward' | 'Reverse'
  genderUsed: 'male' | 'female'
  startAge: number
  items: DaewoonItem[]
  current: DaewoonItem | null
}

export type YearInteractionItem = {
  scope: '원국' | '대운'
  pillarLabel: string
  type: '천간합' | '천간충' | '지지육합' | '지지충' | '지지삼합' | '지지반합' | '지지형' | '지지해·원진'
  name: string
  pair: string
  meaningKo: string
  meaningEn: string
}

export type StrengthLevelKo = '신강' | '중화신강' | '중화' | '중화신약' | '신약'

export type StrengthAnalysis = {
  level: StrengthLevelKo
  levelEn: string
  supportRatio: number
  deukRyeong: boolean
  deukJi: boolean
  deukSe: boolean
  yongsin: ElementKey
  huisin: ElementKey
  gisin: ElementKey
  johuNoteKo: string
  johuNoteEn: string
  summaryKo: string
  summaryEn: string
}

export type TargetYearAnalysis = {
  year: number
  stemShiShen: string
  branchShiShen: string
  interactions: YearInteractionItem[]
  interactionSummaryKo: string
  interactionSummaryEn: string
}

export type SajuComputation = {
  adjustedBirthDate: string
  calendarAssumptionNote?: string
  year: PillarValue
  month: PillarValue
  day: PillarValue
  hour:
    | (PillarValue & {
        timeBranchLabel: string
      })
    | {
        unknown: true
        label: '미상'
      }
  fiveElements: Record<ElementKey, { count: number; strength: '강함' | '중간' | '약함' | '부족' }>
  shiShenCounts: Record<ShiShen, number>
  strengthAnalysis: StrengthAnalysis
  daewoon: DaewoonAnalysis
  targetYearAnalysis: TargetYearAnalysis
  yongsinSuggestion: ElementKey
  gisinSuggestion: ElementKey
  estimatedMBTI: string
  targetYear: number
  targetYearInfo: SexagenaryYearInfo
  tojeong: TojeongResult
}

const ELEMENT_SYMBOL: Record<ElementKey, string> = {
  목: '성장·확장',
  화: '표현·열정',
  토: '안정·중재',
  금: '원칙·결단',
  수: '지혜·유연',
}

const STEM_HANJA_TO_HANGUL: Record<string, string> = {
  '甲': '갑', '乙': '을', '丙': '병', '丁': '정', '戊': '무', 
  '己': '기', '庚': '경', '辛': '신', '壬': '임', '癸': '계'
}

const BRANCH_HANJA_TO_HANGUL: Record<string, string> = {
  '子': '자', '丑': '축', '寅': '인', '卯': '묘', '辰': '진', '巳': '사',
  '午': '오', '未': '미', '申': '신', '酉': '유', '戌': '술', '亥': '해'
}

const STEM_ELEMENT: Record<string, ElementKey> = {
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토', 기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
}

const BRANCH_ELEMENT: Record<string, ElementKey> = {
  '子': '수', '丑': '토', '寅': '목', '卯': '목', '辰': '토', '巳': '화',
  '午': '화', '未': '토', '申': '금', '酉': '금', '戌': '토', '亥': '수'
}

// 간지 시간을 숫자로 매핑 (대표 시간값)
const BRANCH_TO_TIME: Record<string, string> = {
  '자': '00:00', '축': '02:00', '인': '04:00', '묘': '06:00', '진': '08:00', '사': '10:00',
  '오': '12:00', '미': '14:00', '신': '16:00', '유': '18:00', '술': '20:00', '해': '22:00'
}

export const BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'] as const

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function parseBirthDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  }
}

function parseBirthTime(value: string | null) {
  if (!value) return { hour: 12, minute: 0 }
  const match = value.match(/^(\d{2}):(\d{2})$/)
  if (!match) return { hour: 12, minute: 0 }
  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
  }
}

function getPillarValue(gan: string, zhi: string, hideGanList: string[]): PillarValue {
  const stem = STEM_HANJA_TO_HANGUL[gan]
  const branch = BRANCH_HANJA_TO_HANGUL[zhi]
  const stemElement = STEM_ELEMENT[stem]
  const branchElement = BRANCH_ELEMENT[zhi]
  
  const hideGan = hideGanList.map(hGan => {
    const hHangul = STEM_HANJA_TO_HANGUL[hGan]
    return {
      hanja: hGan,
      hangul: hHangul,
      element: STEM_ELEMENT[hHangul]
    }
  })

  return {
    stem,
    stemHanja: gan,
    stemElement,
    branch,
    branchHanja: zhi,
    branchElement,
    symbol: ELEMENT_SYMBOL[stemElement],
    hideGan
  }
}

function classifyStrength(count: number, total: number): '강함' | '중간' | '약함' | '부족' {
  const ratio = total > 0 ? count / total : 0
  if (ratio >= 0.3) return '강함'
  if (ratio >= 0.22) return '중간'
  if (ratio >= 0.14) return '약함'
  return '부족'
}

export function computeSaju(input: SajuInput): SajuComputation {
  const dateParts = parseBirthDate(input.birthDate)
  if (!dateParts) {
    throw new Error('Invalid birthDate format. Use YYYY-MM-DD.')
  }

  // birthTime이 없고 birthHourBranch(자,축,인..)만 있는 경우 시간 숫자로 변환
  let timeStr = input.birthTime
  if (!timeStr && input.birthHourBranch && BRANCH_TO_TIME[input.birthHourBranch]) {
    timeStr = BRANCH_TO_TIME[input.birthHourBranch]
  }

  let solar: Solar
  if (input.calendarType === 'lunar' || input.calendarType === 'lunar-leap') {
    const isLeap = input.calendarType === 'lunar-leap'
    const monthVal = isLeap ? -dateParts.month : dateParts.month
    try {
      const lunar = Lunar.fromYmd(dateParts.year, monthVal, dateParts.day)
      solar = lunar.getSolar()
    } catch (err) {
      if (err instanceof Error && err.message.includes('wrong lunar year') && err.message.includes('month -')) {
        throw new Error('INVALID_LEAP_MONTH')
      }
      throw err
    }
  } else {
    const time = parseBirthTime(timeStr || null)
    // Apply 30 minute offset for Korea (UTC+9 is 30 mins ahead of solar time at 127.5 longitude)
    let hour = time.hour
    let minute = time.minute - 30
    if (minute < 0) {
      minute += 60
      hour -= 1
    }
    solar = Solar.fromYmdHms(dateParts.year, dateParts.month, dateParts.day, hour, minute, 0)
  }

  const lunar = solar.getLunar()
  const eightChar = lunar.getEightChar()

  const yearPillar = getPillarValue(eightChar.getYearGan(), eightChar.getYearZhi(), eightChar.getYearHideGan())
  const monthPillar = getPillarValue(eightChar.getMonthGan(), eightChar.getMonthZhi(), eightChar.getMonthHideGan())
  const dayPillar = getPillarValue(eightChar.getDayGan(), eightChar.getDayZhi(), eightChar.getDayHideGan())
  
  let hourPillar: SajuComputation['hour']
  if (input.timeUnknown) {
    hourPillar = { unknown: true, label: '미상' }
  } else {
    const hGan = eightChar.getTimeGan()
    const hZhi = eightChar.getTimeZhi()
    const p = getPillarValue(hGan, hZhi, eightChar.getTimeHideGan())
    hourPillar = {
      ...p,
      timeBranchLabel: `${p.branch}시`,
    }
  }

  const elementCount: Record<ElementKey, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 }
  
  const addPillarElements = (gan: string, zhi: string) => {
    const stem = STEM_HANJA_TO_HANGUL[gan]
    elementCount[STEM_ELEMENT[stem]] += 1
    elementCount[BRANCH_ELEMENT[zhi]] += 1
  }

  addPillarElements(eightChar.getYearGan(), eightChar.getYearZhi())
  addPillarElements(eightChar.getMonthGan(), eightChar.getMonthZhi())
  addPillarElements(eightChar.getDayGan(), eightChar.getDayZhi())
  if (!('unknown' in hourPillar)) {
    addPillarElements(eightChar.getTimeGan(), eightChar.getTimeZhi())
  }

  const totalElementTokens = Object.values(elementCount).reduce((sum, value) => sum + value, 0)
  const fiveElements = {
    목: { count: elementCount.목, strength: classifyStrength(elementCount.목, totalElementTokens) },
    화: { count: elementCount.화, strength: classifyStrength(elementCount.화, totalElementTokens) },
    토: { count: elementCount.토, strength: classifyStrength(elementCount.토, totalElementTokens) },
    금: { count: elementCount.금, strength: classifyStrength(elementCount.금, totalElementTokens) },
    수: { count: elementCount.수, strength: classifyStrength(elementCount.수, totalElementTokens) },
  }

  const sortedElements = (Object.keys(elementCount) as ElementKey[]).sort(
    (a, b) => elementCount[a] - elementCount[b],
  )

  const elementsCount: Record<string, number> = {
    목: elementCount.목,
    화: elementCount.화,
    토: elementCount.토,
    금: elementCount.금,
    수: elementCount.수,
  }
  const dayMasterStem = dayPillar.stem
  const blood = input.bloodType || 'unknown'
  const zodiacKo = input.zodiac || getZodiacSign(input.birthDate, input.calendarType).ko

  const stems = [yearPillar.stem, monthPillar.stem, dayPillar.stem]
  const branches = [yearPillar.branch, monthPillar.branch, dayPillar.branch]
  if (!('unknown' in hourPillar)) {
    stems.push(hourPillar.stem)
    branches.push(hourPillar.branch)
  }

  const estimatedMBTI = estimateMBTI(
    elementsCount,
    dayMasterStem,
    blood,
    zodiacKo,
    { stems, branches },
    input.mbtiSelfEI,
    input.mbtiSelfTF
  )

  const targetYear = resolveTargetFortuneYear(input.targetYear)
  const targetYearInfo = getSexagenaryYearInfo(targetYear)
  const tojeong = computeTojeongFromLunar(lunar, targetYear)

  // 십성(십신) 배치표 계산
  const dmInfo = STEM_DETAILS[dayMasterStem]
  const shiShenCounts: Record<ShiShen, number> = {
    '비견': 0, '겁재': 0, '식신': 0, '상관': 0, '편재': 0,
    '정재': 0, '편관': 0, '정관': 0, '편인': 0, '정인': 0,
  }

  const assignPillarShiShen = (pillar: PillarValue, isDayPillar: boolean) => {
    if (!dmInfo) return
    if (isDayPillar) {
      pillar.stemShiShen = '일간'
    } else {
      const sInfo = STEM_DETAILS[pillar.stem]
      if (sInfo) {
        const ss = getShiShen(dmInfo, sInfo)
        pillar.stemShiShen = ss
        shiShenCounts[ss] += 1
      }
    }
    const bInfo = BRANCH_DETAILS[pillar.branch]
    if (bInfo) {
      const ss = getShiShen(dmInfo, bInfo)
      pillar.branchShiShen = ss
      shiShenCounts[ss] += 1
    }
  }

  assignPillarShiShen(yearPillar, false)
  assignPillarShiShen(monthPillar, false)
  assignPillarShiShen(dayPillar, true)
  if (!('unknown' in hourPillar)) {
    assignPillarShiShen(hourPillar, false)
  }

  // 신강/신약 및 억부용신·조후 분석
  const strengthAnalysis = computeStrengthAnalysis(
    dayMasterStem,
    yearPillar,
    monthPillar,
    dayPillar,
    'unknown' in hourPillar ? null : hourPillar,
    elementCount,
  )

  // 대운(大運) 흐름표 및 현재 대운 계산
  const daewoon = computeDaewoon(eightChar, dmInfo, input.gender, targetYear, tojeong.koreanAge)

  // 2027년(대상 연도) 세운 십성 및 원국·대운 합/충/형/해 상호작용 계산
  const targetYearAnalysis = computeTargetYearAnalysis(
    targetYearInfo,
    dmInfo,
    yearPillar,
    monthPillar,
    dayPillar,
    'unknown' in hourPillar ? null : hourPillar,
    daewoon.current,
  )

  return {
    adjustedBirthDate: `${solar.getYear()}-${pad(solar.getMonth())}-${pad(solar.getDay())}`,
    calendarAssumptionNote: (input.calendarType === 'lunar' || input.calendarType === 'lunar-leap') ? `음력(${input.calendarType === 'lunar-leap' ? '윤달' : '평달'})은 양력으로 변환 후 계산되었습니다.` : undefined,
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: hourPillar,
    fiveElements,
    shiShenCounts,
    strengthAnalysis,
    daewoon,
    targetYearAnalysis,
    yongsinSuggestion: strengthAnalysis.yongsin || sortedElements[0],
    gisinSuggestion: strengthAnalysis.gisin || sortedElements[sortedElements.length - 1],
    estimatedMBTI,
    targetYear,
    targetYearInfo,
    tojeong,
  }
}

type YinYang = '양' | '음'
type ElementType = '목' | '화' | '토' | '금' | '수'

interface ElementInfo {
  element: ElementType
  polarity: YinYang
}

const STEM_DETAILS: Record<string, ElementInfo> = {
  '갑': { element: '목', polarity: '양' },
  '을': { element: '목', polarity: '음' },
  '병': { element: '화', polarity: '양' },
  '정': { element: '화', polarity: '음' },
  '무': { element: '토', polarity: '양' },
  '기': { element: '토', polarity: '음' },
  '경': { element: '금', polarity: '양' },
  '신': { element: '금', polarity: '음' },
  '임': { element: '수', polarity: '양' },
  '계': { element: '수', polarity: '음' },
}

const BRANCH_DETAILS: Record<string, ElementInfo> = {
  '자': { element: '수', polarity: '음' },
  '축': { element: '토', polarity: '음' },
  '인': { element: '목', polarity: '양' },
  '묘': { element: '목', polarity: '음' },
  '진': { element: '토', polarity: '양' },
  '사': { element: '화', polarity: '양' },
  '오': { element: '화', polarity: '음' },
  '미': { element: '토', polarity: '음' },
  '신': { element: '금', polarity: '양' },
  '유': { element: '금', polarity: '음' },
  '술': { element: '토', polarity: '양' },
  '해': { element: '수', polarity: '양' },
}

type ShiShen = '비견' | '겁재' | '식신' | '상관' | '편재' | '정재' | '편관' | '정관' | '편인' | '정인'

const ELEMENT_RELATIONS: Record<ElementType, { 生: ElementType; 剋: ElementType }> = {
  '목': { 生: '화', 剋: '토' },
  '화': { 生: '토', 剋: '금' },
  '토': { 生: '금', 剋: '수' },
  '금': { 生: '수', 剋: '목' },
  '수': { 生: '목', 剋: '화' },
}

function getShiShen(dayMaster: ElementInfo, target: ElementInfo): ShiShen {
  const dmEl = dayMaster.element
  const dmPol = dayMaster.polarity
  const tgEl = target.element
  const tgPol = target.polarity

  const samePolarity = dmPol === tgPol

  if (dmEl === tgEl) {
    return samePolarity ? '비견' : '겁재'
  }
  if (ELEMENT_RELATIONS[dmEl].生 === tgEl) {
    return samePolarity ? '식신' : '상관'
  }
  if (ELEMENT_RELATIONS[dmEl].剋 === tgEl) {
    return samePolarity ? '편재' : '정재'
  }
  if (ELEMENT_RELATIONS[tgEl].剋 === dmEl) {
    return samePolarity ? '편관' : '정관'
  }
  if (ELEMENT_RELATIONS[tgEl].生 === dmEl) {
    return samePolarity ? '편인' : '정인'
  }
  return '비견'
}

export function estimateMBTI(
  fiveElements: Record<string, number>,
  dayMasterStem: string,
  bloodType: string,
  zodiac: string,
  sajuStemsAndBranches: { stems: string[]; branches: string[] },
  mbtiSelfEI?: string | null,
  mbtiSelfTF?: string | null
): string {
  let eScore = 0
  let sScore = 0
  let tScore = 0
  let jScore = 0

  const wood = fiveElements['목'] || 0
  const fire = fiveElements['화'] || 0
  const earth = fiveElements['토'] || 0
  const metal = fiveElements['금'] || 0
  const water = fiveElements['수'] || 0

  // 1. 오행 기본 점수 (오행 고유의 성정 배정)
  eScore += (wood * 1.0) + (fire * 1.5) - (earth * 0.5) - (metal * 1.5) - (water * 0.5)
  sScore += (earth * 1.5) + (metal * 1.0) - (wood * 0.5) - (water * 1.5) - (fire * 0.5)
  tScore += (metal * 1.5) + (water * 0.5) - (wood * 0.5) - (fire * 1.5)
  jScore += (earth * 1.5) + (metal * 1.5) - (wood * 0.5) - (water * 1.5) - (fire * 0.5)

  // 2. 일간(Day Master) 가중치 보정
  if (['갑', '을'].includes(dayMasterStem)) {
    eScore += 1
    tScore -= 1
  } else if (['병', '정'].includes(dayMasterStem)) {
    eScore += 2
    tScore -= 2
  } else if (dayMasterStem === '무') {
    sScore += 1
    tScore += 1
  } else if (dayMasterStem === '기') {
    sScore += 1
    tScore -= 1
  } else if (['경', '신'].includes(dayMasterStem)) {
    eScore -= 2
    tScore += 2
    jScore += 1
  } else if (['임', '계'].includes(dayMasterStem)) {
    eScore -= 1
    tScore += 1
    jScore -= 1
  }

  // 3. 십성(十星) 계산 및 가중치 합산 (정밀 보정)
  const dmInfo = STEM_DETAILS[dayMasterStem]
  if (dmInfo) {
    const shishenCounts: Record<ShiShen, number> = {
      '비견': 0, '겁재': 0, '식신': 0, '상관': 0, '편재': 0,
      '정재': 0, '편관': 0, '정관': 0, '편인': 0, '정인': 0
    }

    // 천간 십성 계산 (일간 자신은 제외)
    sajuStemsAndBranches.stems.forEach((stem, idx) => {
      // 일간(3번째 글자, index 2)은 제외
      if (idx === 2) return
      const targetInfo = STEM_DETAILS[stem]
      if (targetInfo) {
        shishenCounts[getShiShen(dmInfo, targetInfo)] += 1
      }
    })

    // 지지 십성 계산
    sajuStemsAndBranches.branches.forEach((branch) => {
      const targetInfo = BRANCH_DETAILS[branch]
      if (targetInfo) {
        shishenCounts[getShiShen(dmInfo, targetInfo)] += 1
      }
    })

    // 십성별 MBTI 성향 가중치 결합
    // 비겁 (비견/겁재): 주체성, 강한 자아
    const bigeob = shishenCounts['비견'] + shishenCounts['겁재']
    eScore += bigeob * 1.5
    tScore += bigeob * 0.8

    // 식상 (식신/상관): 표현력, 자유로움, 예술성
    const sikshang = shishenCounts['식신'] + shishenCounts['상관']
    eScore += sikshang * 1.8
    sScore -= sikshang * 1.2 // N 성향
    jScore -= sikshang * 2.2 // P 성향

    // 재성 (편재/정재): 현실 감각, 실리성, 계획
    const jaeseong = shishenCounts['편재'] + shishenCounts['정재']
    sScore += jaeseong * 2.0
    jScore += jaeseong * 1.2

    // 관성 (편관/정관): 조직 규율, 통제, 책임감
    const gwanseong = shishenCounts['편관'] + shishenCounts['정관']
    tScore += gwanseong * 1.5
    jScore += gwanseong * 2.2

    // 인성 (편인/정인): 깊은 생각, 직관, 수용성
    const inseong = shishenCounts['편인'] + shishenCounts['정인']
    eScore -= inseong * 2.2 // I 성향
    sScore -= inseong * 1.8 // N 성향
    tScore -= shishenCounts['정인'] * 1.5 // 정인은 타인 공감 F 유도
    tScore += shishenCounts['편인'] * 0.5 // 편인은 의심/비판적 사고 T 유도
  }

  // 4. 혈액형 가중치 보정
  const bloodNormalized = bloodType.toUpperCase()
  if (bloodNormalized === 'O' || bloodNormalized === 'AB') eScore += 1.0
  if (bloodNormalized === 'A') jScore += 1.2
  if (bloodNormalized === 'B') jScore -= 1.2

  // 5. 별자리 가중치 보정
  const z = zodiac.replace('자리', '')
  if (['황소', '처녀', '염소'].includes(z)) {
    sScore += 1.0
    jScore += 1.0
  } else if (['양', '사자', '사수'].includes(z)) {
    eScore += 1.0
    tScore += 1.0
  } else if (['쌍둥이', '천칭', '물병'].includes(z)) {
    sScore -= 1.0
    jScore -= 1.0
  } else if (['게', '전갈', '물고기'].includes(z)) {
    eScore -= 1.0
    tScore -= 1.0
  }

  // 6. MBTI 자가진단(선택 질문) 보정 가중치 추가
  if (mbtiSelfEI === 'E') eScore += 5.0
  if (mbtiSelfEI === 'I') eScore -= 5.0
  if (mbtiSelfTF === 'T') tScore += 5.0
  if (mbtiSelfTF === 'F') tScore -= 5.0

  const E_I = eScore >= 0 ? 'E' : 'I'
  const S_N = sScore >= 0 ? 'S' : 'N'
  const T_F = tScore >= 0 ? 'T' : 'F'
  const J_P = jScore >= 0 ? 'J' : 'P'

  return E_I + S_N + T_F + J_P
}

const STEM_COLOR_MAP: Record<string, { ko: string; en: string }> = {
  '갑': { ko: '푸른', en: 'Wood' },
  '을': { ko: '푸른', en: 'Wood' },
  '병': { ko: '붉은', en: 'Fire' },
  '정': { ko: '붉은', en: 'Fire' },
  '무': { ko: '황금', en: 'Earth' },
  '기': { ko: '황금', en: 'Earth' },
  '경': { ko: '하얀', en: 'Metal' },
  '신': { ko: '하얀', en: 'Metal' },
  '임': { ko: '검은', en: 'Water' },
  '계': { ko: '검은', en: 'Water' },
}

const BRANCH_ANIMAL_MAP: Record<string, { ko: string; en: string }> = {
  '자': { ko: '쥐', en: 'Rat' },
  '축': { ko: '소', en: 'Ox' },
  '인': { ko: '호랑이', en: 'Tiger' },
  '묘': { ko: '토끼', en: 'Rabbit' },
  '진': { ko: '용', en: 'Dragon' },
  '사': { ko: '뱀', en: 'Snake' },
  '오': { ko: '말', en: 'Horse' },
  '미': { ko: '양', en: 'Sheep' },
  '신': { ko: '원숭이', en: 'Monkey' },
  '유': { ko: '닭', en: 'Rooster' },
  '술': { ko: '개', en: 'Dog' },
  '해': { ko: '돼지', en: 'Pig' },
}

// 토정비결 전통 선천수(先天數)
const TOJEONG_STEM_NUMBER: Record<string, number> = {
  '甲': 9, '己': 9,
  '乙': 8, '庚': 8,
  '丙': 7, '辛': 7,
  '丁': 6, '壬': 6,
  '戊': 5, '癸': 5,
}

const TOJEONG_BRANCH_NUMBER: Record<string, number> = {
  '子': 9, '午': 9,
  '丑': 8, '未': 8,
  '寅': 7, '申': 7,
  '卯': 6, '酉': 6,
  '辰': 5, '戌': 5,
  '巳': 4, '亥': 4,
}

const TOJEONG_UPPER_INFO: Record<number, { trigramKo: string; trigramEn: string; themeKo: string; themeEn: string }> = {
  1: { trigramKo: '건(乾 · 하늘)', trigramEn: 'Qian (Heaven)', themeKo: '강건한 추진과 개척의 운', themeEn: 'Strong momentum and pioneering growth' },
  2: { trigramKo: '태(兌 · 연못)', trigramEn: 'Dui (Lake)', themeKo: '화합과 기쁨, 인복의 운', themeEn: 'Harmony, joy, and supportive connections' },
  3: { trigramKo: '리(離 · 불)', trigramEn: 'Li (Fire)', themeKo: '밝은 지혜와 명예 상승의 운', themeEn: 'Clarity, recognition, and rising reputation' },
  4: { trigramKo: '진(震 · 우레)', trigramEn: 'Zhen (Thunder)', themeKo: '역동적 변화와 새 도약의 운', themeEn: 'Dynamic breakthroughs and fresh leaps' },
  5: { trigramKo: '손(巽 · 바람)', trigramEn: 'Xun (Wind)', themeKo: '유연한 확장과 귀인 도움의 운', themeEn: 'Flexible expansion and helpful allies' },
  6: { trigramKo: '감(坎 · 물)', trigramEn: 'Kan (Water)', themeKo: '내실 다짐과 지혜로운 돌파의 운', themeEn: 'Inner resilience and wise navigation' },
  7: { trigramKo: '간(艮 · 산)', trigramEn: 'Gen (Mountain)', themeKo: '안정과 축적, 신중한 결실의 운', themeEn: 'Steadiness, accumulation, and thoughtful harvest' },
  8: { trigramKo: '곤(坤 · 땅)', trigramEn: 'Kun (Earth)', themeKo: '포용과 성실, 탄탄한 결실의 운', themeEn: 'Nurturing persistence and solid rewards' },
}

const TOJEONG_MIDDLE_FLOW: Record<number, { ko: string; en: string }> = {
  1: { ko: '초반 기반을 단단히 세울수록 후반 운이 크게 트입니다.', en: 'Building a solid early foundation opens strong later gains.' },
  2: { ko: '주변과의 협업과 신뢰가 실질적인 재물과 기회로 이어집니다.', en: 'Collaboration and trust turn directly into opportunities.' },
  3: { ko: '변화의 흐름을 먼저 읽고 유연하게 대응하면 유리합니다.', en: 'Reading shifts early and adapting flexibly brings advantage.' },
  4: { ko: '꾸준한 실행과 집중이 눈에 띄는 성과로 결실을 맺습니다.', en: 'Consistent execution and focus yield tangible results.' },
  5: { ko: '귀인의 조언과 새로운 인연이 막힌 길을 열어줍니다.', en: 'Timely guidance and new connections unlock stalled paths.' },
  6: { ko: '서두르기보다 원칙과 균형을 지킬 때 큰 복이 따릅니다.', en: 'Keeping balance and discipline brings lasting good fortune.' },
}

const TOJEONG_LOWER_ADVICE: Record<number, { ko: string; en: string }> = {
  1: { ko: '과감한 시작과 주도적 선택이 길합니다.', en: 'Bold initiative and proactive choices are favored.' },
  2: { ko: '조화와 절제 속에서 실속을 챙기는 전략이 유리합니다.', en: 'Steady moderation and practical focus work best.' },
  3: { ko: '내실을 점검하고 장기적 안목으로 움직이면 길합니다.', en: 'Reviewing fundamentals with a long-term view brings luck.' },
}

function getParentElement(el: ElementKey): ElementKey {
  const entries = Object.entries(ELEMENT_RELATIONS) as Array<[ElementKey, { 生: ElementKey; 剋: ElementKey }]>
  const found = entries.find(([, rel]) => rel.生 === el)
  return found ? found[0] : '수'
}

function getControllerElement(el: ElementKey): ElementKey {
  const entries = Object.entries(ELEMENT_RELATIONS) as Array<[ElementKey, { 生: ElementKey; 剋: ElementKey }]>
  const found = entries.find(([, rel]) => rel.剋 === el)
  return found ? found[0] : '금'
}

function isSupportingElement(dayMasterEl: ElementKey, targetEl: ElementKey): boolean {
  return targetEl === dayMasterEl || ELEMENT_RELATIONS[targetEl].生 === dayMasterEl
}

function computeStrengthAnalysis(
  dayMasterStem: string,
  yearPillar: PillarValue,
  monthPillar: PillarValue,
  dayPillar: PillarValue,
  hourPillar: PillarValue | null,
  elementCount: Record<ElementKey, number>,
): StrengthAnalysis {
  const dmInfo = STEM_DETAILS[dayMasterStem]
  const dmEl: ElementKey = dmInfo ? dmInfo.element : '목'

  const deukRyeong = isSupportingElement(dmEl, monthPillar.branchElement)
  const deukJi = isSupportingElement(dmEl, dayPillar.branchElement)

  const weightedTokens: Array<{ el: ElementKey; weight: number }> = [
    { el: monthPillar.branchElement, weight: 30 },
    { el: dayPillar.branchElement, weight: 15 },
    { el: monthPillar.stemElement, weight: 12 },
    { el: yearPillar.stemElement, weight: 8 },
    { el: yearPillar.branchElement, weight: 8 },
  ]
  if (hourPillar) {
    weightedTokens.push({ el: hourPillar.stemElement, weight: 10 })
    weightedTokens.push({ el: hourPillar.branchElement, weight: 10 })
  }

  let supportWeight = 0
  let totalWeight = 0
  for (const token of weightedTokens) {
    totalWeight += token.weight
    if (isSupportingElement(dmEl, token.el)) {
      supportWeight += token.weight
    }
  }

  const supportRatio = totalWeight > 0 ? Math.round((supportWeight / totalWeight) * 100) : 50
  const deukSe = supportRatio >= 50

  let level: StrengthLevelKo = '중화'
  let levelEn = 'Balanced'
  if (supportRatio >= 65) {
    level = '신강'
    levelEn = 'Strong'
  } else if (supportRatio >= 55) {
    level = '중화신강'
    levelEn = 'Moderately Strong'
  } else if (supportRatio >= 45) {
    level = '중화'
    levelEn = 'Balanced'
  } else if (supportRatio >= 35) {
    level = '중화신약'
    levelEn = 'Moderately Weak'
  } else {
    level = '신약'
    levelEn = 'Weak'
  }

  const inseongEl = getParentElement(dmEl)
  const bigeobEl = dmEl
  const sikshangEl = ELEMENT_RELATIONS[dmEl].生
  const jaeseongEl = ELEMENT_RELATIONS[dmEl].剋
  const gwanseongEl = getControllerElement(dmEl)

  let yongsin: ElementKey
  let gisin: ElementKey

  if (level === '신강' || level === '중화신강') {
    const drainCandidates: ElementKey[] = [gwanseongEl, jaeseongEl, sikshangEl]
    // 신강할 때는 설기·제어 오행 중 원국에 과하지 않으면서 적정 균형을 잡아줄 오행 선택
    yongsin = [...drainCandidates].sort((a, b) => elementCount[a] - elementCount[b])[0]
    gisin = elementCount[bigeobEl] >= elementCount[inseongEl] ? bigeobEl : inseongEl
  } else if (level === '신약' || level === '중화신약') {
    const supportCandidates: ElementKey[] = [inseongEl, bigeobEl]
    yongsin = [...supportCandidates].sort((a, b) => elementCount[a] - elementCount[b])[0]
    const drainCandidates: ElementKey[] = [gwanseongEl, jaeseongEl, sikshangEl]
    gisin = [...drainCandidates].sort((a, b) => elementCount[b] - elementCount[a])[0]
  } else {
    const allElements: ElementKey[] = ['목', '화', '토', '금', '수']
    const sorted = [...allElements].sort((a, b) => elementCount[a] - elementCount[b])
    yongsin = sorted[0]
    gisin = sorted[sorted.length - 1]
  }

  const huisin = getParentElement(yongsin)

  // 월지 기준 조후(調候) 참고
  const mb = monthPillar.branch
  let johuNoteKo = '계절의 한난조습이 비교적 원만하여 억부 균형 위주로 해석합니다.'
  let johuNoteEn = 'Seasonal temperature is moderate; prioritize elemental balance.'
  if (['해', '자', '축'].includes(mb)) {
    johuNoteKo = '겨울철(해·자·축월) 출생으로 한기를 녹이는 화(火) 기운의 조후가 중요합니다.'
    johuNoteEn = 'Winter birth (Hai/Zi/Chou month): Fire warmth provides helpful seasonal balance.'
  } else if (['사', '오', '미'].includes(mb)) {
    johuNoteKo = '여름철(사·오·미월) 출생으로 열기를 식히는 수(水) 기운의 조후가 중요합니다.'
    johuNoteEn = 'Summer birth (Si/Wu/Wei month): Water cooling provides helpful seasonal balance.'
  } else if (['인', '묘', '진'].includes(mb)) {
    johuNoteKo = '봄철(인·묘·진월) 출생으로 성장의 목기를 화(火)·금(金)으로 적절히 다듬으면 길합니다.'
    johuNoteEn = 'Spring birth (Yin/Mao/Chen month): Fire and Metal help channel growing Wood energy.'
  } else if (['신', '유', '술'].includes(mb)) {
    johuNoteKo = '가을철(신·유·술월) 출생으로 수렴의 금기를 수(水)·화(火)로 윤택하게 하면 길합니다.'
    johuNoteEn = 'Autumn birth (Shen/You/Xu month): Water and Fire keep Metal energy refined and active.'
  }

  const traits: string[] = []
  if (deukRyeong) traits.push('득령(월지 도움)')
  if (deukJi) traits.push('득지(일지 도움)')
  if (deukSe) traits.push('득세(세력 우세)')
  const traitsText = traits.length > 0 ? traits.join('·') : '비겁·인성 보조가 적은 편'

  const summaryKo = `일간 ${dayMasterStem}(${dmEl}) 기준 세력 비중 ${supportRatio}%로 **${level}** 사주(${traitsText})입니다. 균형을 맞추는 억부용신은 **${yongsin}**, 희신은 **${huisin}**, 경계할 기신은 **${gisin}**입니다.`
  const summaryEn = `Day Master ${dayMasterStem} (${dmEl}) has a ${supportRatio}% support ratio (${levelEn}). Recommended balancing element (Yongsin): ${yongsin}, supporting element (Huisin): ${huisin}, caution element (Gisin): ${gisin}.`

  return {
    level,
    levelEn,
    supportRatio,
    deukRyeong,
    deukJi,
    deukSe,
    yongsin,
    huisin,
    gisin,
    johuNoteKo,
    johuNoteEn,
    summaryKo,
    summaryEn,
  }
}

function computeDaewoon(
  eightChar: ReturnType<Lunar['getEightChar']>,
  dmInfo: ElementInfo | undefined,
  gender: string | null | undefined,
  targetYear: number,
  koreanAge: number,
): DaewoonAnalysis {
  const genderUsed: 'male' | 'female' = gender === 'female' ? 'female' : 'male'
  const genderCode = genderUsed === 'male' ? 1 : 0
  const yun = eightChar.getYun(genderCode)
  const isForward = yun.isForward()
  const rawDaYun = yun.getDaYun(10)

  const items: DaewoonItem[] = []
  let idx = 1
  for (const dy of rawDaYun) {
    const gz = dy.getGanZhi()
    if (!gz || gz.length < 2) continue
    const ganHanja = gz.charAt(0)
    const zhiHanja = gz.charAt(1)
    const stem = STEM_HANJA_TO_HANGUL[ganHanja] || ganHanja
    const branch = BRANCH_HANJA_TO_HANGUL[zhiHanja] || zhiHanja
    const stemElement = STEM_ELEMENT[stem] || '토'
    const branchElement = BRANCH_ELEMENT[zhiHanja] || '토'
    const stemShiShen = dmInfo && STEM_DETAILS[stem] ? getShiShen(dmInfo, STEM_DETAILS[stem]) : '비견'
    const branchShiShen = dmInfo && BRANCH_DETAILS[branch] ? getShiShen(dmInfo, BRANCH_DETAILS[branch]) : '비견'
    const startAge = dy.getStartAge()
    const endAge = dy.getEndAge()
    const startYear = dy.getStartYear()
    const endYear = dy.getEndYear()
    const isCurrent = (targetYear >= startYear && targetYear <= endYear) || (koreanAge >= startAge && koreanAge <= endAge)

    items.push({
      index: idx++,
      startAge,
      endAge,
      startYear,
      endYear,
      ganjiHanja: gz,
      ganjiHangul: `${stem}${branch}`,
      stem,
      branch,
      stemElement,
      branchElement,
      stemShiShen,
      branchShiShen,
      isCurrent,
    })
  }

  let current = items.find((item) => item.isCurrent) || null
  if (!current && items.length > 0) {
    current = items.find((item) => targetYear < item.startYear) || items[items.length - 1]
    if (current) current.isCurrent = true
  }

  return {
    direction: isForward ? '순행' : '역행',
    directionEn: isForward ? 'Forward' : 'Reverse',
    genderUsed,
    startAge: items[0]?.startAge ?? 1,
    items,
    current,
  }
}

const STEM_COMBINATIONS: Array<{ a: string; b: string; name: string; resultEl: ElementKey }> = [
  { a: '갑', b: '기', name: '갑기합토(甲己合土)', resultEl: '토' },
  { a: '을', b: '경', name: '을경합금(乙庚合金)', resultEl: '금' },
  { a: '병', b: '신', name: '병신합수(丙辛合水)', resultEl: '수' },
  { a: '정', b: '임', name: '정임합목(丁壬合木)', resultEl: '목' },
  { a: '무', b: '계', name: '무계합화(戊癸合火)', resultEl: '화' },
]

const STEM_CLASHES: Array<{ a: string; b: string; name: string }> = [
  { a: '갑', b: '경', name: '갑경충(甲庚冲)' },
  { a: '을', b: '신', name: '을신충(乙辛冲)' },
  { a: '병', b: '임', name: '병임충(丙壬冲)' },
  { a: '정', b: '계', name: '정계충(丁癸冲)' },
]

const BRANCH_SIX_COMBINATIONS: Array<{ a: string; b: string; name: string; descKo: string; descEn: string }> = [
  { a: '자', b: '축', name: '자축합토(子丑合土)', descKo: '결속과 실속 있는 안정으로 이어지는 합', descEn: 'Stabilizing union bringing steady results' },
  { a: '인', b: '해', name: '인해합목(寅亥合木)', descKo: '새로운 기획과 확장이 부드럽게 연결되는 합', descEn: 'Growth-oriented union supporting new starts' },
  { a: '묘', b: '술', name: '묘술합화(卯戌合火)', descKo: '열정과 창의적 협업이 불붙는 합', descEn: 'Passionate creative collaboration' },
  { a: '진', b: '유', name: '진유합금(辰酉合金)', descKo: '결단력과 문서·계약 성과가 뚜렷해지는 합', descEn: 'Decisive contracts and structured achievements' },
  { a: '사', b: '신', name: '사신합수(巳申合水)', descKo: '변화 속에서 지혜롭게 실익을 끌어내는 합', descEn: 'Clever adaptation turning shifts into value' },
  { a: '오', b: '미', name: '오미합(午未合)', descKo: '따뜻한 협력·결실과 대인 화합이 강해지는 합', descEn: 'Warm harmony, cooperation, and tangible fruit' },
]

const BRANCH_CLASHES: Array<{ a: string; b: string; name: string }> = [
  { a: '자', b: '오', name: '자오충(子午冲)' },
  { a: '축', b: '미', name: '축미충(丑未冲)' },
  { a: '인', b: '신', name: '인신충(寅申冲)' },
  { a: '묘', b: '유', name: '묘유충(卯酉冲)' },
  { a: '진', b: '술', name: '진술충(辰戌冲)' },
  { a: '사', b: '해', name: '사해충(巳亥冲)' },
]

const BRANCH_THREE_HARMONIES: Array<{ members: [string, string, string]; name: string; element: ElementKey }> = [
  { members: ['해', '묘', '미'], name: '해묘미 목국(亥卯未 木局)', element: '목' },
  { members: ['인', '오', '술'], name: '인오술 화국(寅午戌 火局)', element: '화' },
  { members: ['사', '유', '축'], name: '사유축 금국(巳酉丑 金局)', element: '금' },
  { members: ['신', '자', '진'], name: '신자진 수국(申子辰 水局)', element: '수' },
]

const BRANCH_PUNISHMENTS: Array<{ a: string; b: string; name: string }> = [
  { a: '축', b: '술', name: '축술형(丑戌刑)' },
  { a: '술', b: '미', name: '술미형(戌未刑)' },
  { a: '축', b: '미', name: '축미형(丑未刑)' },
  { a: '인', b: '사', name: '인사형(寅巳刑)' },
  { a: '사', b: '신', name: '사신형(巳申刑)' },
  { a: '인', b: '신', name: '인신형(寅申刑)' },
  { a: '자', b: '묘', name: '자묘형(子卯刑)' },
]

const BRANCH_HARMS: Array<{ a: string; b: string; name: string }> = [
  { a: '자', b: '미', name: '자미원진·육해(子未害)' },
  { a: '축', b: '오', name: '축오원진·육해(丑午害)' },
  { a: '인', b: '사', name: '인사육해(寅巳害)' },
  { a: '묘', b: '진', name: '묘진육해(卯辰害)' },
  { a: '신', b: '해', name: '신해육해(申亥害)' },
  { a: '유', b: '술', name: '유술원진·육해(酉戌害)' },
]

const PILLAR_PALACE_MEANING: Record<string, { ko: string; en: string }> = {
  '년간': { ko: '초년 환경·대외 이미지', en: 'early environment & outer image' },
  '월간': { ko: '사회적 활동·직업운', en: 'career & social domain' },
  '일간': { ko: '본인의 의지·정체성', en: 'core self & identity' },
  '시간': { ko: '미래 계획·말년·자녀운', en: 'future plans & legacy' },
  '년지': { ko: '가문·배경·장기 기반', en: 'roots & broader foundation' },
  '월지': { ko: '직장·사회적 무대·환경', en: 'workplace & social environment' },
  '일지': { ko: '내면 안정·배우자궁·생활기반', en: 'inner stability, partner & home' },
  '시지': { ko: '결실·자녀·노후 기반', en: 'outcomes, projects & later life' },
  '대운 천간': { ko: '현재 10년 대운의 표면 흐름', en: 'current 10-year cycle outer theme' },
  '대운 지지': { ko: '현재 10년 대운의 근본 환경', en: 'current 10-year cycle core environment' },
}

function matchesPair(x: string, y: string, a: string, b: string): boolean {
  return (x === a && y === b) || (x === b && y === a)
}

function computeTargetYearAnalysis(
  yearInfo: SexagenaryYearInfo,
  dmInfo: ElementInfo | undefined,
  yearPillar: PillarValue,
  monthPillar: PillarValue,
  dayPillar: PillarValue,
  hourPillar: PillarValue | null,
  currentDaewoon: DaewoonItem | null,
): TargetYearAnalysis {
  const yStem = yearInfo.stemHangul
  const yBranch = yearInfo.branchHangul
  const stemShiShen = dmInfo && STEM_DETAILS[yStem] ? getShiShen(dmInfo, STEM_DETAILS[yStem]) : '비견'
  const branchShiShen = dmInfo && BRANCH_DETAILS[yBranch] ? getShiShen(dmInfo, BRANCH_DETAILS[yBranch]) : '비견'

  const interactions: YearInteractionItem[] = []

  const stemTargets: Array<{ scope: '원국' | '대운'; label: string; stem: string }> = [
    { scope: '원국', label: '년간', stem: yearPillar.stem },
    { scope: '원국', label: '월간', stem: monthPillar.stem },
    { scope: '원국', label: '일간', stem: dayPillar.stem },
  ]
  if (hourPillar) stemTargets.push({ scope: '원국', label: '시간', stem: hourPillar.stem })
  if (currentDaewoon) stemTargets.push({ scope: '대운', label: '대운 천간', stem: currentDaewoon.stem })

  for (const t of stemTargets) {
    const palace = PILLAR_PALACE_MEANING[t.label]
    const comb = STEM_COMBINATIONS.find((c) => matchesPair(t.stem, yStem, c.a, c.b))
    if (comb) {
      interactions.push({
        scope: t.scope,
        pillarLabel: t.label,
        type: '천간합',
        name: comb.name,
        pair: `${t.label} ${t.stem} ↔ ${yearInfo.year}년 ${yStem}`,
        meaningKo: `${palace.ko} 영역에서 협력·결합이 일어나며 ${comb.resultEl} 기운으로 흐름이 전환됩니다.`,
        meaningEn: `Harmonious union in ${palace.en}, shifting energy toward ${comb.resultEl}.`,
      })
    }
    const clash = STEM_CLASHES.find((c) => matchesPair(t.stem, yStem, c.a, c.b))
    if (clash) {
      interactions.push({
        scope: t.scope,
        pillarLabel: t.label,
        type: '천간충',
        name: clash.name,
        pair: `${t.label} ${t.stem} ↔ ${yearInfo.year}년 ${yStem}`,
        meaningKo: `${palace.ko} 영역에서 기존 방식을 흔드는 외부 자극이나 의견 충돌이 생기므로 유연한 조율이 필요합니다.`,
        meaningEn: `External tension in ${palace.en}; flexible adjustment prevents friction.`,
      })
    }
  }

  const branchTargets: Array<{ scope: '원국' | '대운'; label: string; branch: string }> = [
    { scope: '원국', label: '년지', branch: yearPillar.branch },
    { scope: '원국', label: '월지', branch: monthPillar.branch },
    { scope: '원국', label: '일지', branch: dayPillar.branch },
  ]
  if (hourPillar) branchTargets.push({ scope: '원국', label: '시지', branch: hourPillar.branch })
  if (currentDaewoon) branchTargets.push({ scope: '대운', label: '대운 지지', branch: currentDaewoon.branch })

  for (const t of branchTargets) {
    const palace = PILLAR_PALACE_MEANING[t.label]

    const sixComb = BRANCH_SIX_COMBINATIONS.find((c) => matchesPair(t.branch, yBranch, c.a, c.b))
    if (sixComb) {
      interactions.push({
        scope: t.scope,
        pillarLabel: t.label,
        type: '지지육합',
        name: sixComb.name,
        pair: `${t.label} ${t.branch} ↔ ${yearInfo.year}년 ${yBranch}`,
        meaningKo: `${palace.ko} 영역에 ${sixComb.descKo}이 작용합니다.`,
        meaningEn: `${sixComb.descEn} affecting ${palace.en}.`,
      })
    }

    const clash = BRANCH_CLASHES.find((c) => matchesPair(t.branch, yBranch, c.a, c.b))
    if (clash) {
      interactions.push({
        scope: t.scope,
        pillarLabel: t.label,
        type: '지지충',
        name: clash.name,
        pair: `${t.label} ${t.branch} ↔ ${yearInfo.year}년 ${yBranch}`,
        meaningKo: `${palace.ko} 영역에 이동·변화·재편의 파동이 강하게 들어오므로 변화에 선제 대응하면 전환점이 됩니다.`,
        meaningEn: `Strong shift and restructuring in ${palace.en}; proactive adaptation turns disruption into a breakthrough.`,
      })
    }

    const punish = BRANCH_PUNISHMENTS.find((c) => matchesPair(t.branch, yBranch, c.a, c.b))
    if (punish && !clash) {
      interactions.push({
        scope: t.scope,
        pillarLabel: t.label,
        type: '지지형',
        name: punish.name,
        pair: `${t.label} ${t.branch} ↔ ${yearInfo.year}년 ${yBranch}`,
        meaningKo: `${palace.ko} 영역에서 제도·기준 조정이나 압박감이 따르므로 꼼꼼한 점검과 절제가 길합니다.`,
        meaningEn: `Pressure to refine standards in ${palace.en}; careful verification is advised.`,
      })
    }

    const harm = BRANCH_HARMS.find((c) => matchesPair(t.branch, yBranch, c.a, c.b))
    if (harm) {
      interactions.push({
        scope: t.scope,
        pillarLabel: t.label,
        type: '지지해·원진',
        name: harm.name,
        pair: `${t.label} ${t.branch} ↔ ${yearInfo.year}년 ${yBranch}`,
        meaningKo: `${palace.ko} 영역에서 예민함이나 오해가 쌓이기 쉬우므로 소통을 명확히 하고 감정 소모를 줄이세요.`,
        meaningEn: `Sensitivity or subtle friction in ${palace.en}; clear communication avoids misunderstandings.`,
      })
    }
  }

  // 삼합 / 반합 검사 (원국 지지 집합 + 세운 지지)
  const natalBranches = [yearPillar.branch, monthPillar.branch, dayPillar.branch]
  if (hourPillar) natalBranches.push(hourPillar.branch)
  const natalSet = new Set(natalBranches)

  for (const th of BRANCH_THREE_HARMONIES) {
    if (!th.members.includes(yBranch)) continue
    const otherMembers = th.members.filter((m) => m !== yBranch)
    const matchedOthers = otherMembers.filter((m) => natalSet.has(m))
    if (matchedOthers.length === 2) {
      interactions.push({
        scope: '원국',
        pillarLabel: '원국 지지',
        type: '지지삼합',
        name: `${th.name} 삼합 완성`,
        pair: `원국 ${matchedOthers.join('·')} + ${yearInfo.year}년 ${yBranch}`,
        meaningKo: `${yearInfo.year}년 ${yBranch}가 들어오며 ${th.name}이 완성되어 ${th.element} 오행의 강력한 결집과 대외 확장력이 발휘됩니다.`,
        meaningEn: `${yearInfo.year} ${yBranch} completes the ${th.name} triad, strongly amplifying ${th.element} momentum.`,
      })
    } else if (matchedOthers.length === 1) {
      interactions.push({
        scope: '원국',
        pillarLabel: '원국 지지',
        type: '지지반합',
        name: `${th.name} 반합(${matchedOthers[0]}${yBranch})`,
        pair: `원국 ${matchedOthers[0]} + ${yearInfo.year}년 ${yBranch}`,
        meaningKo: `${yearInfo.year}년 ${yBranch}가 원국의 ${matchedOthers[0]}와 반합을 이루어 ${th.element} 기운의 협업·시너지가 살아납니다.`,
        meaningEn: `Half-harmony with natal ${matchedOthers[0]} activates cooperative ${th.element} energy.`,
      })
    }
  }

  const interactionSummaryKo =
    interactions.length > 0
      ? `${yearInfo.year}년 ${yearInfo.hangul}년(${yearInfo.hanja})은 일간 기준 천간 **${stemShiShen}** · 지지 **${branchShiShen}** 운이며, 주요 작용으로 ${interactions.map((item) => `${item.pillarLabel} ${item.name}`).join(', ')}이(가) 나타납니다.`
      : `${yearInfo.year}년 ${yearInfo.hangul}년(${yearInfo.hanja})은 일간 기준 천간 **${stemShiShen}** · 지지 **${branchShiShen}** 운이며, 원국과의 급격한 충·형 없이 안정적으로 세운의 기운이 스며드는 해입니다.`

  const interactionSummaryEn =
    interactions.length > 0
      ? `${yearInfo.year} (${yearInfo.hanja}) activates ${stemShiShen} (stem) and ${branchShiShen} (branch), with key interactions: ${interactions.map((item) => `${item.name} (${item.pair})`).join(', ')}.`
      : `${yearInfo.year} (${yearInfo.hanja}) activates ${stemShiShen} (stem) and ${branchShiShen} (branch) smoothly without sharp clashes against the natal chart.`

  return {
    year: yearInfo.year,
    stemShiShen,
    branchShiShen,
    interactions,
    interactionSummaryKo,
    interactionSummaryEn,
  }
}

export function resolveTargetFortuneYear(requestedYear?: number): number {
  if (typeof requestedYear === 'number' && Number.isInteger(requestedYear) && requestedYear >= 1900 && requestedYear <= 2100) {
    return requestedYear
  }
  return Math.max(new Date().getFullYear(), DEFAULT_FORTUNE_YEAR)
}

function getGanZhiNumber(ganZhi: string): number {
  const gan = ganZhi.charAt(0)
  const zhi = ganZhi.charAt(1)
  return (TOJEONG_STEM_NUMBER[gan] || 5) + (TOJEONG_BRANCH_NUMBER[zhi] || 5)
}

export function getSexagenaryYear(year: number) {
  const lunar = Lunar.fromYmd(year, 1, 1)
  return lunar.getYearInGanZhi()
}

export function getSexagenaryYearInfo(year: number): SexagenaryYearInfo {
  const hanja = getSexagenaryYear(year)
  const ganHanja = hanja.charAt(0)
  const zhiHanja = hanja.charAt(1)
  const stemHangul = STEM_HANJA_TO_HANGUL[ganHanja] || ganHanja
  const branchHangul = BRANCH_HANJA_TO_HANGUL[zhiHanja] || zhiHanja
  const hangul = `${stemHangul}${branchHangul}`
  const stemElement = STEM_ELEMENT[stemHangul] || '화'
  const branchElement = BRANCH_ELEMENT[zhiHanja] || '토'
  const color = STEM_COLOR_MAP[stemHangul] || { ko: '붉은', en: 'Fire' }
  const animal = BRANCH_ANIMAL_MAP[branchHangul] || { ko: '양', en: 'Sheep' }

  return {
    year,
    hanja,
    hangul,
    stemHangul,
    branchHangul,
    stemElement,
    branchElement,
    animalKo: animal.ko,
    animalEn: animal.en,
    colorKo: color.ko,
    colorEn: color.en,
    labelKo: `${year}년 ${hangul}년(${hanja}年) · ${color.ko} ${animal.ko}의 해`,
    labelEn: `${year} (${hanja}, Year of the ${color.en} ${animal.en})`,
  }
}

export function computeTojeongFromLunar(birthLunar: Lunar, targetYear: number = DEFAULT_FORTUNE_YEAR): TojeongResult {
  const yearInfo = getSexagenaryYearInfo(targetYear)
  const birthLunarYear = birthLunar.getYear()
  const birthLunarMonth = Math.abs(birthLunar.getMonth())
  const birthLunarDay = birthLunar.getDay()

  const koreanAge = Math.max(1, targetYear - birthLunarYear + 1)

  const targetNewYearLunar = Lunar.fromYmd(targetYear, 1, 1)
  const taeseNumber = getGanZhiNumber(targetNewYearLunar.getYearInGanZhi())

  const lunarMonthObj = LunarMonth.fromYm(targetYear, birthLunarMonth)
  const monthDays = lunarMonthObj ? lunarMonthObj.getDayCount() : 30

  const targetMonthFirstDay = Lunar.fromYmd(targetYear, birthLunarMonth, 1)
  const wolgeonNumber = getGanZhiNumber(targetMonthFirstDay.getMonthInGanZhi())

  const safeDay = Math.min(birthLunarDay, monthDays)
  const targetBirthDayLunar = Lunar.fromYmd(targetYear, birthLunarMonth, safeDay)
  const iljinNumber = getGanZhiNumber(targetBirthDayLunar.getDayInGanZhi())

  const upper = ((koreanAge + taeseNumber - 1) % 8) + 1
  const middle = ((monthDays + wolgeonNumber - 1) % 6) + 1
  const lower = ((birthLunarDay + iljinNumber - 1) % 3) + 1

  const upperInfo = TOJEONG_UPPER_INFO[upper]
  const middleFlow = TOJEONG_MIDDLE_FLOW[middle]
  const lowerAdvice = TOJEONG_LOWER_ADVICE[lower]

  return {
    targetYear,
    yearGanjiKo: `${yearInfo.hangul}년`,
    yearGanjiHanja: `${yearInfo.hanja}年`,
    koreanAge,
    lunarBirthDate: `${birthLunarYear}-${pad(birthLunarMonth)}-${pad(birthLunarDay)}`,
    upper,
    middle,
    lower,
    code: `${upper}${middle}${lower}`,
    upperTrigramKo: upperInfo.trigramKo,
    upperTrigramEn: upperInfo.trigramEn,
    themeKo: upperInfo.themeKo,
    themeEn: upperInfo.themeEn,
    summaryKo: `${upperInfo.themeKo}입니다. ${middleFlow.ko} ${lowerAdvice.ko}`,
    summaryEn: `${upperInfo.themeEn}. ${middleFlow.en} ${lowerAdvice.en}`,
    taeseNumber,
    wolgeonNumber,
    iljinNumber,
  }
}



// Update mapping to handle the full name returned by getXingZuo() which usually includes '座'
const ZODIAC_FULL_MAP: Record<string, { en: string; ko: string }> = {
  '白羊座': { en: 'Aries', ko: '양자리' },
  '金牛座': { en: 'Taurus', ko: '황소자리' },
  '双子座': { en: 'Gemini', ko: '쌍둥이자리' },
  '巨蟹座': { en: 'Cancer', ko: '게자리' },
  '狮子座': { en: 'Leo', ko: '사자자리' },
  '处女座': { en: 'Virgo', ko: '처녀자리' },
  '天秤座': { en: 'Libra', ko: '천칭자리' },
  '天蝎座': { en: 'Scorpio', ko: '전갈자리' },
  '射手座': { en: 'Sagittarius', ko: '사수자리' },
  '摩羯座': { en: 'Capricorn', ko: '염소자리' },
  '水瓶座': { en: 'Aquarius', ko: '물병자리' },
  '双鱼座': { en: 'Pisces', ko: '물고기자리' },
}

export function getZodiacSign(birthDate: string, calendarType: CalendarType = 'solar'): { en: string; ko: string } {
  const parts = birthDate.split('-').map(Number)
  if (parts.length !== 3) return { en: 'Unknown', ko: '미상' }
  
  let solar: Solar
  if (calendarType === 'lunar' || calendarType === 'lunar-leap') {
    const isLeap = calendarType === 'lunar-leap'
    const monthVal = isLeap ? -parts[1] : parts[1]
    try {
      const lunar = Lunar.fromYmd(parts[0], monthVal, parts[2])
      solar = lunar.getSolar()
    } catch {
      solar = Solar.fromYmd(parts[0], parts[1], parts[2])
    }
  } else {
    solar = Solar.fromYmd(parts[0], parts[1], parts[2])
  }
  
  const xingZuo = solar.getXingZuo()
  return ZODIAC_FULL_MAP[xingZuo] || { en: xingZuo, ko: xingZuo }
}
