import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 앱 묶기(빌드) 설정
export default defineConfig({
  plugins: [react()],
  base: './',
})
