import { useEffect, useMemo, useState, useRef } from 'react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import html2canvas from 'html2canvas'
import Layout from '../components/Layout'
import AdSense from '../components/AdSense'
import SajuWongukTable from '../components/SajuWongukTable'
import CharacterCardModal from '../components/CharacterCardModal'
import type { 
  BloodType, 
  ZodiacSign, 
  ElementKeyKo, 
  FourPillars, 
  FiveElementsMeta, 
  TojeongMeta,
  StrengthAnalysisMeta,
  DaewoonMeta,
  TargetYearAnalysisMeta,
  ReportResponse 
} from '../types/saju'
import '../styles/saju-page.css'



/**
 * Calculates Western Zodiac sign based on month and day
 */
const getZodiacSign = (month: number, day: number, lang: string): string => {
  const isKo = lang === 'ko';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return isKo ? "물병자리" : "Aquarius"; // 물병자리
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return isKo ? "물고기자리" : "Pisces";   // 물고기자리
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return isKo ? "양자리" : "Aries";    // 양자리
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return isKo ? "황소자리" : "Taurus";   // 황소자리
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return isKo ? "쌍둥이자리" : "Gemini";   // 쌍둥이자리
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return isKo ? "게자리" : "Cancer";   // 게자리
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return isKo ? "사자자리" : "Leo";      // 사자자리
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return isKo ? "처녀자리" : "Virgo";    // 처녀자리
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return isKo ? "천칭자리" : "Libra";   // 천칭자리
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return isKo ? "전갈자리" : "Scorpio"; // 전갈자리
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return isKo ? "사수자리" : "Sagittarius"; // 사수자리
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return isKo ? "염소자리" : "Capricorn"; // 염소자리
  return isKo ? "염소자리" : "Capricorn"; 
}

function normalizeFiveElements(
  raw: Record<string, { count?: number; strength?: string }> | undefined,
): FiveElementsMeta | null {
  if (!raw) return null
  const keys: ElementKeyKo[] = ['목', '화', '토', '금', '수']
  const result = {} as FiveElementsMeta
  for (const key of keys) {
    const item = raw[key]
    if (!item || typeof item.count !== 'number' || typeof item.strength !== 'string') {
      return null
    }
    result[key] = { count: item.count, strength: item.strength }
  }
  return result
}

function SajuInfo({ lang }: { lang: 'ko' | 'en' }) {
  if (lang === 'ko') {
    return (
      <section className="saju-info-section">
        <div className="info-card">
          <h3>☯️ 사주팔자란 무엇인가요?</h3>
          <p>
            사주(四柱)는 사람이 태어난 년, 월, 일, 시의 네 기둥을 말하며, 각 기둥은 천간과 지지 두 글자로 이루어져 총 8글자가 됩니다. 이를 '사주팔자'라고 부릅니다. 
            음양오행의 원리를 통해 타고난 기운과 성격, 운의 흐름을 분석하는 전통 동양 철학입니다.
          </p>
        </div>
        <div className="info-card">
          <h3>✨ Fately AI의 2027년 사주 &amp; 토정비결 분석</h3>
          <p>
            Fately는 정통 명리학 알고리즘으로 사주 원국을 정확히 도출하고, 2027년 정미년(丁未年)의 태세수·월건수·일진수를 바탕으로 전통 토정비결 144괘를 계산합니다.
            여기에 AI 해석을 결합해 2027년 신년운세, 월별 흐름, 성격과 적성을 종합 리포트로 제공합니다.
          </p>
        </div>
        <div className="info-card">
          <h3>🛡️ 개인정보 보호</h3>
          <p>
            입력하신 생년월일과 정보는 리포트 생성을 위해서만 사용되며, 별도의 서버에 저장되지 않습니다. 
            익명성을 보장하며 안전하게 서비스를 이용하실 수 있습니다.
          </p>
        </div>
      </section>
    )
  }
  return (
    <section className="saju-info-section">
      <div className="info-card">
        <h3>☯️ What is Saju?</h3>
        <p>
          Saju (Four Pillars of Destiny) is a traditional East Asian philosophical system that analyzes a person's destiny based on the year, month, day, and time of their birth. 
          By examining the balance of Yin-Yang and the Five Elements, it provides insights into one's personality and life path.
        </p>
      </div>
      <div className="info-card">
        <h3>✨ 2027 Saju &amp; Tojeongbigyeol by Fately AI</h3>
        <p>
          Fately combines authentic Saju algorithms and traditional 2027 Jeongmi-year Tojeongbigyeol (144-trigram fortune) calculations with advanced AI to deliver personalized yearly and monthly reports.
        </p>
      </div>
    </section>
  )
}

export default function SajuPage() {
  const [lang, setLang] = useState<'ko' | 'en'>('ko')
  const [clientName, setClientName] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [birthTime, setBirthTime] = useState('11:20')
  const [timeUnknown, setTimeUnknown] = useState(false)
  const [calendarType, setCalendarType] = useState<'solar' | 'lunar' | 'lunar-leap'>('solar')
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male')
  const [timezone] = useState('Asia/Seoul')
  const [notes, setNotes] = useState('')
  const [bloodType, setBloodType] = useState<BloodType>('unknown')
  const [zodiacSign, setZodiacSign] = useState<ZodiacSign>('auto')
  const [hobby, setHobby] = useState('')
  const [mbtiSelfEI, setMbtiSelfEI] = useState<'E' | 'I' | ''>('')
  const [mbtiSelfTF, setMbtiSelfTF] = useState<'T' | 'F' | ''>('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [reportMarkdown, setReportMarkdown] = useState('')
  const [fiveElements, setFiveElements] = useState<FiveElementsMeta | null>(null)
  const [fourPillars, setFourPillars] = useState<FourPillars | null>(null)
  
  const [copied, setCopied] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)
  const [isGlow, setIsGlow] = useState(false)
  const [estimatedMBTI, setEstimatedMBTI] = useState('')
  const [dayMasterStem, setDayMasterStem] = useState('')
  const [tojeong, setTojeong] = useState<TojeongMeta | null>(null)
  const [strengthAnalysis, setStrengthAnalysis] = useState<StrengthAnalysisMeta | null>(null)
  const [daewoon, setDaewoon] = useState<DaewoonMeta | null>(null)
  const [targetYearAnalysis, setTargetYearAnalysis] = useState<TargetYearAnalysisMeta | null>(null)
  const [isCharModalOpen, setIsCharModalOpen] = useState(false)

  // Split Date/Time States
  const [birthYear, setBirthYear] = useState('1995')
  const [birthMonth, setBirthMonth] = useState('05')
  const [birthDay, setBirthDay] = useState('05')
  const [birthHourBranch, setBirthHourBranch] = useState<string>('오') // Default mid-day

  const years = useMemo(() => Array.from({ length: 122 }, (_, i) => String(2027 - i)), [])
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')), [])
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')), [])
  const branches = useMemo(() => ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'], [])
  
  const branchTimeMap = useMemo<Record<string, string>>(() => ({
    '자': '00:00', '축': '02:00', '인': '04:00', '묘': '06:00', '진': '08:00', '사': '10:00',
    '오': '12:00', '미': '14:00', '신': '16:00', '유': '18:00', '술': '20:00', '해': '22:00'
  }), [])

  const branchIntervalMap: Record<string, string> = {
    '자': '23:30 ~ 01:29', '축': '01:30 ~ 03:29', '인': '03:30 ~ 05:29', '묘': '05:30 ~ 07:29',
    '진': '07:30 ~ 09:29', '사': '09:30 ~ 11:29', '오': '11:30 ~ 13:29', '미': '13:30 ~ 15:29',
    '신': '15:30 ~ 17:29', '유': '17:30 ~ 19:29', '술': '19:30 ~ 21:29', '해': '21:30 ~ 23:29'
  }

  useEffect(() => {
    setBirthDate(`${birthYear}-${birthMonth}-${birthDay}`)
  }, [birthYear, birthMonth, birthDay])

  useEffect(() => {
    setBirthTime(branchTimeMap[birthHourBranch] || '12:00')
  }, [birthHourBranch, branchTimeMap])

  // Auto-calculate Zodiac sign when month or day changes
  useEffect(() => {
    const month = parseInt(birthMonth);
    const day = parseInt(birthDay);
    if (!isNaN(month) && !isNaN(day)) {
      setZodiacSign(getZodiacSign(month, day, lang));
    }
  }, [birthMonth, birthDay, lang]);

  const reportRef = useRef<HTMLElement>(null)



  const birthTimeValue = useMemo(() => (timeUnknown ? null : birthTime), [timeUnknown, birthTime])

  const renderedMarkdown = useMemo(() => {
    if (!reportMarkdown) return ''
    const html = marked.parse(reportMarkdown) as string
    return DOMPurify.sanitize(html)
  }, [reportMarkdown])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsLoading(true)
    setError('')
    setCopied(false)

    try {
      const response = await fetch('/api/saju-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lang,
          clientName,
          birthDate,
          birthTime: birthTimeValue,
          timeUnknown,
          calendarType,
          gender,
          timezone,
          notes,
          bloodType,
          zodiacSign,
          hobby,
          mbtiSelfEI,
          mbtiSelfTF,
          targetYear: 2027,
        }),
      })

      const raw = await response.text()
      let data: ReportResponse = {}
      if (raw) {
        try {
          data = JSON.parse(raw) as ReportResponse
        } catch {
          data = { error: raw.slice(0, 400) }
        }
      }

      if (!response.ok || !data.reportMarkdown) {
        throw new Error(
          data.error ||
            data.detail ||
            `리포트 생성에 실패했습니다. (status: ${response.status})`,
        )
      }

      setReportMarkdown(data.reportMarkdown)
      const normalizedFiveElements = normalizeFiveElements(data.meta?.fiveElements)
      setFiveElements(normalizedFiveElements)
      if (data.meta?.fourPillars) {
        setFourPillars(data.meta.fourPillars)
      }
      if (data.meta?.estimatedMBTI) {
        setEstimatedMBTI(data.meta.estimatedMBTI)
      }
      if (data.meta?.dayMasterStem) {
        setDayMasterStem(data.meta.dayMasterStem)
      }
      if (data.meta?.tojeong) {
        setTojeong(data.meta.tojeong)
      } else {
        setTojeong(null)
      }
      setStrengthAnalysis(data.meta?.strengthAnalysis ?? null)
      setDaewoon(data.meta?.daewoon ?? null)
      setTargetYearAnalysis(data.meta?.targetYearAnalysis ?? null)
      

    } catch (submitError) {
      const errMsg = submitError instanceof Error ? submitError.message : '요청 실패'
      if (errMsg === 'INVALID_LEAP_MONTH') {
        const alertMsg = lang === 'ko'
          ? '선택하신 연도와 월에는 음력 윤달이 존재하지 않습니다. 윤달 여부를 다시 확인해 주세요.'
          : 'The selected year and month do not have a lunar leap month. Please verify the leap month selection.'
        alert(alertMsg)
        setError(lang === 'ko' ? '윤달을 다시 확인하세요.' : 'Please check the leap month.')
      } else {
        setError(errMsg)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = async () => {
    if (!reportMarkdown) return
    await navigator.clipboard.writeText(reportMarkdown)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  const handleDownloadImage = async () => {
    if (!reportRef.current || !reportMarkdown) return
    setIsCapturing(true)
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#f2e7d2',
        scale: 2,
        useCORS: true,
        logging: false,
        ignoreElements: (element) => {
          return (
            element.tagName === 'IFRAME' || 
            element.tagName === 'INS' || 
            element.classList.contains('adsbygoogle')
          )
        },
        onclone: (clonedDoc) => {
          const el = clonedDoc.querySelector('.report-panel') as HTMLElement
          if (el) {
            el.style.padding = '40px'
            el.style.borderRadius = '0'
          }
        },
      })
      const image = canvas.toDataURL('image/png')
      const res = await fetch(image)
      const blob = await res.blob()

      try {
        if ('showSaveFilePicker' in window) {
          const handle = await (window as unknown as Record<string, (opts: unknown) => Promise<FileSystemFileHandle>>).showSaveFilePicker({
            suggestedName: `fately-saju-${clientName || 'result'}.png`,
            types: [{
              description: 'PNG Image',
              accept: { 'image/png': ['.png'] },
            }],
          });
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          return;
        }
      } catch (e: unknown) {
        if (e && typeof e === 'object' && 'name' in e && (e as { name: string }).name === 'AbortError') return;
        console.warn('File System Access API failed, falling back...', e);
      }

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `fately-saju-${clientName || 'result'}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      setTimeout(() => URL.revokeObjectURL(url), 10000)
    } catch (err) {
      console.error('Capture failed:', err)
      setError(lang === 'ko' ? '이미지 생성 중 오류가 발생했습니다.' : 'Error generating image.')
    } finally {
      setIsCapturing(false)
    }
  }

  return (
    <Layout>
      <div className="saju-page">
        <main className="saju-wrap">
          <section className="saju-hero">
            <div className="hero-image-container">
              <img 
                src="/oh_saju_branding.png" 
                alt={lang === 'ko' ? "오선생님의 사주해석 브랜드 이미지" : "Master Oh's Saju Analysis Branding"} 
                className="hero-branding-img"
              />
            </div>
            <div className="hero-year-badge">
              {lang === 'ko'
                ? '🐑 2027년 정미년(丁未年) 신년사주 · 전통 토정비결'
                : '🐑 2027 Jeongmi Year · Saju & Tojeongbigyeol'}
            </div>
            <h1 className="saju-title">{lang === 'ko' ? '오선생님의 2027년 사주 & 토정비결' : "Master Oh's 2027 Saju & Tojeongbigyeol"}</h1>
            <p className="saju-subtitle">
              {lang === 'ko' 
                ? '명리학 기반으로 2027년 정미년 사주와 전통 토정비결 144괘를 분석하고, 혈액형·별자리 성향을 종합하여 MBTI를 추정합니다.' 
                : 'Precise 2027 Jeongmi-year Saju & traditional Korean Tojeongbigyeol analysis with integrated Blood Type, Zodiac, and MBTI insights.'}
            </p>
            
            <div className="lang-toggle" role="group" aria-label="Language" style={{ marginTop: '24px' }}>
              <button
                type="button"
                className={lang === 'ko' ? 'active' : ''}
                onClick={() => setLang('ko')}
              >
                한국어
              </button>
              <button
                type="button"
                className={lang === 'en' ? 'active' : ''}
                onClick={() => setLang('en')}
              >
                English
              </button>
            </div>
          </section>

          <div className={`saju-main-grid ${!reportMarkdown ? 'centered' : ''}`}>
            <div className="grid-left">
              {error ? <p className="error" style={{marginBottom: '16px'}}>{error}</p> : null}
              <section className="saju-card">
                <form className="saju-form" onSubmit={handleSubmit}>
                  <div className="form-group">
                    <div className="input-row">
                      <label>
                        <span>{lang === 'ko' ? '이름' : 'Name'}</span>
                        <input
                          type="text"
                          value={clientName}
                          onChange={(event) => setClientName(event.target.value)}
                          placeholder={lang === 'ko' ? "예: 김민준" : "e.g. John Doe"}
                          required
                        />
                      </label>
                      <label>
                        <span>{lang === 'ko' ? '성별' : 'Gender'}</span>
                        <select
                          value={gender}
                          onChange={(event) => setGender(event.target.value as 'male' | 'female' | 'other')}
                        >
                          <option value="male">{lang === 'ko' ? '남성' : 'Male'}</option>
                          <option value="female">{lang === 'ko' ? '여성' : 'Female'}</option>
                          <option value="other">{lang === 'ko' ? '기타' : 'Other'}</option>
                        </select>
                      </label>
                    </div>

                    <div className="input-row input-row-date">
                      <label>
                        <span>{lang === 'ko' ? '달력' : 'Calendar'}</span>
                        <select
                          value={calendarType}
                          onChange={(event) => setCalendarType(event.target.value as 'solar' | 'lunar' | 'lunar-leap')}
                        >
                          <option value="solar">{lang === 'ko' ? '양력' : 'Solar'}</option>
                          <option value="lunar">{lang === 'ko' ? '음력 (평달)' : 'Lunar (Regular)'}</option>
                          <option value="lunar-leap">{lang === 'ko' ? '음력 (윤달)' : 'Lunar (Leap)'}</option>
                        </select>
                      </label>
                      <div className="birth-split-container">
                        <span className="label-text">{lang === 'ko' ? '생년월일' : 'Birth Date'}</span>
                        <div className="split-inputs">
                          <select value={birthYear} onChange={(e) => setBirthYear(e.target.value)}>
                            {years.map(y => <option key={y} value={y}>{y}{lang === 'ko' ? '년' : ''}</option>)}
                          </select>
                          <select value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)}>
                            {months.map(m => <option key={m} value={m}>{m}{lang === 'ko' ? '월' : ''}</option>)}
                          </select>
                          <select value={birthDay} onChange={(e) => setBirthDay(e.target.value)}>
                            {days.map(d => <option key={d} value={d}>{d}{lang === 'ko' ? '일' : ''}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="input-row">
                      <div className="birth-split-container">
                        <span className="label-text">{lang === 'ko' ? '출생시간' : 'Birth Time'}</span>
                        <div className="split-inputs time-inputs">
                          <select value={birthHourBranch} onChange={(e) => setBirthHourBranch(e.target.value)} disabled={timeUnknown}>
                            {branches.map(b => (
                              <option key={b} value={b}>
                                {b}시 ({branchIntervalMap[b]})
                              </option>
                            ))}
                          </select>
                          <label className="checkbox-line compact">
                            <input
                              type="checkbox"
                              checked={timeUnknown}
                              onChange={(event) => setTimeUnknown(event.target.checked)}
                            />
                            <span>{lang === 'ko' ? '모름' : 'N/A'}</span>
                          </label>
                        </div>
                      </div>
                      <label>
                        <span>{lang === 'ko' ? '별자리(자동)' : 'Zodiac (Auto)'}</span>
                        <input
                          type="text"
                          value={zodiacSign}
                          readOnly
                          className="read-only-input"
                          style={{ background: 'rgba(0,0,0,0.05)', cursor: 'not-allowed' }}
                        />
                      </label>
                    </div>

                    <div className="input-row">
                      <label>
                        <span>{lang === 'ko' ? '혈액형' : 'Blood Type'}</span>
                        <select
                          value={bloodType}
                          onChange={(event) => setBloodType(event.target.value as BloodType)}
                        >
                          <option value="unknown">{lang === 'ko' ? '모름' : 'Unknown'}</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="O">O</option>
                          <option value="AB">AB</option>
                        </select>
                      </label>
                      <label>
                        <span>{lang === 'ko' ? '취미' : 'Hobby'}</span>
                        <input
                          type="text"
                          value={hobby}
                          onChange={(event) => setHobby(event.target.value)}
                          placeholder={lang === 'ko' ? "예: 골프, 테니스" : "e.g. Golf"}
                        />
                      </label>
                    </div>

                    <div className="input-row">
                      <label>
                        <span>{lang === 'ko' ? '에너지 충전 방식 (MBTI)' : 'Energy Recharge (MBTI)'}</span>
                        <select
                          value={mbtiSelfEI}
                          onChange={(event) => setMbtiSelfEI(event.target.value as 'E' | 'I' | '')}
                        >
                          <option value="">{lang === 'ko' ? '선택 안함 (사주 기운 우선)' : 'Not Selected (Saju priority)'}</option>
                          <option value="E">{lang === 'ko' ? '사람들과 함께 대화 (E)' : 'With others (E)'}</option>
                          <option value="I">{lang === 'ko' ? '혼자 조용히 휴식 (I)' : 'Alone in quiet (I)'}</option>
                        </select>
                      </label>
                      <label>
                        <span>{lang === 'ko' ? '의사결정 스타일 (MBTI)' : 'Decision Style (MBTI)'}</span>
                        <select
                          value={mbtiSelfTF}
                          onChange={(event) => setMbtiSelfTF(event.target.value as 'T' | 'F' | '')}
                        >
                          <option value="">{lang === 'ko' ? '선택 안함 (사주 기운 우선)' : 'Not Selected (Saju priority)'}</option>
                          <option value="T">{lang === 'ko' ? '객관적 사실과 논리 (T)' : 'Logic & Facts (T)'}</option>
                          <option value="F">{lang === 'ko' ? '주변 공감과 감정 (F)' : 'Empathy & Feelings (F)'}</option>
                        </select>
                      </label>
                    </div>

                    <label className="full">
                      <span>{lang === 'ko' ? '추가 질문' : 'Additional Questions'}</span>
                      <input
                        type="text"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        placeholder={lang === 'ko' ? "예: 2027년 이직운, 토정비결 재물운" : "e.g. Career & fortune in 2027"}
                      />
                    </label>

                    <div className="actions">
                      <button type="submit" disabled={isLoading} className={isLoading ? 'loading' : 'btn-primary'}>
                        {isLoading ? (lang === 'ko' ? '🔄 생성 중...' : '🔄 Generating...') : (lang === 'ko' ? '✨ 분석 보고서 생성' : '✨ Generate Report')}
                      </button>
                      <div className="sub-actions">
                        <button type="button" className="ghost" onClick={handleDownloadImage} disabled={!reportMarkdown || isCapturing}>
                          {isCapturing ? '📸' : (lang === 'ko' ? '🖼️ 이미지' : '🖼️ Image')}
                        </button>
                        <button type="button" className="ghost" onClick={handleCopy} disabled={!reportMarkdown}>
                          {copied ? '✅' : (lang === 'ko' ? '📋 복사' : '📋 Copy')}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </section>

              <SajuInfo lang={lang} />
            </div>

            <div className="grid-right">

              <section 
                className={`report-panel ${isGlow ? 'glow' : ''}`} 
                ref={reportRef}
                onClick={() => setIsGlow(!isGlow)}
                title={lang === 'ko' ? '클릭하여 오라 효과 토글' : 'Click to toggle aura effect'}
              >
                <h2>{lang === 'ko' ? '2027년 사주 & 토정비결 분석 리포트' : '2027 Saju & Tojeongbigyeol Report'}</h2>
            
                {reportMarkdown && (
                  <div 
                    className="character-card-trigger-banner"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCharModalOpen(true);
                    }}
                  >
                    <div className="banner-left">
                      <span className="banner-emoji">🔮</span>
                      <div className="banner-text">
                        <h4>{lang === 'ko' ? '나의 성격 & MBTI 캐릭터 카드 확인' : 'View My Personality & MBTI Card'}</h4>
                        <p>
                          {lang === 'ko' 
                            ? '전통 사주와 MBTI의 신비로운 성향 분석 카드를 확인하고 저장해 보세요!' 
                            : 'Explore and download your beautiful Saju & MBTI character profile!'}
                        </p>
                      </div>
                    </div>
                    <span className="banner-arrow">➔</span>
                  </div>
                )}

                {reportMarkdown && <AdSense client="ca-pub-8118093904469504" slot="1122334455" />}

                <div className="report-content">
                  {tojeong ? (
                    <div className="tojeong-summary-card" aria-label={lang === 'ko' ? '2027년 전통 토정비결 괘 요약' : '2027 Tojeongbigyeol Trigram Summary'}>
                      <div className="tojeong-card-header">
                        <span className="tojeong-year-tag">
                          {lang === 'ko'
                            ? `📜 ${tojeong.targetYear}년 ${tojeong.yearGanjiKo}(${tojeong.yearGanjiHanja}) 전통 토정비결`
                            : `📜 ${tojeong.targetYear} Traditional Tojeongbigyeol (${tojeong.yearGanjiHanja})`}
                        </span>
                        <span className="tojeong-code-badge">
                          {lang === 'ko' ? `${tojeong.code}괘` : `Trigram ${tojeong.code}`}
                        </span>
                      </div>
                      <div className="tojeong-trigram-row">
                        <div className="tojeong-trigram-chip">
                          <span>{lang === 'ko' ? '상괘' : 'Upper'}</span>
                          <strong>{tojeong.upper}</strong>
                        </div>
                        <div className="tojeong-trigram-chip">
                          <span>{lang === 'ko' ? '중괘' : 'Middle'}</span>
                          <strong>{tojeong.middle}</strong>
                        </div>
                        <div className="tojeong-trigram-chip">
                          <span>{lang === 'ko' ? '하괘' : 'Lower'}</span>
                          <strong>{tojeong.lower}</strong>
                        </div>
                        <div className="tojeong-meta-info">
                          <strong>{lang === 'ko' ? tojeong.upperTrigramKo : tojeong.upperTrigramEn}</strong>
                          <span>
                            {lang === 'ko'
                              ? `세는 나이 ${tojeong.koreanAge}세 · 음력 ${tojeong.lunarBirthDate}`
                              : `Korean Age ${tojeong.koreanAge} · Lunar ${tojeong.lunarBirthDate}`}
                          </span>
                        </div>
                      </div>
                      <p className="tojeong-summary-text">
                        {lang === 'ko' ? tojeong.summaryKo : tojeong.summaryEn}
                      </p>
                    </div>
                  ) : null}

                  {fourPillars ? <SajuWongukTable fourPillars={fourPillars} lang={lang} /> : null}

              {fiveElements ? (
                <div className="elements-bar" aria-label="오행 분포 색상 요약">
                  {(
                    [
                      ['목', 'wood', 'Wood'],
                      ['화', 'fire', 'Fire'],
                      ['토', 'earth', 'Earth'],
                      ['금', 'metal', 'Metal'],
                      ['수', 'water', 'Water'],
                    ] as Array<[ElementKeyKo, string, string]>
                  ).map(([key, klass, enLabel]) => {
                    const strengthMap: Record<string, string> = {
                      '강함': 'Strong',
                      '중간': 'Neutral',
                      '약함': 'Weak',
                      '부족': 'Lacking'
                    };
                    const strength = fiveElements[key].strength;
                    const displayStrength = lang === 'ko' ? strength : (strengthMap[strength] || strength);

                    return (
                      <div key={key} className={`element-chip ${klass}`}>
                        <strong>{lang === 'ko' ? key : enLabel}</strong>
                        <span>
                          {fiveElements[key].count} / {displayStrength}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {strengthAnalysis || daewoon || targetYearAnalysis ? (
                <div className="myeongri-deep-panel" aria-label={lang === 'ko' ? '명리 심화 분석 요약' : 'In-Depth Saju Summary'}>
                  <h3 className="deep-panel-title">
                    {lang === 'ko' ? '2. 명리 심화 분석 (신강/신약 · 10년 대운 · 2027 정미년 작용)' : '2. In-Depth Analysis (Strength · Daewoon · 2027 Interactions)'}
                  </h3>

                  {strengthAnalysis ? (
                    <div className="deep-subcard">
                      <div className="deep-subcard-header">
                        <strong>{lang === 'ko' ? '⚖️ 신강/신약 & 용신' : '⚖️ Chart Strength & Balancing Element'}</strong>
                        <span className="strength-pill">
                          {lang === 'ko'
                            ? `${strengthAnalysis.level} (${strengthAnalysis.supportRatio}%)`
                            : `${strengthAnalysis.levelEn} (${strengthAnalysis.supportRatio}%)`}
                        </span>
                      </div>
                      <div className="deep-badges-row">
                        <span className={`trait-badge ${strengthAnalysis.deukRyeong ? 'on' : ''}`}>
                          {lang === 'ko' ? `득령(월지) ${strengthAnalysis.deukRyeong ? '✓' : '·'}` : `Deukryeong ${strengthAnalysis.deukRyeong ? '✓' : '·'}`}
                        </span>
                        <span className={`trait-badge ${strengthAnalysis.deukJi ? 'on' : ''}`}>
                          {lang === 'ko' ? `득지(일지) ${strengthAnalysis.deukJi ? '✓' : '·'}` : `Deukji ${strengthAnalysis.deukJi ? '✓' : '·'}`}
                        </span>
                        <span className={`trait-badge ${strengthAnalysis.deukSe ? 'on' : ''}`}>
                          {lang === 'ko' ? `득세(세력) ${strengthAnalysis.deukSe ? '✓' : '·'}` : `Deukse ${strengthAnalysis.deukSe ? '✓' : '·'}`}
                        </span>
                        <span className="element-role-badge yongsin">
                          {lang === 'ko' ? `용신: ${strengthAnalysis.yongsin}` : `Yongsin: ${strengthAnalysis.yongsin}`}
                        </span>
                        <span className="element-role-badge huisin">
                          {lang === 'ko' ? `희신: ${strengthAnalysis.huisin}` : `Huisin: ${strengthAnalysis.huisin}`}
                        </span>
                        <span className="element-role-badge gisin">
                          {lang === 'ko' ? `기신: ${strengthAnalysis.gisin}` : `Gisin: ${strengthAnalysis.gisin}`}
                        </span>
                      </div>
                      <p className="deep-note-text">
                        {lang === 'ko' ? strengthAnalysis.johuNoteKo : strengthAnalysis.johuNoteEn}
                      </p>
                    </div>
                  ) : null}

                  {daewoon && daewoon.items.length > 0 ? (
                    <div className="deep-subcard">
                      <div className="deep-subcard-header">
                        <strong>
                          {lang === 'ko'
                            ? `🌊 10년 대운 흐름 (${daewoon.direction})`
                            : `🌊 10-Year Daewoon Cycle (${daewoon.directionEn})`}
                        </strong>
                        {daewoon.current ? (
                          <span className="current-daewoon-tag">
                            {lang === 'ko'
                              ? `현재 대운: ${daewoon.current.ganjiHangul}(${daewoon.current.ganjiHanja}) · ${daewoon.current.startAge}~${daewoon.current.endAge}세`
                              : `Current: ${daewoon.current.ganjiHangul} (${daewoon.current.ganjiHanja}) · Ages ${daewoon.current.startAge}–${daewoon.current.endAge}`}
                          </span>
                        ) : null}
                      </div>
                      <div className="daewoon-strip">
                        {daewoon.items.slice(0, 8).map((item) => (
                          <div key={item.index} className={`daewoon-chip ${item.isCurrent ? 'active' : ''}`}>
                            <span className="dw-age">{item.startAge}세</span>
                            <strong className="dw-ganji">{item.ganjiHanja}</strong>
                            <span className="dw-hangul">{item.ganjiHangul}</span>
                            <span className="dw-shishen">{item.stemShiShen}·{item.branchShiShen}</span>
                            {item.isCurrent ? <span className="dw-now">{lang === 'ko' ? '현재' : 'Now'}</span> : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {targetYearAnalysis ? (
                    <div className="deep-subcard">
                      <div className="deep-subcard-header">
                        <strong>
                          {lang === 'ko'
                            ? `🔥 ${targetYearAnalysis.year}년 정미년(丁未) 세운 작용`
                            : `🔥 ${targetYearAnalysis.year} Jeongmi (丁未) Interactions`}
                        </strong>
                        <span className="year-shishen-tag">
                          {lang === 'ko'
                            ? `천간 ${targetYearAnalysis.stemShiShen} · 지지 ${targetYearAnalysis.branchShiShen}`
                            : `Stem ${targetYearAnalysis.stemShiShen} · Branch ${targetYearAnalysis.branchShiShen}`}
                        </span>
                      </div>
                      {targetYearAnalysis.interactions.length > 0 ? (
                        <ul className="interaction-list">
                          {targetYearAnalysis.interactions.map((it, idx) => {
                            const isHarmony = it.type.includes('합')
                            return (
                              <li key={`${it.pillarLabel}-${it.name}-${idx}`} className={`interaction-item ${isHarmony ? 'harmony' : 'clash'}`}>
                                <div className="interaction-head">
                                  <span className={`interaction-type-pill ${isHarmony ? 'harmony' : 'clash'}`}>
                                    {it.scope} · {it.type}
                                  </span>
                                  <strong>{it.name}</strong>
                                  <span className="interaction-pair">{it.pair}</span>
                                </div>
                                <p>{lang === 'ko' ? it.meaningKo : it.meaningEn}</p>
                              </li>
                            )
                          })}
                        </ul>
                      ) : (
                        <p className="deep-note-text">
                          {lang === 'ko'
                            ? '원국 및 현재 대운과의 급격한 충·형 없이 정미년 세운의 기운이 안정적으로 작용합니다.'
                            : 'No sharp clashes against your natal chart or current Daewoon; 2027 energy flows steadily.'}
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {renderedMarkdown ? (
                <div 
                  className="markdown-body" 
                  dangerouslySetInnerHTML={{ __html: renderedMarkdown }} 
                />
              ) : (
                <div className="no-report-placeholder">
                  <p>{lang === 'ko' ? '위의 양식을 작성하고 리포트 생성 버튼을 눌러주세요.' : 'Fill out the form above and click Generate Report.'}</p>
                </div>
              )}
            </div>
          </section>
          
              {reportMarkdown && <AdSense client="ca-pub-8118093904469504" slot="5544332211" />}
            </div>
          </div>
        </main>
      </div>
      <CharacterCardModal
        isOpen={isCharModalOpen}
        onClose={() => setIsCharModalOpen(false)}
        dayMasterStem={dayMasterStem}
        estimatedMBTI={estimatedMBTI}
        clientName={clientName}
        lang={lang}
      />
    </Layout>
  )
}
