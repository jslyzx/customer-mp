<script setup lang="ts">
import { patientApi } from '@/api/patient'
definePage({
  name: 'profile',
  style: { navigationBarTitleText: '完善病历' },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()

const isEdit = computed(() => !!patientStore.info.hasProfile)
const form = ref({
  diagnosis: '',
  diagnosisDate: '',
  stage: '',
  address: '',
  followupPreference: 'phone' as 'phone' | 'wechat',
  treatmentStage: '阶段一',
})
const diagnosisOptions = ['非小细胞肺癌', '黑色素瘤', '鼻咽癌', '胃腺癌/胃食管结合部腺癌', '其他恶性肿瘤']
const stages = ['I期', 'II期', 'III期', 'IV期']
const treatmentStages = ['阶段一', '阶段二', '阶段三']
const showPicker = ref(false)
const submitting = ref(false)

onMounted(() => {
  if (isEdit.value) {
    form.value.diagnosis = patientStore.info.diagnosis || ''
    form.value.diagnosisDate = patientStore.info.diagnosisDate || ''
    form.value.stage = patientStore.info.stage || ''
    form.value.address = patientStore.info.address || ''
    form.value.followupPreference = patientStore.info.followupPreference || 'phone'
    form.value.treatmentStage = patientStore.info.treatmentStage || '阶段一'
  }
})

async function handleSubmit() {
  if (!form.value.diagnosis || !form.value.diagnosisDate) {
    toast.error('请填写确诊病种和确诊日期')
    return
  }
  submitting.value = true
  try {
    await patientApi.saveProfile(form.value).send()
    
    // 如果知情同意书已经上传，则完善资料后正式触发审核
    const isConsentUploaded = patientStore.info.consentStatus === 'uploaded' || patientStore.info.consentPhotos?.length
    const nextStatus = isConsentUploaded ? 'reviewing' : patientStore.info.consentStatus
    
    patientStore.update({ 
      ...form.value, 
      hasProfile: true,
      consentStatus: nextStatus as any
    })

    if (nextStatus === 'reviewing') {
      toast.success('建档成功！资料已提交审核')
    } else {
      toast.success(isEdit.value ? '修改成功' : '建档成功')
    }
    
    setTimeout(() => router.replaceAll({ name: 'home' }), 800)
  }
  finally { submitting.value = false }
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pb-24">
    <view class="bg-white px-4 py-5 mb-3">
      <text class="block text-5 font-bold text-gray-800 mb-1">{{ isEdit ? '修改病历' : '完善病历' }}</text>
      <text class="text-3.5 text-gray-500">完善信息有助于医生为您提供更精准的服务</text>
    </view>

    <view class="mx-4 bg-white rounded-3 p-5 shadow-sm mb-4">
      <view class="mb-5">
        <text class="block text-3.5 font-medium text-gray-700 mb-2">确诊病种 <text class="text-red-500">*</text></text>
        <view class="flex items-center justify-between border border-gray-200 rounded-2 px-3 py-3" @click="showPicker = true">
          <text :class="form.diagnosis ? 'text-gray-800' : 'text-gray-400'" class="text-3.5">
            {{ form.diagnosis || '请选择确诊病种' }}
          </text>
          <wd-icon name="arrow-right" size="16px" color="#999" />
        </view>
      </view>

      <view class="mb-5">
        <text class="block text-3.5 font-medium text-gray-700 mb-2">确诊日期 <text class="text-red-500">*</text></text>
        <wd-datetime-picker v-model="form.diagnosisDate" type="date" placeholder="请选择确诊日期" />
      </view>

      <view class="mb-5">
        <text class="block text-3.5 font-medium text-gray-700 mb-3">TNM 分期</text>
        <view class="flex gap-2 flex-wrap">
          <view
            v-for="s in stages" :key="s"
            class="px-4 py-2 rounded-full border text-3.5 cursor-pointer"
            :class="form.stage === s ? 'bg-blue-500 border-blue-500 text-white' : 'bg-white border-gray-200 text-gray-600'"
            @click="form.stage = s"
          >{{ s }}</view>
        </view>
      </view>

      <view class="mb-5">
        <text class="block text-3.5 font-medium text-gray-700 mb-2">居住地址</text>
        <wd-input v-model="form.address" placeholder="请输入居住地址" />
      </view>

      <view class="mb-5">
        <text class="block text-3.5 font-medium text-gray-700 mb-3">随访方式偏好</text>
        <view class="grid grid-cols-2 gap-3">
          <view
            class="rounded-3 border py-3 text-center"
            :class="form.followupPreference === 'phone' ? 'border-blue-500 bg-blue-50 text-blue-600 font-bold' : 'border-gray-200 text-gray-500'"
            @click="form.followupPreference = 'phone'"
          >
            电话
          </view>
          <view
            class="rounded-3 border py-3 text-center"
            :class="form.followupPreference === 'wechat' ? 'border-blue-500 bg-blue-50 text-blue-600 font-bold' : 'border-gray-200 text-gray-500'"
            @click="form.followupPreference = 'wechat'"
          >
            微信
          </view>
        </view>
      </view>

      <view>
        <text class="block text-3.5 font-medium text-gray-700 mb-3">当前治疗阶段</text>
        <view class="grid grid-cols-3 gap-3">
          <view
            v-for="item in treatmentStages"
            :key="item"
            class="rounded-3 border py-3 text-center text-3.2"
            :class="form.treatmentStage === item ? 'border-blue-500 bg-blue-50 text-blue-600 font-bold' : 'border-gray-200 text-gray-500'"
            @click="form.treatmentStage = item"
          >
            {{ item }}
          </view>
        </view>
      </view>
    </view>

    <wd-action-sheet v-model="showPicker" title="选择确诊病种">
      <view class="pb-4">
        <view
          v-for="opt in diagnosisOptions" :key="opt"
          class="flex items-center justify-between px-5 py-4 border-b border-gray-100 last:border-0"
          @click="form.diagnosis = opt; showPicker = false"
        >
          <text class="text-4 text-gray-800">{{ opt }}</text>
          <wd-icon v-if="form.diagnosis === opt" name="check" size="18px" color="#007AFF" />
        </view>
      </view>
    </wd-action-sheet>

    <view class="fixed bottom-0 left-0 right-0 bg-white px-4 py-3">
      <wd-button type="primary" block size="large" :loading="submitting" @click="handleSubmit">
        {{ isEdit ? '保存修改' : '完成建档' }}
      </wd-button>
    </view>
  </view>
</template>
