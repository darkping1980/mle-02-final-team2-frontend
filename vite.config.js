import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import obfuscator from 'vite-plugin-javascript-obfuscator'

/** 개발 서버와 빌드(난독화·최적화) 설정 */
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    // 난독화 설정 (빌드 시에만 작동)
    obfuscator({
      options: {
        controlFlowFlattening: true,
        stringArray: true,
        rotateStringArray: true,
        selfDefending: true,
      },
      apply: 'build',
      // 라우터는 난독화하지 않는다. import() 경로까지 난독화되면 지연 로딩 화면이 빌드에서 빠진다.
      // exclude 를 지정하면 기본값이 대체되므로 node_modules 제외를 함께 적는다.
      exclude: [/node_modules/, /src[\\/]router[\\/]index\.js$/],
    }),
  ],
  // localhost(http)에서 Google 로그인 버튼이 출처를 확인할 수 있게 한다. 개발 서버에만 적용된다.
  server: {
    headers: { 'Referrer-Policy': 'no-referrer-when-downgrade' },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // SCSS 압축 설정
  css: {
    preprocessorOptions: {
      scss: {
        outputStyle: 'compressed',
      },
    },
  },
  // 빌드 및 난독화/최적화 설정
  build: {
    sourcemap: false,
    minify: 'terser',
    cssMinify: true,
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
      format: {
        comments: false, // 주석 제거
      },
    },
  },
})
