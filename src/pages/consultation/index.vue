<script setup lang="ts">
definePage({
  name: 'consultation',
  layout: 'tabbar',
  style: { navigationBarTitleText: 'AI 智能顾问' },
})

interface Message {
  id: number
  role: 'user' | 'ai' | 'system'
  content: string
  time: string
}

const messages = ref<Message[]>([
  { id: 1, role: 'ai', content: '您好！我是您的智能项目助手。您可以问我关于入组流程、资料上传或药物使用的任何问题。需人工帮助请发送"转人工"。', time: '' },
])

const inputText = ref('')
const scrollId = ref('msg-1')
const isHumanMode = ref(false)

function sendMessage() {
  if (!inputText.value.trim()) return
  const now = new Date()
  const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`
  const userMsg = inputText.value
  const uid = Date.now()
  
  messages.value.push({ id: uid, role: 'user', content: userMsg, time })
  inputText.value = ''
  scrollId.value = 'msg-' + uid

  if (userMsg.includes('转人工')) {
    setTimeout(() => {
      isHumanMode.value = true
      const aid = Date.now() + 1
      messages.value.push({ 
        id: aid, 
        role: 'system', 
        content: '已为您切换至专员留言模式。专员由于正在处理其他咨询，可能无法立即回复。请详细留下您的问题，专员上线后会第一时间处理。', 
        time 
      })
      scrollId.value = 'msg-' + aid
    }, 1000)
    return
  }

  if (!isHumanMode.value) {
    setTimeout(() => {
      const replies = [
        '好的，我已收到您的问题，正在为您查询相关信息。',
        '根据您的情况，建议您按时服药，保持良好的作息习惯。',
        '如果症状持续或加重，请及时联系您的主治医生。',
        '您可以在"上传资料"页面提交相关文件，如需帮助请告知。',
      ]
      const reply = replies[Math.floor(Math.random() * replies.length)]
      const aid = Date.now() + 1
      messages.value.push({ id: aid, role: 'ai', content: reply, time })
      scrollId.value = 'msg-' + aid
    }, 1200)
  } else {
    // 留言模式下的自动回复
    setTimeout(() => {
      const aid = Date.now() + 1
      messages.value.push({ 
        id: aid, 
        role: 'ai', 
        content: '您的留言已送达专员。如有紧急情况，请拨打随访中心热线 400-XXX-XXXX。', 
        time 
      })
      scrollId.value = 'msg-' + aid
    }, 2000)
  }
}
</script>

<template>
  <view class="flex flex-col bg-[#f0f4ff]" style="height: 100vh;">
    <!-- 副标题 -->
    <view class="flex flex-col items-center py-4 bg-white/50 backdrop-blur-md border-b border-blue-100">
      <view class="flex items-center gap-2">
        <view class="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <text class="text-3.8 font-bold text-gray-800">{{ isHumanMode ? '专员在线留言' : 'AI 智能助手在线' }}</text>
      </view>
      <text class="text-2.8 text-gray-400 mt-1">由君实生物 AI 提供技术支持</text>
    </view>

    <!-- 消息列表 -->
    <scroll-view
      scroll-y
      class="flex-1 px-4"
      style="padding-bottom: calc(var(--wot-tabbar-height, 50px) + 90px);"
      :scroll-into-view="scrollId"
      scroll-with-animation
    >
      <view class="py-4">
        <view v-for="msg in messages" :key="msg.id" :id="'msg-' + msg.id" class="mb-6">
          <!-- 系统消息 -->
          <view v-if="msg.role === 'system'" class="flex justify-center mb-2">
            <view class="bg-gray-200/50 rounded-full px-4 py-1">
              <text class="text-2.8 text-gray-500">{{ msg.content }}</text>
            </view>
          </view>
          
          <!-- AI 消息 -->
          <view v-else-if="msg.role === 'ai'" class="flex items-start gap-2.5">
            <view class="w-9 h-9 rounded-full bg-white flex items-center justify-center text-5 shadow-sm">🤖</view>
            <view class="flex flex-col gap-1.5" style="max-width: 75%;">
              <view class="bg-white rounded-4 rounded-tl-1 px-4 py-3 shadow-sm border border-blue-50">
                <text class="text-3.5 text-gray-800 leading-relaxed">{{ msg.content }}</text>
              </view>
              <text v-if="msg.time" class="text-2.5 text-gray-400 ml-1">{{ msg.time }}</text>
            </view>
          </view>

          <!-- 用户消息 -->
          <view v-else class="flex justify-end items-start gap-2.5">
            <view class="flex flex-col items-end gap-1.5" style="max-width: 75%;">
              <view class="bg-[#007AFF] rounded-4 rounded-tr-1 px-4 py-3 shadow-md shadow-blue-100">
                <text class="text-3.5 text-white leading-relaxed">{{ msg.content }}</text>
              </view>
              <text v-if="msg.time" class="text-2.5 text-gray-400 mr-1">{{ msg.time }}</text>
            </view>
            <view class="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-4 shadow-sm">👤</view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 固定输入框 -->
    <view class="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md px-4 py-4 flex items-center gap-3 border-t border-gray-100" style="bottom: calc(var(--wot-tabbar-height, 50px) + env(safe-area-inset-bottom));">
      <view class="flex-1 bg-gray-50 rounded-full px-4 py-1 border border-gray-100">
        <wd-input
          v-model="inputText"
          placeholder="输入您想咨询的问题..."
          :border="false"
          @confirm="sendMessage"
        />
      </view>
      <wd-button type="primary" size="small" @click="sendMessage" custom-class="rounded-full!">发送</wd-button>
    </view>
  </view>
</template>
