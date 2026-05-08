import { uniappMockResponse, uniappRequestAdapter } from '@alova/adapter-uniapp'
import { createAlovaMockAdapter } from '@alova/mock'

import commonMocks from './modules/common'
import patientMocks from './modules/patient'

const allMocks = [
  commonMocks,
  patientMocks,
]

const mockAdapter = createAlovaMockAdapter(allMocks, {
  httpAdapter: uniappRequestAdapter,
  onMockResponse: uniappMockResponse,
  enable: true,
  delay: Math.random() * 400 + 200,
  mockRequestLogger: import.meta.env.MODE === 'development',
  matchMode: 'pathname',
})

export default mockAdapter
