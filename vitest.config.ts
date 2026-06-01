import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import path from 'path'

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      imports: ['vue'],
      dts: false,
      viteOptimizeDeps: true,
    })
  ],
  resolve: {
    alias: {
      '~': path.resolve(__dirname),
      '@@': path.resolve(__dirname),
      '~~': path.resolve(__dirname),
      '@': path.resolve(__dirname),
    }
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/helpers/setup.ts'],
  }
})
