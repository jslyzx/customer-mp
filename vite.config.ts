import Uni from '@uni-helper/plugin-uni'
import { isMpWeixin } from '@uni-helper/uni-env'
import UniHelperComponents from '@uni-helper/vite-plugin-uni-components'
import UniHelperLayouts from '@uni-helper/vite-plugin-uni-layouts'
import UniHelperManifest from '@uni-helper/vite-plugin-uni-manifest'
import UniHelperPages from '@uni-helper/vite-plugin-uni-pages'
import Optimization from '@uni-ku/bundle-optimizer'
import UniKuRoot from '@uni-ku/root'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import { defineConfig } from 'vite'
import { WotResolver } from './src/resolver'

export default defineConfig({
  base: './',
  optimizeDeps: {
    exclude: ['@wot-ui/ui'],
  },
  plugins: [
    UniHelperManifest(),
    UniHelperPages({
      dts: 'src/uni-pages.d.ts',
      exclude: ['**/components/**/*.*'],
      tabBar: {
        custom: true,
        customize: true,
        overlay: true,
        height: '0',
        color: '@tabColor',
        selectedColor: '@tabSelectedColor',
        backgroundColor: '@tabBgColor',
        borderStyle: '@tabBorderStyle',
        list: [
          { pagePath: 'pages/home/index' },
          { pagePath: 'pages/education/index' },
          { pagePath: 'pages/consultation/index' },
          { pagePath: 'pages/messages/index' },
          { pagePath: 'pages/my/index' },
        ],
      },
    }),
    UniHelperLayouts(),
    UniHelperComponents({
      resolvers: [WotResolver()],
      dts: 'src/components.d.ts',
      dirs: ['src/components'],
      directoryAsNamespace: true,
    }),
    UniKuRoot(),
    Uni(),
    Optimization({
      enable: isMpWeixin,
      logger: false,
    }),
    AutoImport({
      imports: ['vue', '@vueuse/core', 'pinia', 'uni-app', {
        from: '@wot-ui/router',
        imports: ['createRouter', 'useRouter', 'useRoute'],
      }, {
        from: '@wot-ui/ui',
        imports: ['useToast', 'useDialog', 'useNotify', 'CommonUtil'],
      }, {
        from: 'alova/client',
        imports: ['usePagination', 'useRequest'],
      }],
      dts: 'src/auto-imports.d.ts',
      dirs: ['src/composables', 'src/store', 'src/utils', 'src/api'],
      vueTemplate: true,
    }),
    UnoCSS(),
  ],
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
        silenceDeprecations: ['legacy-js-api'],
      },
    },
  },
})
