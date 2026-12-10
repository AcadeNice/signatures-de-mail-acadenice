import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import AutoImport from 'unplugin-auto-import/vite'
import IconsResolver from 'unplugin-icons/resolver'
import Icons from 'unplugin-icons/vite'
import Components from 'unplugin-vue-components/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ command, mode }) => {
  let sourceRevision = ''
  if (command === 'build') {
    sourceRevision
      = process.env.SOURCE_REVISION
        ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()

    if (!/^[0-9a-f]{40}$/.test(sourceRevision)) {
      throw new Error('SOURCE_REVISION must be the full Git commit SHA of the built source.')
    }
  }

  //  env-files (.env, .env.development, .env.production и т.д.)
  const env = loadEnv(mode, process.cwd(), '')

  const apiTarget = env.VITE_API_PROXY_TARGET || 'https://sign.acadenice.com'

  return {
    define: {
      'import.meta.env.VITE_SOURCE_REVISION': JSON.stringify(sourceRevision),
    },
    plugins: [
      vue(),
      tailwindcss(),
      AutoImport({
        imports: ['vue', 'vue-router'],
        dirs: ['./src/composables/**'],
      }),
      Components({
        dts: true,
        directoryAsNamespace: true,
        collapseSamePrefixes: true,
        globalNamespaces: ['shadcn'],
        types: [
          {
            from: 'vue-router',
            names: ['RouterLink', 'RouterView'],
          },
        ],
        resolvers: [IconsResolver({ prefix: false })],
      }),
      Icons({ compiler: 'vue3' }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
        '/uploads': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
