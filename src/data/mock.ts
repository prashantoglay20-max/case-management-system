export interface CaseInfo {
  id: string
  caseNo: string
  title: string
  type: string
  status: string
  court: string
  parties: string[]
  lawyer: string
  amount: number
  createTime: string
  updateTime: string
  progress: number
  riskLevel: 'high' | 'medium' | 'low'
}

export interface CaseDetail extends CaseInfo {
  summary: string
  aiSummary: string
  materials: Material[]
  timeline: TimelineItem[]
  riskItems: RiskItem[]
}

export interface Material {
  id: string
  name: string
  type: string
  size: string
  uploadTime: string
  uploadedBy: string
}

export interface TimelineItem {
  time: string
  event: string
  operator: string
}

export interface RiskItem {
  id: string
  title: string
  level: 'high' | 'medium' | 'low'
  description: string
  status: 'pending' | 'processing' | 'resolved'
  createTime: string
}

export interface RiskStats {
  total: number
  high: number
  medium: number
  low: number
  pending: number
  processing: number
  resolved: number
}

export const mockCases: CaseInfo[] = [
  {
    id: '1',
    caseNo: '京朝民初字第2024001号',
    title: '北京某科技有限公司与上海某软件公司技术服务合同纠纷案',
    type: '合同纠纷',
    status: '审理中',
    court: '北京市朝阳区人民法院',
    parties: ['北京某科技有限公司', '上海某软件公司'],
    lawyer: '张伟',
    amount: 1500000,
    createTime: '2024-01-15',
    updateTime: '2024-03-20',
    progress: 65,
    riskLevel: 'medium'
  },
  {
    id: '2',
    caseNo: '粤深南民初字第2024002号',
    title: '深圳某电子科技公司专利侵权纠纷案',
    type: '知识产权',
    status: '已立案',
    court: '深圳市南山区人民法院',
    parties: ['深圳某电子科技公司', '广州某数码公司'],
    lawyer: '李娜',
    amount: 3500000,
    createTime: '2024-02-20',
    updateTime: '2024-03-18',
    progress: 25,
    riskLevel: 'high'
  },
  {
    id: '3',
    caseNo: '沪浦民初字第2024003号',
    title: '上海某贸易公司与浙江某制造厂买卖合同纠纷案',
    type: '合同纠纷',
    status: '已结案',
    court: '上海市浦东新区人民法院',
    parties: ['上海某贸易公司', '浙江某制造厂'],
    lawyer: '王强',
    amount: 800000,
    createTime: '2023-11-10',
    updateTime: '2024-03-10',
    progress: 100,
    riskLevel: 'low'
  },
  {
    id: '4',
    caseNo: '苏苏中民初字第2024004号',
    title: '苏州某医疗器械公司产品责任纠纷案',
    type: '侵权责任',
    status: '审理中',
    court: '苏州市中级人民法院',
    parties: ['苏州某医疗器械公司', '患者张某'],
    lawyer: '陈丽',
    amount: 500000,
    createTime: '2024-01-25',
    updateTime: '2024-03-15',
    progress: 45,
    riskLevel: 'high'
  },
  {
    id: '5',
    caseNo: '浙杭西民初字第2024005号',
    title: '杭州某互联网公司不正当竞争纠纷案',
    type: '知识产权',
    status: '调解中',
    court: '杭州市西湖区人民法院',
    parties: ['杭州某互联网公司', '杭州某信息技术公司'],
    lawyer: '刘洋',
    amount: 2000000,
    createTime: '2024-02-10',
    updateTime: '2024-03-19',
    progress: 55,
    riskLevel: 'medium'
  },
  {
    id: '6',
    caseNo: '川成武民初字第2024006号',
    title: '成都某建筑公司建设工程施工合同纠纷案',
    type: '建设工程',
    status: '已立案',
    court: '成都市武侯区人民法院',
    parties: ['成都某建筑公司', '四川某房地产公司'],
    lawyer: '赵敏',
    amount: 8000000,
    createTime: '2024-03-01',
    updateTime: '2024-03-20',
    progress: 15,
    riskLevel: 'medium'
  }
]

export const mockCaseDetail: CaseDetail = {
  ...mockCases[0],
  summary: `本案系北京某科技有限公司（以下简称"原告"）与上海某软件公司（以下简称"被告"）之间的技术服务合同纠纷。

原告诉称，2023年5月，原被告双方签订《技术服务合同》，约定被告为原告开发一套企业资源管理系统（ERP），合同总价款为人民币150万元。合同约定被告应于2023年12月31日前完成系统开发并交付使用。

截至起诉之日，被告仅完成了系统框架开发，核心功能模块尚未实现，且多次延期交付。原告多次催告无果，遂向法院提起诉讼，请求判令：
1. 解除双方签订的《技术服务合同》；
2. 被告返还已支付的预付款90万元；
3. 被告支付违约金30万元；
4. 本案诉讼费用由被告承担。

被告辩称，延期交付是由于原告频繁变更需求所致，且原告未按时支付进度款，故不同意解除合同，请求法院驳回原告诉讼请求。

目前案件已进行两次庭审，双方正在举证质证阶段。`,
  aiSummary: `AI 智能分析：本案争议焦点在于合同解除条件是否成就。根据合同约定，被告应于2023年12月31日前完成交付，现逾期已超过3个月，符合合同约定的解除条件。被告主张的需求变更及进度款支付问题，需审查相关证据材料。

风险评估：原告胜诉概率较高，但需关注以下风险点：
1. 需求变更是否有书面确认文件；
2. 进度款支付凭证是否齐全；
3. 违约金金额是否过高可能被法院调整。

建议下一步行动：
1. 补充提交需求确认函及付款凭证；
2. 准备违约金计算依据；
3. 考虑调解方案。`,
  materials: [
    { id: '1', name: '技术服务合同.pdf', type: 'PDF', size: '2.3MB', uploadTime: '2024-01-16', uploadedBy: '张伟' },
    { id: '2', name: '需求说明书.docx', type: 'Word', size: '1.5MB', uploadTime: '2024-01-16', uploadedBy: '张伟' },
    { id: '3', name: '付款凭证.xlsx', type: 'Excel', size: '856KB', uploadTime: '2024-01-17', uploadedBy: '张伟' },
    { id: '4', name: '催告函.pdf', type: 'PDF', size: '1.2MB', uploadTime: '2024-02-10', uploadedBy: '李娜' },
    { id: '5', name: '庭审笔录.pdf', type: 'PDF', size: '3.1MB', uploadTime: '2024-03-05', uploadedBy: '张伟' }
  ],
  timeline: [
    { time: '2024-01-15', event: '案件立案', operator: '系统' },
    { time: '2024-01-20', event: '分配承办律师', operator: '张伟' },
    { time: '2024-02-01', event: '提交答辩状', operator: '张伟' },
    { time: '2024-02-15', event: '证据交换', operator: '李娜' },
    { time: '2024-03-05', event: '第一次庭审', operator: '张伟' },
    { time: '2024-03-18', event: '补充证据提交', operator: '张伟' },
    { time: '2024-03-25', event: '第二次庭审', operator: '张伟' }
  ],
  riskItems: [
    { id: '1', title: '证据不足风险', level: 'medium', description: '需求变更缺乏书面确认，可能影响案件结果', status: 'processing', createTime: '2024-02-10' },
    { id: '2', title: '违约金过高风险', level: 'low', description: '合同约定违约金可能被法院调整', status: 'pending', createTime: '2024-02-15' },
    { id: '3', title: '执行风险', level: 'medium', description: '被告公司规模较小，可能存在执行困难', status: 'pending', createTime: '2024-03-01' }
  ]
}

export const mockRiskStats: RiskStats = {
  total: 15,
  high: 4,
  medium: 7,
  low: 4,
  pending: 6,
  processing: 5,
  resolved: 4
}

export const mockRiskList: RiskItem[] = [
  { id: '1', title: '证据不足风险', level: 'high', description: '关键证据缺失，可能导致案件败诉', status: 'processing', createTime: '2024-03-18' },
  { id: '2', title: '诉讼时效风险', level: 'high', description: '距诉讼时效届满不足30天', status: 'pending', createTime: '2024-03-15' },
  { id: '3', title: '执行风险', level: 'medium', description: '被执行人资产状况不明', status: 'pending', createTime: '2024-03-20' },
  { id: '4', title: '法律适用风险', level: 'medium', description: '案件涉及新类型法律问题', status: 'processing', createTime: '2024-03-10' },
  { id: '5', title: '管辖异议风险', level: 'low', description: '被告可能提出管辖异议', status: 'resolved', createTime: '2024-03-05' },
  { id: '6', title: '鉴定风险', level: 'medium', description: '需要进行司法鉴定，周期较长', status: 'processing', createTime: '2024-03-12' }
]
