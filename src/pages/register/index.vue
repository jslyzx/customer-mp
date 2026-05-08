<script setup lang="ts">
import { patientApi } from '@/api/patient'

definePage({
  name: 'register',
  style: { navigationBarTitleText: '实名认证' },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()

const form = ref({ phone: '', code: '', name: '', idCard: '' })
const agreed = ref(false)
const countdown = ref(0)
const sending = ref(false)
const submitting = ref(false)

let timer: ReturnType<typeof setInterval> | null = null

async function sendCode() {
  if (!form.value.phone || form.value.phone.length !== 11) {
    toast.error('请输入正确的手机号')
    return
  }
  sending.value = true
  try {
    await patientApi.sendSms(form.value.phone).send()
    countdown.value = 60
    timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer!)
        timer = null
      }
    }, 1000)
    toast.success('验证码已发送，模拟验证码：123456')
  }
  finally { sending.value = false }
}

async function handleSubmit() {
  if (!form.value.phone || !form.value.code || !form.value.name || !form.value.idCard) {
    toast.error('请填写完整信息')
    return
  }
  if (!agreed.value) {
    toast.error('请阅读并同意用户协议')
    return
  }
  submitting.value = true
  try {
    await patientApi.register(form.value).send()
    patientStore.update({ phone: form.value.phone, name: form.value.name, idCard: form.value.idCard, isRegistered: true })
    router.push({ name: 'upload-docs' })
  }
  finally { submitting.value = false }
}

onUnmounted(() => {
  if (timer)
    clearInterval(timer)
})
</script>

<template>
  <view class="min-h-screen bg-gray-50 px-4 py-6">
    <view class="mb-8">
      <text class="mb-2 block text-7 text-gray-800 font-bold">
        实名认证
      </text>
      <text class="text-4 text-gray-500">
        完成实名认证，保障您的账号安全
      </text>
    </view>

    <view class="mb-4 rounded-3 bg-white p-5 shadow-sm">
      <view class="mb-4">
        <text class="mb-2 block text-3.5 text-gray-600 font-medium">
          手机号
        </text>
        <view class="flex gap-2">
          <wd-input v-model="form.phone" placeholder="请输入手机号" type="number" :maxlength="11" class="flex-1" />
          <wd-button size="small" :disabled="countdown > 0 || sending" :loading="sending" @click="sendCode">
            {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
          </wd-button>
        </view>
      </view>

      <view class="mb-4">
        <text class="mb-2 block text-3.5 text-gray-600 font-medium">
          验证码
        </text>
        <wd-input v-model="form.code" placeholder="请输入验证码" type="number" :maxlength="6" />
      </view>

      <view class="mb-4">
        <text class="mb-2 block text-3.5 text-gray-600 font-medium">
          真实姓名
        </text>
        <wd-input v-model="form.name" placeholder="请输入真实姓名" />
      </view>

      <view>
        <text class="mb-2 block text-3.5 text-gray-600 font-medium">
          身份证号
        </text>
        <wd-input v-model="form.idCard" placeholder="请输入18位身份证号" :maxlength="18" />
      </view>
    </view>

    <view class="mb-6 flex items-start gap-2 px-1">
      <wd-checkbox v-model="agreed" />
      <text class="flex-1 text-3 text-gray-500 leading-relaxed">
        我已阅读并同意
        <text class="text-blue-500">
          《用户服务协议》
        </text>
        和
        <text class="text-blue-500">
          《隐私政策》
        </text>
      </text>
    </view>

    <wd-button type="primary" block size="large" :loading="submitting" @click="handleSubmit">
      下一步
    </wd-button>
  </view>
</template>
