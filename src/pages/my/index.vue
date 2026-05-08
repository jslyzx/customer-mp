<script setup lang="ts">
definePage({
  name: 'my',
  layout: 'tabbar',
  style: { navigationBarTitleText: '我的' },
})

const router = useRouter()
const patientStore = usePatientStore()
const info = computed(() => patientStore.info)

const menuItems = [
  { icon: 'star', label: '我的收藏', route: 'favorites', color: '#FF9500' },
  { icon: 'chat', label: '服务评价', route: 'satisfaction', color: '#FF9500' },
  { icon: 'file', label: '知情同意', route: 'consent', color: '#007AFF' },
  { icon: 'edit', label: '入组资料管理', route: 'upload-docs', color: '#A855F7' },
  { icon: 'warning', label: '意见与投诉', route: 'complaint', color: '#FF3B30' },
  { icon: 'setting', label: '账号设置', route: 'settings', color: '#8E8E93' },
  { icon: 'file-text', label: '相关协议', route: 'agreements', color: '#34C759' },
]

const statusLabel = computed(() => {
  if (info.value.isExited) return '已退出'
  if (!info.value.isBound) return '未绑定'
  if (!info.value.isRegistered) return '待认证'
  if (!info.value.hasProfile) return '待建档'
  return '已建档'
})

const statusColor = computed(() => {
  if (info.value.isExited) return 'text-gray-400'
  if (!info.value.isRegistered) return 'text-orange-500'
  return 'text-green-500'
})

const consentStatusInfo = computed(() => {
  const s = info.value.consentStatus
  if (s === 'active' || s === 'approved') return { label: '已签署', color: 'text-green-500' }
  if (s === 'reviewing' || s === 'pending') return { label: '审核中', color: 'text-orange-400' }
  if (s === 'withdrawn') return { label: '已撤回', color: 'text-gray-400' }
  if (s === 'rejected') return { label: '未通过', color: 'text-red-500' }
  return { label: '待签署', color: 'text-orange-400' }
})
</script>

<template>
  <view class="min-h-screen bg-gray-50">
    <!-- 用户信息卡 -->
    <view class="bg-[#007AFF] px-5 pt-10 pb-16 relative overflow-hidden">
      <view class="absolute top-[-20%] right-[-5%] w-40 h-40 rounded-full bg-white/10" />
      <view class="flex items-center gap-4">
        <view class="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center border border-white/30 backdrop-blur-md">
          <wd-icon name="user" size="32px" color="white" />
        </view>
        <view>
          <text class="block text-5.5 font-bold text-white mb-1.5">{{ info.name || '未设置姓名' }}</text>
          <view class="flex items-center gap-2">
            <text class="text-3 text-white/70">{{ info.phone ? info.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '未绑定手机' }}</text>
            <view class="bg-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-md">
              <text class="text-2.8 font-bold" :class="statusColor">{{ statusLabel }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 病历信息 -->
    <view class="mx-4 -mt-8 relative z-10 mb-4">
      <view class="bg-white rounded-4 p-5 shadow-md">
        <text class="block text-3.8 font-bold text-gray-800 mb-4">病历概览</text>
        <view class="grid grid-cols-2 gap-3.5">
          <view class="bg-gray-50/80 rounded-3 p-3.5 border border-gray-100/50">
            <text class="block text-2.8 text-gray-400 mb-1.5 font-medium">确诊病种</text>
            <text class="text-3.5 font-bold text-gray-800">{{ info.disease || info.diagnosis || '未填写' }}</text>
          </view>
          <view class="bg-gray-50/80 rounded-3 p-3.5 border border-gray-100/50">
            <text class="block text-2.8 text-gray-400 mb-1.5 font-medium">疾病分期</text>
            <text class="text-3.5 font-bold text-gray-800">{{ info.stage || '未填写' }}</text>
          </view>
          <view class="bg-gray-50/80 rounded-3 p-3.5 border border-gray-100/50">
            <text class="block text-2.8 text-gray-400 mb-1.5 font-medium">就诊医院</text>
            <text class="text-3.5 font-bold text-gray-800 truncate">{{ info.hospital || '未填写' }}</text>
          </view>
          <view class="bg-gray-50/80 rounded-3 p-3.5 border border-gray-100/50">
            <text class="block text-2.8 text-gray-400 mb-1.5 font-medium">知情同意</text>
            <text class="text-3.5 font-bold" :class="consentStatusInfo.color">{{ consentStatusInfo.label }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 菜单 -->
    <view class="mx-4 pb-10">
      <wd-cell-group border custom-class="rounded-4! overflow-hidden shadow-sm border-none!">
        <wd-cell
          v-for="item in menuItems" :key="item.route"
          :title="item.label"
          is-link
          @click="router.push({ name: item.route })"
        >
          <template #icon>
            <view class="w-8.5 h-8.5 rounded-3 flex items-center justify-center mr-3.5" :style="{ backgroundColor: item.color + '15' }">
              <wd-icon :name="item.icon" size="18px" :color="item.color" />
            </view>
          </template>
        </wd-cell>
      </wd-cell-group>
    </view>
  </view>
</template>
