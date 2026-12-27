/* global __BUILD_ID__ */
// Détection de nouvelle version, côté front uniquement.
//
// Pourquoi : `npm run build` supprime les anciens fichiers de dist/ ; un
// navigateur qui garde un vieil index.html (ou un onglet resté ouvert pendant
// des jours) continue d'exécuter l'ancienne application, ou demande un bundle
// qui renvoie 404 (page blanche). Les en-têtes Cache-Control de nginx corrigent
// le premier cas ; ce module couvre aussi le second, sans toucher au serveur :
// à chaque retour sur l'onglet, on lit /version.json (jamais mis en cache) et on
// recharge la page avec un paramètre anti-cache si le build a changé.
//
// Le rechargement n'a lieu qu'une fois par build distant (garde-fou en
// sessionStorage) et jamais pendant une saisie, pour ne pas perdre un formulaire.

const RELOAD_FLAG = 'gt:reloaded-for-build'
const CHECK_INTERVAL_MS = 5 * 60 * 1000
const FIRST_CHECK_DELAY_MS = 3000

const currentBuildId = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'dev'
let checking = false

function withCacheBuster(url) {
    try {
        const u = new URL(url)
        u.searchParams.set('v', Date.now().toString(36))
        return u.toString()
    } catch {
        return url
    }
}

function isTyping() {
    const el = document.activeElement
    if (!el) return false
    const tag = el.tagName
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true
}

async function fetchRemoteBuildId() {
    const res = await fetch(`/version.json?ts=${Date.now()}`, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    const data = await res.json()
    return typeof data?.buildId === 'string' ? data.buildId : null
}

export async function checkVersion() {
    if (checking) return
    checking = true
    try {
        const remote = await fetchRemoteBuildId()
        if (!remote || remote === currentBuildId) return
        // Une saisie est en cours : on attendra le prochain retour sur l'onglet.
        if (isTyping()) return
        // Ne pas boucler si le rechargement sert encore l'ancien index.html.
        if (sessionStorage.getItem(RELOAD_FLAG) === remote) return
        sessionStorage.setItem(RELOAD_FLAG, remote)
        window.location.replace(withCacheBuster(window.location.href))
    } catch {
        // Réseau indisponible : on réessaiera au prochain contrôle.
    } finally {
        checking = false
    }
}

export function startVersionWatch() {
    console.info(`[GT] build ${currentBuildId}`)

    window.setTimeout(checkVersion, FIRST_CHECK_DELAY_MS)

    // Cas le plus fréquent : onglet resté ouvert pendant un déploiement.
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkVersion()
    })

    window.setInterval(checkVersion, CHECK_INTERVAL_MS)
}
