import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 로 두면 깃허브 페이지 등 어떤 주소에 올려도 동작해요
export default defineConfig({
  plugins: [react()],
  base: './',
})
