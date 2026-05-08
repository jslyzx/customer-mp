<script lang="ts" setup>
const router = useRouter()
const route = useRoute()
const { activeTabbar, getTabbarItemValue, setTabbarItemActive, tabbarList } = useTabbar()
const { btnX, btnY, onTouchStart, onTouchMove, onTouchEnd } = useFloatPhone()

function handleTabbarChange({ value }: { value: string }) {
  setTabbarItemActive(value)
  router.pushTab({ name: value })
}

onMounted(() => {
  // #ifdef APP
  uni.hideTabBar()
  // #endif
  nextTick(() => {
    if (route.name && route.name !== activeTabbar.value.name) {
      setTabbarItemActive(route.name as string)
    }
  })
})
</script>

<script lang="ts">
export default {
  options: {
    addGlobalClass: true,
    virtualHost: true,
    styleIsolation: 'shared',
  },
}
</script>

<template>
  <slot />
  <GlobalToast />
  <GlobalLoading />
  <GlobalDialog />
  <wd-gap safe-area-bottom height="var(--wot-tabbar-height, 50px)" />

  <!-- 全局拖拽电话浮动按钮 -->
  <view
    class="fixed w-14 h-14 bg-[#007AFF] rounded-full flex items-center justify-center shadow-lg"
    :style="{ left: btnX + 'px', top: btnY + 'px', zIndex: 998 }"
    @touchstart="onTouchStart"
    @touchmove.prevent="onTouchMove"
    @touchend="onTouchEnd"
  >
    <wd-icon name="phone" size="26px" color="white" />
  </view>

  <wd-tabbar
    :model-value="activeTabbar.name" bordered safe-area-inset-bottom fixed
    @change="handleTabbarChange"
  >
    <wd-tabbar-item
      v-for="(item, index) in tabbarList" :key="index" :name="item.name"
      :value="getTabbarItemValue(item.name)" :title="item.title" :icon="item.icon"
    />
  </wd-tabbar>
</template>
