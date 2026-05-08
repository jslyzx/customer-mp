<script setup lang="ts">
import { patientApi } from '@/api/patient'

definePage({
  name: 'home',
  layout: 'tabbar',
  style: { navigationBarTitleText: '首页' },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()

const info = computed(() => patientStore.info)
const status = computed(() => patientStore.status)
const doctor = computed(() => info.value.boundDoctor || (info.value as any).doctor)
const plan = computed(() => info.value.followUpPlan)

// 任务列表
const tasks = computed(() => [
  {
    key: 'consent',
    label: '签署并上传知情同意书',
    desc: '入组前需完成知情签署',
    icon: '🖋️',
    bg: '#F3E8FF',
    done: status.value.isUploaded,
    reviewing: status.value.isReviewing,
    route: 'consent',
  },
  {
    key: 'upload',
    label: '完善个人病历资料',
    desc: '身份证 · 诊断证明 · 处方单',
    icon: '📋',
    bg: '#E6F0FF',
    done: info.value.hasProfile,
    route: 'upload-docs',
  },
])

const { data: eduData, loading: eduLoading } = useRequest(patientApi.getEducationList)
const eduList = computed(() => (eduData.value as any)?.list?.slice(0, 4) || [])

function handleTaskClick(task: any) {
  router.push({ name: task.route })
}

function handleAuthorize() {
  toast.success('已向专员发送授权请求')
  patientStore.update({ specialistAuthorized: true })
}

function getDiffDays(dateStr: string) {
  const today = new Date().setHours(0, 0, 0, 0)
  const targetDate = new Date(dateStr).setHours(0, 0, 0, 0)
  const diff = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24))
  if (diff === 0) return '今天'
  return `${diff}天后`
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pb-20">
    <!-- Hero Section -->
    <view class="bg-[#007AFF] px-5 pt-8 pb-16 relative overflow-hidden">
      <view class="absolute top-[-20%] right-[-5%] w-48 h-48 rounded-full bg-white/10" />
      <view class="absolute bottom-[-30%] left-[-10%] w-36 h-36 rounded-full bg-white/5" />
      <view class="relative z-1">
        <text class="block text-7 font-bold text-white mb-1">
          你好，{{ info.name || '新朋友' }}
        </text>
        <text class="text-4 text-white/80">欢迎来到您的个人管理中心</text>
      </view>
    </view>

    <view class="mx-4 -mt-8 relative z-10">
      <!-- 退出状态提示 -->
      <view v-if="info.isExited" class="bg-red-50 border border-red-100 rounded-4 p-4 mb-4 flex items-start gap-3 shadow-sm">
        <view class="text-6 flex-shrink-0">⚠️</view>
        <view>
          <text class="block text-4 font-bold text-red-600 mb-1">您已退出项目管理</text>
          <text class="text-3 text-red-400 leading-relaxed">退出原因：{{ info.exitReason || '未填写' }}。如有疑问请联系您的主治医生或项目助手。</text>
        </view>
      </view>

      <!-- 医生卡片 -->
      <view class="bg-white rounded-4 p-4 shadow-md flex items-center gap-4 mb-4 active:bg-gray-50 transition-colors" @click="!doctor && router.push({ name: 'scan' })">
        <view v-if="doctor" class="flex flex-1 items-center gap-4">
          <image :src="doctor.avatar" class="w-13 h-13 rounded-full border-2 border-blue-50 shadow-sm" mode="aspectFill" />
          <view class="flex-1">
            <text class="block text-4 font-bold text-gray-800">{{ doctor.name }}</text>
            <text class="text-3 text-gray-500 mt-0.5">{{ doctor.hospital }} · {{ doctor.dept }}</text>
          </view>
          <view class="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
            <text class="text-5">📢</text>
          </view>
        </view>
        <view v-else class="flex flex-1 items-center gap-4 py-1">
          <view class="w-13 h-13 rounded-full bg-blue-50 flex items-center justify-center text-6">👨‍⚕️</view>
          <view class="flex-1">
            <text class="block text-4 font-bold text-gray-800">暂未绑定医生</text>
            <text class="text-3 text-gray-500 mt-0.5">点击前往扫码绑定主治医生</text>
          </view>
          <view class="w-10 h-10 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center font-bold">🔗</view>
        </view>
      </view>

      <!-- 待办任务 (未完成时显示) -->
      <view v-if="!status.isCompleted && !info.isExited">
        <text class="block text-3 text-gray-400 font-bold mb-3 tracking-widest uppercase px-1">待完成事项</text>
        <view
          v-for="task in tasks" :key="task.key"
          class="bg-white rounded-4 p-4.5 mb-3 flex items-center gap-4 shadow-sm border border-transparent active:border-blue-200 transition-all"
          @click="handleTaskClick(task)"
        >
          <view class="w-13 h-13 rounded-3.5 flex items-center justify-center text-6 flex-shrink-0" :style="{ backgroundColor: task.bg }">
            {{ task.icon }}
          </view>
          <view class="flex-1">
            <text class="block text-3.8 font-bold text-gray-800">{{ task.label }}</text>
            <text class="text-3 text-gray-400 mt-1">{{ task.desc }}</text>
          </view>
          <view v-if="task.done" class="bg-green-50 px-2 py-1 rounded-full flex items-center gap-1">
            <text class="text-2.5 text-green-500 font-bold">已完成</text>
          </view>
          <view v-else-if="task.reviewing" class="bg-orange-50 px-2 py-1 rounded-full flex items-center gap-1">
            <text class="text-2.5 text-orange-500 font-bold">审核中</text>
          </view>
          <text v-else class="text-4 text-gray-300">›</text>
        </view>

        <!-- 专员授权 -->
        <view v-if="!info.specialistAuthorized" class="bg-blue-50/70 border border-blue-100 rounded-4 px-4 py-3.5 flex items-center justify-between mb-6">
          <view class="flex items-center gap-3">
            <text class="text-4">💡</text>
            <text class="text-3 text-blue-600 font-medium">您也可以联系项目专员协助提交</text>
          </view>
          <wd-button size="small" @click="handleAuthorize">授权专员</wd-button>
        </view>
      </view>

      <!-- 管理进度 (已完成建档时显示) -->
      <view v-if="status.isCompleted && !info.isExited" class="mb-6">
        <!-- 快捷上报入口 -->
        <view class="grid grid-cols-3 gap-3 mb-4">
          <view class="bg-white rounded-4 px-2 py-4 flex flex-col items-center gap-2 shadow-sm active:bg-gray-50 text-center" @click="router.push({ name: 'report-status' })">
            <view class="w-10 h-10 rounded-3 bg-blue-50 flex items-center justify-center text-5.5">💊</view>
            <view>
              <text class="block text-3.3 font-bold text-gray-800">用药状态</text>
              <text class="block text-2.5 text-gray-400 mt-0.5">主动上报</text>
            </view>
          </view>
          <view class="bg-white rounded-4 px-2 py-4 flex flex-col items-center gap-2 shadow-sm active:bg-gray-50 text-center" @click="router.push({ name: 'report-symptoms' })">
            <view class="w-10 h-10 rounded-3 bg-red-50 flex items-center justify-center text-5.5">🤮</view>
            <view>
              <text class="block text-3.3 font-bold text-gray-800">不适上报</text>
              <text class="block text-2.5 text-gray-400 mt-0.5">记录反应</text>
            </view>
          </view>
          <view class="bg-white rounded-4 px-2 py-4 flex flex-col items-center gap-2 shadow-sm active:bg-gray-50 text-center" @click="router.push({ name: 'report-material' })">
            <view class="w-10 h-10 rounded-3 bg-green-50 flex items-center justify-center text-5.5">📄</view>
            <view>
              <text class="block text-3.3 font-bold text-gray-800">资料上传</text>
              <text class="block text-2.5 text-gray-400 mt-0.5">化验单等</text>
            </view>
          </view>
        </view>

        <!-- 进度卡片 -->
        <view class="bg-white rounded-4 p-5 shadow-sm mb-4">
          <text class="block text-3.8 font-bold text-gray-800 mb-4">管理进度回顾</text>
          <view class="flex justify-between items-end mb-2">
            <text class="text-3 text-gray-400 font-medium">项目入组阶段</text>
            <text class="text-3.5 font-bold text-blue-600">{{ status.progress }}% {{ status.progress === 100 ? '已完成' : '进行中' }}</text>
          </view>
          <view class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <view class="h-full bg-blue-500 transition-all duration-500" :style="{ width: `${status.progress}%` }" />
          </view>
          <view class="mt-5 space-y-3.5">
            <view class="flex items-center justify-between">
              <view class="flex items-center gap-3">
                <view class="w-2 h-2 rounded-full" :class="info.hasProfile ? 'bg-green-500' : 'bg-gray-300'" />
                <text class="text-3.5 text-gray-700">身份核验与智能建档</text>
              </view>
              <text v-if="info.hasProfile" class="text-2.5 text-green-500 font-bold bg-green-50 px-2 py-0.5 rounded-full">完成</text>
            </view>
            <view class="flex items-center justify-between">
              <view class="flex items-center gap-3">
                <view class="w-2 h-2 rounded-full" :class="status.hasConsent ? 'bg-green-500' : 'bg-gray-300'" />
                <text class="text-3.5 text-gray-700">知情同意书上传</text>
              </view>
              <text v-if="status.hasConsent" class="text-2.5 text-green-500 font-bold bg-green-50 px-2 py-0.5 rounded-full">完成</text>
            </view>
          </view>
        </view>

        <!-- 提示卡 -->
        <view class="bg-blue-50/80 border border-blue-100 rounded-4 p-4.5 flex items-start gap-3.5">
          <view class="text-6 flex-shrink-0">💡</view>
          <view>
            <text class="block text-3.8 font-bold text-blue-600 mb-1">温馨贴士</text>
            <text v-if="status.isEnrolled" class="text-3 text-blue-500/80 leading-relaxed">您的资料已审核通过，已正式入组项目。请按计划填报随访内容。</text>
            <text v-else class="text-3 text-blue-500/80 leading-relaxed">您的资料已提交审核，专属专员将在 1 个工作日内完成确认。</text>
          </view>
        </view>
      </view>

      <!-- 随访计划清单 -->
      <view v-if="plan && !info.isExited" class="mb-6">
        <view class="flex items-center justify-between mb-4 px-1">
          <text class="text-3 text-gray-400 font-bold tracking-widest uppercase">管理计划清单</text>
          <text class="text-3 text-blue-500 font-bold" @click="router.push({ name: 'plans' })">全部计划 ›</text>
        </view>
        <view class="bg-white rounded-5 shadow-sm overflow-hidden divide-y divide-gray-50 border border-gray-50">
          <view
            v-for="task in plan.tasks.slice(0, 3)" :key="task.id"
            class="flex items-center gap-4 px-5 py-4.5 active:bg-gray-50"
          >
            <view class="w-10 h-10 rounded-3 flex items-center justify-center text-5 flex-shrink-0" :style="{ backgroundColor: `${task.color}15`, color: task.color }">
              {{ task.icon }}
            </view>
            <view class="flex-1 min-w-0">
              <text class="block text-3.5 font-bold text-gray-800">{{ task.title }}</text>
              <text class="block text-2.8 text-gray-400 mt-0.5 truncate">{{ task.desc }}</text>
            </view>
            <view class="text-right flex-shrink-0">
              <text class="block text-3.5 font-bold text-blue-600">{{ getDiffDays(task.date) }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 患者教育 -->
      <view class="mb-6">
        <view class="flex items-center justify-between mb-4 px-1">
          <text class="text-3 text-gray-400 font-bold tracking-widest uppercase">精选推荐</text>
          <text class="text-3 text-blue-500 font-bold" @click="router.pushTab({ name: 'education' })">查看全部</text>
        </view>
        <view v-if="eduLoading" class="flex justify-center py-6">
          <wd-loading color="#007AFF" />
        </view>
        <view v-else class="space-y-3">
          <view
            v-for="item in eduList" :key="item.id"
            class="bg-white rounded-4 p-4 shadow-sm flex items-center gap-4 active:scale-99 transition-all border border-gray-50"
            @click="router.push({ name: 'education-detail', params: { id: item.id } })"
          >
            <view class="w-12 h-12 rounded-3 bg-blue-50/50 flex items-center justify-center text-6 flex-shrink-0">
              {{ item.icon }}
            </view>
            <view class="flex-1 min-w-0">
              <text class="block text-3.8 font-bold text-gray-800 mb-1.5 truncate">{{ item.title }}</text>
              <view class="flex items-center gap-3">
                <view class="bg-blue-50 px-2 py-0.5 rounded-full flex items-center">
                  <text class="text-2.5 text-blue-500 font-medium">{{ item.type }}</text>
                </view>
                <text class="text-2.5 text-gray-300 font-medium">{{ item.readCount }} 阅读</text>
              </view>
            </view>
            <wd-icon name="arrow-right" size="16px" color="#E5E7EB" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.divide-y > view:not(:first-child) {
  border-top-width: 1px;
}
</style>
