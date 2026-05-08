<script setup lang="ts">
import { patientApi } from '@/api/patient'

definePage({
  name: 'upload-docs',
  style: { navigationBarTitleText: '智能建档' },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()

const docs = ref([
  { key: 'idcard-front', label: '身份证正面', icon: 'idcard',     iconColor: '#3B82F6', iconBg: '#E6F0FF', required: true,  uploaded: false, filePath: '' },
  { key: 'idcard-back',  label: '身份证反面', icon: 'idcard',     iconColor: '#0EA5E9', iconBg: '#E0F2FE', required: true,  uploaded: false, filePath: '' },
  { key: 'diagnosis',    label: '诊断证明',   icon: 'file',       iconColor: '#F97316', iconBg: '#FFF2E6', required: true,  uploaded: false, filePath: '' },
  { key: 'prescription', label: '处方单',     icon: 'experiment', iconColor: '#22C55E', iconBg: '#E8F8E8', required: false, uploaded: false, filePath: '' },
  { key: 'consent',      label: '知情同意书', icon: 'stamp',      iconColor: '#A855F7', iconBg: '#F3E8FF', required: true,  uploaded: false, filePath: '' },
])

const consentPages = ref<string[]>([])
const ocrLoading = ref(false)
const ocrVisible = ref(false)
const form = ref({
  name: '',
  idCard: '',
  gender: '',
  birthDate: '',
  disease: '',
  stage: '',
  hospital: '',
  medication: '',
  phone: '',
  followupPreference: 'phone' as 'phone' | 'wechat',
  treatmentStage: '阶段一',
})
const treatmentStages = ['阶段一', '阶段二', '阶段三']
const phoneAuthorized = ref(false)
const viewerVisible = ref(false)
const viewerImages = ref<string[]>([])
const viewerIndex = ref(0)
const submitting = ref(false)

onMounted(() => {
  const info = patientStore.info
  if (info.phone) { form.value.phone = info.phone; phoneAuthorized.value = true }
  if (info.name) form.value.name = info.name
  if (info.idCard) form.value.idCard = info.idCard
  if (info.gender) form.value.gender = info.gender
  if (info.birthDate) form.value.birthDate = info.birthDate
  if (info.disease || info.diagnosis) form.value.disease = info.disease || info.diagnosis || ''
  if (info.stage) form.value.stage = info.stage
  if (info.hospital) form.value.hospital = info.hospital
  if (info.medication) form.value.medication = info.medication
  if (info.followupPreference) form.value.followupPreference = info.followupPreference
  if (info.treatmentStage) form.value.treatmentStage = info.treatmentStage
  if (info.consentPhotos?.length) {
    consentPages.value = [...info.consentPhotos]
    docs.value.find(d => d.key === 'consent')!.uploaded = true
  }
})

function chooseDoc(doc: typeof docs.value[0]) {
  if (doc.key === 'consent') { addConsentPage(); return }
  uni.chooseImage({
    count: 1, sizeType: ['compressed'], sourceType: ['album', 'camera'],
    success: (res) => {
      doc.filePath = res.tempFilePaths[0]
      doc.uploaded = true
      runOcr(doc.key, doc.filePath)
    },
  })
}

function addConsentPage() {
  uni.chooseImage({
    count: 1, sizeType: ['compressed'], sourceType: ['album', 'camera'],
    success: (res) => {
      consentPages.value.push(res.tempFilePaths[0])
      docs.value.find(d => d.key === 'consent')!.uploaded = true
    },
  })
}

function removeConsentPage(i: number) {
  consentPages.value.splice(i, 1)
  if (consentPages.value.length === 0) docs.value.find(d => d.key === 'consent')!.uploaded = false
}

async function runOcr(type: string, filePath: string) {
  ocrLoading.value = true
  ocrVisible.value = true
  try {
    const res: any = await patientApi.ocr(type, filePath).send()
    const r = res.result || {}
    if (type === 'idcard-front') {
      if (r.name) form.value.name = r.name
      if (r.idCard) form.value.idCard = r.idCard
      if (r.gender) form.value.gender = r.gender
      if (r.birthDate) form.value.birthDate = r.birthDate
    } else if (type === 'diagnosis') {
      if (r.disease) form.value.disease = r.disease
      if (r.stage) form.value.stage = r.stage
      if (r.hospital) form.value.hospital = r.hospital
    } else if (type === 'prescription') {
      if (r.medication) form.value.medication = r.medication
    }
  } finally { ocrLoading.value = false }
}

async function onGetPhoneNumber(e: any) {
  console.log('[getPhoneNumber]', e.detail)
  if (!e.detail || e.detail.errMsg?.includes('fail')) return
  try {
    const res: any = await patientApi.getPhoneNumber({ code: e.detail.code ?? '' }).send()
    if (res.phone) {
      form.value.phone = res.phone
      phoneAuthorized.value = true
    }
  } catch (err) {
    console.error('[getPhoneNumber error]', err)
  }
}

function authorizeSpecialist() {
  patientStore.update({ specialistAuthorized: true })
  toast.success('已授权专员协助提交资料')
}

function openViewer(images: string[], index = 0) {
  viewerImages.value = images
  viewerIndex.value = index
  viewerVisible.value = true
}

const hasRequired = computed(() => docs.value.filter(d => d.required).every(d => d.uploaded))

async function handleSubmit() {
  if (!form.value.name || !form.value.idCard || !form.value.disease) {
    toast.error('请确保姓名、身份证号和确诊疾病已填写'); return
  }
  if (!form.value.phone) { toast.error('请先授权获取手机号'); return }
  if (consentPages.value.length === 0) { toast.error('请上传知情同意书（至少 1 页）'); return }
  submitting.value = true
  try {
    await patientApi.uploadDocs({ ...form.value, consentPhotos: consentPages.value }).send()
    
    // 如果知情同意书已经上传，则完善资料后正式触发审核
    const isConsentUploaded = patientStore.info.consentStatus === 'uploaded' || consentPages.value.length > 0
    const nextStatus = isConsentUploaded ? 'reviewing' : patientStore.info.consentStatus

    patientStore.update({
      ...form.value,
      ocrIdCard: !!docs.value.find(d => d.key === 'idcard-front')?.uploaded,
      ocrIdCardBack: !!docs.value.find(d => d.key === 'idcard-back')?.uploaded,
      ocrDiagnosis: !!docs.value.find(d => d.key === 'diagnosis')?.uploaded,
      ocrPrescription: !!docs.value.find(d => d.key === 'prescription')?.uploaded,
      ocrConsent: consentPages.value.length > 0,
      consentPhotos: consentPages.value,
      consentStatus: nextStatus as any,
      isRegistered: true,
      hasProfile: true,
    })
    
    if (nextStatus === 'reviewing') {
      toast.success('建档成功！资料已提交审核')
    } else {
      toast.success('资料已保存，请尽快上传知情同意书')
    }
    
    setTimeout(() => router.replaceAll({ name: 'home' }), 1200)
  } finally { submitting.value = false }
}
</script>
<template>
  <view class="min-h-screen bg-gray-50 pb-36">
    <view class="mx-4 mt-4 mb-4 bg-blue-50 rounded-3 px-4 py-3 flex items-center gap-3">
      <wd-icon name="ai" size="24px" color="#3B82F6" />
      <view>
        <text class="block text-3.5 font-bold text-blue-600">AI 辅助识别</text>
        <text class="text-3 text-blue-400">拍照上传资料，系统自动识别并填充信息</text>
      </view>
    </view>

    <view v-if="!patientStore.info.specialistAuthorized" class="mx-4 mb-4 bg-white rounded-3 p-4 flex items-center justify-between shadow-sm border border-blue-50">
      <view class="flex items-start gap-3 flex-1 pr-3">
        <view class="w-10 h-10 rounded-3 bg-blue-50 flex items-center justify-center text-5">💡</view>
        <view>
          <text class="block text-3.5 font-bold text-gray-800">可授权专员协助提交</text>
          <text class="text-3 text-gray-400 leading-relaxed">授权后项目专员可协助您补充建档材料</text>
        </view>
      </view>
      <wd-button size="small" @click="authorizeSpecialist">授权专员</wd-button>
    </view>

    <view class="mx-4 mb-4">
      <text class="block text-3 text-gray-400 font-medium mb-3 tracking-widest">上传材料</text>
      <view class="grid grid-cols-2 gap-3">
        <view
          v-for="doc in docs" :key="doc.key"
          class="bg-white rounded-4 p-4 border-2 transition-all relative overflow-hidden"
          :class="doc.uploaded ? 'border-green-400 bg-green-50' : 'border-dashed border-blue-100'"
          @click="chooseDoc(doc)"
        >
          <view v-if="doc.uploaded" class="absolute top-2.5 right-2.5 w-5.5 h-5.5 rounded-full bg-green-500 flex items-center justify-center">
            <wd-icon name="check" size="12px" color="#fff" />
          </view>
          <view class="w-13 h-13 rounded-3 flex items-center justify-center mb-3" :style="{ background: doc.iconBg }">
            <wd-icon :name="doc.icon" size="28px" :color="doc.iconColor" />
          </view>
          <text class="block text-3.5 font-bold text-gray-800 mb-1">{{ doc.label }}</text>
          <text class="text-3" :class="doc.uploaded ? 'text-green-600' : 'text-gray-400'">
            {{ doc.uploaded ? (doc.key === 'consent' ? `已上传 ${consentPages.length} 页` : '已上传') : (doc.required ? '必传 · 拍照上传' : '选传 · 拍照上传') }}
          </text>
          <image v-if="doc.uploaded && doc.filePath && doc.key !== 'consent'" :src="doc.filePath" class="w-full h-15 rounded-2 mt-2" mode="aspectFill" @click.stop="openViewer([doc.filePath], 0)" />
        </view>
      </view>
    </view>

    <view v-if="consentPages.length > 0" class="mx-4 mb-4 bg-white rounded-3 p-4">
      <view class="flex items-center justify-between mb-3">
        <view class="flex items-center gap-1.5">
          <wd-icon name="stamp" size="16px" color="#374151" />
          <text class="text-3.5 font-bold text-gray-800">知情同意书</text>
        </view>
        <text class="text-3 text-gray-400">已上传 {{ consentPages.length }} 页</text>
      </view>
      <scroll-view scroll-x style="white-space: nowrap;">
        <view class="inline-flex gap-2.5">
          <view v-for="(src, i) in consentPages" :key="i" class="relative flex-shrink-0 rounded-3 overflow-hidden border border-gray-200" style="width:80px;height:106px;" @click="openViewer(consentPages, i)">
            <image :src="src" class="w-full h-full" mode="aspectFill" />
            <view class="absolute bottom-0 left-0 right-0 bg-black/50 py-0.5 text-center">
              <text class="text-white text-2.5 font-bold">第 {{ i + 1 }} 页</text>
            </view>
            <view class="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/50 flex items-center justify-center" @click.stop="removeConsentPage(i)">
              <wd-icon name="close" size="10px" color="#fff" />
            </view>
          </view>
          <view class="flex-shrink-0 rounded-3 border-2 border-dashed border-blue-200 flex flex-col items-center justify-center gap-1" style="width:80px;height:106px;" @click="addConsentPage">
            <wd-icon name="add" size="24px" color="#93C5FD" />
            <text class="text-2.5 text-gray-400">添加</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view v-if="ocrLoading" class="mx-4 mb-4 bg-white rounded-3 p-8 flex flex-col items-center gap-3">
      <wd-loading color="#007AFF" size="48px" />
      <text class="text-4 font-bold text-gray-800">AI 正在识别中...</text>
      <text class="text-3 text-gray-400">请稍候，正在提取文字信息</text>
    </view>

    <view v-if="ocrVisible && !ocrLoading" class="mx-4 mb-4">
      <view class="flex items-center justify-between mb-3">
        <text class="text-3 text-gray-400 font-medium tracking-widest">识别结果</text>
        <view class="bg-blue-50 px-2 py-0.5 rounded-full">
          <text class="text-2.5 text-blue-500">AI 已识别 · 可修改</text>
        </view>
      </view>
      <view class="bg-white rounded-3 px-4 mb-3">
        <view class="flex items-center py-3.5 border-b border-gray-50">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0"><text class="text-red-500">*</text>姓名</text>
          <wd-input v-model="form.name" placeholder="待识别" :border="false" custom-class="flex-1 text-right" />
        </view>
        <view class="flex items-center py-3.5 border-b border-gray-50">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0"><text class="text-red-500">*</text>身份证号</text>
          <wd-input v-model="form.idCard" placeholder="待识别" :border="false" custom-class="flex-1 text-right" />
        </view>
        <view class="flex items-center py-3.5 border-b border-gray-50">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0">性别</text>
          <wd-input v-model="form.gender" placeholder="待识别" :border="false" custom-class="flex-1 text-right" />
        </view>
        <view class="flex items-center py-3.5">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0">出生日期</text>
          <wd-input v-model="form.birthDate" placeholder="待识别" :border="false" custom-class="flex-1 text-right" />
        </view>
      </view>
      <view class="bg-white rounded-3 px-4 mb-3">
        <view class="flex items-center py-3.5 border-b border-gray-50">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0"><text class="text-red-500">*</text>确诊疾病</text>
          <wd-input v-model="form.disease" placeholder="待识别" :border="false" custom-class="flex-1 text-right" />
        </view>
        <view class="flex items-center py-3.5 border-b border-gray-50">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0">疾病分期</text>
          <wd-input v-model="form.stage" placeholder="待识别" :border="false" custom-class="flex-1 text-right" />
        </view>
        <view class="flex items-center py-3.5">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0">确诊医院</text>
          <wd-input v-model="form.hospital" placeholder="待识别" :border="false" custom-class="flex-1 text-right" />
        </view>
      </view>
      <view class="bg-white rounded-3 px-4 mb-3">
        <view class="flex items-center py-3.5 border-b border-gray-50">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0">用药方案</text>
          <wd-input v-model="form.medication" placeholder="选传后识别" :border="false" custom-class="flex-1 text-right" />
        </view>
        <view class="flex items-center py-3.5">
          <text class="w-22 text-3.5 text-gray-500 flex-shrink-0"><text class="text-red-500">*</text>手机号</text>
          <wd-input v-if="phoneAuthorized" v-model="form.phone" :border="false" custom-class="flex-1 text-right" />
          <button v-else open-type="getPhoneNumber" @getphonenumber="onGetPhoneNumber" class="flex-1 text-right text-3.5 text-blue-500 bg-transparent border-none p-0 m-0">获取手机号</button>
        </view>
      </view>
      <view class="bg-white rounded-3 p-4 mb-3">
        <text class="block text-3.5 font-bold text-gray-800 mb-3">随访设置</text>
        <view class="mb-4">
          <text class="block text-3 text-gray-500 mb-2">随访方式偏好</text>
          <view class="grid grid-cols-2 gap-3">
            <view
              class="rounded-3 border py-3 text-center text-3.2"
              :class="form.followupPreference === 'phone' ? 'border-blue-500 bg-blue-50 text-blue-600 font-bold' : 'border-gray-200 text-gray-500'"
              @click="form.followupPreference = 'phone'"
            >
              电话
            </view>
            <view
              class="rounded-3 border py-3 text-center text-3.2"
              :class="form.followupPreference === 'wechat' ? 'border-blue-500 bg-blue-50 text-blue-600 font-bold' : 'border-gray-200 text-gray-500'"
              @click="form.followupPreference = 'wechat'"
            >
              微信
            </view>
          </view>
        </view>
        <view>
          <text class="block text-3 text-gray-500 mb-2">当前治疗阶段</text>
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
      <text class="block text-center text-3 text-gray-400 mb-4">信息仅用于临床管理，已加密存储</text>
    </view>

    <view class="fixed bottom-0 left-0 right-0 bg-white px-4 py-3 border-t border-gray-100" style="z-index:100;">
      <wd-button type="primary" block size="large" :loading="submitting" :disabled="!hasRequired" @click="handleSubmit">
        {{ hasRequired ? '确认提交' : '请上传必填资料' }}
      </wd-button>
    </view>

    <view v-if="viewerVisible" class="fixed inset-0 bg-black/90 flex items-center justify-center" style="z-index:2000;" @click="viewerVisible = false">
      <view class="absolute top-10 right-6 w-11 h-11 rounded-full bg-white/20 flex items-center justify-center">
        <wd-icon name="close" size="20px" color="#fff" />
      </view>
      <image :src="viewerImages[viewerIndex]" style="max-width:95%;max-height:85%;border-radius:8px;" mode="aspectFit" @click.stop />
      <view class="absolute bottom-10 left-0 right-0 text-center">
        <text class="text-white text-3.5">第 {{ viewerIndex + 1 }} / {{ viewerImages.length }} 页</text>
      </view>
      <view v-if="viewerImages.length > 1" class="absolute top-1/2 w-full flex justify-between px-5" style="transform:translateY(-50%);">
        <view class="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center" @click.stop="viewerIndex = Math.max(0, viewerIndex - 1)">
          <wd-icon name="arrow-left" size="24px" color="#fff" />
        </view>
        <view class="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center" @click.stop="viewerIndex = Math.min(viewerImages.length - 1, viewerIndex + 1)">
          <wd-icon name="arrow-right" size="24px" color="#fff" />
        </view>
      </view>
    </view>
  </view>
</template>
