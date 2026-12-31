import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` writes a normal multi-file site to dist/.
// `npm run build:single` writes one self-contained dist-single/index.html.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), mode === 'single' && viteSingleFile()],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
}))
