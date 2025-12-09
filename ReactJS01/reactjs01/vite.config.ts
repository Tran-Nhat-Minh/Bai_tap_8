import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@cart-ui': path.resolve(__dirname, '../../../Library/cart-ui-lib/src')
    }
  },
  server: {
    fs: {
      // allow linking local library outside project root
      allow: [path.resolve(__dirname, '..'), path.resolve(__dirname, '../../../Library')]
    }
  }
})
