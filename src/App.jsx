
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

  const [emissions, setEmissions] = useState([])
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

  const pages = ['Home', 'About Us', 'Programs', 'News', 'Contact', 'Admin']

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
    }

    setLoadingEmissions(false)
  }

  function makeExternalLink(url) {
    if (!url) return ''
    const value = url.trim()
    if (!value) return ''
    return /^https?:\/\//i.test(value) ? value : `https://${value}`
  }

  useEffect(() => {
    loadSiteSettings()
  }, [])

  useEffect(() => {
    if (page === 'News') loadNews()
    if (page === 'Programs') loadEmissions()
  }, [page])

  // Caster.fm chaje yon sèl fwa pou jwè a pa rekòmanse
  // lè vizitè a ap navige ant paj yo.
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

  return (
    <div
      className="app"
      style={{
        paddingBottom: page === 'Home' ? '155px' : '85px'
      }}
    >

      <style>{`
        .persistent-radio-player {
          position: fixed !important;
          bottom: 0 !important;
          top: auto !important;
          left: 0 !important;
          right: 0 !important;
          width: 100% !important;
          margin: 0 !important;
          transform: none !important;
          z-index: 999999 !important;
          background: #101010 !important;
          border-top: 2px solid #b5121b !important;
          box-shadow: 0 -3px 15px rgba(0,0,0,0.3) !important;
          display: flex !important;
          align-items: center !important;
          padding: 5px 12px !important;
          box-sizing: border-box !important;
          transition: height 0.25s ease, padding 0.25s ease;
        }

        .persistent-radio-player.home-radio-player {
          height: 125px !important;
          min-height: 125px !important;
        }

        .persistent-radio-player.compact-radio-player {
          height: 68px !important;
          min-height: 68px !important;
        }

        .radio-player-inner {
          width: 100%;
          max-width: 650px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
        }

        .radio-player-info {
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          color: white;
          font-size: 11px;
        }

        .radio-player-info small {
          color: #ff5555;
          margin-top: 4px;
          font-size: 9px;
        }

        .persistent-radio-player .cstrEmbed {
          width: 100%;
          max-width: 430px;
          min-width: 0;
          overflow: visible;
        }

        .persistent-radio-player.compact-radio-player .radio-player-inner {
          max-width: 580px;
          gap: 10px;
        }

        .persistent-radio-player.compact-radio-player .radio-player-info {
          font-size: 10px;
        }

        .persistent-radio-player.compact-radio-player .cstrEmbed {
          max-width: 290px;
          height: 48px;
          overflow: hidden;
        }

        .persistent-radio-player.compact-radio-player .cstrEmbed iframe {
          width: 100% !important;
          max-width: 290px !important;
          height: 48px !important;
          max-height: 48px !important;
          border: none !important;
        }

        /* HOME: konsepsyon prensipal Radio Player la */
        .persistent-radio-player.home-radio-player {
          left: 50% !important;
          right: auto !important;
          bottom: 22px !important;
          width: min(760px, calc(100% - 40px)) !important;
          height: 125px !important;
          min-height: 125px !important;
          padding: 12px 22px !important;
          transform: translateX(-50%) !important;
          border: 1px solid rgba(255,255,255,0.12) !important;
          border-top: 3px solid #b5121b !important;
          border-radius: 16px !important;
          background: linear-gradient(135deg, #171717, #090909) !important;
          box-shadow: 0 10px 35px rgba(0,0,0,0.45) !important;
        }

        .persistent-radio-player.home-radio-player .radio-player-inner {
          width: 100%;
          max-width: 710px;
          gap: 18px;
          justify-content: space-between;
        }

        .persistent-radio-player.home-radio-player .radio-player-info {
          font-size: 12px;
          letter-spacing: 0.5px;
        }

        .persistent-radio-player.home-radio-player .radio-player-info small {
          font-size: 10px;
        }

        /* AJISTEMAN CASTER.FM: HOME SÈLMAN */
        .persistent-radio-player.home-radio-player .cstrEmbed {
          flex: 1 1 0;
          width: 100% !important;
          max-width: 460px !important;
          min-width: 0 !important;
          height: 76px !important;
          max-height: 76px !important;
          overflow: hidden !important;
          border-radius: 12px !important;
          box-sizing: border-box !important;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .persistent-radio-player.home-radio-player .cstrEmbed iframe {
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

        @media (max-width: 600px) {
          .persistent-radio-player.home-radio-player {
            bottom: 12px !important;
            width: calc(100% - 20px) !important;
            height: 118px !important;
            min-height: 118px !important;
            padding: 10px 12px !important;
            border-radius: 13px !important;
          }

          .persistent-radio-player.home-radio-player .radio-player-inner {
            gap: 10px;
          }

          .persistent-radio-player.home-radio-player .radio-player-info {
            font-size: 9px;
          }

          .persistent-radio-player.home-radio-player .radio-player-info small {
            font-size: 8px;
          }

          .persistent-radio-player.home-radio-player .cstrEmbed {
            flex: 1 1 0;
            width: 100% !important;
            max-width: 280px !important;
            min-width: 0 !important;
            height: 70px !important;
            max-height: 70px !important;
            border-radius: 10px !important;
          }

          .persistent-radio-player.home-radio-player .cstrEmbed iframe {
            width: 100% !important;
            max-width: 100% !important;
            height: 70px !important;
            max-height: 70px !important;
            border-radius: 10px !important;
          }
        }

        @media (max-width: 380px) {
          .persistent-radio-player.home-radio-player {
            padding: 8px 9px !important;
          }

          .persistent-radio-player.home-radio-player .radio-player-inner {
            gap: 7px;
          }

          .persistent-radio-player.home-radio-player .radio-player-info {
            font-size: 8px;
          }

          .persistent-radio-player.home-radio-player .radio-player-info small {
            font-size: 7px;
          }

          .persistent-radio-player.home-radio-player .cstrEmbed {
            height: 66px !important;
            max-height: 66px !important;
          }

          .persistent-radio-player.home-radio-player .cstrEmbed iframe {
            height: 66px !important;
            max-height: 66px !important;
          }
        }

        @media (max-width: 480px) {
          .persistent-radio-player.compact-radio-player {
            height: 65px !important;
            min-height: 65px !important;
            padding: 5px 8px !important;
          }

          .persistent-radio-player.compact-radio-player .radio-player-inner {
            gap: 6px;
          }

          .persistent-radio-player.compact-radio-player .radio-player-info {
            font-size: 9px;
          }

          .persistent-radio-player.compact-radio-player .radio-player-info small {
            font-size: 8px;
          }

          .persistent-radio-player.compact-radio-player .cstrEmbed {
            max-width: 220px;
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

      {/* JWÈ A RETE MONTE POU LI PA REKÒMANSE LÈ MOUN NAVIGE */}
      <div
        className={`persistent-radio-player ${
          page === 'Home' ? 'home-radio-player' : 'compact-radio-player'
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

      {page === 'Home' && (
        <main className="hero">
          <p className="eyebrow">YOUR VOICE • YOUR COMMUNITY</p>

          <h1>THE SOUND OF<br /><span>KEN​SCOFF</span></h1>

          <p className="description">
            News, music, culture and conversations.
            Stay connected with your community.
          </p>

          <p style={{
            marginTop: '25px',
            color: '#b5121b',
            fontWeight: 'bold'
          }}>
            Listen to KenscoffPost Radio using the player below.
          </p>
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
                style={{
                  margin: '25px 0',
                  padding: '20px',
                  border: '1px solid #ddd',
                  borderRadius: '12px',
                  textAlign: 'left'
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
                  {item.body}
                </p>

                {item.created_at && (
                  <small>
                    {new Date(item.created_at).toLocaleString()}
                  </small>
                )}
              </article>
            ))}
          </div>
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

      <footer>
        <p>KENSCOFFPOST RADIO</p>
        <small>Information • Culture • Community</small>
        <p>© 2026 KenscoffPost Radio</p>
      </footer>

    </div>
  )
}

export default App
