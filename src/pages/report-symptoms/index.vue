<script setup lang="ts">
import { patientApi } from '@/api/patient'

definePage({
  name: 'report-symptoms',
  style: { navigationBarTitleText: '不适症状上报' },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()

const symptomsList = ['乏力', '皮疹/瘙痒', '恶心/呕吐', '腹泻', '发热', '咳嗽/气促', '关节/肌肉痛', '食欲不振', '其他']
const severities = [
  { level: '轻度', icon: '😊', color: '#389E0D', bg: '#F6FFED', border: '#52C41A' },
  { level: '中度', icon: '😐', color: '#D48806', bg: '#FFFBE6', border: '#FAAD14' },
  { level: '重度', icon: '😫', color: '#CF1322', bg: '#FFF1F0', border: '#FF4D4F' },
]

const selectedSymptoms = ref<string[]>([])
const selectedLevel = ref('')
const desc = ref('')
const submitting = ref(false)

function toggleSymptom(s: string) {
  const idx = selectedSymptoms.value.indexOf(s)
  if (idx >= 0) selectedSymptoms.value.splice(idx, 1)
  else selectedSymptoms.value.push(s)
}

async function handleSubmit() {
  if (selectedSymptoms.value.length === 0) {
    toast.error('请选择至少一项症状')
    return
  }
  if (!selectedLevel.value) {
    toast.error('请选择症状程度')
    return
  }

  submitting.value = true
  try {
    const data = {
      symptoms: [...selectedSymptoms.value],
      level: selectedLevel.value,
      desc: desc.value,
      date: new Date().toLocaleString(),
    }
    await patientApi.reportSymptoms(data).send()
    
    // 更新 store
    const reports = [...(patientStore.info.symptomReports || [])]
    reports.unshift(data)
    patientStore.update({ symptomReports: reports })

    toast.success('上报成功，专员已收到提醒')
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
  <view class="min-h-screen bg-gray-50 pb-12">
    <!-- 头部贴士 -->
    <view class="bg-[#FFF1F0] px-5 py-3 border-b border-[#FFCCC7]">
      <text class="text-3 text-[#CF1322] font-medium">⚠️ 如症状严重，请立即前往医院就诊</text>
    </view>

    <view class="p-5">
      <view class="flex items-center gap-2 mb-4">
        <view class="w-1 h-3.5 bg-red-500 rounded-full" />
        <text class="text-3.5 font-bold text-gray-800">常见不适症状（可多选）</text>
      </view>
      <view class="flex flex-wrap gap-3">
        <view
          v-for="s in symptomsList" :key="s"
          class="px-5 py-2.5 rounded-3 bg-white text-3.5 font-medium text-gray-600 shadow-sm border-2 transition-all active:scale-95"
          :class="selectedSymptoms.includes(s) ? 'bg-red-50 border-red-500 text-red-600' : 'border-transparent'"
          @click="toggleSymptom(s)"
        >
          {{ s }}
        </view>
      </view>
    </view>

    <view class="p-5 pt-0">
      <view class="flex items-center gap-2 mb-4">
        <view class="w-1 h-3.5 bg-red-500 rounded-full" />
        <text class="text-3.5 font-bold text-gray-800">程度感观</text>
      </view>
      <view class="grid grid-cols-3 gap-3">
        <view
          v-for="sev in severities" :key="sev.level"
          class="flex flex-col items-center gap-2 py-4 rounded-4 bg-white shadow-sm border-2 transition-all"
          :style="{
            borderColor: selectedLevel === sev.level ? sev.border : 'transparent',
            backgroundColor: selectedLevel === sev.level ? sev.bg : '#fff',
            color: selectedLevel === sev.level ? sev.color : '#4B5563'
          }"
          @click="selectedLevel = sev.level"
        >
          <text class="text-6">{{ sev.icon }}</text>
          <text class="text-3.5 font-bold">{{ sev.level }}</text>
        </view>
      </view>
    </view>

    <view class="p-5 pt-0">
      <view class="flex items-center gap-2 mb-4">
        <view class="w-1 h-3.5 bg-red-500 rounded-full" />
        <text class="text-3.5 font-bold text-gray-800">具体描述</text>
      </view>
      <view class="bg-white rounded-4 p-4 shadow-sm">
        <wd-textarea
          v-model="desc"
          placeholder="请详细描述您的症状，如发生时间、频率等..."
          :maxlength="300"
          show-word-limit
          auto-height
          custom-class="border-none! p-0!"
        />
      </view>
    </view>

    <view class="mx-4 mt-4 px-2">
      <wd-button
        block size="large"
        :loading="submitting"
        custom-class="bg-gradient-to-r from-red-500 to-red-700! border-none! shadow-lg shadow-red-200"
        @click="handleSubmit"
      >
        立即上报
      </wd-button>
      <text class="block text-center text-3 text-gray-400 mt-6 leading-relaxed px-5">
        提交后专员将收到通知并视情况与您联系。
      </text>
    </view>
  </view>
</template>

<style scoped>
:deep(.wd-textarea) {
  padding: 0;
}
</style>
