<script setup lang="ts">
import { patientApi } from '@/api/patient'

definePage({
  name: 'complaint',
  style: { navigationBarTitleText: '意见与投诉' },
})

const patientStore = usePatientStore()
const toast = useGlobalToast()

const selectedObject = ref('')
const content = ref('')
const options = ['随访中心', '项目专员', '其他建议']
const submitting = ref(false)
const complaints = computed(() => patientStore.info.complaints || [])

async function handleSubmit() {
  if (!selectedObject.value) {
    toast.error('请选择投诉对象')
    return
  }
  if (!content.value.trim()) {
    toast.error('请填写投诉内容')
    return
  }

  submitting.value = true
  try {
    const data = {
      target: selectedObject.value,
      content: content.value,
      date: formatDate(new Date()),
      reply: '',
    }
    await patientApi.submitComplaint(data).send()
    
    // 保存到本地 store
    const complaints = [...(patientStore.info.complaints || [])]
    complaints.unshift(data)
    patientStore.update({ complaints })

    toast.success('提交成功！我们将尽快为您处理。')
    selectedObject.value = ''
    content.value = ''
  }
  catch (err) {
    toast.error('提交失败，请重试')
  }
  finally {
    submitting.value = false
  }
}

function formatDate(date: Date) {
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  const hour = `${date.getHours()}`.padStart(2, '0')
  const minute = `${date.getMinutes()}`.padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day} ${hour}:${minute}`
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pb-10">
    <view class="bg-[#007AFF] px-5 py-8 text-white relative overflow-hidden mb-6">
      <view class="absolute right-[-20px] bottom-[-20px] text-20 opacity-10 rotate-[-15deg]">❤️</view>
      <text class="block text-4.5 font-bold mb-2">亲爱的患者：</text>
      <text class="text-3.5 leading-relaxed opacity-90">
        我们非常重视您的每一份反馈。如果您在项目过程中遇到任何不快或问题，请告诉我们。您的监督是我们进步的动力。
      </text>
    </view>

    <view class="mx-4 mb-6">
      <text class="block text-3 text-gray-400 font-bold mb-3 tracking-widest px-1">请选择投诉对象</text>
      <view class="bg-white rounded-3 shadow-sm overflow-hidden">
        <view
          v-for="opt in options" :key="opt"
          class="flex items-center justify-between px-5 py-4 border-b border-gray-50 last:border-none active:bg-gray-50"
          @click="selectedObject = opt"
        >
          <text class="text-3.5 font-medium text-gray-800">{{ opt }}</text>
          <view
            class="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
            :class="selectedObject === opt ? 'border-[#007AFF] bg-[#007AFF]' : 'border-gray-200'"
          >
            <view v-if="selectedObject === opt" class="w-2 h-2 rounded-full bg-white" />
          </view>
        </view>
      </view>
    </view>

    <view class="mx-4 mb-8">
      <text class="block text-3 text-gray-400 font-bold mb-3 tracking-widest px-1">投诉内容描述</text>
      <view class="bg-white rounded-3 p-4 shadow-sm">
        <wd-textarea
          v-model="content"
          placeholder="请详细描述您遇到的问题，以便我们更好地为您跟进解决..."
          :maxlength="500"
          show-word-limit
          auto-height
          custom-class="border-none! p-0!"
        />
      </view>
    </view>

    <view class="mx-4 px-2">
      <wd-button block size="large" :loading="submitting" @click="handleSubmit">提交投诉</wd-button>
      <text class="block text-center text-3 text-gray-400 mt-5">* 项目组将在 1-3 个工作日内给予回复</text>
    </view>

    <view class="mx-4 mt-8">
      <text class="block text-3 text-gray-400 font-bold mb-3 tracking-widest px-1">历史投诉</text>
      <view v-if="complaints.length === 0" class="bg-white rounded-3 p-6 text-center shadow-sm">
        <text class="block text-7 mb-2">📝</text>
        <text class="text-3.5 text-gray-400">暂无投诉记录</text>
      </view>
      <view v-else class="space-y-3">
        <view v-for="item in complaints" :key="item.date" class="bg-white rounded-3 p-4 shadow-sm">
          <view class="flex items-center justify-between mb-2">
            <text class="text-3.5 font-bold text-gray-800">投诉对象：{{ item.target }}</text>
            <text class="text-2.8 px-2 py-0.5 rounded-full" :class="item.reply ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-500'">
              {{ item.reply ? '已回复' : '处理中' }}
            </text>
          </view>
          <text class="block text-3.2 text-gray-600 leading-relaxed">{{ item.content }}</text>
          <text v-if="item.reply" class="block text-3.2 text-blue-600 bg-blue-50 rounded-2 p-3 mt-3">{{ item.reply }}</text>
          <text class="block text-2.8 text-gray-300 mt-3">{{ item.date }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
:deep(.wd-textarea) {
  padding: 0;
}
</style>
