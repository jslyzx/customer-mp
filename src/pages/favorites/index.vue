<script setup lang="ts">
import { patientApi } from '@/api/patient'
definePage({
  name: 'favorites',
  style: { navigationBarTitleText: '我的收藏' },
})

const router = useRouter()
const patientStore = usePatientStore()
const toast = useGlobalToast()

const { data, loading } = useRequest(patientApi.getEducationList)
const allList = computed(() => (data.value as any)?.list || [])
const favList = computed(() =>
  allList.value.filter((item: any) => patientStore.isFavorite(item.id)),
)

function removeFav(id: number) {
  patientStore.toggleFavorite(id)
  toast.success('已取消收藏')
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 px-4 py-3">
    <view v-if="loading" class="flex justify-center py-8">
      <wd-loading color="#007AFF" />
    </view>
    <view v-else>
      <view
        v-for="item in favList" :key="item.id"
        class="bg-white rounded-3 p-4 mb-3 shadow-sm flex items-center gap-3"
      >
        <view
          class="w-12 h-12 rounded-2 bg-blue-50 flex items-center justify-center text-6 flex-shrink-0"
          @click="router.push({ name: 'education-detail', query: { id: item.id } })"
        >{{ item.icon }}</view>
        <view class="flex-1 min-w-0" @click="router.push({ name: 'education-detail', query: { id: item.id } })">
          <text class="block text-3.5 font-medium text-gray-800 mb-1 truncate">{{ item.title }}</text>
          <text class="text-3 text-gray-400">{{ item.category }} · {{ item.type }}</text>
        </view>
        <view @click="removeFav(item.id)">
          <wd-icon name="star-filled" size="20px" color="#FF9500" />
        </view>
      </view>
      <wd-empty v-if="favList.length === 0" description="暂无收藏内容" />
    </view>
  </view>
</template>
