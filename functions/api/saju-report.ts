import { computeSaju, getZodiacSign, type CalendarType } from '../lib/saju-calculator'

type PagesContext<Env> = {
  request: Request
  env: Env
}

type PagesFunction<Env = Record<string, unknown>> = (
  context: PagesContext<Env>,
) => Response | Promise<Response>

type Env = {
  OPENAI_API_KEY?: string
  OPENAI_MODEL?: string
  ALLOWED_ORIGINS?: string
}

const corsHeaders = {
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

function buildCorsHeaders(origin: string | null, allowedOrigins?: string) {
  if (!allowedOrigins) return { 'Access-Control-Allow-Origin': '*' }
  const allowlist = new Set(allowedOrigins.split(',').map((item) => item.trim()).filter(Boolean))
  if (origin && allowlist.has(origin)) return { 'Access-Control-Allow-Origin': origin }
  return { 'Access-Control-Allow-Origin': 'null' }
}

function jsonResponse(status: number, body: Record<string, unknown>, origin: string | null, allowedOrigins?: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      ...buildCorsHeaders(origin, allowedOrigins),
      'content-type': 'application/json; charset=utf-8',
    },
  })
}



async function callOpenAI(apiKey: string, model: string, systemInstruction: string, userPrompt: string) {
  const resolvedModel = model || 'gpt-4o-mini'
  const isReasoningModel = /^(o1|o3|o4|gpt-5)/i.test(resolvedModel)
  const payload: Record<string, unknown> = {
    model: resolvedModel,
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: userPrompt },
    ],
  }
  if (isReasoningModel) {
    payload.max_completion_tokens = 6000
  } else {
    payload.temperature = 0.7
    payload.max_tokens = 4500
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    const error = (await response.json()) as Record<string, Record<string, string>>
    throw new Error(error?.error?.message || 'OpenAI API request failed')
  }
  const data = (await response.json()) as Record<string, Array<Record<string, Record<string, string>>>>
  return data?.choices?.[0]?.message?.content?.trim() || ''
}

export const onRequestOptions: PagesFunction<Env> = async ({ request, env }) => {
  const origin = request.headers.get('Origin')
  return new Response(null, {
    status: 204,
    headers: { ...corsHeaders, ...buildCorsHeaders(origin, env.ALLOWED_ORIGINS) },
  })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const origin = request.headers.get('Origin')

  let body: Record<string, string | number | boolean | undefined>
  try {
    body = await request.json()
  } catch {
    return jsonResponse(400, { error: 'Invalid body' }, origin, env.ALLOWED_ORIGINS)
  }

  const calendarType = (String(body.calendarType || 'solar')) as CalendarType
  const birthDate = String(body.birthDate || '')
  const clientName = String(body.clientName || '')
  const bloodType = String(body.bloodType || 'unknown')
  const notes = String(body.notes || '')
  const gender = String(body.gender || '')
  const requestedYear = body.targetYear !== undefined ? Number(body.targetYear) : undefined

  const zodiacData = getZodiacSign(birthDate, calendarType)
  const selectedZodiac =
    body.zodiacSign && body.zodiacSign !== 'auto' ? String(body.zodiacSign) : zodiacData.ko

  let computed: ReturnType<typeof computeSaju>
  try {
    computed = computeSaju({
      birthDate,
      birthTime: body.timeUnknown ? null : (body.birthTime ? String(body.birthTime) : null),
      timeUnknown: !!body.timeUnknown,
      calendarType: calendarType,
      timezone: String(body.timezone || 'Asia/Seoul'),
      gender,
      bloodType,
      zodiac: selectedZodiac,
      mbtiSelfEI: body.mbtiSelfEI ? String(body.mbtiSelfEI) : null,
      mbtiSelfTF: body.mbtiSelfTF ? String(body.mbtiSelfTF) : null,
      targetYear: Number.isFinite(requestedYear) ? requestedYear : undefined,
    })
  } catch (err) {
    const errorMsg = (err instanceof Error && err.message === 'INVALID_LEAP_MONTH') ? 'INVALID_LEAP_MONTH' : '사주 계산 실패';
    const detailMsg = err instanceof Error ? err.message : String(err);
    return jsonResponse(400, { error: errorMsg, detail: detailMsg }, origin, env.ALLOWED_ORIGINS)
  }

  const targetYear = computed.targetYear
  const yearInfo = computed.targetYearInfo
  const tojeong = computed.tojeong
  const strength = computed.strengthAnalysis
  const daewoon = computed.daewoon
  const currentDaewoon = daewoon.current
  const yearAnalysis = computed.targetYearAnalysis

  const hourSummaryKo = 'unknown' in computed.hour
    ? '미상'
    : `${computed.hour.stem}${computed.hour.branch}(${computed.hour.stemShiShen}/${computed.hour.branchShiShen})`
  const pillarsShiShenKo = `년주 ${computed.year.stem}${computed.year.branch}(${computed.year.stemShiShen}/${computed.year.branchShiShen}), 월주 ${computed.month.stem}${computed.month.branch}(${computed.month.stemShiShen}/${computed.month.branchShiShen}), 일주 ${computed.day.stem}${computed.day.branch}(일간/${computed.day.branchShiShen}), 시주 ${hourSummaryKo}`
  const daewoonTimelineKo = daewoon.items
    .map((d) => `${d.startAge}–${d.endAge}세(${d.startYear}–${d.endYear}) ${d.ganjiHangul}(${d.ganjiHanja}, ${d.stemShiShen}/${d.branchShiShen})${d.isCurrent ? ' [현재]' : ''}`)
    .join(' → ')
  const currentDaewoonKo = currentDaewoon
    ? `${currentDaewoon.ganjiHangul}(${currentDaewoon.ganjiHanja}) 대운 (${currentDaewoon.startAge}–${currentDaewoon.endAge}세, ${currentDaewoon.startYear}–${currentDaewoon.endYear}년, 천간 ${currentDaewoon.stemShiShen} / 지지 ${currentDaewoon.branchShiShen})`
    : '정보 없음'
  const interactionsBulletsKo = yearAnalysis.interactions.length > 0
    ? yearAnalysis.interactions
        .map((it) => `- **[${it.scope} · ${it.pillarLabel}] ${it.name}** (${it.pair}): ${it.meaningKo}`)
        .join('\n')
    : `- 원국 및 현재 대운과 급격한 충·형 없이 ${targetYear}년 ${yearInfo.hangul}년의 천간(${yearAnalysis.stemShiShen})·지지(${yearAnalysis.branchShiShen}) 기운이 차분히 스며드는 해입니다.`
  const interactionsBulletsEn = yearAnalysis.interactions.length > 0
    ? yearAnalysis.interactions
        .map((it) => `- **[${it.pillarLabel}] ${it.name}** (${it.pair}): ${it.meaningEn}`)
        .join('\n')
    : `- Smooth ${targetYear} flow (${yearAnalysis.stemShiShen}/${yearAnalysis.branchShiShen}) without sharp natal clashes.`

  const apiKey = env.OPENAI_API_KEY;
  // If no API key, return a mock response for testing
  if (!apiKey) {
    const isEn = body.lang === 'en';
    const hobby = String(body.hobby || (isEn ? 'Golf' : '골프'));
    const zodiacSign = selectedZodiac;
    const displayName = clientName || (isEn ? 'Client' : '의뢰인');
    
    const mockReport = isEn
      ? `## ${targetYear} In-Depth Saju & Tojeongbigyeol Report for ${displayName} (MOCK)
This is a local preview report generated without an OpenAI API key, using your real Four Pillars, Ten Gods (ShiShen), 10-year Daewoon cycle, ${targetYear} interactions, and Tojeongbigyeol trigram calculations.

### 1. Core Saju Strength & Balancing Element (Yongsin)
- ${strength.summaryEn}
- **Seasonal Balance (Johu)**: ${strength.johuNoteEn}

### 2. Current 10-Year Daewoon & ${yearInfo.labelEn} Interaction
- **Current Daewoon (${daewoon.directionEn})**: ${currentDaewoon ? `${currentDaewoon.ganjiHangul} (${currentDaewoon.ganjiHanja}, ages ${currentDaewoon.startAge}–${currentDaewoon.endAge}, ${currentDaewoon.stemShiShen}/${currentDaewoon.branchShiShen})` : 'N/A'}
- **${targetYear} Ten Gods**: Stem ${yearAnalysis.stemShiShen} / Branch ${yearAnalysis.branchShiShen}
${interactionsBulletsEn}

### 3. ${targetYear} Traditional Tojeongbigyeol (Trigram ${tojeong.code} · ${tojeong.upperTrigramEn})
- **Korean Age (${targetYear})**: ${tojeong.koreanAge} (Lunar Birth: ${tojeong.lunarBirthDate})
- **Trigram Breakdown**: Upper ${tojeong.upper} · Middle ${tojeong.middle} · Lower ${tojeong.lower}
- **Overall Theme**: ${tojeong.summaryEn}

### 4. ${targetYear} Monthly Outlook (Jan–Dec)
- **Jan–Mar**: Lay groundwork and leverage your Yongsin (${strength.yongsin}) habits.
- **Apr–Jun**: Momentum rises through structured partnerships and timely execution.
- **Jul–Sep**: Maintain steadiness under Fire-Earth intensity and review key contracts carefully.
- **Oct–Dec**: Harvest results, reinforce finances, and plan your next cycle.

### 5. Cross-Analysis & Estimated MBTI
- **Blood Type (${bloodType})** & **Zodiac (${zodiacSign})** cross-checked with your ${computed.day.stem} Day Master.
- **Estimated MBTI**: **${computed.estimatedMBTI}**

### 6. Saju-based ${hobby} Advice
- Keeping a calm tempo and structured routine complements your ${strength.levelEn} chart in ${hobby}.

${notes ? `### 7. Answer to Your Question
- Question: "${notes}"
- Advice: Given your ${currentDaewoon ? currentDaewoon.ganjiHanja : ''} Daewoon and ${targetYear} Trigram ${tojeong.code}, pacing your decision with clear milestones will bring the most favorable outcome.` : ''}`
      : `## ${displayName}님의 ${targetYear}년 ${yearInfo.hangul}년 심화 사주 & 토정비결 리포트 (MOCK)
오픈AI API 키가 설정되지 않은 로컬 테스트 환경에서 실제 계산된 **사주원국 십성·신강/신약·억부용신·10년 대운·${targetYear}년 정미년 합/충 작용·토정비결 ${tojeong.code}괘**를 바탕으로 생성된 미리보기 리포트입니다.

### 1. 사주원국 핵심 구조 및 신강/신약·용신 분석
- **원국 십성 배치**: ${pillarsShiShenKo}
- **신강/신약 및 용신**: ${strength.summaryKo}
- **조후(계절 균형)**: ${strength.johuNoteKo}

### 2. 현재 대운 및 ${yearInfo.labelKo} 세운 정밀 작용
- **대운 흐름 (${daewoon.direction})**: 현재 **${currentDaewoonKo}** 구간에 있습니다.
- **${targetYear}년 세운 십성**: 천간 정화(丁) **${yearAnalysis.stemShiShen}** · 지지 미토(未) **${yearAnalysis.branchShiShen}**
- **원국·대운과의 합/충/형/해 작용**:
${interactionsBulletsKo}

### 3. ${targetYear}년 ${yearInfo.hangul}년 전통 토정비결 (${tojeong.code}괘 · ${tojeong.upperTrigramKo})
- **기준 정보**: ${targetYear}년 세는 나이 **${tojeong.koreanAge}세** / 음력 생일 **${tojeong.lunarBirthDate}**
- **괘 구성**: 상괘 **${tojeong.upper}** · 중괘 **${tojeong.middle}** · 하괘 **${tojeong.lower}** (**${tojeong.code}괘**)
- **토정비결 총운**: ${tojeong.summaryKo}
- **재물·직장운**: 용신 **${strength.yongsin}**과 희신 **${strength.huisin}**의 기운을 살려 상반기에는 내실과 전문성을 다지고, 하반기에 실질적인 보상과 귀인의 도움을 이끌어내는 흐름이 길합니다.

### 4. ${targetYear}년 월별 사주 & 토정비결 상세 운세 (1월~12월)
- **1월**: 새해 계획을 세우고 현재 대운의 흐름에 맞춰 우선순위를 정돈하기 좋은 달입니다.
- **2월**: 새로운 정보나 인연이 들어오니 열린 마음으로 살펴보세요.
- **3월**: 업무·학업에서 ${yearAnalysis.stemShiShen}의 기운을 살려 주도권을 잡을 기회가 생깁니다.
- **4월**: 무리한 지출을 줄이고 문서·계약 조건을 꼼꼼히 확인하세요.
- **5월**: 협업 운이 상승하여 혼자보다 신뢰할 파트너와 함께할 때 성과가 커집니다.
- **6월**: 정미년의 화·토 기운이 강해지는 시기로, 감정 조절과 컨디션 관리가 중요합니다.
- **7월**: 상반기 흐름을 점검하고 전략을 보완하면 막혔던 부분에 돌파구가 열립니다.
- **8월**: 귀인의 조언이나 뜻밖의 좋은 소식이 기대되는 전환점입니다.
- **9월**: 실속 있는 재물 흐름이 열리며 꾸준한 실행이 빛을 발합니다.
- **10월**: 대인관계가 원만해지고 명예와 신뢰가 높아집니다.
- **11월**: 한 해의 성과를 결산하고 다음 단계를 설계하기에 길합니다.
- **12월**: 가족·지인과의 화합 속에서 안정적으로 한 해를 마무리합니다.

### 5. 별자리·혈액형 교차 분석 & 추정 MBTI
- **혈액형(${bloodType}) & 별자리(${zodiacSign})**: ${strength.level} 성향의 사주와 교차해 볼 때, 강점인 실행력을 살리되 기신(**${strength.gisin}**)이 과해지는 시점에는 한 박자 쉬어가는 균형이 필요합니다.
- **추정 MBTI**: 사주·십성·별자리·혈액형 통합 분석 결과, ${displayName}님은 **${computed.estimatedMBTI}** 성향이 가장 유력합니다.

### 6. 사주 맞춤 취미(${hobby}) 조언
- ${hobby} 활동 시 용신 **${strength.yongsin}**의 리듬처럼 일정한 루틴과 집중력을 유지하면 2027년 정미년의 기운을 가장 잘 활용할 수 있습니다.

${notes ? `### 7. 추가 질문 답변
- 질문/메모 내용: "${notes}"
- 명리학·토정비결 조언: 현재 ${currentDaewoonKo}과 ${targetYear}년 정미년(${yearAnalysis.stemShiShen}/${yearAnalysis.branchShiShen})·토정비결 ${tojeong.code}괘의 흐름상, 서두르지 않고 근거를 점검하며 단계적으로 실행할 때 가장 길한 결과를 얻을 수 있습니다.` : ''}`;

    return jsonResponse(200, {
      reportMarkdown: mockReport,
      meta: {
        fourPillars: { year: computed.year, month: computed.month, day: computed.day, hour: computed.hour },
        fiveElements: computed.fiveElements,
        shiShenCounts: computed.shiShenCounts,
        strengthAnalysis: computed.strengthAnalysis,
        daewoon: computed.daewoon,
        targetYearAnalysis: computed.targetYearAnalysis,
        estimatedMBTI: computed.estimatedMBTI,
        dayMasterStem: computed.day.stem,
        targetYear,
        targetYearLabelKo: yearInfo.labelKo,
        targetYearLabelEn: yearInfo.labelEn,
        tojeong,
        generatedAt: new Date().toISOString(),
        provider: 'mock',
      },
    }, origin, env.ALLOWED_ORIGINS);
  }

  const isEn = body.lang === 'en'
  const hobby = String(body.hobby || (isEn ? 'Golf' : '골프'))
  const displayName = clientName || (isEn ? 'the client' : '의뢰인')
  const systemInstruction = isEn
    ? `You are a master Korean Saju (Four Pillars of Destiny / Myeongrihak), Traditional Tojeongbigyeol, and Western astrology consultant.
       Write an in-depth, concrete, and richly reasoned report in English for ${targetYear} (${yearInfo.labelEn}).
       CRITICAL RULES:
       - Use Markdown formatting and separate major sections with H2 (##) headers.
       - Never write generic horoscopes. Always cite the exact provided natal pillars, Ten Gods (ShiShen), Strength/Yongsin, current 10-year Daewoon, ${targetYear} Stem-Branch interactions (combinations/clashes/punishments), and Tojeongbigyeol trigram ${tojeong.code} as explicit reasoning.
       - Address user's notes/questions specifically at the end if provided.`.trim()
    : `당신은 정통 자평명리학(사주팔자), 전통 토정비결(土亭秘訣), 서양 점성술에 정통한 최상위 전문 상담가입니다.
       반드시 **${yearInfo.labelKo}** 기준으로 깊이 있고 구체적인 심화 분석 보고서를 작성하세요.
       핵심 작성 원칙:
       - 마크다운 형식, 각 대주제는 H2(##) 제목 사용
       - 누구나에게 해당되는 뻔한 덕담이나 추상적 문장을 피할 것
       - 반드시 백엔드에서 계산된 **원국 글자·십성(십신)·신강/신약 및 억부용신/희신/기신/조후·현재 10년 대운·${targetYear}년 정미년 세운과의 합/충/형/해 상호작용·토정비결 ${tojeong.code}괘**를 구체적인 명리학적 근거로 인용하며 서술할 것
       - 대운(환경)과 ${targetYear}년 세운(사건), 토정비결 괘를 입체적으로 연결하여 실생활에서 바로 적용할 수 있는 시점·행동 전략을 제시할 것
       - 사용자의 추가 질문/메모('notes')는 명리학·토정비결 관점에서 구체적 타이밍과 조언으로 상세히 답변할 것`.trim()

  const userPrompt = isEn
    ? `Write a deeply reasoned, personalized ${targetYear} Saju & Tojeongbigyeol analysis report for ${displayName}.
       Address ${displayName} naturally by name throughout the report.

       [Calculated Chart & Myeongri Data — Cite these exact facts]
       - Name: ${clientName || 'Client'}, Gender: ${gender || 'Unknown'}, Birth: ${birthDate} (${calendarType})
       - Blood Type: ${bloodType || 'Unknown'}, Zodiac Sign: ${selectedZodiac}, Hobby: ${hobby}
       - Four Pillars & Ten Gods: ${pillarsShiShenKo}
       - Five Elements: Wood(${computed.fiveElements.목.count}), Fire(${computed.fiveElements.화.count}), Earth(${computed.fiveElements.토.count}), Metal(${computed.fiveElements.금.count}), Water(${computed.fiveElements.수.count})
       - Ten Gods Counts: ${JSON.stringify(computed.shiShenCounts)}
       - Strength & Yongsin: ${strength.summaryEn} | Seasonal Balance: ${strength.johuNoteEn}
       - 10-Year Daewoon (${daewoon.directionEn}): Current = ${currentDaewoon ? `${currentDaewoon.ganjiHangul}(${currentDaewoon.ganjiHanja}, ages ${currentDaewoon.startAge}-${currentDaewoon.endAge}, ${currentDaewoon.stemShiShen}/${currentDaewoon.branchShiShen})` : 'N/A'}
       - Target Year: ${yearInfo.labelEn} (Ten Gods: Stem ${yearAnalysis.stemShiShen} / Branch ${yearAnalysis.branchShiShen})
       - ${targetYear} Interactions with Natal Chart & Current Daewoon:
${interactionsBulletsEn}
       - ${targetYear} Tojeongbigyeol Trigram: **${tojeong.code}** (Upper ${tojeong.upper} - ${tojeong.upperTrigramEn}, Middle ${tojeong.middle}, Lower ${tojeong.lower}, Korean Age ${tojeong.koreanAge}, Lunar Birth ${tojeong.lunarBirthDate}, Summary: ${tojeong.summaryEn})

       Follow this exact structure (prioritize depth in Sections 1–5):
       1) Core Saju Interpretation & Ten Gods Structure (Visual table is in UI, don't list raw pillars as a plain bullet list; start with a warm greeting and analyze Day Master, Ten Gods balance, Strength, Yongsin/Huisin/Gisin, and seasonal Johu)
       2) Personality, Talents & Behavioral Patterns (rooted in Ten Gods & Five Elements)
       3) Current 10-Year Daewoon & ${targetYear} (${yearInfo.hanja}) Yearly Saju Outlook (explain how the current Daewoon environment interacts with ${targetYear}'s ${yearAnalysis.stemShiShen}/${yearAnalysis.branchShiShen} and the exact combinations/clashes listed above across Career, Wealth, Relationships, and Health)
       4) ${targetYear} Traditional Tojeongbigyeol Analysis (Trigram **${tojeong.code}** / ${tojeong.upperTrigramEn}: classical symbolism + modern guidance for first half vs. second half, wealth, career, family, health, and lucky habits)
       5) ${targetYear} Monthly Saju & Tojeongbigyeol Outlook (Jan–Dec: 2–3 concrete sentences per month with keyword, opportunity, caution, and recommended action)
       6) Zodiac & Blood Type Cross-Analysis (concise: key synergies, differences, and 3 actionable tips)
       7) Integrated MBTI Estimation: State the estimated MBTI as exactly **${computed.estimatedMBTI}** and explain why based on Saju Ten Gods, Zodiac, and Blood Type.
       8) Saju-based ${hobby} Style & Advice (Strengths, Improvements, Recommended Style)
       9) Answers to Additional Notes/Questions: "${notes || 'None'}"
       10) Executive Conclusion (5 crisp takeaway lines for ${targetYear})`
    : `${displayName}님을 위한 심화 **${targetYear}년 ${yearInfo.hangul}년(${yearInfo.hanja}年) 정통 사주 & 전통 토정비결 분석 보고서**를 작성해줘.
보고서 시작 부분에서 이름을 언급하며 따뜻한 인사를 건네고, 본문 전반에서 ${displayName}님의 이름을 자연스럽게 언급하며 전문 명리학 상담처럼 깊이 있게 설명해줘.

[백엔드 만세력 정밀 계산 데이터 — 반드시 본문 해설의 직접 근거로 활용할 것]
- 이름: ${displayName} / 성별: ${gender || '미상'} / 생년월일: ${birthDate} (${calendarType})
- 혈액형: ${bloodType || '미상'} / 별자리: ${zodiacData.ko} / 관심 취미: ${hobby}
- 사주원국 및 십성(십신): ${pillarsShiShenKo}
- 오행 분포: 목(${computed.fiveElements.목.count}/${computed.fiveElements.목.strength}), 화(${computed.fiveElements.화.count}/${computed.fiveElements.화.strength}), 토(${computed.fiveElements.토.count}/${computed.fiveElements.토.strength}), 금(${computed.fiveElements.금.count}/${computed.fiveElements.금.strength}), 수(${computed.fiveElements.수.count}/${computed.fiveElements.수.strength})
- 십성 분포: ${JSON.stringify(computed.shiShenCounts)}
- 신강/신약 및 용신 분석: ${strength.summaryKo}
- 조후(계절 균형) 참고: ${strength.johuNoteKo}
- 대운 방향 및 전체 흐름(${daewoon.direction}): ${daewoonTimelineKo}
- **현재 대운**: ${currentDaewoonKo}
- **${targetYear}년 세운**: ${yearInfo.labelKo} / 일간 기준 천간 정화(丁)=**${yearAnalysis.stemShiShen}**, 지지 미토(未)=**${yearAnalysis.branchShiShen}**
- **${targetYear}년 정미년과 원국·현재 대운의 합/충/형/해 작용**:
${interactionsBulletsKo}
- **${targetYear}년 전통 토정비결 144괘**: **${tojeong.code}괘** (상괘 ${tojeong.upper}: ${tojeong.upperTrigramKo}, 중괘 ${tojeong.middle}, 하괘 ${tojeong.lower} / 2027년 세는 나이 ${tojeong.koreanAge}세 / 음력 생일 ${tojeong.lunarBirthDate} / 핵심 흐름: ${tojeong.summaryKo})
- 추가 질문/메모: ${notes || '없음'}

반드시 아래 순서로 작성하되, **1~5번(정통 사주·대운·2027 정미년 세운·토정비결·월별 운세)에 가장 풍부한 깊이와 구체적 근거**를 담아줘:
1. 사주원국 심화 구조 분석 (신강/신약 · 십성 · 용신/조후)
   - 주의: 사주원국 표는 UI에서 별도 제공되므로 4기둥을 단순 나열하지 말고, ${displayName}님에 대한 인사와 함께 일간(${computed.day.stem})의 특질, 십성 분포의 강약, **${strength.level}(세력 ${strength.supportRatio}%)** 판정 근거, **용신(${strength.yongsin})·희신(${strength.huisin})·기신(${strength.gisin})** 및 조후 활용법을 깊이 있게 풀이하세요.
2. 타고난 성격, 적성 및 대인·직업 기질
   - 원국의 핵심 십성과 지장간의 흐름을 근거로 강점, 숨은 잠재력, 주의해야 할 심리 패턴을 구체적으로 설명하세요.
3. 현재 10년 대운(${currentDaewoon ? currentDaewoon.ganjiHangul : ''}) & ${targetYear}년 ${yearInfo.hangul}년(${yearInfo.hanja}年) 세운 정밀 풀이
   - 현재 대운(**${currentDaewoonKo}**)이라는 큰 계절·환경 위에 ${targetYear}년 정미년(천간 **${yearAnalysis.stemShiShen}** / 지지 **${yearAnalysis.branchShiShen}**)이 어떻게 결합하는지 분석하세요.
   - 위에서 계산된 **원국 및 현재 대운과의 합·충·형·해 작용**을 하나씩 짚어 커리어(직장/사업), 재물(수입/투자/지출), 대인·애정, 건강(화토 기운 관리 포함) 영역에 미치는 현실적 영향을 구체적으로 설명하세요.
4. ${targetYear}년 ${yearInfo.hangul}년 전통 토정비결 상세 풀이 (괘: ${tojeong.code}괘 · ${tojeong.upperTrigramKo})
   - 계산된 **${tojeong.code}괘**(상괘 ${tojeong.upper}, 중괘 ${tojeong.middle}, 하괘 ${tojeong.lower})의 전통 토정비결 상징을 격조 있게 풀어내고, 상반기/하반기 운의 분기점, 재물·직장·가정·건강운, 피해야 할 선택과 실생활 개운(開運) 처세술을 제시하세요.
5. ${targetYear}년 월별 사주 & 토정비결 운세 (${targetYear}년 1~12월)
   - 1월부터 12월까지 빠짐없이 각 월마다 **[핵심 키워드]**와 함께 기회, 주의점, 구체적 추천 행동을 2~3문장으로 작성하세요.
6. 별자리(${zodiacData.ko}) & 혈액형(${bloodType || '미상'}) 교차분석
   - 사주 원국과 별자리·혈액형의 공통점, 차이점, 일상 보완 행동 5가지를 핵심 위주로 깔끔하게 정리하세요.
7. 종합 분석 기반 추정 MBTI
   - 이번 분석 결과 추정되는 MBTI는 **${computed.estimatedMBTI}**입니다. 반드시 이 유형으로 확정하여 제시하고, 사주 십성·오행, 별자리, 혈액형과 연계해 3~4줄로 흥미롭게 설명하세요.
8. 사주 기반 ${hobby} 스타일 & 보완점
   - 강점, 개선점, 추천 플레이/활동 스타일 형태로 정리하세요.
9. 추가 메모 및 질문 답변
   - 질문 내용: "${notes || '없음'}"
   - 질문에 대해 현재 대운, ${targetYear}년 정미년 합·충 작용, 토정비결 ${tojeong.code}괘를 근거로 시기별 조언과 현실적인 해답을 제시하세요.

마지막에 "종합 요약" 섹션으로 ${displayName}님이 ${targetYear}년 정미년에 꼭 기억해야 할 핵심 5줄 요약을 추가해줘.`

  try {
    const reportMarkdown = await callOpenAI(
      apiKey,
      env.OPENAI_MODEL || 'gpt-4o-mini',
      systemInstruction,
      userPrompt,
    )
    if (!reportMarkdown) throw new Error('Empty response')

    return jsonResponse(
      200,
      {
        reportMarkdown,
        meta: {
          fourPillars: { year: computed.year, month: computed.month, day: computed.day, hour: computed.hour },
          fiveElements: computed.fiveElements,
          shiShenCounts: computed.shiShenCounts,
          strengthAnalysis: computed.strengthAnalysis,
          daewoon: computed.daewoon,
          targetYearAnalysis: computed.targetYearAnalysis,
          estimatedMBTI: computed.estimatedMBTI,
          dayMasterStem: computed.day.stem,
          targetYear,
          targetYearLabelKo: yearInfo.labelKo,
          targetYearLabelEn: yearInfo.labelEn,
          tojeong,
          generatedAt: new Date().toISOString(),
          provider: 'openai',
        },
      },
      origin,
      env.ALLOWED_ORIGINS,
    )
  } catch (err: unknown) {
    const detail = err instanceof Error ? err.message : String(err)
    let msg = detail || 'OPENAI API 호출 중 오류가 발생했습니다.'
    if (detail.includes('429')) msg = 'API 할당량 초과되었습니다. 잠시 후 다시 시도하세요.'
    return jsonResponse(502, { error: msg, detail }, origin, env.ALLOWED_ORIGINS)
  }
}
