<template>
  <view class="page">
    <view class="custom-nav">
      <view class="nav-content">
        <view class="nav-left" @click="goBack">
          <text class="back-icon">←</text>
          <text class="nav-title">材料上传</text>
        </view>
      </view>
    </view>

    <view class="content">
      <view class="card">
        <view class="card-header">
          <text class="card-title">📁 选择案件</text>
        </view>
        <view class="case-select">
          <view 
            class="case-option" 
            :class="{ active: selectedCase === caseItem.id }"
            v-for="caseItem in cases"
            :key="caseItem.id"
            @click="selectedCase = caseItem.id"
          >
            <text class="case-option-no">{{ caseItem.caseNo }}</text>
            <text class="case-option-title">{{ caseItem.title }}</text>
          </view>
        </view>
      </view>

      <view class="card">
        <view class="card-header">
          <text class="card-title">📤 上传材料</text>
          <text class="upload-tip">支持 PDF、Word、Excel、图片等格式</text>
        </view>
        
        <view class="upload-area" @click="selectFiles">
          <view class="upload-icon">📁</view>
          <text class="upload-text">点击选择文件</text>
          <text class="upload-hint">或拖拽文件到此处</text>
        </view>

        <view class="upload-list" v-if="uploadFiles.length > 0">
          <view 
            class="upload-item" 
            v-for="(file, index) in uploadFiles" 
            :key="index"
          >
            <view class="file-icon" :class="'icon-' + file.type.toLowerCase()">
              {{ getFileIcon(file.type) }}
            </view>
            <view class="file-info">
              <text class="file-name">{{ file.name }}</text>
              <view class="file-progress">
                <view 
                  class="progress-fill" 
                  :style="{ width: file.progress + '%' }"
                ></view>
              </view>
              <text class="file-status">{{ file.status }}</text>
            </view>
            <view class="file-action" @click="removeFile(index)">
              <text>✕</text>
            </view>
          </view>
        </view>

        <view class="upload-actions">
          <view class="btn btn-secondary" @click="selectFiles">
            <text>+ 添加更多</text>
          </view>
          <view class="btn btn-primary" @click="uploadFilesAction">
            <text>上传全部</text>
          </view>
        </view>
      </view>

      <view class="card">
        <view class="card-header">
          <text class="card-title">📋 已上传材料</text>
        </view>
        <view class="materials-list">
          <view 
            class="material-item" 
            v-for="material in existingMaterials" 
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
            <view class="material-actions">
              <view class="action-icon">⬇️</view>
              <view class="action-icon">🗑️</view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { mockCases, mockCaseDetail } from '@/data/mock'

interface UploadFile {
  name: string
  type: string
  size: string
  progress: number
  status: string
}

const selectedCase = ref('1')
const uploadFiles = ref<UploadFile[]>([])
const existingMaterials = ref(mockCaseDetail.materials)

const cases = mockCases.slice(0, 3)

const goBack = () => {
  uni.navigateBack()
}

const selectFiles = () => {
  uni.chooseFile({
    count: 10,
    success: (res) => {
      const newFiles: UploadFile[] = res.tempFiles.map(file => ({
        name: file.name,
        type: getFileType(file.name),
        size: formatSize(file.size),
        progress: 0,
        status: '等待上传'
      }))
      uploadFiles.value = [...uploadFiles.value, ...newFiles]
    }
  })
}

const getFileType = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toUpperCase() || 'Other'
  const types: Record<string, string> = {
    'PDF': 'PDF',
    'DOC': 'Word',
    'DOCX': 'Word',
    'XLS': 'Excel',
    'XLSX': 'Excel',
    'JPG': 'Image',
    'JPEG': 'Image',
    'PNG': 'Image',
    'GIF': 'Image'
  }
  return types[ext] || 'Other'
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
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

const removeFile = (index: number) => {
  uploadFiles.value.splice(index, 1)
}

const uploadFilesAction = () => {
  if (uploadFiles.value.length === 0) {
    uni.showToast({ title: '请先选择文件', icon: 'none' })
    return
  }
  
  uploadFiles.value.forEach((file, index) => {
    file.status = '上传中'
    let progress = 0
    const timer = setInterval(() => {
      progress += Math.random() * 20
      if (progress >= 100) {
        progress = 100
        file.progress = progress
        file.status = '上传成功'
        clearInterval(timer)
        
        const newMaterial = {
          id: Date.now().toString() + index,
          name: file.name,
          type: file.type,
          size: file.size,
          uploadTime: new Date().toISOString().split('T')[0],
          uploadedBy: '管理员'
        }
        existingMaterials.value.unshift(newMaterial)
        
        setTimeout(() => {
          uploadFiles.value.splice(uploadFiles.value.indexOf(file), 1)
        }, 500)
      } else {
        file.progress = progress
      }
    }, 300)
  })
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

.content {
  padding: 24rpx;
  padding-bottom: 40rpx;
}

.card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
}

.upload-tip {
  font-size: 24rpx;
  color: #94a3b8;
}

.case-select {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.case-option {
  padding: 20rpx;
  background: #f8fafc;
  border-radius: 12rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
  
  &.active {
    background: #e6f7ff;
    border-color: #1890ff;
  }
}

.case-option-no {
  font-size: 24rpx;
  color: #64748b;
  display: block;
  margin-bottom: 8rpx;
}

.case-option-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #1f2937;
}

.upload-area {
  border: 4rpx dashed #cbd5e1;
  border-radius: 16rpx;
  padding: 60rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:active {
    border-color: #1890ff;
    background: #f0f7ff;
  }
}

.upload-icon {
  font-size: 64rpx;
  opacity: 0.6;
}

.upload-text {
  font-size: 32rpx;
  font-weight: 500;
  color: #4a5568;
}

.upload-hint {
  font-size: 26rpx;
  color: #94a3b8;
}

.upload-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-top: 24rpx;
}

.upload-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  background: #f8fafc;
  border-radius: 12rpx;
}

.file-icon {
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

.file-info {
  flex: 1;
}

.file-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #1f2937;
  display: block;
  margin-bottom: 12rpx;
}

.file-progress {
  height: 8rpx;
  background: #e2e8f0;
  border-radius: 4rpx;
  overflow: hidden;
  margin-bottom: 8rpx;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1890ff 0%, #40a9ff 100%);
  border-radius: 4rpx;
  transition: width 0.3s ease;
}

.file-status {
  font-size: 24rpx;
  color: #52c41a;
}

.file-action {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 28rpx;
  
  &:active {
    color: #ff4d4f;
  }
}

.upload-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 24rpx;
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
  transition: all 0.3s ease;
  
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

.material-actions {
  display: flex;
  gap: 16rpx;
}

.action-icon {
  font-size: 32rpx;
  padding: 8rpx;
}
</style>
