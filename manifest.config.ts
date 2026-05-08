import { defineManifestConfig } from '@uni-helper/vite-plugin-uni-manifest'

export default defineManifestConfig({
  name: '君实患者管理中心',
  appid: '',
  description: '君实 PSP 患者端小程序',
  versionName: '1.0.0',
  versionCode: '100',
  transformPx: false,
  'mp-weixin': {
    optimization: {
      subPackages: true,
    },
    appid: '',
    setting: {
      urlCheck: false,
    },
    usingComponents: true,
    darkmode: true,
    themeLocation: 'theme.json',
  },
  h5: {
    darkmode: true,
    themeLocation: 'theme.json',
  },
  uniStatistics: {
    enable: false,
  },
  vueVersion: '3',
})
