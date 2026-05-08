import { defineStore } from 'pinia'

export interface DoctorInfo {
  id: string
  name: string
  hospital: string
  dept: string
  avatar: string
}

export interface PatientInfo {
  isBound: boolean
  boundDoctor?: DoctorInfo
  name?: string
  phone?: string
  idCard?: string
  gender?: string
  birthDate?: string
  diagnosis?: string
  stage?: string
  diagnosisDate?: string
  address?: string
  followupPreference?: 'phone' | 'wechat'
  treatmentStage?: string
  disease?: string
  hospital?: string
  medication?: string
  ocrIdCard?: boolean
  ocrIdCardBack?: boolean
  ocrDiagnosis?: boolean
  ocrConsent?: boolean
  ocrPrescription?: boolean
  consentStatus?: 'active' | 'approved' | 'reviewing' | 'pending' | 'withdrawn' | 'rejected' | 'uploaded' | 'withdraw_reviewing'
  consentDate?: string
  consentPhotos?: string[]
  consentPhoto?: string // 兼容单张
  consentWithdrawReason?: string
  enrollStatus?: 'pending' | 'enrolled' | 'withdrawn'
  isRegistered?: boolean
  hasProfile?: boolean
  specialistAuthorized?: boolean
  isExited?: boolean
  exitReason?: string
  currentMedStatus?: string
  medicationReports?: any[]
  symptomReports?: any[]
  complaints?: any[]
  materialUploads?: MaterialUpload[]
  followUpPlan?: {
    medication: string
    tasks: any[]
    recommendations?: any[]
  }
  favorites?: number[]
}

export interface MaterialUpload {
  id: number
  type: string
  title: string
  remark?: string
  files: string[]
  createdAt: string
}

export const usePatientStore = defineStore('patient', () => {
  const info = ref<PatientInfo>({ isBound: false, favorites: [] })

  function update(data: Partial<PatientInfo>) {
    info.value = { ...info.value, ...data }
  }

  function logout() {
    info.value = { isBound: false, favorites: [] }
  }

  function toggleFavorite(id: number) {
    const favs = [...(info.value.favorites || [])]
    const idx = favs.indexOf(id)
    if (idx >= 0)
      favs.splice(idx, 1)
    else
      favs.push(id)
    info.value = { ...info.value, favorites: favs }
  }

  function isFavorite(id: number) {
    return (info.value.favorites || []).includes(id)
  }

  function addMaterialUpload(upload: Omit<MaterialUpload, 'id' | 'createdAt'>) {
    const record: MaterialUpload = {
      ...upload,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    }
    info.value = {
      ...info.value,
      materialUploads: [record, ...(info.value.materialUploads || [])],
    }
    return record
  }

  const status = computed(() => {
    const i = info.value
    const hasConsent = i.consentStatus === 'approved' || i.consentStatus === 'active'
    const isUploaded = i.consentStatus === 'uploaded' || hasConsent
    const isReviewing = i.consentStatus === 'reviewing' || i.consentStatus === 'pending'
    const isWithdrawn = i.consentStatus === 'withdrawn'
    const isRejected = i.consentStatus === 'rejected'

    // 计算建档进度
    let progress = 0
    if (i.ocrIdCard)
      progress += 25
    if (i.ocrIdCardBack)
      progress += 25
    if (i.ocrDiagnosis)
      progress += 25

    if (hasConsent)
      progress += 25
    else if (isReviewing)
      progress += 20
    else if (i.consentStatus === 'uploaded')
      progress += 10 // 已上传但未触发审核

    return {
      hasConsent,
      isUploaded,
      isReviewing,
      isWithdrawn,
      isRejected,
      progress: Math.min(progress, 100),
      isCompleted: i.hasProfile && (hasConsent || isReviewing),
      isEnrolled: i.enrollStatus === 'enrolled',
    }
  })

  function generatePlan(medication: string) {
    const fmtDate = (days: number) => {
      return new Date(Date.now() + days * 86400000).toISOString().split('T')[0]
    }

    const plan = {
      medication: medication || 'PD-1 单抗治疗方案',
      tasks: [
        { id: 1, type: 'medication', title: '下一次用药', desc: '请按医嘱准时用药', date: fmtDate(3), icon: '💊', color: '#007AFF' },
        { id: 2, type: 'visit', title: '线下复诊', desc: '主治医生门诊复查', date: fmtDate(14), icon: '🏥', color: '#34C759' },
        { id: 3, type: 'followup', title: '线上随访', desc: '完成健康状况评估', date: fmtDate(7), icon: '📱', color: '#FF9500' },
      ],
      recommendations: [
        { id: 1, title: '非小细胞肺癌分型与分期详解', type: '图文', icon: '📖' },
        { id: 5, title: '治疗期间营养膳食搭配建议', type: '图文', icon: '💡' },
      ],
    }
    update({ followUpPlan: plan })
    return plan
  }

  return { info, status, update, logout, toggleFavorite, isFavorite, addMaterialUpload, generatePlan }
})
