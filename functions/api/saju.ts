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
  let body: Record<string, string>
  try {
    body = await request.json()
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  const apiKey = env.OPENAI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'OPENAI API 키가 설정되지 않았습니다.' }), {
      status: 500,
      headers: {
        ...corsHeaders,
        ...buildCorsHeaders(origin, env.ALLOWED_ORIGINS),
        'content-type': 'application/json',
      },
    })
  }

  const birthDateStr = `${body.birthYear}-${String(body.birthMonth).padStart(2, '0')}-${String(body.birthDay).padStart(2, '0')}`
  const birthCalendar = (body.birthCalendar || 'solar') as CalendarType
  const zodiacData = getZodiacSign(birthDateStr, birthCalendar)
  const zodiacKo = zodiacData.ko

  let computed: ReturnType<typeof computeSaju>
  try {
    computed = computeSaju({
      birthDate: birthDateStr,
      birthHourBranch: body.birthHour,
      timeUnknown: !body.birthHour,
      calendarType: birthCalendar,
      timezone: 'Asia/Seoul',
      gender: body.gender || null,
      bloodType: body.bloodType || 'unknown',
      zodiac: zodiacKo,
      mbtiSelfEI: body.mbtiSelfEI || null,
      mbtiSelfTF: body.mbtiSelfTF || null,
    })
  } catch (err) {
    const errorMsg = (err instanceof Error && err.message === 'INVALID_LEAP_MONTH') ? 'INVALID_LEAP_MONTH' : 'Saju computation failed';
    const detailMsg = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: errorMsg, detail: detailMsg }), {
      status: 400,
      headers: {
        ...corsHeaders,
        ...buildCorsHeaders(origin, env.ALLOWED_ORIGINS),
        'content-type': 'application/json',
      }
    })
  }
  const targetYear = computed.targetYear
  const yearInfo = computed.targetYearInfo
  const tojeong = computed.tojeong
  const strength = computed.strengthAnalysis
  const daewoon = computed.daewoon
  const currentDaewoon = daewoon.current
  const yearAnalysis = computed.targetYearAnalysis

  const isEn = body.lang === 'en'
  const hobby = body.hobby || (isEn ? 'Golf' : '골프')
  const systemInstruction = isEn 
    ? `You are a master Korean Saju (Four Pillars of Destiny), Tojeongbigyeol, and astrology consultant.
       Write a deeply reasoned report in English for ${targetYear} (${yearInfo.labelEn}) citing the exact calculated Ten Gods, Strength/Yongsin, Daewoon, ${targetYear} interactions, and Tojeongbigyeol trigram ${tojeong.code}.
       Use Markdown formatting and separate sections with H2 (##) headers.`
    : `당신은 정통 자평명리학(사주팔자), 전통 토정비결(土亭秘訣), 점성술 전문 상담가입니다.
       반드시 ${yearInfo.labelKo} 기준으로 계산된 십성·신강/신약·용신·현재 대운·${targetYear}년 합/충·토정비결 ${tojeong.code}괘를 직접 근거로 인용하며 작성하세요.
       결과는 마크다운으로 작성하고, 각 섹션을 H2(##)로 분리하세요.`.trim()

  const userPrompt = isEn
    ? `Write a ${targetYear} In-Depth Saju & Tojeongbigyeol analysis report based on the following:
       - Name: ${body.clientName || 'Client'}
       - Birth: ${body.birthYear}-${String(body.birthMonth).padStart(2, '0')}-${String(body.birthDay).padStart(2, '0')} (${body.birthCalendar || 'solar'})
       - Gender: ${body.gender || 'Unknown'}, Blood Type: ${body.bloodType || 'Unknown'}
       - Zodiac Sign: ${zodiacData.en}
       - Strength & Yongsin: ${strength.summaryEn} | Johu: ${strength.johuNoteEn}
       - Current Daewoon (${daewoon.directionEn}): ${currentDaewoon ? `${currentDaewoon.ganjiHangul}(${currentDaewoon.ganjiHanja}, ages ${currentDaewoon.startAge}-${currentDaewoon.endAge}, ${currentDaewoon.stemShiShen}/${currentDaewoon.branchShiShen})` : 'N/A'}
       - Target Year: ${yearInfo.labelEn} | ${yearAnalysis.interactionSummaryEn}
       - ${targetYear} Tojeongbigyeol Trigram: Code ${tojeong.code} (Upper ${tojeong.upper} - ${tojeong.upperTrigramEn}, Middle ${tojeong.middle}, Lower ${tojeong.lower}, Korean Age ${tojeong.koreanAge}, Summary: ${tojeong.summaryEn})
       - Full Saju Data: ${JSON.stringify(computed)}

       Follow this order:
       1) Core Saju Interpretation & Strength/Yongsin/Ten Gods (Visual table is in UI, don't list raw pillars as text list)
       2) Five Elements Balance & Personality
       3) Current Daewoon & ${targetYear} (${yearInfo.hanja}) Yearly Saju Outlook (cite interactions & Ten Gods)
       4) ${targetYear} Traditional Tojeongbigyeol Analysis (Trigram **${tojeong.code}** / ${tojeong.upperTrigramEn})
       5) ${targetYear} Monthly Outlook (1-12, 2-3 actionable sentences each)
       6) Zodiac & Blood Type Cross-Analysis
       7) Integrated MBTI Estimation: State the estimated MBTI as exactly **${computed.estimatedMBTI}**.
       8) Conclusion (5 lines)
       9) Saju-based ${hobby} Style & Advice (Last section, exclude specific training plans)`
    : `다음 만세력 정밀 데이터를 바탕으로 **${targetYear}년 ${yearInfo.hangul}년(${yearInfo.hanja}年) 심화 사주 및 전통 토정비결 리포트**를 작성해줘.
- 이름: ${body.clientName || '의뢰인'}
- 생년월일: ${body.birthYear}-${String(body.birthMonth).padStart(2, '0')}-${String(body.birthDay).padStart(2, '0')} (${body.birthCalendar || 'solar'})
- 성별: ${body.gender || '미상'}, 혈액형: ${body.bloodType || '미상'}
- 별자리(양력 기준): ${zodiacKo}
- 신강/신약 및 용신: ${strength.summaryKo} / 조후: ${strength.johuNoteKo}
- 현재 대운(${daewoon.direction}): ${currentDaewoon ? `${currentDaewoon.ganjiHangul}(${currentDaewoon.ganjiHanja}, ${currentDaewoon.startAge}~${currentDaewoon.endAge}세, ${currentDaewoon.stemShiShen}/${currentDaewoon.branchShiShen})` : '정보 없음'}
- ${targetYear}년 세운 작용: ${yearAnalysis.interactionSummaryKo}
- ${targetYear}년 전통 토정비결 괘: **${tojeong.code}괘** (상괘 ${tojeong.upper}: ${tojeong.upperTrigramKo}, 중괘 ${tojeong.middle}, 하괘 ${tojeong.lower} / 세는 나이 ${tojeong.koreanAge}세 / 핵심 흐름: ${tojeong.summaryKo})
- 상세 사주원국 데이터: ${JSON.stringify(computed)}
- 관심 취미: ${hobby}

반드시 아래 순서로, 계산된 십성·신강/신약·용신·현재 대운·2027년 합/충·토정비결 괘를 구체적 근거로 인용하여 작성:
1) 사주 핵심 해석 (신강/신약·십성·용신/조후 포함, 텍스트로 4기둥 단순 나열 금지)
2) 오행 균형/불균형 및 성격·적성
3) 현재 대운 & ${targetYear}년 ${yearInfo.hangul}년(${yearInfo.hanja}年) 종합사주 (합/충/형/해 및 커리어/재물/관계/건강)
4) ${targetYear}년 전통 토정비결 풀이 (괘: ${tojeong.code}괘 · ${tojeong.upperTrigramKo} — 총운, 상반기·하반기 흐름, 개운 조언)
5) ${targetYear}년 월별 사주 & 토정비결 (${targetYear}년 1~12월, 각 월 2~3문장)
6) 별자리 & 혈액형 교차분석 (공통점, 차이점, 보완 행동 5가지)
7) 종합 분석 기반 추정 MBTI: **${computed.estimatedMBTI}** 확정 및 근거 설명
8) 종합 결론(5줄)
9) 사주 맞춤 ${hobby} 스타일 & 보완점 (마지막 배치, 구체적 훈련 플랜 제외)`

  try {
    const report = await callOpenAI(apiKey, env.OPENAI_MODEL || 'gpt-4o-mini', systemInstruction, userPrompt)
    return new Response(
      JSON.stringify({
        report,
        meta: {
          fourPillars: {
            year: computed.year,
            month: computed.month,
            day: computed.day,
            hour: computed.hour,
          },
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
        },
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          ...buildCorsHeaders(origin, env.ALLOWED_ORIGINS),
          'content-type': 'application/json',
        },
      },
    )
  } catch (err: unknown) {
    const detail = err instanceof Error ? err.message : String(err)
    return new Response(JSON.stringify({ error: detail }), {
      status: 502,
      headers: {
        ...corsHeaders,
        ...buildCorsHeaders(origin, env.ALLOWED_ORIGINS),
        'content-type': 'application/json',
      },
    })
  }
}
