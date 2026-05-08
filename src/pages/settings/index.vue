<script setup lang="ts">
definePage({
  name: 'settings',
  style: { navigationBarTitleText: '账号设置' },
})

const router = useRouter()
const patientStore = usePatientStore()
const dialog = useGlobalDialog()
const info = computed(() => patientStore.info)

const maskedPhone = computed(() => {
  const p = info.value.phone || ''
  return p.length === 11 ? `${p.slice(0, 3)}****${p.slice(7)}` : p || '未绑定'
})

const notifyFollowup = ref(true)
const notifyEducation = ref(true)

function handleLogout() {
  dialog.confirm({
    title: '退出登录',
    msg: '确定要退出登录并清除本地数据吗？',
    confirmButtonText: '退出',
    cancelButtonText: '取消',
    success() {
      patientStore.logout()
      router.replaceAll({ name: 'scan' })
    },
  })
}

const isExitReviewing = computed(() => info.value.consentStatus === 'withdraw_reviewing')

function handleExitProject() {
  if (isExitReviewing.value)
    return

  dialog.confirm({
    title: '退出管理项目',
    msg: '确定要提交退出管理项目申请吗？退出后将无法继续使用随访服务。',
    confirmButtonText: '下一步',
    cancelButtonText: '点错了',
    success() {
      uni.showModal({
        title: '退出理由',
        placeholderText: '请输入退出项目的原因',
        editable: true,
        async success(res) {
          if (res.confirm) {
            const reason = res.content || ''
            if (!reason.trim()) {
              uni.showToast({ title: '请输入理由', icon: 'none' })
              return
            }

            try {
              await patientApi.withdrawConsent({ reason }).send()
              patientStore.update({
                consentStatus: 'withdraw_reviewing',
                exitReason: reason,
              })
              dialog.alert({
                title: '提交成功',
                msg: '您的退出请求已收到，请等待专员与您联系',
                confirmButtonText: '好的',
                success() {
                  router.replaceAll({ name: 'home' })
                },
              })
            }
            catch {
              uni.showToast({ title: '提交失败', icon: 'none' })
            }
          }
        },
      })
    },
  })
}
</script>

<template>
  <view class="min-h-screen bg-gray-50">
    <view class="mx-4 mb-4 mt-4">
      <wd-cell-group border custom-class="rounded-3! overflow-hidden shadow-sm">
        <wd-cell title="手机号" :value="maskedPhone" />
        <wd-cell title="实名认证">
          <view class="flex items-center gap-1">
            <wd-icon v-if="info.isRegistered" name="check-circle" size="14px" color="#34C759" />
            <text :class="info.isRegistered ? 'text-green-500' : 'text-orange-400'" class="text-3.5">
              {{ info.isRegistered ? '已实名' : '未认证' }}
            </text>
          </view>
        </wd-cell>
      </wd-cell-group>
    </view>

    <view class="mx-4 mb-4">
      <wd-cell-group border custom-class="rounded-3! overflow-hidden shadow-sm">
        <wd-cell title="随访强提醒">
          <wd-switch v-model="notifyFollowup" size="18px" />
        </wd-cell>
        <wd-cell title="教育内容更新推送">
          <wd-switch v-model="notifyEducation" size="18px" />
        </wd-cell>
      </wd-cell-group>
    </view>

    <view class="mx-4 mb-4">
      <wd-cell-group border custom-class="rounded-3! overflow-hidden shadow-sm">
        <wd-cell title="相关协议" is-link @click="router.push({ name: 'agreements' })" />
      </wd-cell-group>
    </view>

    <view class="mx-4 mb-4">
      <wd-cell-group border custom-class="rounded-3! overflow-hidden shadow-sm">
        <wd-cell :is-link="!isExitReviewing" :value="isExitReviewing ? '申请审核中' : ''" @click="handleExitProject">
          <template #title>
            <view class="flex items-center gap-2">
              <text :class="isExitReviewing ? 'text-gray-400' : ''">
                退出管理项目
              </text>
              <wd-badge v-if="isExitReviewing" type="warning" content="审核中" />
            </view>
          </template>
        </wd-cell>
      </wd-cell-group>
    </view>

    <view class="mx-4 mb-4">
      <wd-button type="danger" plain block @click="handleLogout">
        退出登录
      </wd-button>
    </view>

    <view class="py-4 text-center">
      <text class="text-3 text-gray-400">
        君实生物患者管理项目 v1.0.4
      </text>
      <text class="mt-1 block text-2.8 text-gray-300">
        始终守护您的生命健康
      </text>
    </view>
  </view>
</template>
