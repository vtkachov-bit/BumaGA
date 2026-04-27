import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'

export const Route = createFileRoute('/')({
  component: AcceptPrint,
})

// ─── DATA ─────────────────────────────────────────────────────────────────────

const services = [
  { emoji: '🪪', name: 'Візитки', desc: 'Стандартні та нестандартні формати, матові й глянсові покриття, двосторонній друк. Від 100 штук.' },
  { emoji: '📄', name: 'Флаєри', desc: 'Рекламні флаєри A5, A6, DL. Офсетний або цифровий друк. Швидко і без переплат.' },
  { emoji: '📚', name: 'Буклети', desc: 'Tri-fold, Z-fold, 4 сторінки. Якісний ламінат та УФ-лак на замовлення.' },
  { emoji: '🖼️', name: 'Банери', desc: 'Банерна тканина, сітка, плівка. Підходить для внутрішньої та зовнішньої реклами.' },
  { emoji: '🏷️', name: 'Наклейки', desc: 'Вирубні наклейки будь-якої форми на полівінілхлоридній основі або папері.' },
  { emoji: '🖨️', name: 'Широкоформатний друк', desc: 'Плакати, постери, фотошпалери, стенди виставкові — до 5 метрів шириною.' },
  { emoji: '📦', name: 'Поліграфія для бізнесу', desc: 'Фірмові бланки, конверти, папки, бейджі, меню та корпоративна документація.' },
]

const whyCards = [
  { num: '01', title: 'Сертифіковане обладнання', desc: 'Працюємо на друкарських машинах провідних виробників — Heidelberg, HP Latex, Roland. Результат стабільний незалежно від тиражу.' },
  { num: '02', title: 'Термін: 1–3 дні', desc: 'Більшість замовлень виконуємо за 24–72 години. Термінові замовлення — в день звернення за погодженням.' },
  { num: '03', title: 'Контроль якості', desc: 'Кожен тираж проходить перевірку до передачі клієнту. Ми несемо відповідальність за результат.' },
  { num: '04', title: 'Прозоре ціноутворення', desc: 'Ціна, яку ми погодили — це кінцева ціна. Жодних прихованих доплат або несподіванок на етапі видачі.' },
  { num: '05', title: 'Власна дизайн-студія', desc: 'Якщо у вас немає готового макету — підготуємо самостійно. Кваліфіковані дизайнери в штаті.' },
  { num: '06', title: 'Доставка по Дніпру', desc: 'Безкоштовна доставка в межах Дніпра при замовленні від 1000 грн. Нова Пошта по всій Україні.' },
]

const productTypes = ['Візитки', 'Флаєри', 'Буклети', 'Банери', 'Наклейки', 'Плакати', 'Конверти']
const formats: Record<string, string[]> = {
  'Візитки': ['90×50 мм', '85×55 мм', '90×90 мм'],
  'Флаєри': ['A6 (105×148)', 'A5 (148×210)', 'DL (99×210)'],
  'Буклети': ['A4 (210×297)', 'A3 (297×420)'],
  'Банери': ['1×2 м', '2×3 м', '3×6 м', 'Нестандарт'],
  'Наклейки': ['50×50 мм', '100×100 мм', 'Нестандарт'],
  'Плакати': ['A3', 'A2', 'A1', 'A0'],
  'Конверти': ['C6 (114×162)', 'C5 (162×229)', 'C4 (229×324)'],
}
const materials = ['Крейдований 130г', 'Крейдований 170г', 'Дизайн-картон 300г', 'Матова плівка', 'Банерна тканина']

const basePrices: Record<string, number> = {
  'Візитки': 0.12, 'Флаєри': 0.25, 'Буклети': 1.2, 'Банери': 85,
  'Наклейки': 0.35, 'Плакати': 18, 'Конверти': 0.9,
}
const materialMult: Record<string, number> = {
  'Крейдований 130г': 1, 'Крейдований 170г': 1.15, 'Дизайн-картон 300г': 1.4,
  'Матова плівка': 1.6, 'Банерна тканина': 1,
}

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

function LeafletMap() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current) return

    if (!document.querySelector('link[data-leaflet]')) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      link.setAttribute('data-leaflet', 'true')
      link.crossOrigin = ''
      document.head.appendChild(link)
    }

    const loadJs = () =>
      new Promise<void>((resolve, reject) => {
        const w = window as unknown as { L?: unknown }
        if (w.L) return resolve()
        const existing = document.querySelector('script[data-leaflet]') as HTMLScriptElement | null
        if (existing) {
          existing.addEventListener('load', () => resolve())
          existing.addEventListener('error', () => reject(new Error('leaflet')))
          return
        }
        const script = document.createElement('script')
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
        script.setAttribute('data-leaflet', 'true')
        script.crossOrigin = ''
        script.onload = () => resolve()
        script.onerror = () => reject(new Error('leaflet'))
        document.head.appendChild(script)
      })

    let cancelled = false
    let map: { remove: () => void } | null = null

    loadJs()
      .then(() => {
        if (cancelled || !containerRef.current) return
        const L = (window as unknown as { L?: any }).L
        if (!L) return

        const center: [number, number] = [48.4647, 35.0462]
        const instance = L.map(containerRef.current, {
          scrollWheelZoom: false,
          zoomControl: true,
        }).setView(center, 12)
        map = instance

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap',
          maxZoom: 19,
        }).addTo(instance)

        const points: Array<[number, number]> = [
          [48.4647, 35.0462],
          [48.4501, 35.0398],
          [48.4710, 35.0192],
          [48.4825, 35.0701],
          [48.4408, 35.0612],
        ]
        points.forEach((p) => {
          L.marker(p).addTo(instance).bindPopup('Акцепт Принт')
        })
      })
      .catch(() => {
        /* offline / blocked CDN — silently no-op */
      })

    return () => {
      cancelled = true
      if (map) {
        map.remove()
        map = null
      }
    }
  }, [])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
}

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = [
    { href: '#about', label: 'Про нас' },
    { href: '#services', label: 'Послуги' },
    { href: '#calculator', label: 'Калькулятор' },
    { href: '#gallery', label: 'Галерея' },
    { href: '#contacts', label: 'Контакти' },
  ]

  const scrollTo = (id: string) => {
    setMenuOpen(false)
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <header className={`ap-header${scrolled ? ' scrolled' : ''}`}>
        <div className="ap-header-inner">
          <a href="#hero" className="ap-logo" onClick={e => { e.preventDefault(); scrollTo('#hero') }}>
            <div className="ap-logo-icon">АП</div>
            <div className="ap-logo-text">
              <span className="ap-logo-name">Акцепт Принт</span>
              <span className="ap-logo-sub">Поліграфія</span>
            </div>
          </a>
          <nav className="ap-nav">
            {navLinks.map(l => (
              <a key={l.href} href={l.href} onClick={e => { e.preventDefault(); scrollTo(l.href) }}>{l.label}</a>
            ))}
            <a href="#calculator" className="ap-header-cta" onClick={e => { e.preventDefault(); scrollTo('#calculator') }}>
              Розрахувати вартість
            </a>
          </nav>
          <button className="ap-burger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Меню">
            <span style={menuOpen ? { transform: 'rotate(45deg) translate(5px, 5px)' } : {}} />
            <span style={menuOpen ? { opacity: 0 } : {}} />
            <span style={menuOpen ? { transform: 'rotate(-45deg) translate(5px, -5px)' } : {}} />
          </button>
        </div>
      </header>
      <div className={`ap-mobile-menu${menuOpen ? ' open' : ''}`}>
        {navLinks.map(l => (
          <a key={l.href} href={l.href} onClick={e => { e.preventDefault(); scrollTo(l.href) }}>{l.label}</a>
        ))}
        <a href="#calculator" style={{ background: '#f97316', color: 'white', fontWeight: 600 }} onClick={e => { e.preventDefault(); scrollTo('#calculator') }}>
          Розрахувати вартість
        </a>
      </div>
    </>
  )
}

function Hero() {
  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <section id="hero" className="ap-hero">
      <div className="ap-hero-inner">
        <div>
          <div className="ap-hero-badge">
            <span /> Понад 10 років у поліграфії
          </div>
          <h1>
            Друк, який<br /><em>говорить</em> за ваш бренд
          </h1>
          <p className="ap-hero-sub">
            Виготовляємо поліграфічну продукцію будь-якої складності — від простих візиток до масштабних рекламних кампаній.
            Точно в строк, без компромісів з якістю.
          </p>
          <div className="ap-hero-actions">
            <button className="ap-btn-primary" onClick={() => scrollTo('#calculator')}>
              Розрахувати вартість →
            </button>
            <button className="ap-btn-outline" onClick={() => scrollTo('#contacts')}>
              Зв'язатися
            </button>
          </div>
          <div className="ap-hero-stats">
            <div className="ap-stat"><strong>2 800+</strong><span>виконаних замовлень</span></div>
            <div className="ap-stat"><strong>10+</strong><span>років досвіду</span></div>
            <div className="ap-stat"><strong>98%</strong><span>повторних клієнтів</span></div>
          </div>
        </div>
        <div className="ap-hero-visual">
          <div className="ap-hero-card" style={{ marginBottom: 0 }}>
            <div className="ap-print-preview">
              <img
                src="https://images.unsplash.com/photo-1623305465231-d884ce752d59?w=1100&q=80&auto=format&fit=crop"
                alt="Брендовані матеріали — візитки та поліграфічна продукція"
                loading="lazy"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(30,58,95,0.45) 0%, rgba(30,58,95,0.7) 100%)',
                  pointerEvents: 'none',
                }}
              />
              <span style={{ position: 'relative', zIndex: 1, textAlign: 'center', lineHeight: 1.3, fontSize: 14, fontWeight: 600, letterSpacing: 0.3 }}>
                Акцепт Принт
              </span>
            </div>
          </div>
          <div className="ap-hero-card-row" style={{ marginTop: 16 }}>
            <div className="ap-mini-card">
              <div className="ap-mini-icon blue">⚡</div>
              <div className="ap-mini-text">
                <strong>Швидко</strong>
                <span>від 24 год</span>
              </div>
            </div>
            <div className="ap-mini-card">
              <div className="ap-mini-icon orange">✅</div>
              <div className="ap-mini-text">
                <strong>Гарантія</strong>
                <span>якості</span>
              </div>
            </div>
          </div>
          <div className="ap-hero-card" style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
              <div style={{ width: 42, height: 42, background: 'linear-gradient(135deg,#1e3a5f,#2563eb)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 20 }}>📦</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#1e3a5f' }}>Замовлення готове</div>
                <div style={{ fontSize: 12, color: '#9ca3af' }}>Термін: 2 дні</div>
              </div>
            </div>
            <div style={{ height: 6, background: '#f0f4ff', borderRadius: 3 }}>
              <div style={{ height: '100%', width: '100%', background: 'linear-gradient(90deg,#2563eb,#f97316)', borderRadius: 3 }} />
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: '#9ca3af' }}>1 000 флаєрів A5 · Крейдований 130г</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="ap-section ap-about">
      <div className="ap-section-inner">
        <div className="ap-about-grid">
          <div className="ap-about-visual">
            <div className="ap-about-img">
              <img
                src="https://images.unsplash.com/photo-1503694978374-8a2fa686963a?w=1400&q=80&auto=format&fit=crop"
                alt="Сучасне поліграфічне обладнання у роботі"
                loading="lazy"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  background: 'linear-gradient(180deg, rgba(30,58,95,0.25) 0%, rgba(30,58,95,0.55) 100%)',
                  pointerEvents: 'none',
                }}
              />
            </div>
            <div className="ap-about-badge-float">
              <strong>10+</strong>
              <span>років на ринку</span>
            </div>
          </div>
          <div className="ap-about-text">
            <div className="ap-section-tag">Про нас</div>
            <h2 className="ap-section-title">«Акцепт Принт» — друкарня, якій довіряють</h2>
            <p>
              Ми не просто друкуємо — ми супроводжуємо ваш проєкт від ідеї до готового продукту.
              За роки роботи у Дніпрі ми накопичили досвід у виготовленні поліграфії для малого бізнесу,
              великих корпорацій і творчих студій.
            </p>
            <p>
              Кожне замовлення ведеться персональним менеджером. Ми не передаємо роботу підрядникам —
              весь виробничий процес проходить на нашому обладнанні під контролем наших фахівців.
            </p>
            <div className="ap-features">
              {[
                { icon: '🎯', title: 'Якісний друк', desc: 'Чіткі кольори, рівний обріз' },
                { icon: '⚡', title: 'Швидке виконання', desc: 'Дотримуємось термінів завжди' },
                { icon: '🖨️', title: 'Сучасне обладнання', desc: 'Heidelberg, HP Latex, Roland' },
                { icon: '🤝', title: 'Індивідуальний підхід', desc: 'Менеджер для кожного клієнта' },
              ].map(f => (
                <div key={f.title} className="ap-feature-item">
                  <div className="ap-feature-icon">{f.icon}</div>
                  <div>
                    <strong>{f.title}</strong>
                    <span>{f.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Services() {
  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <section id="services" className="ap-section">
      <div className="ap-section-inner">
        <div className="ap-section-tag">Послуги</div>
        <h2 className="ap-section-title">Що ми виготовляємо</h2>
        <p className="ap-section-sub">
          Повний спектр поліграфічних послуг в одному місці. Від мінімального тиражу до великосерійного виробництва.
        </p>
        <div className="ap-services-grid">
          {services.map(s => (
            <div key={s.name} className="ap-service-card">
              <span className="ap-service-emoji">{s.emoji}</span>
              <h3>{s.name}</h3>
              <p>{s.desc}</p>
              <button
                className="ap-service-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
                onClick={() => scrollTo('#calculator')}
              >
                Розрахувати →
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Calculator() {
  const [productType, setProductType] = useState('Візитки')
  const [format, setFormat] = useState(formats['Візитки'][0])
  const [qty, setQty] = useState(500)
  const [material, setMaterial] = useState('Крейдований 130г')
  const [colorMode, setColorMode] = useState<'color' | 'bw'>('color')

  useEffect(() => {
    setFormat(formats[productType][0])
  }, [productType])

  const base = basePrices[productType] ?? 1
  const matMul = materialMult[material] ?? 1
  const colorMul = colorMode === 'color' ? 1 : 0.65
  const qtyDiscount = qty >= 5000 ? 0.8 : qty >= 2000 ? 0.88 : qty >= 1000 ? 0.93 : qty >= 500 ? 0.97 : 1

  const unitPrice = base * matMul * colorMul * qtyDiscount
  const totalPrice = unitPrice * qty
  const unitFormatted = unitPrice.toFixed(2)
  const totalFormatted = Math.round(totalPrice).toLocaleString('uk-UA')

  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="calculator" className="ap-section ap-calc">
      <div className="ap-section-inner">
        <div className="ap-section-tag">Калькулятор</div>
        <h2 className="ap-section-title">Розрахуйте вартість замовлення</h2>
        <p className="ap-section-sub">
          Вкажіть параметри — отримайте орієнтовну вартість миттєво. Точна ціна уточнюється після погодження макету.
        </p>
        <div className="ap-calc-grid">
          <div className="ap-calc-form">
            <div className="ap-form-group">
              <label>Тип продукції</label>
              <select className="ap-form-control" value={productType} onChange={e => setProductType(e.target.value)}>
                {productTypes.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="ap-form-group">
              <label>Формат</label>
              <select className="ap-form-control" value={format} onChange={e => setFormat(e.target.value)}>
                {(formats[productType] ?? []).map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div className="ap-form-group">
              <label>Тираж (штук)</label>
              <input
                type="number"
                className="ap-form-control"
                value={qty}
                min={10}
                max={100000}
                onChange={e => setQty(Math.max(10, parseInt(e.target.value) || 0))}
              />
            </div>
            <div className="ap-form-group">
              <label>Матеріал</label>
              <select className="ap-form-control" value={material} onChange={e => setMaterial(e.target.value)}>
                {materials.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="ap-form-group">
              <label>Вид друку</label>
              <div className="ap-radio-group">
                <div className={`ap-radio-btn${colorMode === 'color' ? ' active' : ''}`} onClick={() => setColorMode('color')}>
                  🎨 Кольоровий
                </div>
                <div className={`ap-radio-btn${colorMode === 'bw' ? ' active' : ''}`} onClick={() => setColorMode('bw')}>
                  ⬛ Чорно-білий
                </div>
              </div>
            </div>
          </div>

          <div className="ap-calc-result">
            <h3>Орієнтовна вартість</h3>
            <div className="ap-result-price">{totalFormatted} ₴</div>
            <div className="ap-result-per">≈ {unitFormatted} ₴ за одиницю</div>
            <div className="ap-result-breakdown">
              <div className="ap-result-row"><span>Тип</span><span>{productType}</span></div>
              <div className="ap-result-row"><span>Формат</span><span>{format}</span></div>
              <div className="ap-result-row"><span>Матеріал</span><span>{material}</span></div>
              <div className="ap-result-row"><span>Тираж</span><span>{qty.toLocaleString('uk-UA')} шт.</span></div>
              <div className="ap-result-row"><span>Друк</span><span>{colorMode === 'color' ? 'Кольоровий' : 'Чорно-білий'}</span></div>
              {qty >= 500 && (
                <div className="ap-result-row"><span>Знижка за тираж</span><span>-{Math.round((1 - qtyDiscount) * 100)}%</span></div>
              )}
              <div className="ap-result-row"><span>Разом</span><span style={{ color: '#f97316' }}>{totalFormatted} ₴</span></div>
            </div>
            <button className="ap-btn-order" onClick={() => scrollTo('#contacts')}>
              Замовити →
            </button>
            <div className="ap-calc-note">
              Ціна орієнтовна. Точна вартість узгоджується після підтвердження макету та параметрів.
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Gallery() {
  const items = [
    {
      label: 'Корпоративна поліграфія',
      sub: 'Фірмовий стиль',
      image: 'https://images.unsplash.com/photo-1718670013921-2f144aba173a?w=1400&q=80&auto=format&fit=crop',
    },
    {
      label: 'Рекламні флаєри',
      sub: 'Офсетний друк',
      image: 'https://images.unsplash.com/photo-1712903276943-71d12d1696a7?w=1100&q=80&auto=format&fit=crop',
    },
    {
      label: 'Банерна продукція',
      sub: 'Широкоформатний друк',
      image: 'https://images.unsplash.com/photo-1707960119803-3b2880e847b4?w=900&q=80&auto=format&fit=crop',
    },
    {
      label: 'Брендові наклейки',
      sub: 'Вирубка будь-якої форми',
      image: 'https://images.unsplash.com/photo-1593747176945-ef77e62547eb?w=900&q=80&auto=format&fit=crop',
    },
    {
      label: 'Буклети та каталоги',
      sub: 'Дизайн + друк',
      image: 'https://images.unsplash.com/photo-1471417834049-cbf30bf7a2a4?w=1100&q=80&auto=format&fit=crop',
    },
  ]

  return (
    <section id="gallery" className="ap-section">
      <div className="ap-section-inner">
        <div className="ap-section-tag">Галерея</div>
        <h2 className="ap-section-title">Приклади наших робіт</h2>
        <p className="ap-section-sub">
          Декілька проєктів, якими ми пишаємося. Кожна робота — результат уваги до деталей і поваги до побажань клієнта.
        </p>
        <div className="ap-gallery-grid">
          {items.map((item) => (
            <div key={item.label} className="ap-gallery-item">
              <div className="ap-gallery-bg">
                <img
                  src={item.image}
                  alt={item.label}
                  loading="lazy"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'brightness(0.82) saturate(0.95)',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(30,58,95,0.18) 0%, rgba(30,58,95,0.42) 100%)',
                    pointerEvents: 'none',
                  }}
                />
              </div>
              <div className="ap-gallery-overlay">
                <strong>{item.label}</strong>
                <span>{item.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function WhyUs() {
  return (
    <section id="why" className="ap-section ap-why">
      <div className="ap-section-inner">
        <div className="ap-section-tag">Чому ми</div>
        <h2 className="ap-section-title">Причини обрати «Акцепт Принт»</h2>
        <p className="ap-section-sub">
          Ми не намагаємось вразити вас гучними словами. Просто робимо все так, щоб клієнти поверталися.
        </p>
        <div className="ap-why-grid">
          {whyCards.map(c => (
            <div key={c.num} className="ap-why-card">
              <div className="ap-why-num">{c.num}</div>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contacts() {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', message: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setSent(true)
      setFormData({ name: '', phone: '', email: '', message: '' })
      setTimeout(() => setSent(false), 4000)
    }, 1200)
  }

  return (
    <section id="contacts" className="ap-section">
      <div className="ap-section-inner">
        <div className="ap-section-tag">Контакти</div>
        <h2 className="ap-section-title">Зв'яжіться з нами</h2>
        <p className="ap-section-sub">
          Готові відповісти на запитання і прийняти замовлення. Звертайтесь зручним для вас способом.
        </p>
        <div className="ap-contacts-grid">
          <div>
            <div className="ap-contact-info">
              {[
                { icon: '📞', label: 'Телефон', content: <a href="tel:+380668545030">+38 (066) 854-50-30</a> },
                { icon: '✉️', label: 'Електронна пошта', content: <a href="mailto:info@accept-print.dp.ua">info@accept-print.dp.ua</a> },
                { icon: '📍', label: 'Адреса', content: <span>Дніпро, Україна</span> },
                { icon: '🕐', label: 'Графік роботи', content: <span>Пн–Пт: 9:00–18:00</span> },
              ].map(item => (
                <div key={item.label} className="ap-contact-item">
                  <div className="ap-contact-icon">{item.icon}</div>
                  <div>
                    <strong>{item.label}</strong>
                    {item.content}
                  </div>
                </div>
              ))}
            </div>
            <div
              className="ap-map-placeholder"
              style={{ padding: 0, height: 260, overflow: 'hidden', background: '#e8f0fe' }}
            >
              <LeafletMap />
            </div>
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                color: '#6b7280',
                textAlign: 'center',
              }}
            >
              <strong style={{ color: '#1e3a5f', fontSize: 16 }}>Дніпро, Україна</strong>
              <span style={{ fontSize: 13 }}>Точна адреса надається після підтвердження замовлення</span>
            </div>
          </div>

          <div className="ap-contact-form">
            <h3>Надіслати заявку</h3>
            {sent ? (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>✅</div>
                <div style={{ fontWeight: 600, color: '#166534', fontSize: 16 }}>Заявку отримано!</div>
                <div style={{ color: '#4b7c59', fontSize: 14, marginTop: 8 }}>Наш менеджер зв'яжеться з вами протягом 30 хвилин у робочий час.</div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="ap-form-row">
                  <div className="ap-form-group">
                    <label>Ваше ім'я</label>
                    <input
                      className="ap-form-control"
                      type="text"
                      placeholder="Іван Іваненко"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="ap-form-group">
                    <label>Телефон</label>
                    <input
                      className="ap-form-control"
                      type="tel"
                      placeholder="+380XXXXXXXXX"
                      required
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="ap-form-group">
                  <label>Електронна пошта</label>
                  <input
                    className="ap-form-control"
                    type="email"
                    placeholder="example@mail.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="ap-form-group">
                  <label>Повідомлення</label>
                  <textarea
                    className="ap-form-control-textarea"
                    placeholder="Опишіть ваше замовлення або поставте запитання..."
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>
                <button className="ap-btn-submit" type="submit" disabled={sending}>
                  {sending ? 'Надсилаємо...' : 'Надіслати заявку →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <footer className="ap-footer">
      <div className="ap-footer-inner">
        <div className="ap-footer-grid">
          <div>
            <div className="ap-footer-logo">
              <div className="ap-footer-logo-icon">АП</div>
              <span className="ap-footer-logo-name">Акцепт Принт</span>
            </div>
            <p className="ap-footer-desc">
              Поліграфічна компанія у Дніпрі. Виготовляємо друковану продукцію будь-якої складності з 2014 року.
              Якість, яка говорить сама за себе.
            </p>
            <div className="ap-footer-socials">
              {['f', 'в', 'in', 't'].map((s, i) => (
                <button key={i} className="ap-social-btn" title="Соцмережі">
                  {['📘', '📸', '💼', '🐦'][i]}
                </button>
              ))}
            </div>
          </div>
          <div className="ap-footer-col">
            <h4>Навігація</h4>
            <ul>
              {[
                { href: '#hero', label: 'Головна' },
                { href: '#about', label: 'Про нас' },
                { href: '#services', label: 'Послуги' },
                { href: '#calculator', label: 'Калькулятор' },
                { href: '#gallery', label: 'Галерея' },
              ].map(l => (
                <li key={l.href}>
                  <a href={l.href} onClick={e => { e.preventDefault(); scrollTo(l.href) }}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="ap-footer-col">
            <h4>Послуги</h4>
            <ul>
              {['Візитки', 'Флаєри', 'Буклети', 'Банери', 'Наклейки', 'Широкоформатний друк'].map(s => (
                <li key={s}><a href="#services" onClick={e => { e.preventDefault(); scrollTo('#services') }}>{s}</a></li>
              ))}
            </ul>
          </div>
          <div className="ap-footer-col">
            <h4>Контакти</h4>
            <div className="ap-footer-contact">
              <div className="ap-footer-contact-item">📞 <a href="tel:+380668545030">+38 (066) 854-50-30</a></div>
              <div className="ap-footer-contact-item">✉️ <a href="mailto:info@accept-print.dp.ua">info@accept-print.dp.ua</a></div>
              <div className="ap-footer-contact-item">🔧 <a href="mailto:support@accept-print.dp.ua">support@accept-print.dp.ua</a></div>
              <div className="ap-footer-contact-item">📍 <span>Дніпро, Україна</span></div>
              <div className="ap-footer-contact-item">🕐 <span>Пн–Пт: 9:00–18:00</span></div>
            </div>
          </div>
        </div>
        <div className="ap-footer-bottom">
          <span>© 2024 Акцепт Принт. Усі права захищені.</span>
          <span>Дніпро, Україна</span>
        </div>
      </div>
    </footer>
  )
}

function ContactWidget() {
  const [open, setOpen] = useState(false)
  const [subView, setSubView] = useState<string | null>(null)

  const scrollToCalc = () => {
    setOpen(false)
    setSubView(null)
    document.querySelector('#calculator')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <div className={`ap-widget-popup${open ? ' open' : ''}`}>
        {subView === null ? (
          <>
            <h4>Вітаємо! 👋</h4>
            <p>Маєте запитання? Оберіть потрібний варіант</p>
            <div className="ap-widget-options">
              <button
                className="ap-widget-option"
                style={{ background: 'none', border: '1.5px solid rgba(30,58,95,0.07)', textAlign: 'left', width: '100%', fontFamily: 'inherit', cursor: 'pointer' }}
                onClick={() => setSubView('manager')}
              >
                <div className="ap-widget-opt-icon blue">📞</div>
                <div className="ap-widget-opt-text">
                  <strong>Зв'язок з менеджером</strong>
                  <span>Телефон і вайбер</span>
                </div>
              </button>
              <button
                className="ap-widget-option"
                style={{ background: 'none', border: '1.5px solid rgba(30,58,95,0.07)', textAlign: 'left', width: '100%', fontFamily: 'inherit', cursor: 'pointer' }}
                onClick={() => setSubView('tech')}
              >
                <div className="ap-widget-opt-icon green">🔧</div>
                <div className="ap-widget-opt-text">
                  <strong>Технічний відділ</strong>
                  <span>Питання з макетами та файлами</span>
                </div>
              </button>
              <button
                className="ap-widget-option"
                style={{ background: 'none', border: '1.5px solid rgba(30,58,95,0.07)', textAlign: 'left', width: '100%', fontFamily: 'inherit', cursor: 'pointer' }}
                onClick={scrollToCalc}
              >
                <div className="ap-widget-opt-icon orange">🧮</div>
                <div className="ap-widget-opt-text">
                  <strong>Розрахунок вартості</strong>
                  <span>Перейти до калькулятора</span>
                </div>
              </button>
              <a
                className="ap-widget-option"
                href="mailto:info@accept-print.dp.ua"
                style={{ textDecoration: 'none' }}
              >
                <div className="ap-widget-opt-icon purple">✉️</div>
                <div className="ap-widget-opt-text">
                  <strong>Написати на пошту</strong>
                  <span>info@accept-print.dp.ua</span>
                </div>
              </a>
            </div>
          </>
        ) : subView === 'manager' ? (
          <>
            <button className="ap-widget-back" onClick={() => setSubView(null)}>← Назад</button>
            <div className="ap-widget-sub-info">
              <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>Зателефонуйте нам:</div>
              <a href="tel:+380668545030">+38 (066) 854-50-30</a>
              <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 8 }}>Пн–Пт, 9:00–18:00</div>
            </div>
          </>
        ) : (
          <>
            <button className="ap-widget-back" onClick={() => setSubView(null)}>← Назад</button>
            <div className="ap-widget-sub-info">
              <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>Технічна підтримка:</div>
              <a href="mailto:support@accept-print.dp.ua">support@accept-print.dp.ua</a>
              <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 8 }}>Питання з підготовки файлів, форматів, кольорів</div>
            </div>
          </>
        )}
      </div>
      <button
        className={`ap-widget-btn${open ? ' open' : ''}`}
        onClick={() => { setOpen(!open); if (open) setSubView(null) }}
        aria-label="Швидкий зв'язок"
      >
        {open ? '✕' : '💬'}
      </button>
    </>
  )
}

// ─── PAGE ──────────────────────────────────────────────────────────────────────

function AcceptPrint() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Services />
        <Calculator />
        <Gallery />
        <WhyUs />
        <Contacts />
      </main>
      <Footer />
      <ContactWidget />
    </>
  )
}
