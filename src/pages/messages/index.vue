<script setup lang="ts">
import { patientApi } from '@/api/patient'
definePage({
  name: 'messages',
  layout: 'tabbar',
  style: { navigationBarTitleText: '消息' },
})

const { data, loading } = useRequest(patientApi.getMessages)
const list = computed(() => (data.value as any)?.list || [])
const unreadCount = computed(() => list.value.filter((m: any) => m.unread).length)

const readIds = ref<number[]>([])
function markRead(id: number) {
  if (!readIds.value.includes(id)) readIds.value.push(id)
}
function isRead(msg: any) {
  return !msg.unread || readIds.value.includes(msg.id)
}
</script>

<template>
  <view class="min-h-screen bg-gray-50">
    <view class="bg-white px-4 py-4 border-b border-gray-100 flex items-center justify-between">
      <text class="text-5 font-bold text-gray-800">消息通知</text>
      <view v-if="unreadCount > 0" class="bg-red-500 px-2 py-0.5 rounded-full">
        <text class="text-2.5 text-white">{{ unreadCount }} 条未读</text>
      </view>
    </view>

    <view v-if="loading" class="flex justify-center py-8">
      <wd-loading color="#007AFF" />
    </view>
    <view v-else class="px-4 py-3">
      <view
        v-for="msg in list" :key="msg.id"
        class="bg-white rounded-3 p-4 mb-3 shadow-sm"
        @click="markRead(msg.id)"
      >
        <view class="flex items-start gap-3">
          <view class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
            <wd-icon name="bell" size="18px" color="#007AFF" />
          </view>
          <view class="flex-1">
            <view class="flex items-center justify-between mb-1">
              <text class="text-3.5 font-bold text-gray-800">{{ msg.title }}</text>
              <view class="flex items-center gap-2">
                <view v-if="!isRead(msg)" class="w-2 h-2 rounded-full bg-red-500" />
                <text class="text-3 text-gray-400">{{ msg.time }}</text>
              </view>
            </view>
            <text class="text-3.5 text-gray-600 leading-relaxed">{{ msg.content }}</text>
          </view>
        </view>
      </view>
      <wd-empty v-if="list.length === 0" description="暂无消息" />
    </view>
  </view>
</template>
