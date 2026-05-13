<template>
  <view class="page">
    <view class="header">
      <view class="header-content">
        <view class="logo-section">
          <view class="logo">⚖️</view>
          <view class="title-wrapper">
            <text class="title">案件管理系统</text>
            <text class="subtitle">法务部专用</text>
          </view>
        </view>
        <view class="header-right">
          <view class="add-btn" @click="showAddModal = true">
            <text>+ 新增案件</text>
          </view>
          <view class="user-info">
            <text class="user-name">管理员</text>
            <view class="avatar">👤</view>
          </view>
        </view>
      </view>
    </view>

    <view class="content">
      <view class="search-bar">
        <view class="search-box">
          <text class="search-icon">🔍</text>
          <input 
            class="search-input" 
            placeholder="搜索案件编号、名称..."
            v-model="searchKeyword"
          />
        </view>
      </view>

      <view class="stats-row">
        <view class="stat-card">
          <text class="stat-value">{{ stats.total }}</text>
          <text class="stat-label">案件总数</text>
        </view>
        <view class="stat-card">
          <text class="stat-value text-primary">{{ stats.pending }}</text>
          <text class="stat-label">处理中</text>
        </view>
        <view class="stat-card">
          <text class="stat-value text-warning">{{ stats.risk }}</text>
          <text class="stat-label">高风险</text>
        </view>
        <view class="stat-card">
          <text class="stat-value text-success">{{ stats.completed }}</text>
          <text class="stat-label">已结案</text>
        </view>
      </view>

      <view class="filter-bar">
        <view 
          class="filter-item" 
          :class="{ active: currentFilter === 'all' }"
          @click="setFilter('all')"
        >
          <text>全部</text>
        </view>
        <view 
          class="filter-item" 
          :class="{ active: currentFilter === 'pending' }"
          @click="setFilter('pending')"
        >
          <text>处理中</text>
        </view>
        <view 
          class="filter-item" 
          :class="{ active: currentFilter === 'completed' }"
          @click="setFilter('completed')"
        >
          <text>已结案</text>
        </view>
        <view 
          class="filter-item" 
          :class="{ active: currentFilter === 'high-risk' }"
          @click="setFilter('high-risk')"
        >
          <text>高风险</text>
        </view>
      </view>

      <view class="case-list">
        <view 
          class="case-card" 
          v-for="item in filteredCases" 
          :key="item.id"
        >
          <view class="case-header">
            <view class="case-info">
              <text class="case-no">{{ item.caseNo }}</text>
              <view class="tags">
                <view class="tag" :class="getTypeTagClass(item.type)">
                  {{ item.type }}
                </view>
                <view class="tag" :class="getStatusTagClass(item.status)">
                  {{ item.status }}
                </view>
                <view 
                  class="risk-indicator" 
                  :class="'risk-' + item.riskLevel"
                >
                  {{ getRiskLabel(item.riskLevel) }}
                </view>
              </view>
            </view>
            <view class="card-actions">
              <view class="delete-btn" @click.stop="deleteCase(item.id)">
                <text>🗑️</text>
              </view>
              <view class="risk-dot" :class="'risk-' + item.riskLevel"></view>
            </view>
          </view>
          
          <text class="case-title">{{ item.title }}</text>
          
          <view class="case-meta">
            <view class="meta-item">
              <text class="meta-icon">🏛️</text>
              <text class="meta-text">{{ item.court }}</text>
            </view>
            <view class="meta-item">
              <text class="meta-icon">👤</text>
              <text class="meta-text">{{ item.lawyer }}</text>
            </view>
            <view class="meta-item">
              <text class="meta-icon">💰</text>
              <text class="meta-text">{{ formatAmount(item.amount) }}</text>
            </view>
          </view>

          <view class="progress-section">
            <view class="progress-bar">
              <view 
                class="progress-fill" 
                :style="{ width: item.progress + '%' }"
                :class="getProgressClass(item.progress)"
              ></view>
            </view>
            <text class="progress-text">进度 {{ item.progress }}%</text>
          </view>

          <view class="case-footer">
            <text class="update-time">更新于 {{ item.updateTime }}</text>
            <view class="action-btn" @click="goToDetail(item.id)">
              <text>查看详情 →</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="modal-overlay" v-if="showAddModal" @click="showAddModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">新增案件</text>
          <view class="modal-close" @click="showAddModal = false">✕</view>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">案件编号</text>
            <input 
              class="form-input" 
              placeholder="请输入案件编号"
              v-model="newCase.caseNo"
            />
          </view>
          <view class="form-item">
            <text class="form-label">案件名称</text>
            <input 
              class="form-input" 
              placeholder="请输入案件名称"
              v-model="newCase.title"
            />
          </view>
          <view class="form-item">
            <text class="form-label">案件大类</text>
            <view class="form-select">
              <view 
                class="select-item" 
                v-for="category in caseCategories" 
                :key="category.value"
                :class="{ active: newCase.category === category.value }"
                @click="selectCategory(category.value)"
              >
                {{ category.label }}
              </view>
            </view>
          </view>
          <view class="form-item">
            <text class="form-label">案件小类</text>
            <view class="form-select">
              <view 
                class="select-item" 
                v-for="subtype in currentSubtypes" 
                :key="subtype"
                :class="{ active: newCase.type === subtype }"
                @click="newCase.type = subtype"
              >
                {{ subtype }}
              </view>
            </view>
          </view>
          <view class="form-item">
            <text class="form-label">管辖法院</text>
            <input 
              class="form-input" 
              placeholder="请输入管辖法院"
              v-model="newCase.court"
            />
          </view>
          <view class="form-item">
            <text class="form-label">承办律师</text>
            <input 
              class="form-input" 
              placeholder="请输入承办律师"
              v-model="newCase.lawyer"
            />
          </view>
          <view class="form-item">
            <text class="form-label">涉案金额（元）</text>
            <input 
              class="form-input" 
              type="number"
              placeholder="请输入涉案金额"
              v-model="newCase.amount"
            />
          </view>
          <view class="form-item">
            <text class="form-label">风险等级</text>
            <view class="form-select">
              <view 
                class="select-item" 
                v-for="level in riskLevels" 
                :key="level.value"
                :class="{ active: newCase.riskLevel === level.value, ['risk-' + level.value]: true }"
                @click="newCase.riskLevel = level.value"
              >
                {{ level.label }}
              </view>
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <view class="btn btn-secondary" @click="showAddModal = false">
            <text>取消</text>
          </view>
          <view class="btn btn-primary" @click="addCase">
            <text>确定添加</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { mockCases, type CaseInfo } from '@/data/mock'

const searchKeyword = ref('')
const currentFilter = ref('all')
const showAddModal = ref(false)

const caseList = ref<CaseInfo[]>([...mockCases])

const caseCategories = [
  { value: 'civil', label: '民事' },
  { value: 'criminal', label: '刑事' },
  { value: 'administrative', label: '行政' }
]

const caseTypeMap: Record<string, string[]> = {
  civil: ['合同纠纷', '侵权责任', '知识产权', '婚姻家庭', '继承纠纷', '劳动争议', '建设工程', '房地产'],
  criminal: ['盗窃', '诈骗', '故意伤害', '职务侵占', '贪污贿赂', '走私', '毒品犯罪', '危害公共安全'],
  administrative: ['行政处罚', '行政许可', '行政复议', '行政赔偿', '政府信息公开', '行政强制', '行政征收', '行政不作为']
}

const riskLevels = [
  { value: 'high', label: '高风险' },
  { value: 'medium', label: '中风险' },
  { value: 'low', label: '低风险' }
]

const newCase = reactive({
  caseNo: '',
  title: '',
  category: 'civil',
  type: '合同纠纷',
  court: '',
  lawyer: '',
  amount: '',
  riskLevel: 'medium' as 'high' | 'medium' | 'low'
})

const currentSubtypes = computed(() => {
  return caseTypeMap[newCase.category] || []
})

const selectCategory = (category: string) => {
  newCase.category = category
  newCase.type = caseTypeMap[category][0] || ''
}

const stats = computed(() => ({
  total: caseList.value.length,
  pending: caseList.value.filter(c => c.status !== '已结案').length,
  risk: caseList.value.filter(c => c.riskLevel === 'high').length,
  completed: caseList.value.filter(c => c.status === '已结案').length
}))

const filteredCases = computed(() => {
  let result = [...caseList.value]
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(c => 
      c.caseNo.toLowerCase().includes(keyword) ||
      c.title.toLowerCase().includes(keyword)
    )
  }
  
  switch (currentFilter.value) {
    case 'pending':
      result = result.filter(c => c.status !== '已结案')
      break
    case 'completed':
      result = result.filter(c => c.status === '已结案')
      break
    case 'high-risk':
      result = result.filter(c => c.riskLevel === 'high')
      break
  }
  
  return result
})

const setFilter = (filter: string) => {
  currentFilter.value = filter
}

const goToDetail = (id: string) => {
  uni.navigateTo({
    url: `/pages/case-detail/index?id=${id}`
  })
}

const deleteCase = (id: string) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个案件吗？',
    success: (res) => {
      if (res.confirm) {
        const index = caseList.value.findIndex(c => c.id === id)
        if (index > -1) {
          caseList.value.splice(index, 1)
          uni.showToast({ title: '删除成功', icon: 'success' })
        }
      }
    }
  })
}

const addCase = () => {
  if (!newCase.caseNo || !newCase.title || !newCase.court || !newCase.lawyer) {
    uni.showToast({ title: '请填写必填项', icon: 'none' })
    return
  }

  const now = new Date()
  const newItem: CaseInfo = {
    id: Date.now().toString(),
    caseNo: newCase.caseNo,
    title: newCase.title,
    type: newCase.type,
    status: '已立案',
    court: newCase.court,
    parties: [newCase.court],
    lawyer: newCase.lawyer,
    amount: parseInt(newCase.amount) || 0,
    createTime: now.toISOString().split('T')[0],
    updateTime: now.toISOString().split('T')[0],
    progress: 10,
    riskLevel: newCase.riskLevel
  }

  caseList.value.unshift(newItem)
  showAddModal.value = false
  
  newCase.caseNo = ''
  newCase.title = ''
  newCase.category = 'civil'
  newCase.type = '合同纠纷'
  newCase.court = ''
  newCase.lawyer = ''
  newCase.amount = ''
  newCase.riskLevel = 'medium'
  
  uni.showToast({ title: '添加成功', icon: 'success' })
}

const getTypeTagClass = (type: string) => {
  const civilCases = ['合同纠纷', '婚姻家庭', '继承纠纷', '劳动争议', '建设工程', '房地产']
  const criminalCases = ['盗窃', '诈骗', '故意伤害', '职务侵占', '贪污贿赂', '走私', '毒品犯罪', '危害公共安全']
  const adminCases = ['行政处罚', '行政许可', '行政复议', '行政赔偿', '政府信息公开', '行政强制', '行政征收', '行政不作为']
  
  if (civilCases.includes(type)) return 'tag-info'
  if (criminalCases.includes(type)) return 'tag-danger'
  if (adminCases.includes(type)) return 'tag-warning'
  if (type === '知识产权' || type === '侵权责任') return 'tag-warning'
  return 'tag-info'
}

const getStatusTagClass = (status: string) => {
  const statusMap: Record<string, string> = {
    '已立案': 'tag-info',
    '审理中': 'tag-warning',
    '调解中': 'tag-info',
    '已结案': 'tag-success'
  }
  return statusMap[status] || 'tag-info'
}

const getRiskLabel = (level: string) => {
  const labelMap: Record<string, string> = {
    'high': '高风险',
    'medium': '中风险',
    'low': '低风险'
  }
  return labelMap[level] || '低风险'
}

const formatAmount = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + ' 万元'
  }
  return amount.toLocaleString() + ' 元'
}

const getProgressClass = (progress: number) => {
  if (progress >= 80) return 'progress-high'
  if (progress >= 50) return 'progress-medium'
  return 'progress-low'
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f7fa;
}

.header {
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  padding: 60rpx 30rpx 30rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.logo {
  font-size: 56rpx;
}

.title-wrapper {
  display: flex;
  flex-direction: column;
}

.title {
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
}

.subtitle {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 4rpx;
}

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16rpx;
}

.add-btn {
  padding: 14rpx 28rpx;
  background: #52c41a;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #ffffff;
  font-weight: 500;
}

.search-bar {
  padding: 20rpx 0;
}

.search-box {
  display: flex;
  align-items: center;
  background: #ffffff;
  border-radius: 40rpx;
  padding: 16rpx 24rpx;
  gap: 12rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.search-icon {
  font-size: 28rpx;
}

.search-input {
  background: transparent;
  border: none;
  color: #333333;
  font-size: 28rpx;
  flex: 1;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.user-name {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.avatar {
  width: 56rpx;
  height: 56rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.content {
  padding: 30rpx;
  padding-bottom: 120rpx;
}

.stats-row {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.stat-card {
  flex: 1;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.stat-value {
  font-size: 44rpx;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 24rpx;
  color: #999999;
  margin-top: 8rpx;
}

.filter-bar {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.filter-item {
  padding: 16rpx 32rpx;
  background: #ffffff;
  border-radius: 32rpx;
  font-size: 28rpx;
  color: #666666;
  transition: all 0.3s ease;
  
  &.active {
    background: #1890ff;
    color: #ffffff;
  }
}

.case-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.case-card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 28rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.case-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16rpx;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.delete-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  
  &:active {
    opacity: 0.6;
  }
}

.case-no {
  font-size: 26rpx;
  color: #666666;
  margin-bottom: 12rpx;
  display: block;
}

.tags {
  display: flex;
  gap: 12rpx;
  flex-wrap: wrap;
}

.tag {
  padding: 6rpx 16rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  font-weight: 500;
  
  &.tag-info {
    background: #e6f7ff;
    color: #1890ff;
  }
  
  &.tag-warning {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  &.tag-danger {
    background: #fff1f0;
    color: #ff4d4f;
  }
  
  &.tag-success {
    background: #f6ffed;
    color: #52c41a;
  }
}

.risk-indicator {
  padding: 6rpx 16rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  font-weight: 500;
  
  &.risk-high {
    background: #fff1f0;
    color: #ff4d4f;
  }
  
  &.risk-medium {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  &.risk-low {
    background: #f6ffed;
    color: #52c41a;
  }
}

.risk-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  
  &.risk-high {
    background: #ff4d4f;
    box-shadow: 0 0 12rpx rgba(255, 77, 79, 0.4);
  }
  
  &.risk-medium {
    background: #fa8c16;
    box-shadow: 0 0 12rpx rgba(250, 140, 22, 0.4);
  }
  
  &.risk-low {
    background: #52c41a;
    box-shadow: 0 0 12rpx rgba(82, 196, 26, 0.4);
  }
}

.case-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.5;
  margin-bottom: 20rpx;
  display: block;
}

.case-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
  margin-bottom: 20rpx;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.meta-icon {
  font-size: 26rpx;
}

.meta-text {
  font-size: 26rpx;
  color: #666666;
}

.progress-section {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.progress-bar {
  flex: 1;
  height: 12rpx;
  background: #f0f0f0;
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 6rpx;
  transition: width 0.3s ease;
  
  &.progress-high {
    background: linear-gradient(90deg, #52c41a 0%, #73d13d 100%);
  }
  
  &.progress-medium {
    background: linear-gradient(90deg, #1890ff 0%, #40a9ff 100%);
  }
  
  &.progress-low {
    background: linear-gradient(90deg, #fa8c16 0%, #ffa940 100%);
  }
}

.progress-text {
  font-size: 24rpx;
  color: #999999;
  min-width: 100rpx;
  text-align: right;
}

.case-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 2rpx solid #f5f5f5;
}

.update-time {
  font-size: 24rpx;
  color: #999999;
}

.action-btn {
  font-size: 26rpx;
  color: #1890ff;
  font-weight: 500;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 40rpx;
}

.modal-content {
  background: #ffffff;
  border-radius: 20rpx;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 2rpx solid #f0f0f0;
}

.modal-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1f2937;
}

.modal-close {
  font-size: 32rpx;
  color: #999999;
  padding: 8rpx;
}

.modal-body {
  padding: 30rpx;
}

.form-item {
  margin-bottom: 30rpx;
}

.form-label {
  font-size: 28rpx;
  color: #4a5568;
  font-weight: 500;
  margin-bottom: 12rpx;
  display: block;
}

.form-input {
  width: 100%;
  padding: 20rpx;
  background: #f8fafc;
  border-radius: 12rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.form-select {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}

.select-item {
  padding: 16rpx 32rpx;
  background: #f8fafc;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #666666;
  
  &.active {
    background: #1890ff;
    color: #ffffff;
  }
  
  &.risk-high.active {
    background: #ff4d4f;
  }
  
  &.risk-medium.active {
    background: #fa8c16;
  }
  
  &.risk-low.active {
    background: #52c41a;
  }
}

.modal-footer {
  display: flex;
  gap: 20rpx;
  padding: 30rpx;
  border-top: 2rpx solid #f0f0f0;
}

.btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx;
  border-radius: 12rpx;
  font-size: 30rpx;
  font-weight: 500;
  
  &-primary {
    background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
    color: #ffffff;
  }
  
  &-secondary {
    background: #f5f7fa;
    color: #666666;
    border: 2rpx solid #e8e8e8;
  }
}
</style>
