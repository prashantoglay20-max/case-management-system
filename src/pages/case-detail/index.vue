<template>
  <view class="page">
    <view class="custom-nav">
      <view class="nav-content">
        <view class="nav-left" @click="goBack">
          <text class="back-icon">←</text>
          <text class="nav-title">案件详情</text>
        </view>
        <view class="nav-right">
          <view class="action-btn" @click="goToUpload">
            <text>📤 上传材料</text>
          </view>
        </view>
      </view>
    </view>

    <view class="content">
      <view class="case-header-card">
        <view class="case-top">
          <text class="case-no">{{ caseDetail.caseNo }}</text>
          <view class="tag" :class="getStatusTagClass(caseDetail.status)">
            {{ caseDetail.status }}
          </view>
          <view class="risk-tag" :class="'risk-' + caseDetail.riskLevel">
            {{ getRiskLabel(caseDetail.riskLevel) }}
          </view>
        </view>
        
        <text class="case-title">{{ caseDetail.title }}</text>
        
        <view class="case-info-grid">
          <view class="info-item">
            <text class="info-label">管辖法院</text>
            <text class="info-value">{{ caseDetail.court }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">承办律师</text>
            <text class="info-value">{{ caseDetail.lawyer }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">涉案金额</text>
            <text class="info-value text-primary">{{ formatAmount(caseDetail.amount) }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">案件类型</text>
            <text class="info-value">{{ caseDetail.type }}</text>
          </view>
        </view>

        <view class="parties-section">
          <text class="section-label">当事人</text>
          <view class="parties-list">
            <view class="party-item" v-for="(party, index) in caseDetail.parties" :key="index">
              <text class="party-name">{{ party }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">📝 案件概述</text>
        </view>
        <view class="section-content">
          <text class="summary-text">{{ caseDetail.summary }}</text>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">🤖 AI 智能分析</text>
          <view class="ai-badge">AI 生成</view>
        </view>
        <view class="ai-content">
          <view class="ai-header">
            <view class="ai-icon">🤖</view>
            <text class="ai-title">智能分析报告</text>
          </view>
          <view class="ai-body">
            <text class="ai-text">{{ caseDetail.aiSummary }}</text>
          </view>
          <view class="ai-footer">
            <text class="ai-tip">💡 AI 分析仅供参考，最终决策请结合专业判断</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">📁 案件材料</text>
          <view class="upload-link" @click="goToUpload">
            <text>+ 上传</text>
          </view>
        </view>
        <view class="materials-list">
          <view 
            class="material-item" 
            v-for="material in caseDetail.materials" 
            :key="material.id"
          >
            <view class="material-icon" :class="'icon-' + material.type.toLowerCase()">
              {{ getFileIcon(material.type) }}
            </view>
            <view class="material-info">
              <text class="material-name">{{ material.name }}</text>
              <view class="material-meta">
                <text class="meta-text">{{ material.size }}</text>
                <text class="meta-divider">·</text>
                <text class="meta-text">{{ material.uploadTime }}</text>
                <text class="meta-divider">·</text>
                <text class="meta-text">{{ material.uploadedBy }}</text>
              </view>
            </view>
            <view class="material-action">
              <text class="download-icon">⬇️</text>
            </view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">📊 案件进度</text>
        </view>
        <view class="timeline">
          <view 
            class="timeline-item" 
            v-for="(item, index) in caseDetail.timeline" 
            :key="index"
          >
            <view class="timeline-dot" :class="{ active: index === 0 }"></view>
            <view class="timeline-line" v-if="index < caseDetail.timeline.length - 1"></view>
            <view class="timeline-content">
              <text class="timeline-time">{{ item.time }}</text>
              <text class="timeline-event">{{ item.event }}</text>
              <text class="timeline-operator">{{ item.operator }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">⚠️ 风险事项</text>
        </view>
        <view class="risk-list">
          <view 
            class="risk-item" 
            v-for="risk in caseDetail.riskItems" 
            :key="risk.id"
          >
            <view class="risk-header">
              <view class="risk-level" :class="'level-' + risk.level">
                {{ getRiskLabel(risk.level) }}
              </view>
              <view class="risk-status" :class="'status-' + risk.status">
                {{ getStatusLabel(risk.status) }}
              </view>
            </view>
            <text class="risk-title">{{ risk.title }}</text>
            <text class="risk-description">{{ risk.description }}</text>
            <text class="risk-time">创建于 {{ risk.createTime }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { mockCaseDetail, type CaseDetail } from '@/data/mock'

const caseDetail = ref<CaseDetail>(mockCaseDetail)

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any).$page?.options || {}
  
  if (options.id) {
    caseDetail.value = mockCaseDetail
  }
})

const goBack = () => {
  uni.navigateBack()
}

const goToUpload = () => {
  uni.navigateTo({
    url: '/pages/material-upload/index'
  })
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

const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    'pending': '待处理',
    'processing': '处理中',
    'resolved': '已解决'
  }
  return labelMap[status] || '待处理'
}

const formatAmount = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + ' 万元'
  }
  return amount.toLocaleString() + ' 元'
}

const getFileIcon = (type: string) => {
  const iconMap: Record<string, string> = {
    'PDF': '📕',
    'Word': '📘',
    'Excel': '📗',
    'Image': '🖼️',
    'Other': '📄'
  }
  return iconMap[type] || '📄'
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f7fa;
  padding-top: 88rpx;
}

.custom-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
  z-index: 999;
}

.nav-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 30rpx;
  padding-top: calc(24rpx + env(safe-area-inset-top));
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.back-icon {
  font-size: 36rpx;
  color: #333333;
}

.nav-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1f2937;
}

.action-btn {
  padding: 12rpx 24rpx;
  background: #1890ff;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #ffffff;
}

.content {
  padding: 24rpx;
  padding-bottom: 40rpx;
}

.case-header-card {
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  border-radius: 20rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.case-top {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.case-no {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.tag {
  padding: 6rpx 16rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  font-weight: 500;
  
  &.tag-info {
    background: rgba(24, 144, 255, 0.3);
    color: #91d5ff;
  }
  
  &.tag-warning {
    background: rgba(250, 140, 22, 0.3);
    color: #ffd666;
  }
  
  &.tag-success {
    background: rgba(82, 196, 26, 0.3);
    color: #b7eb8f;
  }
}

.risk-tag {
  padding: 6rpx 16rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  font-weight: 500;
  
  &.risk-high {
    background: rgba(255, 77, 79, 0.3);
    color: #ffccc7;
  }
  
  &.risk-medium {
    background: rgba(250, 140, 22, 0.3);
    color: #ffd666;
  }
  
  &.risk-low {
    background: rgba(82, 196, 26, 0.3);
    color: #b7eb8f;
  }
}

.case-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 1.5;
  margin-bottom: 24rpx;
  display: block;
}

.case-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  margin-bottom: 24rpx;
}

.info-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12rpx;
  padding: 16rpx;
}

.info-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.6);
  display: block;
  margin-bottom: 8rpx;
}

.info-value {
  font-size: 28rpx;
  color: #ffffff;
  font-weight: 500;
  
  &.text-primary {
    color: #91d5ff;
  }
}

.parties-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12rpx;
  padding: 20rpx;
}

.section-label {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 12rpx;
  display: block;
}

.parties-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.party-item {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 8rpx;
  padding: 12rpx 16rpx;
}

.party-name {
  font-size: 26rpx;
  color: #ffffff;
}

.section-card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
}

.ai-badge {
  padding: 6rpx 16rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  font-size: 22rpx;
  color: #ffffff;
}

.upload-link {
  font-size: 26rpx;
  color: #1890ff;
}

.section-content {
  padding: 8rpx 0;
}

.summary-text {
  font-size: 28rpx;
  color: #4a5568;
  line-height: 1.8;
  white-space: pre-wrap;
}

.ai-content {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12rpx;
  padding: 24rpx;
}

.ai-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.ai-icon {
  font-size: 40rpx;
}

.ai-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1f2937;
}

.ai-body {
  padding: 16rpx;
  background: #ffffff;
  border-radius: 8rpx;
  margin-bottom: 16rpx;
}

.ai-text {
  font-size: 28rpx;
  color: #4a5568;
  line-height: 1.8;
  white-space: pre-wrap;
}

.ai-footer {
  padding-top: 12rpx;
  border-top: 2rpx dashed #e2e8f0;
}

.ai-tip {
  font-size: 24rpx;
  color: #94a3b8;
}

.materials-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.material-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  background: #f8fafc;
  border-radius: 12rpx;
}

.material-icon {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  border-radius: 12rpx;
  
  &.icon-pdf {
    background: #fff1f0;
  }
  
  &.icon-word {
    background: #e6f7ff;
  }
  
  &.icon-excel {
    background: #f6ffed;
  }
  
  &.icon-image {
    background: #fff7e6;
  }
  
  &.icon-other {
    background: #f0f0f0;
  }
}

.material-info {
  flex: 1;
}

.material-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #1f2937;
  display: block;
  margin-bottom: 8rpx;
}

.material-meta {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.meta-text {
  font-size: 24rpx;
  color: #94a3b8;
}

.meta-divider {
  color: #cbd5e1;
}

.material-action {
  padding: 12rpx;
}

.download-icon {
  font-size: 32rpx;
}

.timeline {
  padding-left: 16rpx;
}

.timeline-item {
  display: flex;
  gap: 16rpx;
  position: relative;
  padding-bottom: 32rpx;
  
  &:last-child {
    padding-bottom: 0;
  }
}

.timeline-dot {
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  background: #e2e8f0;
  flex-shrink: 0;
  z-index: 1;
  
  &.active {
    background: #1890ff;
    box-shadow: 0 0 12rpx rgba(24, 144, 255, 0.4);
  }
}

.timeline-line {
  position: absolute;
  left: 10rpx;
  top: 24rpx;
  width: 4rpx;
  bottom: 0;
  background: #e2e8f0;
}

.timeline-content {
  flex: 1;
  padding-bottom: 32rpx;
}

.timeline-time {
  font-size: 24rpx;
  color: #94a3b8;
  display: block;
  margin-bottom: 8rpx;
}

.timeline-event {
  font-size: 28rpx;
  font-weight: 500;
  color: #1f2937;
  display: block;
  margin-bottom: 4rpx;
}

.timeline-operator {
  font-size: 24rpx;
  color: #64748b;
}

.risk-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.risk-item {
  padding: 20rpx;
  background: #f8fafc;
  border-radius: 12rpx;
  border-left: 6rpx solid transparent;
  
  &:nth-child(1) {
    border-left-color: #ff4d4f;
  }
  
  &:nth-child(2) {
    border-left-color: #fa8c16;
  }
  
  &:nth-child(3) {
    border-left-color: #52c41a;
  }
}

.risk-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.risk-level {
  padding: 4rpx 12rpx;
  border-radius: 4rpx;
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

.risk-status {
  padding: 4rpx 12rpx;
  border-radius: 4rpx;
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
  font-size: 28rpx;
  font-weight: 500;
  color: #1f2937;
  display: block;
  margin-bottom: 8rpx;
}

.risk-description {
  font-size: 26rpx;
  color: #64748b;
  display: block;
  margin-bottom: 12rpx;
}

.risk-time {
  font-size: 24rpx;
  color: #94a3b8;
}
</style>
