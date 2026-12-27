import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'

// Identifiant unique du build : AAAAMMJJHHMMSS (UTC).
// Il est injecté dans le bundle (__BUILD_ID__) ET écrit dans dist/version.json.
// Le front compare les deux pour détecter qu'un nouveau build est en ligne.
const BUILD_ID = new Date().toISOString().replace(/\D/g, '').slice(0, 14)

// Écrit dist/version.json à la fin du build (aucune dépendance externe).
function buildVersionFile() {
  let outDir = 'dist'
  return {
    name: 'gt-build-version',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const dir = resolve(process.cwd(), outDir)
      mkdirSync(dir, { recursive: true })
      writeFileSync(
        resolve(dir, 'version.json'),
        JSON.stringify({ buildId: BUILD_ID, builtAt: new Date().toISOString() }, null, 2) + '\n',
      )
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    buildVersionFile(),
  ],
  define: {
    __BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  server: {
    // En dev, /api est redirigé vers le backend FastAPI local
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
