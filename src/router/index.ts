/// <reference types="@uni-helper/vite-plugin-uni-pages/client" />
import { pages, subPackages } from "virtual:uni-pages"

function generateRoutes() {
  const routes = pages.map((page) => {
    const newPath = `/${page.path}`
    return { ...page, path: newPath }
  })
  if (subPackages && subPackages.length > 0) {
    subPackages.forEach((subPackage) => {
      const subRoutes = subPackage.pages.map((page: any) => {
        const newPath = `/${subPackage.root}/${page.path}`
        return { ...page, path: newPath }
      })
      routes.push(...subRoutes)
    })
  }
  return routes
}

const router = createRouter({
  routes: generateRoutes(),
})

router.beforeEach((to, from, next) => {
  // 直接读 storage，避免 Pinia 未初始化时调用 store
  const stored = uni.getStorageSync('patient')
  const isBound = stored?.info?.isBound ?? false
  const publicPages = ['scan']

  if (!isBound && !publicPages.includes(to.name as string)) {
    next({ name: 'scan' })
    return
  }

  if (isBound && to.name === 'scan') {
    next({ name: 'home' })
    return
  }

  next()
})

export default router
