<script setup lang="ts">
import { patientApi } from '@/api/patient'

definePage({
  name: 'report-material',
  style: { navigationBarTitleText: '资料上传' },
})

const patientStore = usePatientStore()
const toast = useGlobalToast()

const materialTypes = ['化验单', '影像报告', '出院小结', '处方/用药记录', '其他资料']
const selectedType = ref(materialTypes[0])
const remark = ref('')
const files = ref<string[]>([])
const submitting = ref(false)

const uploads = computed(() => patientStore.info.materialUploads || [])

function chooseFiles() {
  uni.chooseImage({
    count: Math.max(1, 9 - files.value.length),
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      files.value.push(...res.tempFilePaths)
    },
  })
}

function removeFile(index: number) {
  files.value.splice(index, 1)
}

async function submitMaterial() {
  if (files.value.length === 0) {
    toast.error('请先上传资料照片')
    return
  }

  submitting.value = true
  try {
    await patientApi.uploadMaterial({
      type: selectedType.value,
      remark: remark.value,
      files: files.value,
    }).send()

    patientStore.addMaterialUpload({
      type: selectedType.value,
      title: selectedType.value,
      remark: remark.value,
      files: [...files.value],
    })

    files.value = []
    remark.value = ''
    selectedType.value = materialTypes[0]
    toast.success('资料已提交')
  }
  finally {
    submitting.value = false
  }
}

function formatTime(value: string) {
  const date = new Date(value)
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  const hour = `${date.getHours()}`.padStart(2, '0')
  const minute = `${date.getMinutes()}`.padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day} ${hour}:${minute}`
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 px-4 pt-4 pb-24">
    <view class="bg-white rounded-5 p-5 shadow-sm mb-4">
      <view class="flex items-center gap-3 mb-5">
        <view class="w-12 h-12 rounded-4 bg-green-50 flex items-center justify-center text-6">📸</view>
        <view>
          <text class="block text-4.5 font-bold text-gray-900">上传新资料</text>
          <text class="text-3 text-gray-400">化验单、检查报告、处方等补充材料</text>
        </view>
      </view>

      <text class="block text-3 text-gray-500 font-medium mb-2">资料类型</text>
      <scroll-view scroll-x class="mb-4" style="white-space: nowrap;">
        <view class="inline-flex gap-2">
          <view
            v-for="type in materialTypes"
            :key="type"
            class="px-3.5 py-2 rounded-full border text-3.2"
            :class="selectedType === type ? 'bg-blue-500 border-blue-500 text-white font-bold' : 'bg-white border-gray-200 text-gray-500'"
            @click="selectedType = type"
          >
            {{ type }}
          </view>
        </view>
      </scroll-view>

      <view
        class="rounded-4 border-2 border-dashed border-blue-100 bg-blue-50/40 py-8 flex flex-col items-center justify-center mb-4 active:bg-blue-50"
        @click="chooseFiles"
      >
        <wd-icon name="camera" size="30px" color="#3B82F6" />
        <text class="block text-3.5 font-bold text-blue-600 mt-2">点击上传</text>
        <text class="text-2.8 text-blue-300 mt-1">最多 9 张，支持拍照或相册选择</text>
      </view>

      <view v-if="files.length" class="grid grid-cols-3 gap-2 mb-4">
        <view v-for="(src, index) in files" :key="src" class="relative h-24 rounded-3 overflow-hidden bg-gray-100">
          <image :src="src" class="w-full h-full" mode="aspectFill" />
          <view class="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/50 flex items-center justify-center" @click.stop="removeFile(index)">
            <wd-icon name="close" size="10px" color="#fff" />
          </view>
        </view>
      </view>

      <wd-textarea v-model="remark" placeholder="补充说明（可选）" :maxlength="200" show-word-limit />
    </view>

    <wd-button block type="primary" :loading="submitting" @click="submitMaterial">
      提交资料
    </wd-button>

    <view class="mt-8">
      <text class="block text-3 text-gray-400 font-bold tracking-widest mb-3">历史上传</text>
      <view v-if="uploads.length === 0" class="bg-white rounded-4 p-8 text-center">
        <text class="block text-8 mb-2">📄</text>
        <text class="text-3.5 text-gray-400">暂无上传记录</text>
      </view>
      <view v-else class="space-y-3">
        <view v-for="item in uploads" :key="item.id" class="bg-white rounded-4 p-4 shadow-sm">
          <view class="flex items-center justify-between mb-2">
            <text class="text-3.8 font-bold text-gray-800">{{ item.title }}</text>
            <text class="text-2.8 text-gray-400">{{ formatTime(item.createdAt) }}</text>
          </view>
          <text v-if="item.remark" class="block text-3 text-gray-500 mb-3">{{ item.remark }}</text>
          <view class="flex items-center gap-2">
            <view v-for="src in item.files.slice(0, 4)" :key="src" class="w-12 h-12 rounded-2 overflow-hidden bg-gray-100">
              <image :src="src" class="w-full h-full" mode="aspectFill" />
            </view>
            <text v-if="item.files.length > 4" class="text-3 text-gray-400">+{{ item.files.length - 4 }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
