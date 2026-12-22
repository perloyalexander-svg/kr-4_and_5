import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { products } from './data'

const formatPrice = (value) => new Intl.NumberFormat('ru-RU').format(value) + ' ₽'
const discountPercent = (product) => Math.round((1 - product.price / product.oldPrice) * 100)
const viewerCountFor = (productId) => Array.from(productId).reduce((total, char) => total + char.charCodeAt(0), 0) % 18 + 3
const peopleWord = (count) => {
  const lastTwoDigits = count % 100
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'человек'
  const lastDigit = count % 10
  if (lastDigit === 1) return 'человек'
  return lastDigit >= 2 && lastDigit <= 4 ? 'человека' : 'человек'
}

const categoryFilters = [
  { value: 'toilets', label: 'Унитазы', subcategories: [['monoblock', 'Моноблок'], ['installation', 'С инсталляцией'], ['compact', 'Унитазы-компакты'], ['corner', 'Угловые'], ['wall-hung', 'Подвесные']] },
  { value: 'baths', label: 'Ванны', subcategories: [['steel', 'Стальные'], ['quaryl', 'Квариловые'], ['acrylic', 'Акриловые'], ['cast-iron', 'Чугунные']] },
  { value: 'faucets', label: 'Смесители' },
  { value: 'shower', label: 'Душ' },
  { value: 'sinks', label: 'Раковины' },
]

const aboutFaq = [
  {
    question: 'Из какого материала сделаны корпуса смесителей?',
    answer: 'Основные линейки отлиты из сантехнической латуни марки CW617N и нержавеющей стали SUS 304 — они не боятся жёсткой воды, перепадов давления и коррозии.',
  },
  {
    question: 'Входит ли гибкая подводка и крепёж в комплект?',
    answer: 'Да, каждый смеситель укомплектован подводкой в оплётке из нержавеющей стали (45–50 см), монтажной гайкой, уплотнительными кольцами и паспортом с гарантийным талоном.',
  },
  {
    question: 'Как действует гарантия 5 лет?',
    answer: 'Гарантия 5 лет действует на корпус смесителя при соблюдении правил установки и эксплуатации. Сохраните чек и гарантийный талон — они понадобятся при обращении.',
  },
  {
    question: 'Можно ли вернуть или обменять смеситель, если не подошёл по размеру?',
    answer: 'Свяжитесь с нами, и мы подскажем условия обмена или возврата. Сохраните товарный вид, комплектность и документы: установленное или использованное изделие может не подлежать возврату.',
  },
]

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value ?? fallback
  } catch {
    return fallback
  }
}

function Header({ cart, favourites, theme, setTheme, openDrawer }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (location.pathname !== '/catalog') setQuery('')
  }, [location.pathname])

  const toggleTheme = () => {
    const root = document.documentElement
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    const updateTheme = () => flushSync(() => {
      root.dataset.theme = nextTheme
      setTheme(nextTheme)
    })

    if (typeof document.startViewTransition === 'function') {
      document.startViewTransition(updateTheme)
    } else {
      updateTheme()
    }
  }

  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/catalog?q=${encodeURIComponent(query.trim())}`)
  }
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-header__logo" to="/">
          <img src="/images/logo-tap.png" alt="" width="44" height="44" />
          <span>Краныч</span>
        </Link>
        <nav className="site-nav" aria-label="Основная навигация">
          <ul className="site-nav__list">
            <li className="site-nav__item"><Link className={`site-nav__link ${location.pathname === '/' ? 'site-nav__link--active' : ''}`} to="/">Главная</Link></li>
            <li className="site-nav__item"><Link className={`site-nav__link ${location.pathname.startsWith('/catalog') ? 'site-nav__link--active' : ''}`} to="/catalog">Каталог</Link></li>
            <li className="site-nav__item"><Link className={`site-nav__link ${location.pathname === '/about' ? 'site-nav__link--active' : ''}`} to="/about">О нас</Link></li>
            <li className="site-nav__item"><Link className={`site-nav__link ${location.pathname === '/contacts' ? 'site-nav__link--active' : ''}`} to="/contacts">Контакты</Link></li>
          </ul>
        </nav>
        <form className="search-box" role="search" onSubmit={submitSearch}>
          <input className="search-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск смесителей..." aria-label="Поиск по названию" />
          <button type="submit" className="search-btn" aria-label="Выполнить поиск">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
        </form>
        <div className="header-actions">
          <button type="button" className="icon-circle-btn theme-toggle" onClick={toggleTheme} aria-label={`Переключить на ${theme === 'dark' ? 'светлую' : 'тёмную'} тему`} aria-pressed={theme === 'dark'}>
            <svg className="theme-toggle__icon theme-toggle__icon--moon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
            </svg>
            <svg className="theme-toggle__icon theme-toggle__icon--sun" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          </button>
          <button type="button" className="icon-circle-btn" onClick={() => openDrawer('fav')} aria-label="Открыть избранное">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            {favourites.length > 0 && <span className="icon-badge">{favourites.length}</span>}
          </button>
          <button type="button" className="icon-circle-btn" onClick={() => openDrawer('cart')} aria-label={cartCount > 0 ? `Открыть корзину: ${cartCount}` : 'Открыть корзину'}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
            {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}

function FooterIcon({ name }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2Z" /></>,
    catalog: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    about: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    order: <><path d="m9 11 3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>,
    cart: <><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18M16 10a4 4 0 0 1-8 0" /></>,
    favourite: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
    location: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z" /><circle cx="12" cy="10" r="3" /></>,
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />,
    clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
    mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 7L2 7" /></>,
  }
  return <svg className="kf-icon" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
}

function SocialIcon({ name }) {
  const paths = {
    vk: <path d="M15.07 2H8.93C3.33 2 2 3.33 2 8.93v6.14C2 20.67 3.33 22 8.93 22h6.14c5.6 0 6.93-1.33 6.93-6.93V8.93C22 3.33 20.67 2 15.07 2Zm3.08 14.27h-1.46c-.55 0-.72-.44-1.71-1.44-.86-.83-1.24-.94-1.46-.94-.3 0-.38.08-.38.49v1.31c0 .35-.11.56-1.04.56-1.54 0-3.25-.93-4.45-2.67-1.81-2.54-2.31-4.45-2.31-4.84 0-.21.08-.41.49-.41h1.46c.37 0 .51.17.65.56.71 2.07 1.91 3.88 2.41 3.88.19 0 .27-.08.27-.55v-2.14c-.06-.99-.58-1.08-.58-1.43 0-.17.14-.34.37-.34h2.29c.31 0 .42.16.42.52v2.89c0 .31.14.42.23.42.19 0 .34-.11.68-.45 1.05-1.18 1.81-3 1.81-3 .1-.21.27-.41.64-.41h1.46c.44 0 .53.22.44.52-.18.85-1.97 3.37-1.97 3.37-.15.25-.21.36 0 .64.15.21.66.65 1 1.05.62.71 1.1 1.31 1.23 1.72.12.42-.09.63-.5.63Z" />,
    telegram: <path d="M21.2 4.6 2.9 11.7c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 10.9-6.9c.5-.3 1-.1.6.2l-8.8 8-.3 4.8c.5 0 .7-.2 1-.5l2.4-2.3 5 3.7c.9.5 1.6.2 1.8-.9l3.3-15.4c.3-1.4-.5-2-1.5-1.5Z" />,
    whatsapp: <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />,
    youtube: <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33ZM9.75 15.02V8.48l5.75 3.27-5.75 3.27Z" />,
    rutube: <><rect x="3" y="4" width="18" height="16" rx="4" /><polygon points="10 9 16 12 10 15 10 9" fill="currentColor" stroke="none" /></>,
  }
  const outline = name === 'whatsapp' || name === 'rutube'
  return <svg className="kf-icon" viewBox="0 0 24 24" aria-hidden="true" fill={outline ? 'none' : 'currentColor'} stroke={outline ? 'currentColor' : 'none'} strokeWidth={outline ? 2 : undefined} strokeLinecap={outline ? 'round' : undefined} strokeLinejoin={outline ? 'round' : undefined}>{paths[name]}</svg>
}

const socialNetworks = [
  { name: 'ВКонтакте', href: 'https://vk.com/', icon: 'vk', label: 'Краныч ВКонтакте' },
  { name: 'Telegram', href: 'https://t.me/', icon: 'telegram', label: 'Краныч в Telegram' },
  { name: 'WhatsApp', href: 'https://wa.me/79991234567', icon: 'whatsapp', label: 'Написать в WhatsApp' },
  { name: 'YouTube', href: 'https://youtube.com/', icon: 'youtube', label: 'Краныч на YouTube' },
  { name: 'RuTube', href: 'https://rutube.ru/', icon: 'rutube', label: 'Краныч на RuTube' },
]

function Footer({ openDrawer }) {
  const location = useLocation()
  const catalogActive = location.pathname === '/catalog' || location.pathname.startsWith('/product/')
  const current = (path) => location.pathname === path || (path === '/catalog' && catalogActive)
  const linkClass = (path) => `kf-link${current(path) ? ' is-active' : ''}`

  return (
    <footer id="contacts" className="kf-footer">
      <div className="kf-container">
        <div className="kf-grid">
          <div className="kf-col kf-brand">
            <Link to="/" className="kf-logo"><img src="/images/logo-tap.png" alt="" width="44" height="44" /><span className="kf-logo-text">Краныч</span></Link>
            <p className="kf-brand-desc">Надёжные смесители, сантехника и комплектующие с доставкой по Москве и гарантией от производителя.</p>
            <p className="kf-metro"><FooterIcon name="location" /><span>м. Профсоюзная · 5 минут пешком</span></p>
          </div>
          <nav className="kf-col" aria-label="Магазин">
            <h2 className="kf-heading">Магазин</h2>
            <ul className="kf-list">
              <li><Link className={linkClass('/')} to="/" aria-current={current('/') ? 'page' : undefined}><FooterIcon name="home" /><span>Главная</span></Link></li>
              <li><Link className={linkClass('/catalog')} to="/catalog" aria-current={catalogActive ? 'page' : undefined}><FooterIcon name="catalog" /><span>Каталог</span></Link></li>
              <li><Link className={linkClass('/about')} to="/about" aria-current={current('/about') ? 'page' : undefined}><FooterIcon name="about" /><span>О нас</span></Link></li>
            </ul>
          </nav>
          <nav className="kf-col" aria-label="Покупателям">
            <h2 className="kf-heading">Покупателям</h2>
            <ul className="kf-list">
              <li><Link className={linkClass('/order')} to="/order" aria-current={current('/order') ? 'page' : undefined}><FooterIcon name="order" /><span>Обратная связь</span></Link></li>
              <li><button type="button" className="kf-link kf-link--button" onClick={() => openDrawer('cart')}><FooterIcon name="cart" /><span>Корзина</span></button></li>
              <li><button type="button" className="kf-link kf-link--button" onClick={() => openDrawer('fav')}><FooterIcon name="favourite" /><span>Избранное</span></button></li>
            </ul>
          </nav>
          <div className="kf-col kf-contacts">
            <h2 className="kf-heading">Контакты</h2>
            <ul className="kf-contact-list">
              <li><FooterIcon name="location" /><span>Москва, ул. Профсоюзная, д. 45</span></li>
              <li><FooterIcon name="phone" /><a href="tel:+79991234567" className="kf-contact-link">+7 (999) 123-45-67</a></li>
              <li><FooterIcon name="clock" /><span>Ежедневно с 09:00 до 21:00</span></li>
              <li><FooterIcon name="mail" /><a href="mailto:info@kranych.ru" className="kf-contact-link">info@kranych.ru</a></li>
            </ul>
            <div className="kf-socials" aria-label="Социальные сети и мессенджеры Краныч">
              {socialNetworks.map((social) => (
                <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="kf-social-btn" aria-label={social.label}>
                  <SocialIcon name={social.icon} />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="kf-bottom"><p className="kf-copyright">© 2026 «Краныч». Все права защищены.</p><button type="button" className="kf-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Наверх ↑</button></div>
      </div>
    </footer>
  )
}

function Chat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([{ from: 'bot', text: 'Здравствуйте! Я мастер магазина «Краныч». Чем могу помочь?' }])
  const [text, setText] = useState('')
  const inputRef = useRef(null)
  const messagesRef = useRef(null)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (open && messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight
  }, [messages, open])

  const replyTo = (question) => {
    if (typeof window.masterReply === 'function') {
      return window.masterReply(question)
    }
    return 'Мастер ещё загружается. Повторите сообщение через секунду.'
  }

  const send = (question) => {
    const message = question.trim()
    if (!message) return
    setMessages((items) => [...items, { from: 'user', text: message }, { from: 'bot', text: replyTo(message) }])
    setText('')
  }

  const submit = (event) => {
    event.preventDefault()
    send(text)
  }

  return (
    <div className="chat-widget">
      {open && <section className="chat-panel" id="master-chat" aria-label="Чат с мастером">
        <div className="chat-head">
          <div><strong>Мастер онлайн</strong><span>Обычно отвечает быстро</span></div>
          <button type="button" className="chat-close" onClick={() => setOpen(false)} aria-label="Закрыть чат">×</button>
        </div>
        <div className="chat-messages" ref={messagesRef} aria-live="polite">
          {messages.map((message, index) => <div className={`chat-msg ${message.from}`} key={index}>{message.text}</div>)}
        </div>
        <div className="chat-quick-row" aria-label="Популярные вопросы">
          <button type="button" className="chat-quick-btn" onClick={() => send('Какие сроки доставки?')}>Доставка</button>
          <button type="button" className="chat-quick-btn" onClick={() => send('Какая гарантия?')}>Гарантия</button>
          <button type="button" className="chat-quick-btn" onClick={() => send('Помогите подобрать товар')}>Подбор товара</button>
        </div>
        <form className="chat-form" onSubmit={submit}>
          <input ref={inputRef} value={text} onChange={(event) => setText(event.target.value)} placeholder="Напишите сообщение" aria-label="Сообщение мастеру" />
          <button type="submit" aria-label="Отправить сообщение" disabled={!text.trim()}>➤</button>
        </form>
      </section>}
      <button type="button" className="chat-fab" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Закрыть чат с мастером' : 'Открыть чат с мастером'} aria-expanded={open} aria-controls="master-chat">
        <span className="chat-fab-dot" aria-hidden="true" /><span>{open ? 'Свернуть чат' : 'Мастер онлайн'}</span>
      </button>
    </div>
  )
}

function Drawer({ mode, items, cart, close, changeQty, removeItem, onOrder }) {
  if (!mode) return null
  const isCart = mode === 'cart'
  const cartTotal = cart.reduce((total, item) => total + item.price * item.qty, 0)
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={isCart ? 'Корзина' : 'Избранное'} onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <div className="modal-card">
        <div className="modal-head"><h2>{isCart ? 'Ваша корзина' : 'Избранные товары'}</h2><button type="button" className="modal-close-btn" onClick={close}>×</button></div>
        <div className="modal-body">{items.length === 0 ? <p className="drawer-empty">Пока пусто</p> : items.map((item) => <article className="drawer-item" key={item.id}>
          <img src={`/${item.img}`} alt="" width="64" height="64" />
          <div><strong>{item.title}</strong><p>{formatPrice(item.price)}{isCart && ` × ${item.qty}`}</p></div>
          {isCart ? <div><button type="button" onClick={() => changeQty(item.id, -1)}>−</button><button type="button" onClick={() => changeQty(item.id, 1)}>+</button></div> : null}
          <button type="button" onClick={() => removeItem(item.id)} aria-label="Удалить">×</button>
        </article>)}</div>
        {isCart && cart.length > 0 && <div className="modal-foot">
          <p className="drawer-total"><span>Итого</span><strong>{formatPrice(cartTotal)}</strong></p>
          <div className="drawer-foot-actions"><button type="button" className="button" onClick={() => { close(); onOrder(cart) }}>Заказать</button></div>
        </div>}
      </div>
    </div>
  )
}

function OrderConfirmation({ items, close }) {
  const closeButtonRef = useRef(null)
  const message = items.length === 1
    ? `Товар «${items[0].title}» заказан. Наш менеджер с вами свяжется.`
    : 'Товары из корзины заказаны. Наш менеджер с вами свяжется.'

  useEffect(() => {
    const previousFocus = document.activeElement
    closeButtonRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [close])

  return (
    <div className="order-confirmation__overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <section className="order-confirmation" role="dialog" aria-modal="true" aria-labelledby="order-confirmation-title">
        <h2 id="order-confirmation-title">Заказ оформлен</h2>
        <p>{message}</p>
        <button ref={closeButtonRef} type="button" className="button" onClick={close}>Понятно</button>
      </section>
    </div>
  )
}

function ProductCard({ product, addToCart, orderProduct, toggleFavourite, favourites }) {
  const favourite = favourites.some((item) => item.id === product.id)
  return (
    <article className="product-card catalog-card">
      <div className="product-card__media">
        <img className="product-card__image" src={`/${product.img}`} alt={product.title} loading="lazy" />
        {product.tags && <ul className="catalog-card__flags"><li className={`catalog-card__flag catalog-card__flag--${product.tags}`}>{product.tags === 'hit' ? 'Хит' : product.tags === 'sale' ? 'Акция' : 'Новинка'}</li></ul>}
        <button type="button" className="product-card__fav catalog-card__fav" aria-label={`${favourite ? 'Убрать из' : 'Добавить в'} избранное: ${product.title}`} aria-pressed={favourite} onClick={() => toggleFavourite(product)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
      </div>
      <p className="catalog-card__kicker">{product.kicker}</p>
      <h3 className="product-card__title"><Link to={`/product/${product.id}`}>{product.title}</Link></h3>
      <ul className="catalog-card__props">{product.props.map((prop) => <li key={prop}>{prop}</li>)}</ul>
      <div className="catalog-card__bottom">
        <div className="catalog-card__prices">
          {product.oldPrice && <div className="catalog-card__old-row"><span className="catalog-card__badge">−{discountPercent(product)}%</span><span className="catalog-card__old-price">{formatPrice(product.oldPrice)}</span></div>}
          <p className="product-card__price">{formatPrice(product.price)}</p>
        </div>
        <div className="product-card__actions"><button type="button" className="button" onClick={() => orderProduct(product)}>Заказать</button><button type="button" className="button button--outline" onClick={() => addToCart(product)}>В корзину</button></div>
      </div>
    </article>
  )
}

function ShowcaseSection({ title, modifier = '', tag, items, addToCart, orderProduct, toggleFavourite, favourites }) {
  const destination = `/catalog?tag=${tag}`
  return (
    <section className={`discounts section ${modifier}`} aria-label={title}>
      <div className="discounts__inner">
        <div className="discounts__head">
          <h2 className="discounts__title">{title}</h2>
          <Link className="discounts__showall" to={destination}>Смотреть все</Link>
        </div>
        <div className="discounts__grid">
          {items.map((product, index) => {
            const favourite = favourites.some((item) => item.id === product.id)
            const viewerCount = viewerCountFor(product.id)
            const viewerLabel = `${viewerCount} чел`
            const viewerTooltip = `Этот товар сейчас смотрят ${viewerCount} ${peopleWord(viewerCount)} прямо сейчас`
            const hasStatusBadge = tag === 'hit' || tag === 'new'
            return (
              <article className={`product-card discount-card${index === 0 ? ' discount-card--big' : ''}`} key={product.id}>
                <div className="discount-card__media">
                  <Link to={`/product/${product.id}`} aria-label={`Открыть товар: ${product.title}`}>
                    <img className="discount-card__img" src={`/${product.img}`} alt={product.title} loading="lazy" />
                  </Link>
                  <ul className="catalog-card__flags" data-tooltip={viewerTooltip}>
                    {hasStatusBadge && <li className={`catalog-card__flag catalog-card__flag--${tag}`}>{tag === 'hit' ? 'Хит' : 'Новинка'}</li>}
                    <li className="catalog-card__flag discount-card__viewers" aria-label={viewerTooltip} tabIndex={0} role="note">{viewerLabel}</li>
                  </ul>
                  <button type="button" className="product-card__fav discount-card__fav" aria-label={`${favourite ? 'Убрать из' : 'Добавить в'} избранное: ${product.title}`} aria-pressed={favourite} onClick={() => toggleFavourite(product)}>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>
                <p className="discount-card__kicker">{product.kicker}</p>
                <h3 className="discount-card__title"><Link to={`/product/${product.id}`}>{product.title}</Link></h3>
                <ul className="discount-card__props">{product.props.map((prop) => <li key={prop}>{prop}</li>)}</ul>
                <div className="discount-card__bottom">
                  <div className="discount-card__prices">
                    {tag === 'sale' && <div className="discount-card__old-row"><span className="discount-card__badge">−{discountPercent(product)}%</span><span className="discount-card__old-price">{formatPrice(product.oldPrice)}</span></div>}
                    <p className="discount-card__price">{formatPrice(product.price)}</p>
                  </div>
                  <div className="discount-card__actions">
                    <button className="button" type="button" onClick={() => orderProduct(product)}>Заказать</button>
                    <button className="button button--outline" type="button" onClick={() => addToCart(product)}>В корзину</button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function DeliveryCalculator({ cartTotal }) {
  return (
    <section className="delivery-calculator section" id="delivery-calculator" data-cart-total={cartTotal} aria-labelledby="delivery-title">
      <div className="delivery-calculator__form">
        <h2 className="delivery-calculator__title" id="delivery-title">Расчёт доставки</h2>
        <p className="delivery-calculator__intro">Укажите район и сумму заказа — стоимость и ориентировочное время рассчитаются мгновенно.</p>
        <div className="delivery-calculator__field">
          <label htmlFor="delivery-zone">Зона получения</label>
          <select id="delivery-zone" defaultValue="region-30">
            <option value="mkad">Москва в пределах МКАД</option>
            <option value="outside-15">За МКАД (до 15 км)</option>
            <option value="region-30">Московская область (15–30 км)</option>
            <option value="pickup">Самовывоз (ул. Профсоюзная, д. 45)</option>
          </select>
        </div>
        <div className="delivery-calculator__field">
          <label htmlFor="delivery-order-total">Сумма заказа, ₽</label>
          <input id="delivery-order-total" type="number" min="0" step="1" inputMode="numeric" />
        </div>
        <label className="delivery-calculator__express" htmlFor="delivery-express">
          <input id="delivery-express" type="checkbox" />
          <span>Срочная доставка за 90 минут (+350 ₽)</span>
        </label>
      </div>
      <aside className="delivery-calculator__result" aria-live="polite">
        <p className="delivery-calculator__eyebrow">Предварительный расчёт</p>
        <p className="delivery-calculator__cost" id="delivery-cost">1 090 ₽</p>
        <p className="delivery-calculator__time"><strong>Ориентировочное время:</strong> <span id="delivery-time">В течение дня по согласованию</span></p>
        <p className="delivery-calculator__note" id="delivery-note">Стандартная доставка в Московскую область (15–30 км) — 1 090 ₽.</p>
        <button className="delivery-calculator__cart-button" id="delivery-cart-button" type="button">Подставить сумму моей корзины</button>
      </aside>
    </section>
  )
}

function HomePage({ addToCart, orderProduct, toggleFavourite, favourites, cartTotal }) {
  const categories = [
    ['Унитазы', 'toilets', 'Pasted 2026-12-16 at 6.32.59 PM.png', [['monoblock', 'Моноблок'], ['installation', 'С инсталляцией'], ['compact', 'Унитазы-компакты'], ['corner', 'Угловые'], ['wall-hung', 'Подвесные']]],
    ['Ванны', 'baths', 'paa-baths-acrylic-opera-1850-x-850-mm-top-cut-out-1200-x-900-px.png', [['steel', 'Стальные'], ['quaryl', 'Квариловые'], ['acrylic', 'Акриловые'], ['cast-iron', 'Чугунные']]],
    ['Смесители', 'faucets', '26488-650-copy.png'],
    ['Душ', 'shower', 'shower_PNG103050.png'],
    ['Раковины', 'sinks', 'eag-5-ubyzwc-9-c-2-pdyloty-700-x-700-copy@3x.png'],
  ]
  return (
    <main>
      <section className="magic-banner section" aria-label="Категории сантехники">
        <h1 className="sr-only">Сантехника Краныч</h1>
        <div className="magic-banner__grid">{categories.map(([title, category, image, subcategories], index) => <article className={`mb-card mb-card--${category}`} key={category}>
          {index === 3 || index === 4 ? <img className="mb-card__img" src={`/images/section/${image}`} alt={title} loading="lazy" /> : null}
          <div className="mb-card__content">
            <h2 className="mb-card__title"><Link to={`/catalog?category=${category}`}>{title}</Link></h2>
            {subcategories && <ul className="mb-card__menu">{subcategories.map(([subcategory, label]) => <li key={subcategory}><Link to={`/catalog?category=${category}&sub=${subcategory}`}>{label}</Link></li>)}</ul>}
          </div>
          {index < 3 ? <img className="mb-card__img" src={`/images/section/${image}`} alt={title} loading="lazy" /> : null}
        </article>)}</div>
      </section>
      <section className="why-us section">
        <h2 className="sr-only">Почему выбирают Краныч</h2>
        <ul className="why-us__list">
          <li className="why-us__item">
            <svg className="why-us__icon" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 42 42" aria-hidden="true">
              <g fill="none" fillRule="evenodd" stroke="currentColor" strokeWidth="2">
                <circle cx="12.5" cy="35" r="4" />
                <circle cx="32.5" cy="35" r="4" />
                <path strokeLinecap="round" d="M17.5 35h10" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 35.25H1M27.5 12.5h4.413c1.892 0 3.622 1.032 4.47 2.664l3.092 5.962A4.7 4.7 0 0 1 40 23.28V33a2 2 0 0 1-2 2h-.5"
                />
                <rect width="26" height="26" x="1" y="1" rx="2" />
              </g>
            </svg>
            <p className="why-us__text">Быстрая доставка в удобное время</p>
          </li>
          <li className="why-us__item">
            <svg className="why-us__icon" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 43 43" aria-hidden="true">
              <g fill="none" fillRule="evenodd" stroke="currentColor" strokeWidth="2">
                <g transform="scale(-1 1) rotate(45 -7.5 -15.42)">
                  <path
                    strokeLinejoin="round"
                    d="M3.4 14.524l-.001 16.609a7.601 7.601 0 1 0 8.601 0v-16.61a8.697 8.697 0 0 0 4.4-7.564 8.698 8.698 0 0 0-4.972-7.862l-1.43-.679L10 7.523 7.7 9.057 5.4 7.523l-.001-9.106-1.43.68A8.701 8.701 0 0 0-1 6.959a8.7 8.7 0 0 0 4.4 7.565z"
                  />
                  <circle cx="7.5" cy="37.5" r="2.5" transform="matrix(-1 0 0 1 15 0)" />
                </g>
                <g fill="#FFF" transform="rotate(-45 42.814 16.414)">
                  <rect width="22" height="10" x="1" y="1" rx="3" transform="matrix(-1 0 0 1 24 0)" />
                  <path d="M24 4.5v3h13.044l2.302 2.39L48 7.72V4.28l-8.654-2.17-2.302 2.39H24z" />
                </g>
              </g>
            </svg>
            <p className="why-us__text">Профессиональные консультации</p>
          </li>
          <li className="why-us__item">
            <svg className="why-us__icon" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 41 41" aria-hidden="true">
              <g fill="none" fillRule="evenodd" stroke="currentColor" strokeWidth="2">
                <rect width="34" height="21.4" x="4.03" y="6.496" rx="4" transform="scale(1 -1) rotate(20 118.554 0)" />
                <rect width="38" height="24" x="2" y="15" fill="#FFF" rx="4" />
                <g transform="translate(21 25)">
                  <circle cx="5" cy="5" r="4" />
                  <circle cx="10" cy="5" r="4" fill="#FFF" />
                </g>
              </g>
            </svg>
            <p className="why-us__text">Различные способы оплаты</p>
          </li>
          <li className="why-us__item">
            <svg className="why-us__icon" viewBox="0 0 42 42" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="21" cy="21" r="17" />
                <path d="M21 10v11h12" />
              </g>
            </svg>
            <p className="why-us__text">Работаем с 9 до 21 без выходных и праздников</p>
          </li>
        </ul>
      </section>
      <ShowcaseSection title="Товары со скидкой" tag="sale" items={products.filter((product) => product.tags === 'sale').slice(0, 3)} addToCart={addToCart} orderProduct={orderProduct} toggleFavourite={toggleFavourite} favourites={favourites} />
      <ShowcaseSection title="Новинки" modifier="discounts--new" tag="new" items={products.filter((product) => product.tags === 'new').slice(0, 3)} addToCart={addToCart} orderProduct={orderProduct} toggleFavourite={toggleFavourite} favourites={favourites} />
      <ShowcaseSection title="Хиты продаж" modifier="discounts--hits" tag="hit" items={products.filter((product) => product.tags === 'hit').slice(0, 3)} addToCart={addToCart} orderProduct={orderProduct} toggleFavourite={toggleFavourite} favourites={favourites} />
      <DeliveryCalculator cartTotal={cartTotal} />
    </main>
  )
}

function CatalogPage({ addToCart, orderProduct, toggleFavourite, favourites }) {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState(params.get('category') ? [params.get('category')] : [])
  const [subcategories, setSubcategories] = useState(params.get('sub') ? [params.get('sub')] : [])
  const [tags, setTags] = useState(params.get('tag') ? [params.get('tag')] : [])
  const [expandedCategories, setExpandedCategories] = useState(() => {
    const category = params.get('category')
    const subcategory = params.get('sub')
    return new Set(categoryFilters.filter((item) => item.subcategories?.some(([value]) => value === subcategory) || item.value === category).map((item) => item.value))
  })
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('default')
  const [filtersOpen, setFiltersOpen] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  const query = (params.get('q') || '').trim().toLowerCase()

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const syncFilters = (event) => setFiltersOpen(event.matches)
    media.addEventListener('change', syncFilters)
    return () => media.removeEventListener('change', syncFilters)
  }, [])

  const toggleValue = (value, list, setter) => setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  const changeCategory = (category, checked) => {
    setCategories((values) => checked ? [...new Set([...values, category.value])] : values.filter((value) => value !== category.value))
    if (checked && category.subcategories) {
      setExpandedCategories((values) => new Set([...values, category.value]))
    }
    if (!checked && category.subcategories) {
      const children = category.subcategories.map(([value]) => value)
      setSubcategories((values) => values.filter((value) => !children.includes(value)))
    }
  }
  const changeSubcategory = (category, subcategory, checked) => {
    setSubcategories((values) => checked ? [...new Set([...values, subcategory])] : values.filter((value) => value !== subcategory))
    if (checked) setCategories((values) => [...new Set([...values, category])])
  }
  const toggleSubcategories = (category) => setExpandedCategories((values) => {
    const next = new Set(values)
    if (next.has(category)) next.delete(category)
    else next.add(category)
    return next
  })
  const resetCategories = () => {
    setCategories([])
    setSubcategories([])
  }
  const visible = useMemo(() => {
    let result = products.filter((product) => {
      const selectedCategories = new Set([...categories, ...subcategories.map((subcategory) => categoryFilters.find((category) => category.subcategories?.some(([value]) => value === subcategory))?.value).filter(Boolean)])
      if (selectedCategories.size && !selectedCategories.has(product.category)) return false
      const selectedSubsInCategory = subcategories.filter((subcategory) => categoryFilters.some((category) => category.value === product.category && category.subcategories?.some(([value]) => value === subcategory)))
      if (selectedSubsInCategory.length && !selectedSubsInCategory.includes(product.sub)) return false
      if (tags.length && !tags.includes(product.tags)) return false
      if (minPrice && product.price < Number(minPrice)) return false
      if (maxPrice && product.price > Number(maxPrice)) return false
      if (query && !`${product.title} ${product.kicker} ${product.props.join(' ')}`.toLowerCase().includes(query)) return false
      return true
    })
    if (sort === 'price-asc') result = [...result].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') result = [...result].sort((a, b) => b.price - a.price)
    if (sort === 'name') result = [...result].sort((a, b) => a.title.localeCompare(b.title, 'ru'))
    return result
  }, [categories, subcategories, tags, minPrice, maxPrice, sort, query])

  const reset = () => { resetCategories(); setTags([]); setMinPrice(''); setMaxPrice(''); setSort('default'); setParams({}) }
  const foundLabel = visible.length % 10 === 1 && visible.length % 100 !== 11 ? 'товар' : visible.length % 10 >= 2 && visible.length % 10 <= 4 && (visible.length % 100 < 12 || visible.length % 100 > 14) ? 'товара' : 'товаров'

  return (
    <main>
      <nav className="breadcrumbs" aria-label="Хлебные крошки"><Link className="breadcrumbs__link" to="/">Главная</Link><span className="breadcrumbs__current">Каталог</span></nav>
      <section className="section catalog-intro"><h1>Каталог товаров</h1><p>Выберите категорию и подборку — список обновится сразу.</p></section>
      <section className="catalog-layout">
        <aside className="catalog-filters" aria-label="Фильтры каталога">
          <details className="filters-details" open={filtersOpen} onToggle={(event) => setFiltersOpen(event.currentTarget.open)}><summary className="catalog-filters__summary"><h2 className="catalog-filters__title">Фильтры</h2></summary>
            <form className="filters-form" onSubmit={(event) => event.preventDefault()}>
              <fieldset>
                <legend>Категория</legend>
                <label><input type="checkbox" checked={categories.length === 0 && subcategories.length === 0} onChange={resetCategories} />Все товары</label>
                {categoryFilters.map((category) => (
                  <div key={category.value}>
                    <div className="filters-category-row">
                      <label><input type="checkbox" checked={categories.includes(category.value)} onChange={(event) => changeCategory(category, event.target.checked)} />{category.label}</label>
                      {category.subcategories && <button type="button" className="filters-toggle" aria-expanded={expandedCategories.has(category.value)} aria-controls={`sub-${category.value}`} onClick={() => toggleSubcategories(category.value)}>{expandedCategories.has(category.value) ? 'Скрыть подкатегории' : 'Показать подкатегории'}</button>}
                    </div>
                    {category.subcategories && <div className="filters-subcategories" id={`sub-${category.value}`} hidden={!expandedCategories.has(category.value)} role="group" aria-label={`Подкатегории: ${category.label.toLowerCase()}`}>
                      {category.subcategories.map(([value, label]) => <label key={value}><input type="checkbox" checked={subcategories.includes(value)} onChange={(event) => changeSubcategory(category.value, value, event.target.checked)} />{label}</label>)}
                    </div>}
                  </div>
                ))}
              </fieldset>
              <fieldset><legend>Подборка</legend>{[['hit','Хиты'],['new','Новинки'],['sale','Акции']].map(([value,label]) => <label key={value}><input type="checkbox" checked={tags.includes(value)} onChange={() => toggleValue(value,tags,setTags)} />{label}</label>)}</fieldset>
              <fieldset className="filters-price"><legend>Цена</legend><label>От <input type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} /></label><label>До <input type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /></label></fieldset>
              <div className="filters-actions"><button type="button" className="button button--outline" onClick={reset}>Сбросить</button></div>
            </form>
          </details>
        </aside>
        <div className="catalog-list"><div className="catalog-toolbar"><p className="catalog-count" id="catalogCount">Найдено: {visible.length} {foundLabel}</p><label className="catalog-sort">Сортировка <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="default">По умолчанию</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="name">По названию</option></select></label></div><div className="products-grid">{visible.map((product) => <ProductCard key={product.id} product={product} addToCart={addToCart} orderProduct={orderProduct} toggleFavourite={toggleFavourite} favourites={favourites} />)}</div>{visible.length === 0 && <p id="catalogEmpty">Ничего не найдено.</p>}</div>
      </section>
    </main>
  )
}

function AboutPage() {
  return (
    <main>
      <nav className="breadcrumbs" aria-label="Хлебные крошки"><Link className="breadcrumbs__link" to="/">Главная</Link><span className="breadcrumbs__current">О нас</span></nav>
      <section className="section about-intro"><h1 className="about-intro__title">О нас</h1><p className="about-intro__text">«Краныч» — магазин смесителей и сантехники с доставкой по Москве. Подбираем модели под вашу мойку и подводку, проверяем каждый комплект перед отправкой и консультируем без выходных.</p></section>
      <section className="container page-section"><div className="section-head-row"><h2 className="section-title">Как мы работаем</h2></div><div className="steps-grid"><article className="step-card"><span className="step-num">01</span><h3>Выбор модели и консультация</h3><p>Выберите товар из каталога или напишите мастеру — проверим совместимость с вашей мойкой и давлением.</p></article><article className="step-card"><span className="step-num">02</span><h3>Проверка комплекта на складе</h3><p>Перед упаковкой проверяем покрытие, комплектующие и работоспособность модели.</p></article><article className="step-card"><span className="step-num">03</span><h3>Быстрая доставка или самовывоз</h3><p>Доставка по Москве за 2–3 часа или выдача в шоуруме на Профсоюзной, д. 45.</p></article></div></section>
      <section className="section about-feedback"><h2>Обратная связь</h2><p>Для отправки заявки заполните форму оформления.</p><Link className="button" to="/order">Перейти к форме</Link></section>
      <section className="section about-faq" aria-labelledby="about-faq-title">
        <header className="about-faq__header">
          <h2 id="about-faq-title">Частые вопросы</h2>
          <p>Ответы про материалы, гарантию, установку и возврат</p>
        </header>
        <div className="about-faq__list">
          {aboutFaq.map(({ question, answer }) => (
            <details className="about-faq__item" key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}

function ContactsPage() {
  const mapContainerRef = useRef(null)

  useEffect(() => {
    const container = mapContainerRef.current
    if (!container) return undefined

    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.charset = 'utf-8'
    script.async = true
    script.src = 'https://api-maps.yandex.ru/services/constructor/1.0/js/?um=constructor%3Af5e46ab76498757439d76c1da2e471af222dd93b8167dd9a973f35a3ea3f32dc&width=100%&height=520&lang=ru_RU&scroll=true'
    container.appendChild(script)

    return () => {
      container.replaceChildren()
    }
  }, [])

  return (
    <main className="contacts-page">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current">Контакты</span>
      </nav>
      <header className="contacts-page__header contacts-card">
        <h1>Контакты</h1>
        <p>Будем рады видеть вас в шоуруме «Краныч» или ответить на ваши вопросы.</p>
      </header>
      <section className="contacts-details" aria-label="Контактная информация">
        <article className="contacts-card">
          <h2>Адрес</h2>
          <p>Москва, ул. Профсоюзная, д. 45</p>
        </article>
        <article className="contacts-card">
          <h2>Телефон</h2>
          <p><a href="tel:+79991234567">+7 (999) 123-45-67</a></p>
        </article>
        <article className="contacts-card">
          <h2>Время работы</h2>
          <p>Ежедневно с 09:00 до 21:00</p>
        </article>
        <article className="contacts-card">
          <h2>E-mail</h2>
          <p><a href="mailto:info@kranych.ru">info@kranych.ru</a></p>
        </article>
      </section>
      <section className="contacts-route">
        <div>
          <h2>Как добраться</h2>
          <ol className="contacts-route__steps">
            <li>Выйдите через выход № 2 станции метро «Новые Черёмушки».</li>
<li>От выхода направляйтесь к улице Профсоюзной и двигайтесь в сторону центра.</li>
<li>Идите вдоль улицы до дома № 45. Ориентир — торговый центр «Царское Село».</li>
<li>Обойдите здание вдоль фасада и заверните за первый угол. Вы увидите мастерскую Boots & Heels.</li>
<li>Продолжайте движение вдоль здания и заверните за следующий угол, чтобы оказаться у противоположной стороны фасада.</li>
<li>Там вы увидите отдельный вход с вывеской шоурума сантехники «Краныч».</li>
          </ol>
        </div>
        <div className="contacts-map" ref={mapContainerRef} aria-label="Карта проезда к магазину">
          <noscript>Для просмотра карты включите JavaScript.</noscript>
        </div>
      </section>
      <section className="contacts-socials" aria-labelledby="contacts-socials-title">
        <h2 id="contacts-socials-title">Мы в соцсетях</h2>
        <div className="contacts-socials__list">
          {socialNetworks.map((social) => (
            <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="contacts-socials__link">
              <SocialIcon name={social.icon} />
              <span>{social.name}</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}

function ProductPage({ addToCart, orderProduct }) {
  const location = useLocation()
  const id = location.pathname.split('/').pop()
  const product = products.find((item) => item.id === id)
  if (!product) return <Navigate to="/catalog" replace />
  return (
    <main>
      <nav className="breadcrumbs" aria-label="Хлебные крошки"><Link className="breadcrumbs__link" to="/">Главная</Link><Link className="breadcrumbs__link" to="/catalog">Каталог</Link><span className="breadcrumbs__current">{product.title}</span></nav>
      <section className="section"><div className="product-details"><img className="product-details__image" src={`/${product.img}`} alt={product.title} /><div className="product-details__info"><h1 className="product-details__title">{product.title}</h1><p className="product-details__text">Подробная карточка товара с основными характеристиками и возможностью оформления заявки.</p><p className="product-details__price">{formatPrice(product.price)}</p><div className="product-details__actions"><button type="button" className="button" onClick={() => orderProduct(product)}>Заказать</button><button type="button" className="button button--outline" onClick={() => addToCart(product)}>В корзину</button></div></div></div></section>
      <section className="section"><h2>Характеристики</h2><div className="table-wrapper"><table className="product-table"><thead><tr><th>Параметр</th><th>Значение</th></tr></thead><tbody>{product.props.map((prop) => { const [name, value] = prop.split(':'); return <tr key={prop}><td>{name}</td><td>{value || 'Есть'}</td></tr> })}<tr><td>Наличие</td><td>В наличии</td></tr><tr><td>Гарантия</td><td>5 лет</td></tr></tbody></table></div></section>
    </main>
  )
}

function OrderPage() {
  const [params] = useSearchParams()
  const [sent, setSent] = useState(false)
  const submit = (event) => {
    event.preventDefault()
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity()
      return
    }
    setSent(true)
    event.currentTarget.reset()
  }
  return (
    <main>
      <nav className="breadcrumbs" aria-label="Хлебные крошки"><Link className="breadcrumbs__link" to="/">Главная</Link><span className="breadcrumbs__current">Обратная связь</span></nav>
      <section className="section"><h1>Обратная связь</h1><p>Заполните форму, и мы свяжемся с вами.</p></section>
      <form className="order-form" onSubmit={submit}>
        <div className="order-form__group"><label className="order-form__label" htmlFor="order-name">Имя</label><input className="order-form__input" id="order-name" name="name" minLength="2" autoComplete="given-name" required /></div>
        <div className="order-form__group"><label className="order-form__label" htmlFor="order-email">E-mail</label><input className="order-form__input" id="order-email" name="email" type="email" autoComplete="email" required /></div>
        <div className="order-form__group"><label className="order-form__label" htmlFor="order-phone">Телефон</label><input className="order-form__input" id="order-phone" name="phone" type="tel" placeholder="+7 (900) 000-00-00" pattern="^\\+7 \\(\\d{3}\\) \\d{3}-\\d{2}-\\d{2}$" required /></div>
        <div className="order-form__group"><label className="order-form__label" htmlFor="order-topic">Тема заявки</label><select className="order-form__select" id="order-topic" name="topic" required><option value="">Выберите тему</option><option value="product">Заказ товара</option><option value="consultation">Консультация</option><option value="delivery">Доставка</option></select></div>
        <div className="order-form__group order-form__group--wide"><label className="order-form__label" htmlFor="order-product">Товар</label><input className="order-form__input" id="order-product" name="product" defaultValue={params.get('product') || ''} /></div>
        <div className="order-form__group order-form__group--wide"><label className="order-form__label" htmlFor="order-comment">Комментарий</label><textarea className="order-form__textarea" id="order-comment" name="comment" /></div>
        <div className="order-form__group order-form__group--wide"><label className="order-form__checkbox"><input name="agreement" type="checkbox" required />Я согласен на обработку данных</label></div>
        <div className="order-form__group order-form__group--wide"><button className="button order-form__submit" type="submit">Отправить заявку</button></div>
      </form>
      {sent && <p className="success-message" role="status">Форма успешно отправлена!</p>}
    </main>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('kranych-theme') || 'light')
  const [cart, setCart] = useState(() => readStorage('kranych-cart', []))
  const [favourites, setFavourites] = useState(() => readStorage('kranych-fav', []))
  const [drawerMode, setDrawerMode] = useState('')
  const [orderItems, setOrderItems] = useState(null)
  const cartTotal = cart.reduce((total, item) => total + item.price * item.qty, 0)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('kranych-theme', theme)
  }, [theme])
  useEffect(() => localStorage.setItem('kranych-cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('kranych-fav', JSON.stringify(favourites)), [favourites])
  useEffect(() => {
    window.dispatchEvent(new Event('delivery:cart-updated'))
  }, [cartTotal])
  const addToCart = (product) => setCart((items) => {
    const existing = items.find((item) => item.id === product.id)
    return existing ? items.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item) : [...items, { id: product.id, title: product.title, price: product.price, img: product.img, qty: 1 }]
  })
  const openOrderConfirmation = (items) => {
    const orderedItems = Array.isArray(items) ? items : [items]
    if (orderedItems.length > 0) setOrderItems(orderedItems)
  }
  const closeOrderConfirmation = () => setOrderItems(null)
  const toggleFavourite = (product) => setFavourites((items) => items.some((item) => item.id === product.id) ? items.filter((item) => item.id !== product.id) : [...items, { id: product.id, title: product.title, price: product.price, img: product.img }])
  const changeQty = (id, delta) => setCart((items) => items.map((item) => item.id === id ? { ...item, qty: item.qty + delta } : item).filter((item) => item.qty > 0))
  const removeItem = (id) => drawerMode === 'cart' ? setCart((items) => items.filter((item) => item.id !== id)) : setFavourites((items) => items.filter((item) => item.id !== id))

  return (
    <>
      <Header cart={cart} favourites={favourites} theme={theme} setTheme={setTheme} openDrawer={setDrawerMode} />
      <Routes>
        <Route path="/" element={<HomePage addToCart={addToCart} orderProduct={openOrderConfirmation} toggleFavourite={toggleFavourite} favourites={favourites} cartTotal={cartTotal} />} />
        <Route path="/catalog" element={<CatalogPage addToCart={addToCart} orderProduct={openOrderConfirmation} toggleFavourite={toggleFavourite} favourites={favourites} />} />
        <Route path="/product/:id" element={<ProductPage addToCart={addToCart} orderProduct={openOrderConfirmation} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/order" element={<OrderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer openDrawer={setDrawerMode} />
      <Chat />
      <Drawer mode={drawerMode} items={drawerMode === 'cart' ? cart : favourites} cart={cart} close={() => setDrawerMode('')} changeQty={changeQty} removeItem={removeItem} onOrder={openOrderConfirmation} />
      {orderItems && <OrderConfirmation items={orderItems} close={closeOrderConfirmation} />}
    </>
  )
}
