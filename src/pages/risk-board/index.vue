<template>
  <view class="page">
    <view class="header">
      <view class="header-content">
        <view class="logo-section">
          <view class="logo">⚠️</view>
          <view class="title-wrapper">
            <text class="title">风险看板</text>
            <text class="subtitle">案件风险实时监控</text>
          </view>
        </view>
      </view>
    </view>

    <view class="content">
      <view class="stats-grid">
        <view class="stat-card stat-total">
          <view class="stat-icon">📊</view>
          <view class="stat-info">
            <text class="stat-value">{{ stats.total }}</text>
            <text class="stat-label">风险总数</text>
          </view>
        </view>
        <view class="stat-card stat-high">
          <view class="stat-icon">🔴</view>
          <view class="stat-info">
            <text class="stat-value">{{ stats.high }}</text>
            <text class="stat-label">高风险</text>
          </view>
        </view>
        <view class="stat-card stat-medium">
          <view class="stat-icon">🟡</view>
          <view class="stat-info">
            <text class="stat-value">{{ stats.medium }}</text>
            <text class="stat-label">中风险</text>
          </view>
        </view>
        <view class="stat-card stat-low">
          <view class="stat-icon">🟢</view>
          <view class="stat-info">
            <text class="stat-value">{{ stats.low }}</text>
            <text class="stat-label">低风险</text>
          </view>
        </view>
      </view>

      <view class="chart-section">
        <view class="chart-card">
          <view class="chart-header">
            <text class="chart-title">风险等级分布</text>
          </view>
          <view class="pie-chart">
            <view class="pie-container">
              <view class="pie">
                <view class="pie-high" :style="{ '--percent': highPercent + '%' }"></view>
                <view class="pie-medium" :style="{ '--percent': mediumPercent + '%', '--start': highPercent + '%' }"></view>
                <view class="pie-center">
                  <text class="pie-total">{{ stats.total }}</text>
                  <text class="pie-label">风险总数</text>
                </view>
              </view>
            </view>
            <view class="pie-legend">
              <view class="legend-item">
                <view class="legend-dot high"></view>
                <text class="legend-text">高风险 {{ highPercent.toFixed(1) }}%</text>
              </view>
              <view class="legend-item">
                <view class="legend-dot medium"></view>
                <text class="legend-text">中风险 {{ mediumPercent.toFixed(1) }}%</text>
              </view>
              <view class="legend-item">
                <view class="legend-dot low"></view>
                <text class="legend-text">低风险 {{ lowPercent.toFixed(1) }}%</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="status-section">
        <view class="status-header">
          <text class="section-title">📋 处理状态</text>
        </view>
        <view class="status-cards">
          <view class="status-card pending">
            <view class="status-icon">⏳</view>
            <view class="status-info">
              <text class="status-value">{{ stats.pending }}</text>
              <text class="status-label">待处理</text>
            </view>
          </view>
          <view class="status-card processing">
            <view class="status-icon">🔄</view>
            <view class="status-info">
              <text class="status-value">{{ stats.processing }}</text>
              <text class="status-label">处理中</text>
            </view>
          </view>
          <view class="status-card resolved">
            <view class="status-icon">✅</view>
            <view class="status-info">
              <text class="status-value">{{ stats.resolved }}</text>
              <text class="status-label">已解决</text>
            </view>
          </view>
        </view>
      </view>

      <view class="risk-section">
        <view class="risk-header">
          <text class="section-title">⚠️ 风险列表</text>
          <view class="filter-tabs">
            <view 
              class="filter-tab" 
              :class="{ active: currentFilter === 'all' }"
              @click="currentFilter = 'all'"
            >全部</view>
            <view 
              class="filter-tab" 
              :class="{ active: currentFilter === 'high' }"
              @click="currentFilter = 'high'"
            >高风险</view>
            <view 
              class="filter-tab" 
              :class="{ active: currentFilter === 'medium' }"
              @click="currentFilter = 'medium'"
            >中风险</view>
            <view 
              class="filter-tab" 
              :class="{ active: currentFilter === 'low' }"
              @click="currentFilter = 'low'"
            >低风险</view>
          </view>
        </view>

        <view class="risk-list">
          <view 
            class="risk-card" 
            v-for="risk in filteredRisks" 
            :key="risk.id"
          >
            <view class="risk-header-row">
              <view class="risk-level-badge" :class="'level-' + risk.level">
                {{ getRiskLabel(risk.level) }}
              </view>
              <view class="risk-status-badge" :class="'status-' + risk.status">
                {{ getStatusLabel(risk.status) }}
              </view>
            </view>
            <text class="risk-title">{{ risk.title }}</text>
            <text class="risk-description">{{ risk.description }}</text>
            <view class="risk-footer">
              <text class="risk-time">创建于 {{ risk.createTime }}</text>
              <view class="risk-action">
                <text>查看详情 →</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { mockRiskStats, mockRiskList, type RiskStats, type RiskItem } from '@/data/mock'

const stats = ref<RiskStats>(mockRiskStats)
const riskList = ref<RiskItem[]>(mockRiskList)
const currentFilter = ref('all')

const highPercent = computed(() => (stats.value.high / stats.value.total) * 100)
const mediumPercent = computed(() => (stats.value.medium / stats.value.total) * 100)
const lowPercent = computed(() => (stats.value.low / stats.value.total) * 100)

const filteredRisks = computed(() => {
  if (currentFilter.value === 'all') return riskList.value
  return riskList.value.filter(r => r.level === currentFilter.value)
})

const getRiskLabel = (level: string) => {
  const labelMap: Record<string, string> = {
    'high': '高风险',
    'medium': '中风险',
    'low': '低风险'
  }
  return labelMap[level] || '低风险'
}

const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    'pending': '待处理',
    'processing': '处理中',
    'resolved': '已解决'
  }
  return labelMap[status] || '待处理'
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f7fa;
}

.header {
  background: linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%);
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

.content {
  padding: 30rpx;
  padding-bottom: 120rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.stat-card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  
  &.stat-total {
    border-left: 6rpx solid #1890ff;
  }
  
  &.stat-high {
    border-left: 6rpx solid #ff4d4f;
  }
  
  &.stat-medium {
    border-left: 6rpx solid #fa8c16;
  }
  
  &.stat-low {
    border-left: 6rpx solid #52c41a;
  }
}

.stat-icon {
  font-size: 48rpx;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 44rpx;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 24rpx;
  color: #999999;
}

.chart-section {
  margin-bottom: 30rpx;
}

.chart-card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 28rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.chart-header {
  margin-bottom: 24rpx;
}

.chart-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
}

.pie-chart {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 20rpx 0;
}

.pie-container {
  width: 240rpx;
  height: 240rpx;
}

.pie {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  position: relative;
  background: conic-gradient(
    #ff4d4f var(--percent, 30%),
    #fa8c16 calc(var(--percent, 30%) + var(--percent, 50%)),
    #52c41a calc(var(--percent, 30%) + var(--percent, 50%) + var(--percent, 20%))
  );
}

.pie-high {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: conic-gradient(#ff4d4f 0deg, #ff4d4f calc(var(--percent) * 3.6deg), transparent calc(var(--percent) * 3.6deg));
}

.pie-medium {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: conic-gradient(transparent 0deg, transparent calc(var(--start) * 3.6deg), #fa8c16 calc(var(--start) * 3.6deg), #fa8c16 calc((var(--start) + var(--percent)) * 3.6deg), transparent calc((var(--start) + var(--percent)) * 3.6deg));
}

.pie-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 140rpx;
  height: 140rpx;
  background: #ffffff;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.pie-total {
  font-size: 40rpx;
  font-weight: 700;
  color: #1f2937;
}

.pie-label {
  font-size: 22rpx;
  color: #94a3b8;
}

.pie-legend {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.legend-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 6rpx;
  
  &.high {
    background: #ff4d4f;
  }
  
  &.medium {
    background: #fa8c16;
  }
  
  &.low {
    background: #52c41a;
  }
}

.legend-text {
  font-size: 26rpx;
  color: #4a5568;
}

.status-section {
  margin-bottom: 30rpx;
}

.status-header {
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
}

.status-cards {
  display: flex;
  gap: 16rpx;
}

.status-card {
  flex: 1;
  background: #ffffff;
  border-radius: 12rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  
  &.pending {
    background: #fff1f0;
    
    .status-value {
      color: #ff4d4f;
    }
  }
  
  &.processing {
    background: #fff7e6;
    
    .status-value {
      color: #fa8c16;
    }
  }
  
  &.resolved {
    background: #f6ffed;
    
    .status-value {
      color: #52c41a;
    }
  }
}

.status-icon {
  font-size: 40rpx;
}

.status-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.status-value {
  font-size: 36rpx;
  font-weight: 700;
}

.status-label {
  font-size: 24rpx;
  color: #64748b;
}

.risk-section {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 28rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.risk-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.filter-tabs {
  display: flex;
  gap: 12rpx;
}

.filter-tab {
  padding: 10rpx 20rpx;
  background: #f5f7fa;
  border-radius: 20rpx;
  font-size: 24rpx;
  color: #666666;
  transition: all 0.3s ease;
  
  &.active {
    background: #7c3aed;
    color: #ffffff;
  }
}

.risk-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.risk-card {
  padding: 24rpx;
  background: #f8fafc;
  border-radius: 12rpx;
  border-left: 6rpx solid transparent;
  
  &:nth-child(1) {
    border-left-color: #ff4d4f;
  }
  
  &:nth-child(2) {
    border-left-color: #ff4d4f;
  }
  
  &:nth-child(3) {
    border-left-color: #fa8c16;
  }
  
  &:nth-child(4) {
    border-left-color: #fa8c16;
  }
  
  &:nth-child(5) {
    border-left-color: #52c41a;
  }
  
  &:nth-child(6) {
    border-left-color: #fa8c16;
  }
}

.risk-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.risk-level-badge {
  padding: 6rpx 16rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  font-weight: 500;
  
  &.level-high {
    background: #fff1f0;
    color: #ff4d4f;
  }
  
  &.level-medium {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  &.level-low {
    background: #f6ffed;
    color: #52c41a;
  }
}

.risk-status-badge {
  padding: 6rpx 16rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  
  &.status-pending {
    background: #fff1f0;
    color: #ff4d4f;
  }
  
  &.status-processing {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  &.status-resolved {
    background: #f6ffed;
    color: #52c41a;
  }
}

.risk-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2937;
  display: block;
  margin-bottom: 12rpx;
}

.risk-description {
  font-size: 26rpx;
  color: #64748b;
  display: block;
  margin-bottom: 16rpx;
}

.risk-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.risk-time {
  font-size: 24rpx;
  color: #94a3b8;
}

.risk-action {
  font-size: 26rpx;
  color: #7c3aed;
  font-weight: 500;
}
</style>
