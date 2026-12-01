import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

/**
 * In local dev (when VITE_CARPETS_ASSETS_URL is unset), serve carpet & hard-floor SVGs
 * directly from the sibling ../spoonscarpets-data repository so we don't duplicate 40 MB of SVGs.
 */
function localCarpetAssetsPlugin(): Plugin {
  return {
    name: 'local-carpet-assets',
    configureServer(server) {
      const dataRepo = path.resolve(server.config.root, '../spoonscarpets-data')
      server.middlewares.use('/carpet-assets', (req, res, next) => {
        const reqUrl = (req as { url?: string }).url || '/'
        const cleanUrl = reqUrl.split('?')[0]
        let filePath: string | null = null
        let contentType = 'application/octet-stream'

        if (cleanUrl.startsWith('/patterns/') && cleanUrl.endsWith('.svg')) {
          filePath = path.join(dataRepo, 'patterns', path.basename(cleanUrl))
          contentType = 'image/svg+xml; charset=utf-8'
        } else if (cleanUrl.startsWith('/floors/') && cleanUrl.endsWith('.svg')) {
          filePath = path.join(dataRepo, 'floors', path.basename(cleanUrl))
          contentType = 'image/svg+xml; charset=utf-8'
        }

        if (filePath && fs.existsSync(filePath)) {
          res.setHeader('Content-Type', contentType)
          res.setHeader('Cache-Control', 'no-cache')
          fs.createReadStream(filePath).pipe(res)
          return
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localCarpetAssetsPlugin()],
  server: {
    port: 3000,
    allowedHosts: ['.ts.net'],
    watch: {
      ignored: ['**/data/**', '**/scripts/**'],
    },
    proxy: {
      '/price-api': {
        target: 'https://api.spoons.cheap',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/price-api/, ''),
      },
    },
  },
})
