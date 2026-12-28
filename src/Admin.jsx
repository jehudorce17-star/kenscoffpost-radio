import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'

export default function Admin() {
  const ADMIN_EMAIL = 'jehudorce17@gmail.com'

  const [session, setSession] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [section, setSection] = useState('Dashboard')

  // Paramètres du site
  const [siteSettings, setSiteSettings] = useState({
    about_title: '',
    about_text: '',
    mission: '',
    vision: '',
    email: '',
    phone: '',
    website: '',
    youtube: '',
    facebook: '',
    instagram: ''
  })

  const [loadingSettings, setLoadingSettings] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)
  const [settingsMessage, setSettingsMessage] = useState('')
  const [settingsError, setSettingsError] = useState('')

  // Dashboard
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  // Actualités
  const [news, setNews] = useState([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [newsImageUrl, setNewsImageUrl] = useState('')
  const [editingNews, setEditingNews] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [loadingNews, setLoadingNews] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Émissions
  const [emissions, setEmissions] = useState([])
  const [emissionTitle, setEmissionTitle] = useState('')
  const [emissionDescription, setEmissionDescription] = useState('')
  const [emissionHost, setEmissionHost] = useState('')
  const [emissionSchedule, setEmissionSchedule] = useState('')
  const [emissionImageFile, setEmissionImageFile] = useState(null)
  const [emissionImageUrl, setEmissionImageUrl] = useState('')
  const [emissionImagePreview, setEmissionImagePreview] = useState('')
  const [emissionError, setEmissionError] = useState('')
  const [uploadingEmission, setUploadingEmission] = useState(false)
  const [editingEmission, setEditingEmission] = useState(null)
  const [emissionPublished, setEmissionPublished] = useState(false)
  const [loadingEmissions, setLoadingEmissions] = useState(false)

  // Aperçu photo émission
  useEffect(() => {
    if (!emissionImageFile) {
      setEmissionImagePreview(emissionImageUrl)
      return
    }

    const previewUrl = URL.createObjectURL(emissionImageFile)
    setEmissionImagePreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [emissionImageFile, emissionImageUrl])

  // Vérification de session
  useEffect(() => {
    let mounted = true

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        setSession(null)
      } else {
        const currentSession = data.session

        if (
          currentSession?.user?.email?.toLowerCase() ===
          ADMIN_EMAIL.toLowerCase()
        ) {
          setSession(currentSession)
        } else {
          setSession(null)
        }
      }

      setCheckingAuth(false)
    }

    checkSession()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (
        newSession?.user?.email?.toLowerCase() ===
        ADMIN_EMAIL.toLowerCase()
      ) {
        setSession(newSession)
      } else {
        setSession(null)
      }

      setCheckingAuth(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Charger le Dashboard dès la connexion
  useEffect(() => {
    if (session) {
      loadDashboardData()
    }
  }, [session])

  // Charger les données du Dashboard
  async function loadDashboardData() {
    setDashboardLoading(true)
    setDashboardError('')

    try {
      const [emissionsResult, newsResult] = await Promise.all([
        supabase
          .from('emissions')
          .select('*')
          .order('created_at', { ascending: false }),

        supabase
          .from('news')
          .select('*')
          .order('created_at', { ascending: false })
      ])

      if (emissionsResult.error) throw emissionsResult.error
      if (newsResult.error) throw newsResult.error

      setEmissions(emissionsResult.data || [])
      setNews(newsResult.data || [])
    } catch (error) {
      setDashboardError(
        error.message || 'Impossible de charger les données du Dashboard.'
      )
    } finally {
      setDashboardLoading(false)
    }
  }

  // Charger les paramètres du site
  async function loadSiteSettings() {
    setLoadingSettings(true)
    setSettingsError('')
    setSettingsMessage('')

    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .single()

    if (error) {
      setSettingsError(error.message)
    } else {
      setSiteSettings({
        about_title: data.about_title || '',
        about_text: data.about_text || '',
        mission: data.mission || '',
        vision: data.vision || '',
        email: data.email || '',
        phone: data.phone || '',
        website: data.website || '',
        youtube: data.youtube || '',
        facebook: data.facebook || '',
        instagram: data.instagram || ''
      })
    }

    setLoadingSettings(false)
  }

  // Modifier un paramètre
  function updateSiteSetting(field, value) {
    setSiteSettings(previous => ({
      ...previous,
      [field]: value
    }))
  }

  // Enregistrer les paramètres
  async function saveSiteSettings(event) {
    event.preventDefault()

    setSavingSettings(true)
    setSettingsMessage('')
    setSettingsError('')

    const { error } = await supabase
      .from('site_settings')
      .update({
        ...siteSettings,
        updated_at: new Date().toISOString()
      })
      .eq('id', 1)

    if (error) {
      setSettingsError(error.message)
    } else {
      setSettingsMessage('Informations enregistrées avec succès.')
    }

    setSavingSettings(false)
  }

  // Connexion
  async function login(e) {
    e.preventDefault()
    setAuthError('')
    setLoggingIn(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      })

      if (error) throw error

      if (
        data.user?.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()
      ) {
        await supabase.auth.signOut()
        throw new Error('Compte non autorisé.')
      }

      setSession(data.session)
      setPassword('')
    } catch {
      setAuthError('Imèl oswa modpas la pa kòrèk, oswa kont lan pa otorize.')
    } finally {
      setLoggingIn(false)
    }
  }

  const menu = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Émissions', icon: '♫' },
    { name: 'Actualités', icon: '▣' },
    { name: 'Paramètres', icon: '⚙' }
  ]

  // Charger les émissions
  async function loadEmissions() {
    setLoadingEmissions(true)

    const { data, error } = await supabase
      .from('emissions')
      .select('*')
      .order('created_at', { ascending: false })

    setLoadingEmissions(false)

    if (error) {
      alert(error.message)
      return
    }

    setEmissions(data || [])
  }

  function resetEmissionForm() {
    setEmissionTitle('')
    setEmissionDescription('')
    setEmissionHost('')
    setEmissionSchedule('')
    setEmissionImageFile(null)
    setEmissionImageUrl('')
    setEmissionImagePreview('')
    setEmissionPublished(false)
    setEditingEmission(null)
    setEmissionError('')
  }

  // Ajouter ou modifier une émission
  async function saveEmission(e) {
    e.preventDefault()
    setEmissionError('')

    const emissionData = {
      title: emissionTitle.trim(),
      description: emissionDescription.trim(),
      host: emissionHost.trim(),
      schedule: emissionSchedule.trim(),
      published: emissionPublished
    }

    if (!emissionData.title) {
      setEmissionError('Tanpri antre non emisyon an.')
      return
    }

    if (
      emissionImageFile &&
      !emissionImageFile.type.startsWith('image/')
    ) {
      setEmissionError('Fichye a dwe yon imaj.')
      return
    }

    if (emissionImageFile && emissionImageFile.size > 5 * 1024 * 1024) {
      setEmissionError('Foto a pa dwe depase 5 MB.')
      return
    }

    setUploadingEmission(true)

    try {
      let finalImageUrl = emissionImageUrl

      if (emissionImageFile) {
        const fileExt = emissionImageFile.name.split('.').pop()

        const fileName = `emissions/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from('news-images')
          .upload(fileName, emissionImageFile)

        if (uploadError) throw uploadError

        const { data: publicUrlData } = supabase.storage
          .from('news-images')
          .getPublicUrl(fileName)

        finalImageUrl = publicUrlData.publicUrl
      }

      const completeEmissionData = {
        ...emissionData,
        image_url: finalImageUrl || null
      }

      let result

      if (editingEmission) {
        result = await supabase
          .from('emissions')
          .update(completeEmissionData)
          .eq('id', editingEmission)
      } else {
        result = await supabase
          .from('emissions')
          .insert([completeEmissionData])
      }

      if (result.error) throw result.error

      const wasEditing = Boolean(editingEmission)

      resetEmissionForm()
      await loadEmissions()
      await loadDashboardData()

      alert(
        wasEditing
          ? 'Emisyon an modifye avèk siksè!'
          : 'Emisyon an anrejistre avèk siksè!'
      )
    } catch (error) {
      setEmissionError(
        error.message || 'Yon erè rive pandan anrejistreman an.'
      )
    } finally {
      setUploadingEmission(false)
    }
  }

  // Supprimer une émission
  async function deleteEmission(id) {
    const confirmDelete = window.confirm(
      'Èske ou vle efase emisyon sa a?'
    )

    if (!confirmDelete) return

    const { error } = await supabase
      .from('emissions')
      .delete()
      .eq('id', id)

    if (error) {
      alert(error.message)
      return
    }

    await loadEmissions()
    await loadDashboardData()

    alert('Emisyon an efase avèk siksè!')
  }

  // Modifier une émission
  function editEmission(item) {
    setEditingEmission(item.id)
    setEmissionTitle(item.title || '')
    setEmissionDescription(item.description || '')
    setEmissionHost(item.host || '')
    setEmissionSchedule(item.schedule || '')
    setEmissionImageFile(null)
    setEmissionImageUrl(item.image_url || '')
    setEmissionPublished(item.published || false)
    setEmissionError('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Charger les actualités
  async function loadNews() {
    setLoadingNews(true)
    setErrorMessage('')

    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false })

    setLoadingNews(false)

    if (error) {
      setErrorMessage(error.message)
      return
    }

    setNews(data || [])
  }

  // Réinitialiser le formulaire Actualités
  function resetNewsForm() {
    setTitle('')
    setBody('')
    setImageFile(null)
    setNewsImageUrl('')
    setEditingNews(null)
    setErrorMessage('')
  }

  // Modifier une actualité
  function editNews(item) {
    setEditingNews(item.id)
    setTitle(item.title || '')
    setBody(item.body || '')
    setImageFile(null)
    setNewsImageUrl(item.image_url || '')
    setErrorMessage('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Ajouter ou modifier une actualité
  async function saveNews(e) {
    e.preventDefault()
    setErrorMessage('')

    if (!title.trim() || !body.trim()) {
      setErrorMessage('Tanpri antre tit ak kontni aktyalite a.')
      return
    }

    if (!editingNews && !imageFile) {
      setErrorMessage('Tanpri chwazi yon foto pou aktyalite a.')
      return
    }

    if (imageFile && !imageFile.type.startsWith('image/')) {
      setErrorMessage('Fichye a dwe yon imaj.')
      return
    }

    if (imageFile && imageFile.size > 5 * 1024 * 1024) {
      setErrorMessage('Foto a pa dwe depase 5 MB.')
      return
    }

    setUploading(true)

    try {
      let finalImageUrl = newsImageUrl

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random()
          .toString(36).slice(2)}.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from('news-images')
          .upload(fileName, imageFile)

        if (uploadError) throw uploadError

        const { data: publicUrlData } = supabase.storage
          .from('news-images')
          .getPublicUrl(fileName)

        finalImageUrl = publicUrlData.publicUrl
      }

      let result

      if (editingNews) {
        result = await supabase
          .from('news')
          .update({
            title: title.trim(),
            body: body.trim(),
            image_url: finalImageUrl || null
          })
          .eq('id', editingNews)
      } else {
        result = await supabase
          .from('news')
          .insert([{
            title: title.trim(),
            body: body.trim(),
            image_url: finalImageUrl,
            published: true
          }])
      }

      if (result.error) throw result.error

      const wasEditing = Boolean(editingNews)

      resetNewsForm()
      await loadNews()
      await loadDashboardData()

      alert(
        wasEditing
          ? 'Actualité modifiée avec succès !'
          : 'Actualité publiée avec succès !'
      )
    } catch (error) {
      setErrorMessage(error.message || 'Une erreur est survenue.')
    } finally {
      setUploading(false)
    }
  }

  // Supprimer une actualité
  async function deleteNews(id) {
    const confirmDelete = window.confirm(
      'Èske ou sèten ou vle efase aktyalite sa a? Aksyon sa a pap ka anile.'
    )

    if (!confirmDelete) return

    const { error } = await supabase
      .from('news')
      .delete()
      .eq('id', id)

    if (error) {
      alert(error.message)
      return
    }

    if (editingNews === id) {
      resetNewsForm()
    }

    await loadNews()
    await loadDashboardData()

    alert('Actualité supprimée avec succès !')
  }

  // Déconnexion
  async function logout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(error.message)
      return
    }

    window.location.reload()
  }

  // Navigation
  function changeSection(item) {
    setSection(item)

    if (item === 'Actualités') loadNews()
    if (item === 'Émissions') loadEmissions()
    if (item === 'Dashboard') loadDashboardData()
    if (item === 'Paramètres') loadSiteSettings()
  }

  const publishedEmissions = emissions.filter(item => item.published).length
  const publishedNews = news.filter(item => item.published).length

  const draftContentCount =
    emissions.filter(item => !item.published).length +
    news.filter(item => !item.published).length

  const totalContent = emissions.length + news.length

  function formatDate(date) {
    if (!date) return 'Date non disponible'

    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Vérification
  if (checkingAuth) {
    return (
      <div className="admin-loading-screen">
        <div className="admin-loader" />
        <p>Vérification de votre accès...</p>
      </div>
    )
  }

  // Connexion
  if (!session) {
    return (
      <div className="admin-page">
        <div className="admin-card">
          <div className="admin-login-logo">KP</div>
          <p className="admin-login-label">KENSCOFFPOST RADIO</p>
          <h1>Administration</h1>
          <p className="admin-login-description">
            Connectez-vous pour gérer votre station.
          </p>

          <form onSubmit={login}>
            <label>Adresse email</label>
            <input
              type="email"
              placeholder="Adresse email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label>Mot de passe</label>
            <input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            {authError && <p className="admin-auth-error">{authError}</p>}

            <button type="submit" disabled={loggingIn}>
              {loggingIn ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <small>Espace réservé à l'administrateur autorisé.</small>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">KP</div>
          <div>
            <h2>KENSCOFFPOST</h2>
            <p>RADIO ADMIN</p>
          </div>
        </div>

        <div className="admin-menu-label">MENU PRINCIPAL</div>

        <nav className="admin-menu">
          {menu.map(item => (
            <button
              key={item.name}
              className={section === item.name ? 'active' : ''}
              onClick={() => changeSection(item.name)}
            >
              <span className="admin-menu-icon">{item.icon}</span>
              {item.name}
              {section === item.name && (
                <span className="admin-menu-arrow">›</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-account">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrateur</strong>
              <small>Compte autorisé</small>
            </div>
          </div>

          <button className="logout" onClick={logout}>
            ↪ Déconnexion
          </button>
        </div>
      </aside>

      <main className="admin-main">

        <header className="admin-topbar">
          <div>
            <p className="admin-breadcrumb">KENSCOFFPOST / ADMIN</p>
            <h1>{section}</h1>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-online-dot" />
            <span>Administration active</span>
          </div>
        </header>

        {/* DASHBOARD */}
        {section === 'Dashboard' && (
          <div className="admin-dashboard">

            <div className="admin-welcome">
              <div>
                <span className="admin-welcome-label">
                  VOTRE ESPACE DE CONTRÔLE
                </span>
                <h2>Bienvenue sur KenscoffPost Radio</h2>
                <p>
                  Gérez vos émissions et vos actualités
                  depuis un seul espace.
                </p>
              </div>

              <div className="admin-welcome-symbol">♫</div>
            </div>

            <div className="admin-section-heading">
              <div>
                <h2>Vue d'ensemble</h2>
                <p>État actuel de votre station</p>
              </div>

              <button
                className="admin-refresh-button"
                onClick={loadDashboardData}
                disabled={dashboardLoading}
              >
                ↻ {dashboardLoading ? 'Chargement...' : 'Actualiser'}
              </button>
            </div>

            {dashboardError && (
              <p className="admin-form-error">{dashboardError}</p>
            )}

            <div className="admin-stats">

              <div className="stat-card stat-red">
                <div className="stat-card-top">
                  <span>ÉMISSIONS</span>
                  <span className="stat-icon">♫</span>
                </div>
                <h2>{dashboardLoading ? '—' : emissions.length}</h2>
                <p>{publishedEmissions} émission(s) publiée(s)</p>
              </div>

              <div className="stat-card stat-dark">
                <div className="stat-card-top">
                  <span>ACTUALITÉS</span>
                  <span className="stat-icon">▣</span>
                </div>
                <h2>{dashboardLoading ? '—' : news.length}</h2>
                <p>{publishedNews} actualité(s) publiée(s)</p>
              </div>

              <div className="stat-card stat-light">
                <div className="stat-card-top">
                  <span>CONTENU TOTAL</span>
                  <span className="stat-icon">▤</span>
                </div>
                <h2>{dashboardLoading ? '—' : totalContent}</h2>
                <p>Émissions et actualités</p>
              </div>

              <div className="stat-card stat-light">
                <div className="stat-card-top">
                  <span>BROUILLONS</span>
                  <span className="stat-icon">◷</span>
                </div>
                <h2>{dashboardLoading ? '—' : draftContentCount}</h2>
                <p>Contenus non publiés</p>
              </div>

            </div>

            <div className="admin-dashboard-grid">

              <div className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>Dernières émissions</h2>
                    <p>Vos émissions récemment ajoutées</p>
                  </div>
                  <button onClick={() => changeSection('Émissions')}>
                    Voir tout →
                  </button>
                </div>

                {dashboardLoading ? (
                  <p className="admin-empty">Chargement...</p>
                ) : emissions.length === 0 ? (
                  <p className="admin-empty">
                    Aucune émission enregistrée.
                  </p>
                ) : (
                  emissions.slice(0, 4).map(item => (
                    <div className="admin-recent-item" key={item.id}>
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} />
                      ) : (
                        <div className="admin-recent-placeholder">♫</div>
                      )}

                      <div className="admin-recent-info">
                        <strong>{item.title}</strong>
                        <small>
                          {item.host || 'Animateur non renseigné'}
                        </small>
                        <small>{formatDate(item.created_at)}</small>
                      </div>

                      <span className={
                        item.published
                          ? 'admin-status published'
                          : 'admin-status draft'
                      }>
                        {item.published ? 'Publié' : 'Brouillon'}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>Dernières actualités</h2>
                    <p>Vos publications récentes</p>
                  </div>
                  <button onClick={() => changeSection('Actualités')}>
                    Voir tout →
                  </button>
                </div>

                {dashboardLoading ? (
                  <p className="admin-empty">Chargement...</p>
                ) : news.length === 0 ? (
                  <p className="admin-empty">
                    Aucune actualité enregistrée.
                  </p>
                ) : (
                  news.slice(0, 4).map(item => (
                    <div className="admin-recent-item" key={item.id}>
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} />
                      ) : (
                        <div className="admin-recent-placeholder">▣</div>
                      )}

                      <div className="admin-recent-info">
                        <strong>{item.title}</strong>
                        <small>{formatDate(item.created_at)}</small>
                      </div>

                      <span className={
                        item.published
                          ? 'admin-status published'
                          : 'admin-status draft'
                      }>
                        {item.published ? 'Publié' : 'Brouillon'}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="admin-panel admin-quick-panel">
                <h2>Actions rapides</h2>
                <p>Accédez rapidement aux outils de gestion.</p>

                <button onClick={() => changeSection('Émissions')}>
                  <span>♫</span>
                  <div>
                    <strong>Gérer les émissions</strong>
                    <small>Ajouter ou modifier une émission</small>
                  </div>
                  <b>›</b>
                </button>

                <button onClick={() => changeSection('Actualités')}>
                  <span>▣</span>
                  <div>
                    <strong>Publier une actualité</strong>
                    <small>Partager les dernières nouvelles</small>
                  </div>
                  <b>›</b>
                </button>

                <button onClick={() => changeSection('Paramètres')}>
                  <span>⚙</span>
                  <div>
                    <strong>Paramètres</strong>
                    <small>Configuration de la station</small>
                  </div>
                  <b>›</b>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ÉMISSIONS */}
        {section === 'Émissions' && (
          <div className="news-manager admin-manager">

            <div className="admin-panel">
              <h2>
                {editingEmission
                  ? 'Modifier une émission'
                  : 'Ajouter une émission'}
              </h2>

              <p className="admin-panel-description">
                Renseignez les informations de votre émission radio.
              </p>

              <form onSubmit={saveEmission} className="admin-form">

                <label>Nom de l'émission</label>
                <input
                  type="text"
                  placeholder="Nom de l'émission"
                  value={emissionTitle}
                  onChange={e => setEmissionTitle(e.target.value)}
                  required
                />

                <label>Description</label>
                <textarea
                  placeholder="Description de l'émission"
                  value={emissionDescription}
                  onChange={e => setEmissionDescription(e.target.value)}
                  rows={4}
                />

                <label>Nom de l'animateur</label>
                <input
                  type="text"
                  placeholder="Nom de l'animateur"
                  value={emissionHost}
                  onChange={e => setEmissionHost(e.target.value)}
                />

                <label>Jour et heure de diffusion</label>
                <input
                  type="text"
                  placeholder="Ex. Lundi à 18h00"
                  value={emissionSchedule}
                  onChange={e => setEmissionSchedule(e.target.value)}
                />

                <label>Photo de l'émission</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={e =>
                    setEmissionImageFile(e.target.files?.[0] || null)
                  }
                />

                <small>Formats image acceptés. Taille maximale : 5 MB.</small>

                {emissionImagePreview && (
                  <div className="admin-image-preview">
                    <img
                      src={emissionImagePreview}
                      alt="Aperçu émission"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setEmissionImageFile(null)
                        setEmissionImageUrl('')
                      }}
                    >
                      Retirer la photo
                    </button>
                  </div>
                )}

                <label className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    checked={emissionPublished}
                    onChange={e => setEmissionPublished(e.target.checked)}
                  />
                  Publier cette émission
                </label>

                {emissionError && (
                  <p className="admin-form-error">{emissionError}</p>
                )}

                <div className="admin-form-actions">
                  <button type="submit" disabled={uploadingEmission}>
                    {uploadingEmission
                      ? 'Enregistrement...'
                      : editingEmission
                        ? 'Enregistrer les modifications'
                        : 'Ajouter l’émission'}
                  </button>

                  {editingEmission && (
                    <button
                      type="button"
                      className="admin-cancel-button"
                      onClick={resetEmissionForm}
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-panel admin-list-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>Liste des émissions</h2>
                  <p>{emissions.length} émission(s) enregistrée(s)</p>
                </div>
                <button onClick={loadEmissions} disabled={loadingEmissions}>
                  {loadingEmissions ? 'Chargement...' : '↻ Actualiser'}
                </button>
              </div>

              {emissions.map(item => (
                <article className="admin-emission-item" key={item.id}>
                  {item.image_url && (
                    <img src={item.image_url} alt={item.title} />
                  )}

                  <div className="admin-emission-info">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <small>
                      Animateur : {item.host || 'Non renseigné'}
                    </small>
                    <small>
                      Diffusion : {item.schedule || 'Non renseignée'}
                    </small>
                    <span className={
                      item.published
                        ? 'admin-status published'
                        : 'admin-status draft'
                    }>
                      {item.published ? 'Publié' : 'Non publié'}
                    </span>
                  </div>

                  <div className="admin-item-actions">
                    <button onClick={() => editEmission(item)}>
                      Modifier
                    </button>
                    <button
                      className="admin-delete-button"
                      onClick={() => deleteEmission(item.id)}
                    >
                      Supprimer
                    </button>
                  </div>
                </article>
              ))}

              {!loadingEmissions && emissions.length === 0 && (
                <p className="admin-empty">
                  Pa gen emisyon ki anrejistre pou kounye a.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ACTUALITÉS */}
        {section === 'Actualités' && (
          <div className="news-manager admin-manager">

            <div className="admin-panel">
              <h2>
                {editingNews
                  ? 'Modifier une actualité'
                  : 'Publier une actualité'}
              </h2>

              <p className="admin-panel-description">
                {editingNews
                  ? 'Modifiez les informations de cette actualité.'
                  : 'Partagez les nouvelles de KenscoffPost Radio.'}
              </p>

              <form onSubmit={saveNews} className="admin-form">
                <label>Titre de l'actualité</label>
                <input
                  type="text"
                  placeholder="Titre de l'actualité"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                />

                <label>Contenu de l'actualité</label>
                <textarea
                  placeholder="Contenu de l'actualité"
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  required
                  rows={6}
                />

                <label>
                  {editingNews
                    ? 'Changer la photo (facultatif)'
                    : 'Choisir une photo'}
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={e =>
                    setImageFile(e.target.files?.[0] || null)
                  }
                  required={!editingNews}
                />

                <small>
                  Formats image acceptés. Taille maximale : 5 MB.
                  {editingNews && ' Si vous ne choisissez pas de nouvelle photo, la photo actuelle sera conservée.'}
                </small>

                {editingNews && newsImageUrl && (
                  <div className="admin-image-preview">
                    <img src={newsImageUrl} alt="Photo actuelle" />
                  </div>
                )}

                {imageFile && (
                  <p className="admin-file-name">
                    Nouvelle photo sélectionnée : {imageFile.name}
                  </p>
                )}

                {errorMessage && (
                  <p className="admin-form-error">{errorMessage}</p>
                )}

                <div className="admin-form-actions">
                  <button type="submit" disabled={uploading}>
                    {uploading
                      ? 'Enregistrement en cours...'
                      : editingNews
                        ? 'Enregistrer les modifications'
                        : 'Publier l’actualité'}
                  </button>

                  {editingNews && (
                    <button
                      type="button"
                      className="admin-cancel-button"
                      onClick={resetNewsForm}
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-panel admin-list-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>Actualités enregistrées</h2>
                  <p>{news.length} actualité(s) enregistrée(s)</p>
                </div>
                <button onClick={loadNews} disabled={loadingNews}>
                  {loadingNews ? 'Chargement...' : '↻ Actualiser'}
                </button>
              </div>

              {loadingNews && (
                <p className="admin-empty">
                  Chargement des actualités...
                </p>
              )}

              {!loadingNews && news.length === 0 && (
                <p className="admin-empty">
                  Aucune actualité enregistrée.
                </p>
              )}

              <div className="news-list">
                {news.map(item => (
                  <article key={item.id} className="admin-news-item">
                    {item.image_url && (
                      <img src={item.image_url} alt={item.title} />
                    )}

                    <div className="admin-news-info">
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>

                      <span className={
                        item.published
                          ? 'admin-status published'
                          : 'admin-status draft'
                      }>
                        {item.published ? 'Publié' : 'Non publié'}
                      </span>

                      {item.created_at && (
                        <small>
                          {new Date(item.created_at).toLocaleString()}
                        </small>
                      )}

                      <div className="admin-item-actions">
                        <button
                          type="button"
                          onClick={() => editNews(item)}
                        >
                          Modifier
                        </button>

                        <button
                          type="button"
                          className="admin-delete-button"
                          onClick={() => deleteNews(item.id)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PARAMÈTRES */}
        {section === 'Paramètres' && (
          <div className="admin-panel">
            <h2>Paramètres de KenscoffPost Radio</h2>
            <p className="admin-panel-description">
              Modifiez les informations affichées sur votre site.
            </p>

            {loadingSettings ? (
              <p className="admin-empty">Chargement des paramètres...</p>
            ) : (
              <form onSubmit={saveSiteSettings} className="admin-form">

                <h3>À propos de la radio</h3>

                <label>Titre de la section</label>
                <input
                  type="text"
                  value={siteSettings.about_title}
                  onChange={e => updateSiteSetting('about_title', e.target.value)}
                  placeholder="À propos de KenscoffPost Radio"
                />

                <label>Présentation</label>
                <textarea
                  rows={5}
                  value={siteSettings.about_text}
                  onChange={e => updateSiteSetting('about_text', e.target.value)}
                  placeholder="Présentation de la radio..."
                />

                <label>Notre mission</label>
                <textarea
                  rows={4}
                  value={siteSettings.mission}
                  onChange={e => updateSiteSetting('mission', e.target.value)}
                  placeholder="La mission de KenscoffPost Radio..."
                />

                <label>Notre vision</label>
                <textarea
                  rows={4}
                  value={siteSettings.vision}
                  onChange={e => updateSiteSetting('vision', e.target.value)}
                  placeholder="La vision de KenscoffPost Radio..."
                />

                <h3>Coordonnées</h3>

                <label>Adresse email</label>
                <input
                  type="email"
                  value={siteSettings.email}
                  onChange={e => updateSiteSetting('email', e.target.value)}
                  placeholder="Votre adresse email"
                />

                <label>Téléphone</label>
                <input
                  type="text"
                  value={siteSettings.phone}
                  onChange={e => updateSiteSetting('phone', e.target.value)}
                  placeholder="Votre numéro de téléphone"
                />

                <label>Adresse du site web</label>
                <input
                  type="url"
                  value={siteSettings.website}
                  onChange={e => updateSiteSetting('website', e.target.value)}
                  placeholder="https://votre-domaine.com"
                />

                <h3>Réseaux sociaux</h3>

                <label>Lien YouTube</label>
                <input
                  type="url"
                  value={siteSettings.youtube}
                  onChange={e => updateSiteSetting('youtube', e.target.value)}
                  placeholder="https://youtube.com/..."
                />

                <label>Lien Facebook</label>
                <input
                  type="url"
                  value={siteSettings.facebook}
                  onChange={e => updateSiteSetting('facebook', e.target.value)}
                  placeholder="https://facebook.com/..."
                />

                <label>Lien Instagram</label>
                <input
                  type="url"
                  value={siteSettings.instagram}
                  onChange={e => updateSiteSetting('instagram', e.target.value)}
                  placeholder="https://instagram.com/..."
                />

                {settingsError && (
                  <p className="admin-form-error">{settingsError}</p>
                )}

                {settingsMessage && (
                  <p className="admin-success-message">{settingsMessage}</p>
                )}

                <button type="submit" disabled={savingSettings}>
                  {savingSettings
                    ? 'Enregistrement...'
                    : 'Enregistrer les paramètres'}
                </button>
              </form>
            )}
          </div>
        )}

        <footer className="admin-footer">
          <span>KENSCOFFPOST RADIO</span>
          <span>Administration · Espace sécurisé</span>
        </footer>

      </main>
    </div>
  )
}