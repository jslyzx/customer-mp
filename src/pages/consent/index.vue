<script setup lang="ts">
import { patientApi } from '@/api/patient'

definePage({
  name: 'consent',
  style: { navigationBarTitleText: '知情同意' },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()
const dialog = useGlobalDialog()

// 统一照片列表，处理单张和多张的情况
const info = computed(() => patientStore.info)
const photos = ref<string[]>([])

onMounted(() => {
  if (info.value.consentPhotos?.length)
    photos.value = [...info.value.consentPhotos]
  else if (info.value.consentPhoto)
    photos.value = [info.value.consentPhoto]
})

const submitting = ref(false)

const isManageView = computed(() => {
  const s = info.value.consentStatus
  return s === 'active' || s === 'approved' || s === 'reviewing'
})

const statusMap: Record<string, { label: string, color: string, bg: string }> = {
  approved: { label: '审核通过', color: '#34C759', bg: '#F0FFF4' },
  active: { label: '审核通过', color: '#34C759', bg: '#F0FFF4' },
  uploaded: { label: '已上传', color: '#007AFF', bg: '#E6F0FF' },
  reviewing: { label: '审核中', color: '#FF9500', bg: '#FFFBF0' },
  pending: { label: '审核中', color: '#FF9500', bg: '#FFFBF0' },
  withdrawn: { label: '已撤回', color: '#8E8E93', bg: '#F2F2F7' },
  withdraw_reviewing: { label: '撤回申请中', color: '#FF9500', bg: '#FFFBF0' },
  rejected: { label: '审核未通过', color: '#FF3B30', bg: '#FFF5F5' },
}

const statusInfo = computed(() => statusMap[info.value.consentStatus || 'pending'] || statusMap.pending)

function addPhoto() {
  uni.chooseImage({
    count: 9 - photos.value.length,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      photos.value.push(...res.tempFilePaths)
    },
  })
}

function removePhoto(idx: number) {
  photos.value.splice(idx, 1)
}

function previewPhoto(idx: number) {
  uni.previewImage({
    urls: photos.value,
    current: photos.value[idx],
  })
}

async function handleSubmit() {
  if (photos.value.length === 0) {
    toast.error('请至少上传一页知情同意书')
    return
  }
  submitting.value = true
  try {
    await patientApi.submitConsent({ photos: photos.value }).send()
    const today = new Date().toISOString().split('T')[0]

    // 如果个人资料也已经完善，则直接进入审核态
    const nextStatus = info.value.hasProfile ? 'reviewing' : 'uploaded'

    patientStore.update({
      consentPhotos: photos.value,
      consentStatus: nextStatus,
      consentDate: today,
      ocrConsent: true,
    })

    if (nextStatus === 'reviewing') {
      toast.success('提交成功，等待审核')
      setTimeout(() => router.back(), 1000)
    }
    else {
      toast.success('已上传知情同意书，请继续完善个人信息')
      setTimeout(() => router.push({ name: 'upload-docs' }), 1000)
    }
  }
  catch {
    toast.error('提交失败')
  }
  finally {
    submitting.value = false
  }
}

function handleWithdraw() {
  dialog.confirm({
    title: '提交撤回申请',
    msg: '撤回后您将退出本项目管理流程，确定要提交撤回申请吗？',
    confirmButtonText: '下一步',
    cancelButtonText: '点错了',
    async success() {
      // 使用小程序自带的输入框获取理由
      uni.showModal({
        title: '撤回理由',
        placeholderText: '请输入撤回知情同意的理由',
        editable: true,
        async success(res) {
          if (res.confirm) {
            const reason = res.content || ''
            if (!reason.trim()) {
              toast.error('请输入理由')
              return
            }

            submitting.value = true
            try {
              await patientApi.withdrawConsent({ reason }).send()

              patientStore.update({
                consentStatus: 'withdraw_reviewing',
                consentWithdrawReason: reason,
              })

              dialog.alert({
                title: '提交成功',
                msg: '您的请求已收到，请等待专员与您联系',
                confirmButtonText: '好的',
                success() {
                  router.replaceAll({ name: 'home' })
                },
              })
            }
            catch {
              toast.error('提交失败，请重试')
            }
            finally {
              submitting.value = false
            }
          }
        },
      })
    },
  })
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pb-32">
    <!-- 管理视图 -->
    <view v-if="isManageView">
      <view class="mx-4 mb-4 mt-4 border border-transparent rounded-4 p-5 shadow-sm" :style="{ backgroundColor: statusInfo.bg, borderColor: `${statusInfo.color}20` }">
        <view class="mb-2 flex items-center gap-2.5">
          <view class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: statusInfo.color }" />
          <text class="text-4.5 font-bold" :style="{ color: statusInfo.color }">
            {{ statusInfo.label }}
          </text>
        </view>
        <view class="flex flex-col gap-1.5 opacity-70">
          <text class="text-3 text-gray-800">
            签署日期：{{ info.consentDate || '---' }}
          </text>
          <text v-if="info.consentStatus === 'reviewing'" class="text-2.8 text-gray-500">
            专员正在审核您的资料，预计 1 个工作日内完成
          </text>
        </view>
      </view>

      <view class="mx-4 mb-6 rounded-4 bg-white p-5 shadow-sm">
        <text class="mb-4 block text-4 text-gray-800 font-bold">
          已上传文件
        </text>
        <view class="grid grid-cols-3 gap-3">
          <view v-for="(photo, idx) in photos" :key="idx" class="aspect-[3/4] overflow-hidden border border-gray-100 rounded-2 shadow-sm transition-all active:scale-95" @click="previewPhoto(idx)">
            <image :src="photo" class="h-full w-full" mode="aspectFill" />
          </view>
        </view>
      </view>

      <view class="mx-6">
        <wd-button plain block type="danger" @click="handleWithdraw">
          撤回知情同意
        </wd-button>
        <text class="mt-4 block px-5 text-center text-3 text-gray-400 leading-relaxed">
          撤回知情同意后，您的个人病历及随访数据将被停止更新
        </text>
      </view>
    </view>

    <!-- 上传视图 -->
    <view v-else>
      <view class="mb-4 bg-white px-5 py-8">
        <text class="mb-2 block text-5.5 text-gray-800 font-extrabold">
          知情同意确认
        </text>
        <text class="text-3.5 text-gray-500 leading-relaxed">
          请仔细阅读知情同意书，确认无误后，拍摄或上传已签署的知情同意书每一页。
        </text>
      </view>

      <view class="mx-4 mb-6 rounded-4 bg-white p-5 shadow-sm">
        <view class="grid grid-cols-3 mb-4 gap-3">
          <view v-for="(photo, idx) in photos" :key="idx" class="relative aspect-[3/4] overflow-hidden border border-gray-100 rounded-2 shadow-sm">
            <image :src="photo" class="h-full w-full" mode="aspectFill" @click="previewPhoto(idx)" />
            <view class="absolute right-1.5 top-1.5 h-6 w-6 flex items-center justify-center rounded-full bg-black/50 backdrop-blur-sm active:scale-90" @click.stop="removePhoto(idx)">
              <wd-icon name="close" size="12px" color="white" />
            </view>
          </view>
          <view v-if="photos.length < 9" class="aspect-[3/4] flex flex-col items-center justify-center border-2 border-blue-100 rounded-2 border-dashed bg-blue-50/10 transition-all active:bg-blue-50/20" @click="addPhoto">
            <view class="mb-1 h-10 w-10 flex items-center justify-center rounded-full bg-blue-50">
              <wd-icon name="add" size="24px" color="#007AFF" />
            </view>
            <text class="text-2.8 text-blue-400 font-bold">
              添加页面
            </text>
          </view>
        </view>
        <view class="flex items-center justify-between">
          <text class="text-3 text-gray-400">
            已上传 {{ photos.length }} 页，最多 9 页
          </text>
          <text v-if="photos.length > 0" class="text-3 text-blue-500 font-bold" @click="photos = []">
            清空
          </text>
        </view>
      </view>

      <view class="pb-safe fixed bottom-0 left-0 right-0 border-t border-gray-100 bg-white/90 px-5 py-4 backdrop-blur-md">
        <wd-button type="primary" block size="large" :loading="submitting" :disabled="photos.length === 0" @click="handleSubmit">
          确认并提交审核
        </wd-button>
      </view>
    </view>
  </view>
</template>
