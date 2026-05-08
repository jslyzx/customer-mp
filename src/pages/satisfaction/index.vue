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
  if (submitting.value)
    return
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
    <view class="mb-4 bg-white px-5 py-6">
      <text class="mb-2 block text-4.5 text-gray-800 font-bold">
        服务评价
      </text>
      <text class="text-3 text-gray-400">
        您的评价是我们改进服务的动力
      </text>
    </view>

    <view class="mx-4 mb-4 rounded-3 bg-white p-5 shadow-sm">
      <view class="mb-6">
        <view class="mb-3 flex items-center gap-2">
          <text class="text-3.5 text-gray-800 font-medium">
            项目专员服务评价
          </text>
          <text class="text-3 text-orange-500">
            {{ form.specialistScore }}.0分
          </text>
        </view>
        <wd-rate v-model="form.specialistScore" size="28px" space="12px" active-color="#FF9500" />
      </view>

      <view class="mb-6">
        <view class="mb-3 flex items-center gap-2">
          <text class="text-3.5 text-gray-800 font-medium">
            随访中心服务评价
          </text>
          <text class="text-3 text-orange-500">
            {{ form.centerScore }}.0分
          </text>
        </view>
        <wd-rate v-model="form.centerScore" size="28px" space="12px" active-color="#FF9500" />
      </view>

      <view>
        <text class="mb-3 block text-3.5 text-gray-800 font-medium">
          更多建议（选填）
        </text>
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
