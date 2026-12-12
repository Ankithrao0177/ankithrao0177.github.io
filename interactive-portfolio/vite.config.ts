import { defineConfig } from 'vite'

export default defineConfig({
  base: '/interactive-portfolio/',
  server: {
    port: 3000,
    open: true,
  },
  build: {
    minify: 'terser',
    
  },
  devtools: {
    apply: 'serve',
  },
})
