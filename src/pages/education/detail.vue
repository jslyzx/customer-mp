<script setup lang="ts">
import { patientApi } from '@/api/patient'
definePage({
  name: 'education-detail',
  style: { navigationBarTitleText: '文章详情' },
})

const patientStore = usePatientStore()
const toast = useGlobalToast()

const article = ref<any>(null)
const loading = ref(true)
const articleId = ref(0)

onLoad((options: any) => {
  const id = Number(options?.id)
  if (id && !isNaN(id)) {
    articleId.value = id
    patientApi.getEducationDetail(id).send().then((res: any) => {
      article.value = res
    }).catch(() => {
      toast.error('加载失败')
    }).finally(() => {
      loading.value = false
    })
  } else {
    loading.value = false
  }
})

const isFav = computed(() => patientStore.isFavorite(articleId.value))

function toggleFav() {
  patientStore.toggleFavorite(articleId.value)
  toast.success(isFav.value ? '已取消收藏' : '已收藏')
}
</script>

<template>
  <view class="min-h-screen bg-white">
    <view v-if="loading" class="flex justify-center py-16">
      <wd-loading color="#007AFF" />
    </view>
    <view v-else-if="article && article.id">
      <view class="px-5 pt-6 pb-4 border-b border-gray-100">
        <view class="flex items-center gap-2 mb-3">
          <view class="px-2 py-0.5 bg-blue-50 rounded-full">
            <text class="text-2.5 text-blue-500">{{ article.category }}</text>
          </view>
          <view class="px-2 py-0.5 bg-gray-100 rounded-full">
            <text class="text-2.5 text-gray-500">{{ article.type }}</text>
          </view>
        </view>
        <text class="block text-5 font-bold text-gray-800 mb-3 leading-relaxed">{{ article.title }}</text>
        <view class="flex items-center justify-between">
          <text class="text-3 text-gray-400">{{ article.date }} · {{ article.readCount }} 阅读</text>
          <view class="flex items-center gap-1" @click="toggleFav">
            <wd-icon :name="isFav ? 'star-filled' : 'star'" size="20px" :color="isFav ? '#FF9500' : '#999'" />
            <text class="text-3" :class="isFav ? 'text-orange-400' : 'text-gray-400'">{{ isFav ? '已收藏' : '收藏' }}</text>
          </view>
        </view>
      </view>
      <view class="px-5 py-5">
        <text class="text-4 text-gray-700 leading-loose">{{ article.content }}</text>
      </view>
    </view>
    <view v-else class="flex justify-center py-16">
      <wd-empty description="文章不存在" />
    </view>
  </view>
</template>
