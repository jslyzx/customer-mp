<script setup lang="ts">
import { patientApi } from '@/api/patient'
definePage({
  name: 'scan',
  type: 'home',
  style: {
    navigationBarTitleText: '扫码绑定',
    navigationBarBackgroundColor: '#007AFF',
    navigationBarTextStyle: 'white',
  },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()

const scanned = ref(false)
const doctor = ref<any>(null)
const loading = ref(false)
const binding = ref(false)

async function simulateScan() {
  loading.value = true
  try {
    const res: any = await patientApi.scan().send()
    doctor.value = res.doctor
    scanned.value = true
  }
  catch {
    toast.error('扫码失败，请重试')
  }
  finally {
    loading.value = false
  }
}

async function confirmBinding() {
  if (!doctor.value)
    return
  binding.value = true
  try {
    await patientApi.bindDoctor({ doctorId: doctor.value.id }).send()
    patientStore.update({ isBound: true, boundDoctor: doctor.value })
    router.replaceAll({ name: 'home' })
  }
  catch {
    toast.error('绑定失败，请重试')
  }
  finally {
    binding.value = false
  }
}

function rescan() {
  scanned.value = false
  doctor.value = null
}
</script>

<template>
  <!-- 扫码步骤：蓝色背景 -->
  <view v-if="!scanned" class="min-h-screen flex flex-col items-center justify-center bg-[#007AFF]">
    <view class="flex flex-col items-center px-8 w-full">
      <view class="mb-8 text-center">
        <text class="block text-8 font-bold text-white mb-2">扫码绑定医生</text>
        <text class="text-4 text-white opacity-80">扫描医生提供的专属二维码</text>
      </view>

      <view class="relative mb-10" @click="simulateScan">
        <view class="w-60 h-60 rounded-full bg-white/10 flex items-center justify-center">
          <view class="w-48 h-48 rounded-full bg-white/15 flex items-center justify-center">
            <view class="w-36 h-36 rounded-full bg-white/20 flex items-center justify-center">
              <view class="w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-lg">
                <wd-loading v-if="loading" color="#007AFF" size="40px" />
                <wd-icon v-else name="scan" size="48px" color="#007AFF" />
              </view>
            </view>
          </view>
        </view>
      </view>

      <text class="text-4 text-white opacity-70 mb-2">点击模拟扫码</text>
      <text class="text-3 text-white opacity-50">实际使用时将调用相机扫描二维码</text>
    </view>
  </view>

  <!-- 确认绑定步骤：白色背景，对照原型 -->
  <view v-else class="min-h-screen bg-[#f0f4ff] flex flex-col px-5 pt-10">
    <!-- 识别成功标签 -->
    <view class="flex justify-center mb-6">
      <view class="bg-green-50 border border-green-200 rounded-full px-5 py-1.5 flex items-center gap-1.5">
        <wd-icon name="check-circle" size="16px" color="#34C759" />
        <text class="text-3.5 text-green-600 font-medium">识别成功</text>
      </view>
    </view>

    <!-- 标题 -->
    <view class="text-center mb-6">
      <text class="block text-7 font-bold text-gray-900 mb-2">确认绑定服务</text>
    </view>

    <!-- 医生信息卡片 -->
    <view class="bg-white rounded-4 p-5 mb-4 shadow-sm">
      <view class="flex items-center gap-4">
        <image
          :src="doctor?.avatar"
          class="w-16 h-16 rounded-full"
          mode="aspectFill"
        />
        <view class="flex-1">
          <text class="block text-5 font-bold text-gray-900">{{ doctor?.name }} {{ doctor?.dept && '主任医师' }}</text>
          <text class="block text-3.5 text-gray-500 mt-1">{{ doctor?.hospital }}</text>
        </view>
      </view>
    </view>

    <!-- 说明文字卡片 -->
    <view class="bg-white rounded-4 p-5 mb-8 shadow-sm">
      <text class="text-3.5 text-gray-600 leading-relaxed">绑定后，您可以享受到由该医生团队提供的全程治疗随访、用药指导及健康咨询服务。</text>
    </view>

    <!-- 按钮区域 -->
    <view class="px-1">
      <wd-button
        type="primary"
        block
        size="large"
        :loading="binding"
        custom-class="mb-4"
        @click="confirmBinding"
      >
        确认绑定
      </wd-button>
      <view class="flex justify-center">
        <text class="text-4 text-[#007AFF]" @click="rescan">重新扫码</text>
      </view>
    </view>
  </view>
</template>
