import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      onwarn(warning, warn) {
        // 忽略特定的 unresolved import 警告
        if (warning.code === 'UNRESOLVED_IMPORT' && warning.message.includes('@solana/web3.js')) {
          return;
        }
        warn(warning);
      },
      output: {
        manualChunks: {
          solana: ['@solana/web3.js', '@solana/spl-token'],
          wallet: ['@solana/wallet-adapter-react', '@solana/wallet-adapter-react-ui', '@solana/wallet-adapter-wallets', '@solana/wallet-adapter-base']
        }
      }
    },
    target: 'es2020',
    minify: 'terser',
    sourcemap: false
  },
  optimizeDeps: {
    include: [
      '@solana/web3.js', 
      '@solana/wallet-adapter-react', 
      '@solana/wallet-adapter-react-ui',
      '@solana/wallet-adapter-wallets',
      '@solana/wallet-adapter-base',
      '@solana/spl-token'
    ],
    exclude: ['@fractalwagmi/solana-wallet-adapter']
  },
  define: {
    global: 'globalThis'
  }
})