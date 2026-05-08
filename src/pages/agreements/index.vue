<script setup lang="ts">
definePage({
  name: 'agreements',
  style: { navigationBarTitleText: '相关协议' },
})

const activeTab = ref(0)
const tabs = ['用户服务协议', '隐私政策']
</script>

<template>
  <view class="min-h-screen bg-white">
    <view class="flex border-b border-gray-100">
      <view
        v-for="(tab, idx) in tabs" :key="idx"
        class="flex-1 py-3 text-center text-3.5 font-medium cursor-pointer"
        :class="activeTab === idx ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'"
        @click="activeTab = idx"
      >{{ tab }}</view>
    </view>

    <view class="px-5 py-5">
      <view v-if="activeTab === 0">
        <text class="block text-4 font-bold text-gray-800 mb-4">用户服务协议</text>
        <text class="block text-3.5 text-gray-600 leading-loose mb-4">欢迎使用患者管理中心。本协议是您与君实生物医药科技（上海）股份有限公司（以下简称"我们"）之间关于使用本应用程序的法律协议。</text>
        <text class="block text-4 font-bold text-gray-800 mb-2">1. 服务说明</text>
        <text class="block text-3.5 text-gray-600 leading-loose mb-4">本应用为患者提供健康档案管理、患者教育、医患沟通等服务。所有医疗建议仅供参考，不构成正式医疗诊断。</text>
        <text class="block text-4 font-bold text-gray-800 mb-2">2. 用户责任</text>
        <text class="block text-3.5 text-gray-600 leading-loose mb-4">您应确保提供的个人信息真实、准确、完整。您有责任保管好您的账号信息，不得将账号转让或共享给他人。</text>
        <text class="block text-4 font-bold text-gray-800 mb-2">3. 隐私保护</text>
        <text class="block text-3.5 text-gray-600 leading-loose mb-4">我们高度重视您的隐私保护，将严格按照相关法律法规处理您的个人信息。详情请参阅《隐私政策》。</text>
        <text class="block text-4 font-bold text-gray-800 mb-2">4. 免责声明</text>
        <text class="block text-3.5 text-gray-600 leading-loose">本应用提供的内容仅供参考，不能替代专业医疗建议。如有健康问题，请及时就医。</text>
      </view>

      <view v-else>
        <text class="block text-4 font-bold text-gray-800 mb-4">隐私政策</text>
        <text class="block text-3.5 text-gray-600 leading-loose mb-4">我们深知个人信息对您的重要性，并会尽力保护您的个人信息安全可靠。我们致力于维持您对我们的信任，恪守以下原则，保护您的个人信息。</text>
        <text class="block text-4 font-bold text-gray-800 mb-2">1. 信息收集</text>
        <text class="block text-3.5 text-gray-600 leading-loose mb-4">我们收集的信息包括：手机号码、真实姓名、身份证号码、健康档案信息等。这些信息用于为您提供个性化的健康管理服务。</text>
        <text class="block text-4 font-bold text-gray-800 mb-2">2. 信息使用</text>
        <text class="block text-3.5 text-gray-600 leading-loose mb-4">您的个人信息将用于：账号注册与验证、健康档案管理、医患沟通、患者教育推送等服务。</text>
        <text class="block text-4 font-bold text-gray-800 mb-2">3. 信息保护</text>
        <text class="block text-3.5 text-gray-600 leading-loose mb-4">我们采用行业标准的安全技术和程序来保护您的个人信息，防止未经授权的访问、使用或披露。</text>
        <text class="block text-4 font-bold text-gray-800 mb-2">4. 您的权利</text>
        <text class="block text-3.5 text-gray-600 leading-loose">您有权访问、更正或删除您的个人信息。如需行使上述权利，请通过应用内的客服渠道联系我们。</text>
      </view>
    </view>
  </view>
</template>
