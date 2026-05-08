<script setup lang="ts">
definePage({
  name: 'plans',
  style: { navigationBarTitleText: '管理计划', navigationBarBackgroundColor: '#007AFF', navigationBarTextStyle: 'white' },
})

const router = useRouter()
const patientStore = usePatientStore()
const plan = computed(() => patientStore.info.followUpPlan)

onMounted(() => {
  if (!plan.value) {
    // 模拟数据：如果没有计划，生成一个
    patientStore.generatePlan(patientStore.info.medication || '')
  }
})

function getDiffDays(dateStr: string) {
  const today = new Date().setHours(0, 0, 0, 0)
  const targetDate = new Date(dateStr).setHours(0, 0, 0, 0)
  const diff = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24))
  if (diff === 0) return '今天'
  if (diff === 1) return '明天'
  return `${diff} 天后`
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pb-10">
    <view class="bg-[#007AFF] px-6 py-10 rounded-b-8 relative overflow-hidden">
      <view class="mt-4">
        <text class="text-3.5 text-white/80">我的个性化随访管理计划</text>
        <text class="block text-6 font-bold text-white mt-1">智能管理方案</text>
      </view>

      <view class="mt-6 bg-white/15 backdrop-blur-md rounded-5 p-5 flex items-center gap-4 border border-white/10 shadow-sm">
        <view class="w-12 h-12 bg-white rounded-4 flex items-center justify-center text-6 shadow-sm">💊</view>
        <view>
          <text class="text-3 text-white/80 block">当前用药方案</text>
          <text class="text-4.5 font-bold text-white mt-0.5">{{ plan?.medication || '---' }}</text>
        </view>
      </view>
    </view>

    <view class="mx-4 mt-6">
      <view class="flex items-center justify-between mb-4 px-1">
        <text class="text-4 font-bold text-gray-800">即将到来的任务</text>
        <text class="text-3 text-gray-400">共 {{ plan?.tasks?.length || 0 }} 项任务</text>
      </view>

      <view class="flex flex-col gap-3.5">
        <view
          v-for="task in plan?.tasks" :key="task.id"
          class="bg-white rounded-5 p-4.5 flex items-center gap-4 shadow-sm border border-gray-50 active:bg-gray-50 transition-colors"
        >
          <view class="w-12 h-12 rounded-4 flex items-center justify-center text-5.5 flex-shrink-0" :style="{ backgroundColor: `${task.color}15`, color: task.color }">
            {{ task.icon }}
          </view>
          <view class="flex-1 min-w-0">
            <text class="block text-3.8 font-bold text-gray-800">{{ task.title }}</text>
            <text class="block text-3 text-gray-400 mt-1 truncate">{{ task.desc }}</text>
          </view>
          <view class="text-right flex-shrink-0">
            <text class="block text-2.5 text-gray-300 font-medium mb-0.5">计划日期</text>
            <text class="text-3.5 font-bold text-[#007AFF]">{{ getDiffDays(task.date) }}</text>
          </view>
        </view>
      </view>

      <view class="flex items-center justify-between mb-4 mt-8 px-1">
        <text class="text-4 font-bold text-gray-800">为您推荐</text>
        <text class="text-3 text-gray-400">基于您的病情定制</text>
      </view>

      <view class="grid grid-cols-2 gap-3">
        <view
          v-for="edu in plan?.recommendations" :key="edu.id"
          class="bg-white rounded-5 p-4 shadow-sm border border-gray-50 active:scale-98 transition-all"
          @click="router.push({ name: 'education-detail', params: { id: edu.id } })"
        >
          <view class="w-9 h-9 rounded-3 bg-blue-50 flex items-center justify-center text-4.5 mb-3">
            {{ edu.icon }}
          </view>
          <text class="block text-3.2 font-bold text-gray-800 leading-relaxed h-9 line-clamp-2">{{ edu.title }}</text>
          <view class="mt-3">
            <text class="text-2.5 text-gray-400">{{ edu.type }} · 专家推荐</text>
          </view>
        </view>
      </view>

      <view class="mt-10 bg-blue-50/50 rounded-5 p-6 text-center border border-blue-100 flex flex-col items-center">
        <view class="text-8 mb-3">👩‍⚕️</view>
        <text class="text-3.5 font-bold text-[#007AFF]">您的专属随访助手</text>
        <text class="text-3 text-gray-500 mt-2.5 leading-relaxed">
          计划执行过程中如有任何不适或疑问，<br>请随时通过“咨询”向我反馈。
        </text>
      </view>
    </view>
  </view>
</template>
