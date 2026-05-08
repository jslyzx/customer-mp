<script setup lang="ts">
import { patientApi } from '@/api/patient'

definePage({
  name: 'report-status',
  style: { navigationBarTitleText: '用药状态上报' },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()

const statuses = [
  { label: '用药中', icon: '💊', bg: '#E6F0FF', color: '#007AFF' },
  { label: '减量', icon: '📉', bg: '#FFF4E6', color: '#FF9500' },
  { label: '方案调整', icon: '🔄', bg: '#F6EDFF', color: '#AF52DE' },
  { label: '暂停', icon: '⏸', bg: '#FFFBE6', color: '#FFCC00' },
  { label: '停药', icon: '🛑', bg: '#FFF0EF', color: '#FF3B30' },
  { label: '未确认', icon: '❓', bg: '#F2F2F7', color: '#8E8E93' },
]

const selectedStatus = ref(patientStore.info.currentMedStatus || '')
const notes = ref('')
const submitting = ref(false)

async function handleSubmit() {
  if (!selectedStatus.value) {
    toast.error('请选择您的用药状态')
    return
  }

  submitting.value = true
  try {
    const data = {
      status: selectedStatus.value,
      notes: notes.value,
      date: new Date().toLocaleString(),
    }
    await patientApi.reportMedStatus(data).send()
    
    // 更新 store
    const reports = [...(patientStore.info.medicationReports || [])]
    reports.unshift(data)
    patientStore.update({
      medicationReports: reports,
      currentMedStatus: selectedStatus.value,
    })

    toast.success('上报成功！')
    setTimeout(() => router.back(), 1200)
  }
  catch {
    toast.error('提交失败')
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pb-10">
    <view class="px-5 py-5">
      <text class="text-3 text-gray-400 font-bold tracking-widest uppercase px-1">请选择当前用药状态</text>
    </view>

    <view class="mx-4 bg-white rounded-4 shadow-sm overflow-hidden mb-6">
      <view
        v-for="item in statuses" :key="item.label"
        class="flex items-center justify-between px-5 py-4 border-b border-gray-50 last:border-none active:bg-gray-50 transition-colors"
        :class="{ 'bg-blue-50/30': selectedStatus === item.label }"
        @click="selectedStatus = item.label"
      >
        <view class="flex items-center gap-4">
          <view class="w-10 h-10 rounded-3 flex items-center justify-center text-5" :style="{ backgroundColor: item.bg, color: item.color }">
            {{ item.icon }}
          </view>
          <text class="text-4 font-bold text-gray-800">{{ item.label }}</text>
        </view>
        <view
          class="w-5.5 h-5.5 rounded-full border-2 flex items-center justify-center transition-all"
          :class="selectedStatus === item.label ? 'border-[#007AFF] bg-[#007AFF]' : 'border-gray-200'"
        >
          <view v-if="selectedStatus === item.label" class="w-2 h-2 rounded-full bg-white" />
        </view>
      </view>
    </view>

    <view class="mx-4 mb-8">
      <text class="block text-3 text-gray-400 font-bold mb-3 tracking-widest px-1 uppercase">补充说明 (可选)</text>
      <view class="bg-white rounded-4 p-4 shadow-sm">
        <wd-textarea
          v-model="notes"
          placeholder="请输入调整原因或其他说明..."
          :maxlength="200"
          show-word-limit
          auto-height
          custom-class="border-none! p-0!"
        />
      </view>
    </view>

    <view class="mx-4 px-2">
      <wd-button block size="large" :loading="submitting" @click="handleSubmit">确认提交</wd-button>
    </view>
  </view>
</template>

<style scoped>
:deep(.wd-textarea) {
  padding: 0;
}
</style>
