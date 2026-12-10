import react from '@vitejs/plugin-react'
import { readFile } from 'node:fs/promises'
import { defineConfig } from 'vite'

const annotatedReference = {
  name: 'annotated-campus-reference',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (req.url !== '/__campus_reference/annotated.jpg' || req.method !== 'GET') return next()
      try {
        const image = await readFile(new URL('../references/satellite-annotated.jpg', import.meta.url))
        res.setHeader('Content-Type', 'image/jpeg')
        res.setHeader('Cache-Control', 'no-store')
        res.end(image)
      } catch {
        res.statusCode = 404
        res.end('Annotated reference unavailable')
      }
    })
  },
}

export default defineConfig({
  devtools: { apply: 'serve' },
  plugins: [react(), annotatedReference],
})

