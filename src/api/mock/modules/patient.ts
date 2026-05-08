import { defineMock } from '@alova/mock'

const doctors = [
  { id: 'D001', name: '王晓雅', hospital: '南京鼓楼医院', dept: '肿瘤科', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' },
  { id: 'D002', name: '张伟', hospital: '复旦大学附属肿瘤医院', dept: '免疫科', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aria' },
]

const educationList = [
  { id: 1, title: '非小细胞肺癌分型与分期详解', category: '疾病知识', type: '图文', date: '2024-04-15', readCount: 3200, icon: '📖', content: '非小细胞肺癌是肺癌中最常见的类型，约占所有肺癌的85%。根据细胞类型，NSCLC主要分为腺癌、鳞状细胞癌和大细胞癌三种亚型。分期采用TNM系统，T代表肿瘤大小，N代表淋巴结转移，M代表远处转移。I期为早期，IV期为晚期。' },
  { id: 2, title: '免疫治疗的作用原理与适应症', category: '疾病知识', type: '图文', date: '2024-04-10', readCount: 2850, icon: '📖', content: '免疫治疗通过激活患者自身免疫系统来对抗肿瘤。PD-1/PD-L1抑制剂是目前最常用的免疫检查点抑制剂，通过阻断肿瘤细胞逃避免疫监视的机制，使T细胞重新识别并攻击肿瘤细胞。' },
  { id: 3, title: 'PD-1/PD-L1 抑制剂常见问答', category: '疾病知识', type: '图文', date: '2024-04-05', readCount: 4100, icon: '📖', content: 'Q: PD-1抑制剂有哪些常见副作用？A: 常见副作用包括疲劳、皮疹、腹泻、甲状腺功能异常等免疫相关不良反应。Q: 治疗期间需要注意什么？A: 需要定期监测血常规、肝肾功能、甲状腺功能，出现异常及时就医。' },
  { id: 4, title: '肿瘤标志物指标解读指南', category: '疾病知识', type: '图文', date: '2024-03-28', readCount: 1870, icon: '📖', content: '肿瘤标志物是由肿瘤细胞产生或机体对肿瘤反应而产生的物质。常见指标包括CEA（癌胚抗原）、CA125、CA19-9、AFP等。单次检测结果需结合临床综合判断，动态监测更有意义。' },
  { id: 5, title: '治疗期间营养膳食搭配建议', category: '健康资讯', type: '图文', date: '2024-04-12', readCount: 1560, icon: '💡', content: '化疗期间营养支持至关重要。建议：1. 少量多餐，每日5-6次；2. 选择高蛋白食物如鱼、蛋、豆制品；3. 多吃新鲜蔬果补充维生素；4. 避免辛辣刺激食物；5. 保证充足水分摄入（每日1500-2000ml）。' },
  { id: 6, title: '化疗后居家护理注意事项', category: '健康资讯', type: '图文', date: '2024-04-08', readCount: 2340, icon: '💡', content: '化疗后居家护理要点：1. 骨髓抑制期（化疗后7-14天）避免人群聚集；2. 注意口腔卫生，预防口腔溃疡；3. 观察体温，超过38.5℃及时就医；4. 保持皮肤清洁，避免感染；5. 适当休息，避免过度劳累。' },
  { id: 7, title: '放疗后皮肤管理与日常防护', category: '健康资讯', type: '图文', date: '2024-04-01', readCount: 980, icon: '💡', content: '放疗区域皮肤护理：1. 使用温和无刺激的清洁产品；2. 避免阳光直射照射区域；3. 穿着宽松棉质衣物；4. 不要使用含酒精的护肤品；5. 出现皮肤破损及时告知医护人员。' },
  { id: 8, title: '运动康复：适合肿瘤患者的锻炼方式', category: '健康资讯', type: '图文', date: '2024-03-25', readCount: 1230, icon: '💡', content: '适合肿瘤患者的运动：1. 散步：每日30分钟，循序渐进；2. 太极拳：改善平衡和柔韧性；3. 瑜伽：缓解焦虑，改善睡眠；4. 游泳：低冲击有氧运动。运动强度以不感到过度疲劳为宜。' },
  { id: 9, title: '王晓雅：免疫联合治疗的最新进展', category: '专家讲座', type: '回放', date: '2024-04-14', readCount: 5600, icon: '🎓', duration: '45 min', content: '本次讲座由王晓雅医生主讲，介绍了免疫联合治疗在非小细胞肺癌中的最新临床研究进展，包括PD-1抑制剂联合化疗、联合抗血管生成治疗等方案的疗效数据和安全性分析。' },
  { id: 10, title: '张伟：ADC 药物的临床应用与展望', category: '专家讲座', type: '回放', date: '2024-04-07', readCount: 3200, icon: '🎓', duration: '38 min', content: '抗体偶联药物（ADC）是近年来肿瘤治疗领域的重大突破。李主任详细介绍了ADC药物的作用机制、目前已获批的适应症以及未来的研发方向。' },
  { id: 11, title: '李四：肿瘤患者心理调适与支持', category: '专家讲座', type: '回放', date: '2024-03-30', readCount: 2100, icon: '🎓', duration: '52 min', content: '肿瘤诊断对患者心理影响巨大。张教授从心理学角度分析了肿瘤患者常见的心理问题，并提供了实用的心理调适方法和家庭支持建议。' },
  { id: 12, title: '输液港日常维护操作演示', category: '视频教育', type: '视频', date: '2024-04-11', readCount: 4300, icon: '🎬', duration: '8 min', content: '本视频详细演示了输液港的日常维护操作，包括消毒步骤、冲管方法、封管技巧，以及常见问题的处理方法。' },
  { id: 13, title: '居家自我注射操作指南', category: '视频教育', type: '视频', date: '2024-04-06', readCount: 2900, icon: '🎬', duration: '12 min', content: '本视频指导患者如何在家中安全进行皮下注射，包括注射部位选择、注射器准备、注射技巧和注射后处理。' },
  { id: 14, title: '常见药物不良反应的自我识别', category: '视频教育', type: '视频', date: '2024-03-29', readCount: 3700, icon: '🎬', duration: '15 min', content: '本视频帮助患者识别常见的药物不良反应，包括皮疹、腹泻、疲劳、恶心等症状的识别方法，以及何时需要立即就医的判断标准。' },
  { id: 15, title: 'PICC 导管居家护理要点', category: '视频教育', type: '视频', date: '2024-03-22', readCount: 1800, icon: '🎬', duration: '10 min', content: '本视频介绍PICC导管的居家护理要点，包括敷料更换、导管固定、日常活动注意事项，以及出现异常情况的处理方法。' },
]

const messages = [
  { id: 101, title: '随访提醒', content: '您有一个新的随访计划，请及时查看并填报。', time: '10:30', unread: true },
  { id: 102, title: '用药提醒', content: '医生已为您更新了用药方案，请查看最新处方。', time: '昨天', unread: false },
]

const ocrResults: Record<string, any> = {
  idcard: { name: '林建国', idCard: '310115199203151234', gender: '男', birthDate: '1992-03-15' },
  'idcard-front': { name: '林建国', idCard: '310115199203151234', gender: '男', birthDate: '1992-03-15' },
  'idcard-back': { validUntil: '2036-03-15' },
  diagnosis: { disease: '非小细胞肺癌', stage: 'III期', hospital: '上海交通大学附属瑞金医院' },
  prescription: { medication: '替雷利珠单抗', dosage: '200mg Q3W', prescDate: '2024-04-10' },
  consent: { signDate: '2024-04-15', status: '已签署' },
}

export default defineMock({
  '[GET]/mock/patient/scan': () => ({ doctor: doctors[0] }),
  '[POST]/mock/patient/bind-doctor': () => ({ success: true, doctor: doctors[0] }),
  '[POST]/mock/patient/send-sms': () => ({ success: true }),
  '[POST]/mock/patient/register': () => ({ success: true }),
  '[POST]/mock/patient/ocr': ({ data }: any) => ({ success: true, result: ocrResults[data?.type] || {} }),
  '[POST]/mock/patient/upload-docs': () => ({ success: true }),
  '[POST]/mock/patient/material': () => ({ success: true }),
  '[POST]/mock/patient/get-phone-number': () => ({ success: true, phone: '13812346789' }),
  '[POST]/mock/patient/profile': () => ({ success: true }),
  '[POST]/mock/patient/consent': () => ({ success: true }),
  '[POST]/mock/patient/complaint': () => ({ success: true }),
  '[POST]/mock/patient/report-med': () => ({ success: true }),
  '[POST]/mock/patient/report-symptoms': () => ({ success: true }),
  '[POST]/mock/patient/authorize-specialist': () => ({ success: true }),
  '[POST]/mock/patient/consent/withdraw': () => ({ success: true }),
  '[GET]/mock/education/list': () => ({ list: educationList.map(({ content: _c, ...item }) => item) }),
  '[GET]/mock/education/detail/{id}': ({ params }: any) => {
    const article = educationList.find(a => a.id === Number(params.id))
    if (!article) return { status: 404, body: { message: 'Not found' } }
    return article
  },
  '[GET]/mock/messages/list': () => ({ list: messages }),
}, true)
