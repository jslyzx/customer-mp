<script setup lang="ts">
import { patientApi } from '@/api/patient'
definePage({
  name: 'education',
  layout: 'tabbar',
  style: { navigationBarTitleText: '患者教育' },
})

const router = useRouter()
const activeCategory = ref('全部')
const categories = ['全部', '疾病知识', '健康资讯', '专家讲座', '视频教育']

const { data, loading } = useRequest(patientApi.getEducationList)
const allList = computed(() => (data.value as any)?.list || [])

const filteredList = computed(() => {
  if (activeCategory.value === '全部') return allList.value
  return allList.value.filter((item: any) => item.category === activeCategory.value)
})

const typeColorMap: Record<string, string> = {
  '图文': 'bg-blue-50 text-blue-500',
  '回放': 'bg-orange-50 text-orange-500',
  '视频': 'bg-purple-50 text-purple-500',
}
</script>

<template>
  <view class="min-h-screen bg-gray-50">
    <!-- 分类标签 -->
    <view class="bg-white px-4 py-3 sticky top-0 z-10">
      <scroll-view scroll-x class="whitespace-nowrap">
        <view class="flex gap-2">
          <view
            v-for="cat in categories" :key="cat"
            class="inline-flex px-4 py-1.5 rounded-full text-3.5 font-medium flex-shrink-0 cursor-pointer"
            :class="activeCategory === cat ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'"
            @click="activeCategory = cat"
          >{{ cat }}</view>
        </view>
      </scroll-view>
    </view>

    <view class="px-4 py-3">
      <view v-if="loading" class="flex justify-center py-8">
        <wd-loading color="#007AFF" />
      </view>
      <view v-else>
        <view
          v-for="item in filteredList" :key="item.id"
          class="bg-white rounded-3 p-4 mb-3 shadow-sm flex items-center gap-3"
          @click="router.push({ name: 'education-detail', params: { id: item.id } })"
        >
          <view class="w-12 h-12 rounded-2 bg-blue-50 flex items-center justify-center text-6 flex-shrink-0">
            {{ item.icon }}
          </view>
          <view class="flex-1 min-w-0">
            <text class="block text-3.5 font-medium text-gray-800 mb-2 line-clamp-2">{{ item.title }}</text>
            <view class="flex items-center gap-2">
              <view class="px-2 py-0.5 rounded-full text-2.5 font-medium" :class="typeColorMap[item.type] || 'bg-gray-100 text-gray-500'">
                {{ item.type }}
              </view>
              <text v-if="item.duration" class="text-2.5 text-gray-400">{{ item.duration }}</text>
              <text class="text-2.5 text-gray-400">{{ item.readCount }} 阅读</text>
            </view>
          </view>
          <wd-icon name="arrow-right" size="14px" color="#ccc" />
        </view>
        <wd-empty v-if="filteredList.length === 0" description="暂无内容" />
      </view>
    </view>
  </view>
</template>
