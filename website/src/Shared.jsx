import { useEffect, useState } from 'react'

// Page d'un lien partagé depuis l'app : /article/12 ou /boutique/12.
// Si l'app est installée, Android ouvre directement le lien dedans (App Links) ; sinon cette page montre
// l'article ou la boutique, avec « Ouvrir dans l'application » et le téléchargement de l'APK.
const API = import.meta.env.VITE_API_URL || 'http://localhost/lamuka-api/api/v1'
const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA'

export default function Shared({ kind, id }) {
  const [item, setItem] = useState(undefined)
  const [apk, setApk] = useState(null)
  const android = /android/i.test(navigator.userAgent)
  useEffect(() => {
    const url = kind === 'article' ? `${API}/articles/${id}` : `${API}/establishments/${id}`
    fetch(url).then((r) => r.json()).then((j) => {
      const d = j?.data
      setItem(kind === 'article' ? d?.article || null : d?.establishment || null)
    }).catch(() => setItem(null))
    fetch('/app/version.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then(setApk).catch(() => {})
  }, [kind, id])
  useEffect(() => { document.title = (item?.name ? item.name + ' — ' : '') + 'Lamuka Market' }, [item])

  // Ouvre l'app si elle est installée ; sinon Chrome revient sur la page de téléchargement
  const fallback = `${location.origin}/tester`
  const openApp = android
    ? `intent://${kind}/${id}#Intent;scheme=lamuka;package=com.lamuka.app;S.browser_fallback_url=${encodeURIComponent(fallback)};end`
    : `lamuka://${kind}/${id}`
  // Sur Android : on essaie tout de suite d'ouvrir l'app sur l'article ; si elle n'est pas installée,
  // Chrome suit browser_fallback_url → page de téléchargement de l'app.
  useEffect(() => { if (android) location.replace(openApp) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const img = item && (kind === 'article' ? item.image || item.thumbnail_url : item.cover_image || item.avatar)

  return (
    <main className="tst">
      <a href="/" className="logo tst-logo"><img src="/favicon.png" alt="" /><span>lamuka</span></a>
      <div className="tst-card shr-card">
        {item === undefined && <p className="tst-muted">Chargement…</p>}
        {item === null && <>
          <h1>Lien introuvable</h1>
          <p className="tst-lead">{kind === 'article' ? 'Cet article' : 'Cette boutique'} n’est plus disponible sur Lamuka Market.</p>
        </>}
        {item && <>
          {img && <img className="shr-img" src={img} alt="" />}
          <p className="kicker">{kind === 'article' ? item.establishment_name || 'Article' : 'Boutique'}</p>
          <h1>{item.name}</h1>
          {kind === 'article' && <p className="shr-price">{fcfa(item.price)}{item.old_price && Number(item.old_price) > Number(item.price) && <s>{fcfa(item.old_price)}</s>}</p>}
          {item.description && <p className="tst-lead">{item.description}</p>}
          {kind === 'boutique' && item.address && <p className="tst-muted">{item.address}</p>}
        </>}
        <div className="shr-actions">
          {android && <a className="btn" href={openApp}>Ouvrir dans l’application</a>}
          {apk ? <a className={android ? 'btn btn-ghost' : 'btn'} href="/tester">Télécharger l’application</a>
            : <a className="btn btn-ghost" href="/">Découvrir Lamuka Market</a>}
        </div>
        {!android && <p className="tst-muted">Lamuka Market est une application Android : ouvrez ce lien sur votre téléphone.</p>}
      </div>
    </main>
  )
}
