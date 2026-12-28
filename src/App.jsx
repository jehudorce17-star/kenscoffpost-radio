
import './App.css'
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Admin from './Admin'

function SocialIcon({ platform }) {
  if (platform === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    )
  }

  if (platform === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
        <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.3c0-3 1.8-4.7 4.5-4.7 1.3 0 2.6.2 2.6.2v2.9h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z" />
      </svg>
    )
  }

  if (platform === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  return null
}

function App() {
  const [page, setPage] = useState('Home')

  const [news, setNews] = useState([])
  const [loadingNews, setLoadingNews] = useState(false)
  const [newsError, setNewsError] = useState('')
const [selectedNews, setSelectedNews] = useState(null)
  const [emissions, setEmissions] = useState([])
  const [activeEmission, setActiveEmission] = useState(0)
  const [loadingEmissions, setLoadingEmissions] = useState(false)
  const [emissionsError, setEmissionsError] = useState('')

  const [siteSettings, setSiteSettings] = useState({
    about_title: 'À propos de KenscoffPost Radio',
    about_text: '',
    mission: '',
    vision: '',
    email: 'kenscoffcity@gmail.com',
    phone: '',
    website: 'https://kenscoffpost-radio.vercel.app',
    youtube: '',
    facebook: '',
    instagram: ''
  })

  const pages = ['Home', 'News', 'Programs', 'About Us', 'Contact', 'Admin']

  async function loadSiteSettings() {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()

    if (error) {
      console.error('Settings error:', error.message)
      return
    }

    if (data) {
      setSiteSettings(prev => ({ ...prev, ...data }))
    }
  }

  async function loadNews() {
    setLoadingNews(true)
    setNewsError('')

    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })

    if (error) {
      setNewsError(error.message)
    } else {
      setNews(data || [])
    }

    setLoadingNews(false)
  }

  async function loadEmissions() {
    setLoadingEmissions(true)
    setEmissionsError('')

    const { data, error } = await supabase
      .from('emissions')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })

    if (error) {
      setEmissionsError(error.message)
    } else {
      setEmissions(data || [])
      setActiveEmission(0)
    }

    setLoadingEmissions(false)
  }

  function makeExternalLink(url) {
    if (!url) return ''

    const value = url.trim()

    if (!value) return ''

    if (
      value.startsWith('http://') ||
      value.startsWith('https://')
    ) {
      return value
    }

    return 'https://' + value
  }

  useEffect(() => {
    loadSiteSettings()
  }, [])

  useEffect(() => {
    if (page === 'News') loadNews()
    if (page === 'Programs' || page === 'Home') loadEmissions()
  }, [page])

  // Carousel la chanje emisyon otomatikman chak 5 segonn.
  useEffect(() => {
    if (emissions.length <= 1) return

    const timer = setInterval(() => {
      setActiveEmission(current =>
        (current + 1) % emissions.length
      )
    }, 5000)

    return () => clearInterval(timer)
  }, [emissions])

  // Caster.fm chaje yon sèl fwa pou player la pa rekòmanse.
  useEffect(() => {
    const existingScript = document.querySelector(
      'script[data-casterfm-widget]'
    )

    if (existingScript) return

    const script = document.createElement('script')
    script.src = 'https://cdn.cloud.caster.fm/widgets/embed.js'
    script.async = true
    script.dataset.casterfmWidget = 'true'

    document.body.appendChild(script)
  }, [])

  const socialLinks = [
    { platform: 'youtube', name: 'YouTube', url: siteSettings.youtube, color: '#ff0000' },
    { platform: 'facebook', name: 'Facebook', url: siteSettings.facebook, color: '#1877f2' },
    { platform: 'instagram', name: 'Instagram', url: siteSettings.instagram, color: '#d62976' }
  ].filter(item => item.url && item.url.trim() !== '')

  const phoneLink = siteSettings.phone
    ? siteSettings.phone.replace(/[^\d+]/g, '')
    : ''

  const currentEmission = emissions[activeEmission]

  return (
    <div
      className="app"
      style={{
        paddingBottom: page === 'Home' ? '0px' : '155px'
      }}
    >
      <style>{`
        /* PLAYER CASTER.FM - APARANS JENERAL */
        .persistent-radio-player {
          box-sizing: border-box !important;
          z-index: 999999 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: min(760px, calc(100% - 40px)) !important;
          height: 125px !important;
          min-height: 125px !important;
          margin-left: auto !important;
          margin-right: auto !important;
          padding: 12px 22px !important;
          border: 1px solid rgba(255,255,255,0.12) !important;
          border-top: 3px solid #b5121b !important;
          border-radius: 16px !important;
          background: linear-gradient(135deg, #171717, #090909) !important;
          box-shadow: 0 10px 35px rgba(0,0,0,0.45) !important;
        }

        .persistent-radio-player.home-radio-player {
          position: relative !important;
          top: auto !important;
          right: auto !important;
          bottom: auto !important;
          left: auto !important;
          transform: none !important;
          margin-top: 8px !important;
          margin-bottom: 45px !important;
        }

        .persistent-radio-player.fixed-radio-player {
          position: fixed !important;
          top: auto !important;
          right: auto !important;
          bottom: 22px !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          margin-top: 0 !important;
          margin-bottom: 0 !important;
        }

        .radio-player-inner {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 18px !important;
          width: 100% !important;
          max-width: 710px !important;
          margin: 0 auto !important;
        }

        .radio-player-info {
          display: flex !important;
          flex-direction: column !important;
          flex-shrink: 0 !important;
          min-width: 0 !important;
          color: white !important;
          font-size: 12px !important;
          letter-spacing: 0.5px !important;
        }

        .radio-player-info small {
          color: #ff5555 !important;
          margin-top: 4px !important;
          font-size: 10px !important;
        }

        .persistent-radio-player .cstrEmbed {
          flex: 1 1 0 !important;
          width: 100% !important;
          max-width: 460px !important;
          min-width: 0 !important;
          height: 76px !important;
          max-height: 76px !important;
          overflow: hidden !important;
          border-radius: 12px !important;
          box-sizing: border-box !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }

        .persistent-radio-player .cstrEmbed iframe {
          display: block !important;
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          height: 76px !important;
          max-height: 76px !important;
          border: none !important;
          border-radius: 12px !important;
          box-sizing: border-box !important;
        }

        /* HOME RADIO PLAYER */
        .persistent-radio-player.home-radio-player {
          width: min(360px, calc(100% - 30px)) !important;
          height: 360px !important;
          min-height: 360px !important;
          padding: 14px !important;
          margin-top: 8px !important;
          margin-bottom: 45px !important;
          border-radius: 16px !important;
        }

        .persistent-radio-player.home-radio-player .radio-player-inner {
          display: flex !important;
          flex-direction: column !important;
          justify-content: flex-start !important;
          align-items: center !important;
          gap: 12px !important;
          width: 100% !important;
          height: 100% !important;
          max-width: none !important;
        }

        .persistent-radio-player.home-radio-player .radio-player-info {
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          text-align: center !important;
          flex-shrink: 0 !important;
          width: 100% !important;
          padding-top: 3px !important;
          font-size: 13px !important;
        }

        .persistent-radio-player.home-radio-player .radio-player-info small {
          margin-top: 5px !important;
          font-size: 10px !important;
        }

        .persistent-radio-player.home-radio-player .cstrEmbed {
          flex: 0 0 auto !important;
          width: 100% !important;
          max-width: 300px !important;
          min-width: 0 !important;
          height: 285px !important;
          max-height: 285px !important;
          overflow: visible !important;
          border-radius: 12px !important;
        }

        .persistent-radio-player.home-radio-player .cstrEmbed iframe {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          height: 285px !important;
          max-height: 285px !important;
          border-radius: 12px !important;
          overflow: visible !important;
        }

        /* CAROUSEL EMISYON HOME */
        .home-program-carousel {
          width: min(760px, calc(100% - 30px));
          margin: 35px auto 45px;
          padding: 25px;
          background: #171717;
          color: #ffffff;
          border-radius: 18px;
          border-top: 4px solid #b5121b;
          box-shadow: 0 10px 30px rgba(0,0,0,0.18);
          box-sizing: border-box;
          text-align: center;
        }

        .home-program-carousel .eyebrow {
          color: #ff5555;
          font-weight: bold;
          letter-spacing: 2px;
        }

        .home-program-carousel h2 {
          color: #ffffff;
          margin: 12px 0 18px;
        }

        .home-program-carousel-image {
          display: block;
          width: 100%;
          max-width: 600px;
          height: 300px;
          margin: 0 auto 20px;
          object-fit: cover;
          border-radius: 12px;
        }

        .home-program-carousel-placeholder {
          width: 100%;
          max-width: 600px;
          height: 220px;
          margin: 0 auto 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #292929;
          border-radius: 12px;
          color: #ff5555;
          font-size: 55px;
        }

        .home-program-carousel p {
          line-height: 1.7;
        }

        .home-program-carousel .carousel-dots {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 22px;
        }

        .home-program-carousel .carousel-dots button {
          width: 36px;
          height: 36px;
          border: 1px solid #ffffff;
          border-radius: 50%;
          background: transparent;
          color: #ffffff;
          cursor: pointer;
          font-weight: bold;
        }

        .home-program-carousel .carousel-dots button.active {
          background: #b5121b;
          border-color: #b5121b;
        }

        .home-program-carousel .carousel-counter {
          color: #bbbbbb;
          font-size: 12px;
          margin-top: 15px;
        }

        /* MOBIL */
        @media (max-width: 600px) {
          .persistent-radio-player {
            width: calc(100% - 20px) !important;
            height: 118px !important;
            min-height: 118px !important;
            padding: 10px 12px !important;
            border-radius: 13px !important;
          }

          .persistent-radio-player.home-radio-player {
            width: min(360px, calc(100% - 20px)) !important;
            height: 360px !important;
            min-height: 360px !important;
            padding: 13px !important;
            margin-top: 8px !important;
            margin-bottom: 35px !important;
          }

          .persistent-radio-player.fixed-radio-player {
            bottom: 12px !important;
          }

          .radio-player-inner {
            gap: 10px !important;
          }

          .radio-player-info {
            font-size: 9px !important;
          }

          .radio-player-info small {
            font-size: 8px !important;
          }

          .persistent-radio-player .cstrEmbed {
            max-width: 280px !important;
            height: 70px !important;
            max-height: 70px !important;
            border-radius: 10px !important;
          }

          .persistent-radio-player .cstrEmbed iframe {
            height: 70px !important;
            max-height: 70px !important;
            border-radius: 10px !important;
          }

          .persistent-radio-player.home-radio-player .radio-player-info {
            font-size: 12px !important;
          }

          .persistent-radio-player.home-radio-player .radio-player-info small {
            font-size: 9px !important;
          }

          .persistent-radio-player.home-radio-player .cstrEmbed {
            width: 100% !important;
            max-width: 300px !important;
            height: 285px !important;
            max-height: 285px !important;
          }

          .persistent-radio-player.home-radio-player .cstrEmbed iframe {
            height: 285px !important;
            max-height: 285px !important;
          }

          .home-program-carousel {
            padding: 18px;
          }

          .home-program-carousel-image {
            height: 220px;
          }
        }

        @media (max-width: 380px) {
          .persistent-radio-player {
            padding: 8px 9px !important;
          }

          .radio-player-inner {
            gap: 7px !important;
          }

          .radio-player-info {
            font-size: 8px !important;
          }

          .radio-player-info small {
            font-size: 7px !important;
          }

          .persistent-radio-player .cstrEmbed {
            height: 66px !important;
            max-height: 66px !important;
          }

          .persistent-radio-player .cstrEmbed iframe {
            height: 66px !important;
            max-height: 66px !important;
          }

          .persistent-radio-player.home-radio-player {
            height: 350px !important;
            min-height: 350px !important;
          }

          .persistent-radio-player.home-radio-player .cstrEmbed {
            height: 275px !important;
            max-height: 275px !important;
          }

          .persistent-radio-player.home-radio-player .cstrEmbed iframe {
            height: 275px !important;
            max-height: 275px !important;
          }
        }
      `}</style>

      <header className="header">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <img
            src="/1000360537.png"
            alt="KenscoffPost Radio Logo"
            style={{
              width: '50px',
              height: '50px',
              objectFit: 'contain',
              borderRadius: '10px'
            }}
          />

          <h2><span>K</span>EN​SCOFFPOST RADIO</h2>
        </div>

        <nav>
          {pages.map(item => (
            <button
              key={item}
              className={page === item ? 'active' : ''}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <button className="live">● LIVE RADIO</button>
      </header>

      {page === 'Home' && (
        <main className="hero">
          <p className="eyebrow">YOUR VOICE • YOUR COMMUNITY</p>

          <h1>THE SOUND OF<br /><span>KEN​SCOFF</span></h1>

          <p className="description">
            News, music, culture and conversations.
            Stay connected with your community.
          </p>

          <p
            className="home-player-intro"
            style={{
              marginTop: '18px',
              marginBottom: '0',
              color: '#b5121b',
              fontWeight: 'bold'
            }}
          >
            Listen to KenscoffPost Radio using the player below.
          </p>

          {/* CAROUSEL EMISYON YO */}
          <section className="home-program-carousel">
            <p className="eyebrow">OUR PROGRAMS</p>

            {loadingEmissions && (
              <p>Loading programs...</p>
            )}

            {emissionsError && (
              <p style={{ color: '#ff7777' }}>
                {emissionsError}
              </p>
            )}

            {!loadingEmissions &&
              !emissionsError &&
              emissions.length === 0 && (
                <p>No programs published yet.</p>
              )}

            {!loadingEmissions && currentEmission && (
              <>
                <h2>{currentEmission.title}</h2>

                {currentEmission.image_url ? (
                  <img
                    className="home-program-carousel-image"
                    src={currentEmission.image_url}
                    alt={currentEmission.title || 'Program photo'}
                  />
                ) : (
                  <div className="home-program-carousel-placeholder">
                    ♫
                  </div>
                )}

                {currentEmission.description && (
                  <p>{currentEmission.description}</p>
                )}

                {currentEmission.host && (
                  <p>
                    <strong>HOST:</strong> {currentEmission.host}
                  </p>
                )}

                {currentEmission.schedule && (
                  <p>
                    <strong>SCHEDULE:</strong> {currentEmission.schedule}
                  </p>
                )}

                {emissions.length > 1 && (
                  <>
                    <div className="carousel-dots">
                      {emissions.map((item, index) => (
                        <button
                          key={item.id}
                          type="button"
                          className={activeEmission === index ? 'active' : ''}
                          onClick={() => setActiveEmission(index)}
                          aria-label={`Show program ${index + 1}`}
                        >
                          {index + 1}
                        </button>
                      ))}
                    </div>

                    <p className="carousel-counter">
                      Program {activeEmission + 1} of {emissions.length}
                    </p>
                  </>
                )}
              </>
            )}
          </section>
        </main>
      )}

      {page === 'About Us' && (
        <main className="content">
          <p className="eyebrow">WHO WE ARE</p>

          <h1>ABOUT <span>US</span></h1>

          <p>
            {siteSettings.about_text ||
              'KenscoffPost Radio is an independent community radio platform created to inform, connect and give a voice to the community.'}
          </p>

          <h2>Our Mission</h2>

          <p>
            {siteSettings.mission ||
              'Our mission is to share reliable information, promote Haitian culture, support local voices and bring people together through radio.'}
          </p>

          <h2>Our Vision</h2>

          <p>
            {siteSettings.vision ||
              'We believe in a connected, informed and empowered community where everyone has a voice.'}
          </p>

          <h2>Our Languages</h2>
          <p>French • Haitian Creole</p>

          <h2>Our Commitment</h2>
          <p>
            Through news, music, programs and conversations,
            KenscoffPost Radio works to keep our community
            informed and connected.
          </p>
        </main>
      )}

      {page === 'Programs' && (
        <main className="content">
          <p className="eyebrow">OUR BROADCASTS</p>

          <h1>OUR <span>PROGRAMS</span></h1>

          <p>Discover our radio programs and broadcasts.</p>

          <button
            onClick={loadEmissions}
            disabled={loadingEmissions}
          >
            {loadingEmissions ? 'Loading...' : 'Refresh Programs'}
          </button>

          {loadingEmissions && <p>Loading programs...</p>}

          {emissionsError && (
            <p style={{ color: 'red' }}>{emissionsError}</p>
          )}

          {!loadingEmissions &&
            !emissionsError &&
            emissions.length === 0 && (
              <p>No programs published yet.</p>
            )}

          <div className="programs-grid">
            {emissions.map(item => (
              <article className="program-card" key={item.id}>
                {item.image_url ? (
                  <img
                    className="program-image"
                    src={item.image_url}
                    alt={item.title || 'Program photo'}
                  />
                ) : (
                  <div className="program-image-placeholder">
                    <span>♫</span>
                  </div>
                )}

                <div className="program-card-content">
                  <h2>{item.title}</h2>

                  {item.description && (
                    <p className="program-description">
                      {item.description}
                    </p>
                  )}

                  <div className="program-meta">
                    {item.host && (
                      <p>
                        <strong>HOST:</strong> {item.host}
                      </p>
                    )}

                    {item.schedule && (
                      <p>
                        <strong>SCHEDULE:</strong> {item.schedule}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>
      )}

      
      {page === 'News' && (
        <main className="content">
          {!selectedNews ? (
            <>
              <p className="eyebrow">STAY INFORMED</p>

              <h1>LATEST <span>NEWS</span></h1>

              <p>News and updates from Kenscoff and beyond.</p>

              <button onClick={loadNews} disabled={loadingNews}>
                {loadingNews ? 'Loading...' : 'Refresh News'}
              </button>

              {loadingNews && <p>Loading news...</p>}

              {newsError && (
                <p style={{ color: 'red' }}>{newsError}</p>
              )}

              {!loadingNews && !newsError && news.length === 0 && (
                <p>No news published yet.</p>
              )}

              <div className="news-list">
                {news.map(item => (
                  <article
                    key={item.id}
                    onClick={() => setSelectedNews(item)}
                    style={{
                      margin: '25px 0',
                      padding: '20px',
                      border: '1px solid #ddd',
                      borderRadius: '12px',
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.title || 'News photo'}
                        style={{
                          display: 'block',
                          width: '100%',
                          maxWidth: '650px',
                          height: '320px',
                          objectFit: 'cover',
                          borderRadius: '10px',
                          marginBottom: '15px'
                        }}
                      />
                    )}

                    <h2>{item.title}</h2>

                    <p style={{ whiteSpace: 'pre-wrap' }}>
                      {item.body?.length > 180
                        ? item.body.substring(0, 180) + '...'
                        : item.body}
                    </p>

                    <strong style={{ color: '#b5121b' }}>
                      READ FULL ARTICLE →
                    </strong>

                    {item.created_at && (
                      <p>
                        <small>
                          {new Date(item.created_at).toLocaleString()}
                        </small>
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </>
          ) : (
            <article className="news-full-article">
              <button
                onClick={() => setSelectedNews(null)}
                style={{
                  marginBottom: '25px',
                  padding: '12px 20px',
                  cursor: 'pointer'
                }}
              >
                ← Back to News
              </button>

              <p className="eyebrow">KENSCOFFPOST NEWS</p>

              <h1>{selectedNews.title}</h1>

              {selectedNews.created_at && (
                <p>
                  <small>
                    {new Date(selectedNews.created_at).toLocaleString()}
                  </small>
                </p>
              )}

              {selectedNews.image_url && (
                <img
                  src={selectedNews.image_url}
                  alt={selectedNews.title || 'News photo'}
                  style={{
                    display: 'block',
                    width: '100%',
                    maxWidth: '850px',
                    maxHeight: '500px',
                    objectFit: 'cover',
                    borderRadius: '12px',
                    margin: '25px auto'
                  }}
                />
              )}

              <div
                style={{
                  textAlign: 'left',
                  whiteSpace: 'pre-wrap',
                  lineHeight: '1.9',
                  fontSize: '17px'
                }}
              >
                {selectedNews.body}
              </div>

              <button
                onClick={() => setSelectedNews(null)}
                style={{
                  marginTop: '35px',
                  padding: '12px 20px',
                  cursor: 'pointer'
                }}
              >
                ← Back to News
              </button>
            </article>
          )}
        </main>
      )}


      {page === 'Contact' && (
        <main className="content">
          <p className="eyebrow">GET IN TOUCH</p>

          <h1>CONTACT <span>US</span></h1>

          <p>
            We would love to hear from you.
            Contact KenscoffPost Radio for questions,
            announcements, partnerships or advertising.
          </p>

          <div className="contact-info">
            <h2>Contact Information</h2>

            {siteSettings.email && (
              <p>
                <strong>Email:</strong>{' '}
                <a href={`mailto:${siteSettings.email}`}>
                  {siteSettings.email}
                </a>
              </p>
            )}

            {siteSettings.phone && (
              <p>
                <strong>Phone:</strong>{' '}
                <a href={`tel:${phoneLink}`}>
                  {siteSettings.phone}
                </a>
              </p>
            )}

            <p>
              <strong>Radio:</strong> KenscoffPost Radio
            </p>

            <p>
              <strong>Languages:</strong> French and Haitian Creole
            </p>

            {siteSettings.website && (
              <p>
                <strong>Website:</strong>{' '}
                <a
                  href={makeExternalLink(siteSettings.website)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {siteSettings.website.replace(/^https?:\/\//i, '')}
                </a>
              </p>
            )}

            {socialLinks.length > 0 && (
              <div style={{ marginTop: '30px' }}>
                <h2>Follow Us</h2>

                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '22px',
                  marginTop: '20px'
                }}>
                  {socialLinks.map(item => (
                    <a
                      key={item.platform}
                      href={makeExternalLink(item.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit KenscoffPost Radio on ${item.name}`}
                      title={item.name}
                      style={{
                        width: '58px',
                        height: '58px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#ffffff',
                        color: item.color,
                        boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
                        textDecoration: 'none',
                        transition: 'transform 0.2s'
                      }}
                    >
                      <SocialIcon platform={item.platform} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {siteSettings.email && (
              <a
                href={`mailto:${siteSettings.email}?subject=Contact%20KenscoffPost%20Radio`}
                className="contact-button"
              >
                SEND US AN EMAIL
              </a>
            )}
          </div>
        </main>
      )}

      {page === 'Admin' && <Admin />}

      {/* YON SÈL PLAYER CASTER.FM - PA MANYEN ATTRIBUTION YO */}
      <div
        className={`persistent-radio-player ${
          page === 'Home'
            ? 'home-radio-player'
            : 'fixed-radio-player'
        }`}
      >
        <div className="radio-player-inner">
          <div className="radio-player-info">
            <strong>KENSCOFFPOST RADIO</strong>
            <small>● LIVE • TOUT ANSANM</small>
          </div>

          <div
            className="cstrEmbed"
            data-type="newStreamPlayer"
            data-publicToken="4f6d18aa-2873-4aef-be88-52b830f6abad"
            data-theme="light"
            data-color="EF280B"
            data-channelId=""
            data-rendered="false"
          >
            <a href="https://www.caster.fm">Shoutcast Hosting</a>
            <a href="https://www.caster.fm">Stream Hosting</a>
            <a href="https://www.caster.fm">Radio Server Hosting</a>
          </div>
        </div>
      </div>

      <footer>
        <p>KENSCOFFPOST RADIO</p>
        <small>Information • Culture • Community</small>
        <p>© 2026 KenscoffPost Radio</p>
      </footer>
    </div>
  )
}

export default App
