import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const native = mode === 'native'
  return {
    base: native ? '/' : '/deedborn/',
    build: { outDir: native ? 'dist-native' : 'dist' },
    plugins: native ? [{
      name: 'omit-native-web-manifest',
      transformIndexHtml: html => html.replace(/^\s*<link rel="manifest"[^>]*>\r?\n/m, ''),
    }] : [],
  }
})
