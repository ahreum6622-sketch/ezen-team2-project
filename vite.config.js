import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 로 두면 깃허브 페이지 등 어떤 주소에 올려도 동작해요
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    chunkSizeWarningLimit: 1500,
    // home-stage.html: 홈 화면 안쪽(3D 트로피). 앱의 홈이 불러와요
    // team-stage.html: 팀 화면 안쪽. 앱의 팀 탭이 불러와요
    rollupOptions: { input: ['index.html', 'home-stage.html', 'team-stage.html'] },
  },
})
