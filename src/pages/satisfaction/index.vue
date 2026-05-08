<script setup lang="ts">
definePage({
  name: 'satisfaction',
  style: { navigationBarTitleText: '服务评价' },
})

const router = useRouter()
const toast = useGlobalToast()

const form = ref({
  specialistScore: 5,
  centerScore: 5,
  content: '',
})

const submitting = ref(false)

async function handleSubmit() {
  if (submitting.value) return
  submitting.value = true
  
  // 模拟提交
  setTimeout(() => {
    toast.success('评价提交成功，感谢您的反馈！')
    submitting.value = false
    router.back()
  }, 1000)
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pb-10">
    <view class="bg-white px-5 py-6 mb-4">
      <text class="block text-4.5 font-bold text-gray-800 mb-2">服务评价</text>
      <text class="text-3 text-gray-400">您的评价是我们改进服务的动力</text>
    </view>

    <view class="mx-4 bg-white rounded-3 p-5 shadow-sm mb-4">
      <view class="mb-6">
        <view class="flex items-center gap-2 mb-3">
          <text class="text-3.5 font-medium text-gray-800">项目专员服务评价</text>
          <text class="text-3 text-orange-500">{{ form.specialistScore }}.0分</text>
        </view>
        <wd-rate v-model="form.specialistScore" :size="28" space="12px" active-color="#FF9500" />
      </view>

      <view class="mb-6">
        <view class="flex items-center gap-2 mb-3">
          <text class="text-3.5 font-medium text-gray-800">随访中心服务评价</text>
          <text class="text-3 text-orange-500">{{ form.centerScore }}.0分</text>
        </view>
        <wd-rate v-model="form.centerScore" :size="28" space="12px" active-color="#FF9500" />
      </view>

      <view>
        <text class="block text-3.5 font-medium text-gray-800 mb-3">更多建议（选填）</text>
        <wd-textarea
          v-model="form.content"
          placeholder="请输入您的宝贵意见或建议..."
          :maxlength="200"
          show-word-limit
          custom-class="bg-gray-50! rounded-2! border-none!"
        />
      </view>
    </view>

    <view class="mx-4 mt-8">
      <wd-button block size="large" :loading="submitting" @click="handleSubmit">
        提交评价
      </wd-button>
    </view>
  </view>
</template>

<style scoped>
:deep(.wd-textarea) {
  padding: 12px;
}
</style>
