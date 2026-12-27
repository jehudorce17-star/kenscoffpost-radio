
import './App.css'
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Admin from './Admin'

function App() {
  const [page, setPage] = useState('Home')

  const [news, setNews] = useState([])
  const [loadingNews, setLoadingNews] = useState(false)
  const [newsError, setNewsError] = useState('')

  const [emissions, setEmissions] = useState([])
  const [loadingEmissions, setLoadingEmissions] = useState(false)
  const [emissionsError, setEmissionsError] = useState('')

  const pages = ['Home', 'About Us', 'Programs', 'News', 'Contact', 'Admin']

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

  useEffect(() => {
    if (page === 'News') {
      loadNews()
    }

    if (page === 'Programs') {
      loadEmissions()
    }
  }, [page])

  useEffect(() => {
    if (page !== 'Home') return

    const script = document.createElement('script')
    script.src = 'https://cdn.cloud.caster.fm/widgets/embed.js'
    script.async = true

    document.body.appendChild(script)

    return () => {
      script.remove()
    }
  }, [page])

  return (
    <div className="app">

      <header className="header">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <img
            src="/kenscoffpost-logo.png"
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

          <div className="player">
            <div className="onair">● LIVE RADIO</div>

            <h2>KenscoffPost Radio</h2>
            <p>Tout Ansanm</p>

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

            <small>24/7 RADIO • LIVE</small>
          </div>
        </main>
      )}

      {page === 'About Us' && (
        <main className="content">
          <p className="eyebrow">WHO WE ARE</p>

          <h1>ABOUT <span>US</span></h1>

          <p>
            KenscoffPost Radio is an independent community radio
            platform created to inform, connect and give a voice
            to the community.
          </p>

          <h2>Our Mission</h2>

          <p>
            Our mission is to share reliable information, promote
            Haitian culture, support local voices and bring people
            together through radio.
          </p>

          <h2>Our Vision</h2>

          <p>
            We believe in a connected, informed and empowered
            community where everyone has a voice.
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

            <p>
              <strong>Email:</strong>{' '}
              <a href="mailto:kenscoffcity@gmail.com">
                kenscoffcity@gmail.com
              </a>
            </p>

            <p>
              <strong>Radio:</strong> KenscoffPost Radio
            </p>

            <p>
              <strong>Languages:</strong> French and Haitian Creole
            </p>

            <p>
              <strong>Website:</strong>{' '}
              <a
                href="https://kenscoffpost-radio.vercel.app"
                target="_blank"
                rel="noreferrer"
              >
                kenscoffpost-radio.vercel.app
              </a>
            </p>

            <a
              href="mailto:kenscoffcity@gmail.com?subject=Contact%20KenscoffPost%20Radio"
              className="contact-button"
            >
              SEND US AN EMAIL
            </a>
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
