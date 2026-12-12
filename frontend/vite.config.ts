import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'vendor-router', test: /[\\/]node_modules[\\/](react-router|react-router-dom)[\\/]/, priority: 25 },
            { name: 'vendor-stomp', test: /[\\/]node_modules[\\/]@stomp[\\/]/, priority: 20 },
            { name: 'vendor-icons', test: /[\\/]node_modules[\\/]lucide-react[\\/]/, priority: 15 },
          ],
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (_err) => {
            // Suppress transient proxy errors
          });
        }
      },
      '/ws': {
        target: 'ws://localhost:8080',
        ws: true,
        configure: (proxy) => {
          proxy.on('error', () => {
            // Suppress transient proxy errors
          });
          proxy.on('proxyReqWs', (_proxyReq, _req, socket) => {
            socket.on('error', () => {
              // Suppress ECONNRESET / ECONNABORTED when browser tabs close abruptly
            });
          });
          proxy.on('open', (proxySocket) => {
            proxySocket.on('error', () => {
              // Suppress upstream socket resets during backend restarts
            });
          });
        }
      }
    }
  }
})
