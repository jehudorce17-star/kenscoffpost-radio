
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

  // Actualités
  const [news, setNews] = useState([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageFile, setImageFile] = useState(null)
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

  // Preview foto émission
  useEffect(() => {
    if (!emissionImageFile) {
      setEmissionImagePreview(emissionImageUrl)
      return
    }

    const previewUrl = URL.createObjectURL(emissionImageFile)
    setEmissionImagePreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [emissionImageFile, emissionImageUrl])

  // Vérification de l'administrateur
  useEffect(() => {
    let mounted = true

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        setSession(null)
        setCheckingAuth(false)
        return
      }

      const currentSession = data.session

      if (
        currentSession?.user?.email?.toLowerCase() ===
        ADMIN_EMAIL.toLowerCase()
      ) {
        setSession(currentSession)
      } else {
        setSession(null)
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

  // Connexion
  async function login(e) {
    e.preventDefault()
    setAuthError('')
    setLoggingIn(true)

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })

    if (error) {
      setAuthError('Imèl oswa modpas la pa kòrèk.')
    } else if (
      data.user?.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()
    ) {
      await supabase.auth.signOut()
      setAuthError('Ou pa otorize pou antre nan administrasyon an.')
    } else {
      setSession(data.session)
      setPassword('')
    }

    setLoggingIn(false)
  }

  // Menu administrasyon
  const menu = [
    'Dashboard',
    'Émissions',
    'Programmes',
    'Actualités',
    'Paramètres'
  ]

  // Chaje émissions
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

  // Reyinisyalize fòm émission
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

  // Anrejistre yon émission ak foto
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

      // Telechaje nouvo foto si gen youn
      if (emissionImageFile) {
        const fileExt = emissionImageFile.name.split('.').pop()

        const fileName = `emissions/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from('news-images')
          .upload(fileName, emissionImageFile)

        if (uploadError) {
          throw uploadError
        }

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

      if (result.error) {
        throw result.error
      }

      resetEmissionForm()
      await loadEmissions()

      alert(
        editingEmission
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

  // Efase yon émission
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
    alert('Emisyon an efase avèk siksè!')
  }

  // Modifye yon émission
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

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Chaje actualités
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

  // Pibliye yon actualité
  async function addNews(e) {
    e.preventDefault()
    setErrorMessage('')

    if (!title.trim() || !body.trim() || !imageFile) {
      setErrorMessage('Tanpri ranpli tout chan yo epi chwazi yon foto.')
      return
    }

    if (!imageFile.type.startsWith('image/')) {
      setErrorMessage('Fichye a dwe yon imaj.')
      return
    }

    setUploading(true)

    try {
      const fileExt = imageFile.name.split('.').pop()

      const fileName = `${Date.now()}-${Math.random()
        .toString(36).slice(2)}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('news-images')
        .upload(fileName, imageFile)

      if (uploadError) {
        throw uploadError
      }

      const { data: publicUrlData } = supabase.storage
        .from('news-images')
        .getPublicUrl(fileName)

      const imageUrl = publicUrlData.publicUrl

      const { error: insertError } = await supabase
        .from('news')
        .insert([
          {
            title: title.trim(),
            body: body.trim(),
            image_url: imageUrl,
            published: true
          }
        ])

      if (insertError) {
        throw insertError
      }

      setTitle('')
      setBody('')
      setImageFile(null)

      await loadNews()

      alert('Actualité publiée avec succès !')
    } catch (error) {
      setErrorMessage(error.message || 'Une erreur est survenue.')
    } finally {
      setUploading(false)
    }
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

  // Changer de section
  function changeSection(item) {
    setSection(item)

    if (item === 'Actualités') {
      loadNews()
    }

    if (item === 'Émissions') {
      loadEmissions()
    }
  }

  // Vérification en cours
  if (checkingAuth) {
    return <div style={{ padding: '40px' }}>Vérification...</div>
  }

  // Écran de connexion
  if (!session) {
    return (
      <div style={{
        maxWidth: '420px',
        margin: '80px auto',
        padding: '30px',
        border: '1px solid #ddd',
        borderRadius: '12px'
      }}>
        <h1>KenscoffPost Radio</h1>
        <h2>Admin Login</h2>

        <form onSubmit={login}>
          <input
            type="email"
            placeholder="Adresse email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {authError && (
            <p style={{ color: 'red' }}>{authError}</p>
          )}

          <button type="submit" disabled={loggingIn}>
            {loggingIn ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
      </div>
    )
  }

  // Interface administrateur
  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <h2>KENSCOFFPOST</h2>
        <p>RADIO ADMIN</p>

        {menu.map(item => (
          <button
            key={item}
            className={section === item ? 'active' : ''}
            onClick={() => changeSection(item)}
          >
            {item}
          </button>
        ))}

        <button className="logout" onClick={logout}>
          Déconnexion
        </button>
      </aside>

      <main className="admin-main">

        <h1>{section}</h1>
        <p>Bienvenue dans votre espace d'administration.</p>

        {/* DASHBOARD */}
        {section === 'Dashboard' && (
          <div className="admin-stats">

            <div className="stat-card">
              <h3>Émissions</h3>
              <h2>{emissions.length}</h2>
            </div>

            <div className="stat-card">
              <h3>Programmes</h3>
              <h2>0</h2>
            </div>

            <div className="stat-card">
              <h3>Actualités</h3>
              <h2>{news.length}</h2>
            </div>

          </div>
        )}

        {/* ÉMISSIONS */}
        {section === 'Émissions' && (
          <div className="news-manager">

            <h2>
              {editingEmission ? 'Modifier une émission' : 'Ajouter une émission'}
            </h2>

            <form onSubmit={saveEmission}>

              <input
                type="text"
                placeholder="Nom de l'émission"
                value={emissionTitle}
                onChange={e => setEmissionTitle(e.target.value)}
                required
              />

              <textarea
                placeholder="Description de l'émission"
                value={emissionDescription}
                onChange={e => setEmissionDescription(e.target.value)}
                rows={4}
              />

              <input
                type="text"
                placeholder="Nom de l'animateur"
                value={emissionHost}
                onChange={e => setEmissionHost(e.target.value)}
              />

              <input
                type="text"
                placeholder="Jour et heure de diffusion"
                value={emissionSchedule}
                onChange={e => setEmissionSchedule(e.target.value)}
              />

              <label style={{ display: 'block', marginTop: '15px' }}>
                Photo de l'émission
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={e =>
                  setEmissionImageFile(e.target.files?.[0] || null)
                }
              />

              <small style={{ display: 'block', marginTop: '8px' }}>
                Formats image acceptés. Taille maximale : 5 MB.
              </small>

              {emissionImagePreview && (
                <div style={{ marginTop: '15px' }}>
                  <p>Aperçu de la photo :</p>

                  <img
                    src={emissionImagePreview}
                    alt="Aperçu émission"
                    style={{
                      display: 'block',
                      width: '100%',
                      maxWidth: '350px',
                      height: '200px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      marginTop: '10px'
                    }}
                  />

                  <button
                    type="button"
                    style={{ marginTop: '10px' }}
                    onClick={() => {
                      setEmissionImageFile(null)
                      setEmissionImageUrl('')
                    }}
                  >
                    Retirer la photo
                  </button>
                </div>
              )}

              <label style={{ display: 'block', marginTop: '15px' }}>
                <input
                  type="checkbox"
                  checked={emissionPublished}
                  onChange={e => setEmissionPublished(e.target.checked)}
                />
                {' '}Publier cette émission
              </label>

              {emissionError && (
                <p style={{ color: 'red', marginTop: '12px' }}>
                  {emissionError}
                </p>
              )}

              <button
                type="submit"
                disabled={uploadingEmission}
                style={{ marginTop: '15px' }}
              >
                {uploadingEmission
                  ? 'Enregistrement en cours...'
                  : editingEmission
                    ? 'Enregistrer les modifications'
                    : 'Ajouter l’émission'}
              </button>

              {editingEmission && (
                <button
                  type="button"
                  onClick={resetEmissionForm}
                  disabled={uploadingEmission}
                  style={{ marginLeft: '10px' }}
                >
                  Annuler
                </button>
              )}

            </form>

            <hr style={{ margin: '30px 0' }} />

            <h2>Liste des émissions</h2>

            <button
              onClick={loadEmissions}
              disabled={loadingEmissions}
            >
              {loadingEmissions ? 'Chargement...' : 'Actualiser'}
            </button>

            {emissions.map(item => (
              <article
                key={item.id}
                style={{
                  padding: '15px',
                  marginTop: '15px',
                  border: '1px solid #ddd',
                  borderRadius: '10px'
                }}
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title || 'Photo émission'}
                    style={{
                      display: 'block',
                      width: '100%',
                      maxWidth: '300px',
                      height: '170px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      marginBottom: '12px'
                    }}
                  />
                )}

                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <p>Animateur : {item.host}</p>
                <p>Diffusion : {item.schedule}</p>
                <p>Statut : {item.published ? 'Publié' : 'Non publié'}</p>

                <button
                  type="button"
                  onClick={() => editEmission(item)}
                >
                  Modifier
                </button>

                <button
                  type="button"
                  onClick={() => deleteEmission(item.id)}
                  style={{ marginLeft: '10px' }}
                >
                  Supprimer
                </button>
              </article>
            ))}

            {!loadingEmissions && emissions.length === 0 && (
              <p>Pa gen emisyon ki anrejistre pou kounye a.</p>
            )}

          </div>
        )}

        {/* PROGRAMMES */}
        {section === 'Programmes' && (
          <div>
            <h2>Gestion des programmes radio</h2>
            <p>Cette section sera développée dans la prochaine étape.</p>
          </div>
        )}

        {/* ACTUALITÉS */}
        {section === 'Actualités' && (
          <div className="news-manager">

            <h2>Publier une actualité</h2>

            <form onSubmit={addNews}>

              <input
                type="text"
                placeholder="Titre de l'actualité"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />

              <textarea
                placeholder="Contenu de l'actualité"
                value={body}
                onChange={e => setBody(e.target.value)}
                required
                rows={6}
              />

              <label>Choisir une photo</label>

              <input
                type="file"
                accept="image/*"
                onChange={e =>
                  setImageFile(e.target.files?.[0] || null)
                }
                required
              />

              {imageFile && (
                <p>Photo sélectionnée : {imageFile.name}</p>
              )}

              <button type="submit" disabled={uploading}>
                {uploading
                  ? 'Publication en cours...'
                  : 'Publier l’actualité'}
              </button>

            </form>

            {errorMessage && (
              <p style={{ color: 'red', marginTop: '15px' }}>
                {errorMessage}
              </p>
            )}

            <hr style={{ margin: '30px 0' }} />

            <h2>Actualités enregistrées</h2>

            <button onClick={loadNews} disabled={loadingNews}>
              {loadingNews ? 'Chargement...' : 'Actualiser la liste'}
            </button>

            {loadingNews && <p>Chargement des actualités...</p>}

            {!loadingNews && news.length === 0 && (
              <p>Aucune actualité enregistrée.</p>
            )}

            <div className="news-list">

              {news.map(item => (
                <article
                  key={item.id}
                  style={{
                    marginTop: '20px',
                    padding: '15px',
                    border: '1px solid #ddd',
                    borderRadius: '10px'
                  }}
                >

                  <h3>{item.title}</h3>

                  <p>{item.body}</p>

                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.title || 'Photo actualité'}
                      style={{
                        display: 'block',
                        width: '100%',
                        maxWidth: '500px',
                        height: '280px',
                        objectFit: 'cover',
                        borderRadius: '10px',
                        marginTop: '12px'
                      }}
                    />
                  )}

                  <p>
                    Statut : {item.published ? 'Publié' : 'Non publié'}
                  </p>

                  {item.created_at && (
                    <small>
                      {new Date(item.created_at).toLocaleString()}
                    </small>
                  )}

                </article>
              ))}

            </div>

          </div>
        )}

        {/* PARAMÈTRES */}
        {section === 'Paramètres' && (
          <div>
            <h2>Paramètres de KenscoffPost Radio</h2>
            <p>Les paramètres seront développés dans une prochaine étape.</p>
          </div>
        )}

      </main>
    </div>
  )
}
