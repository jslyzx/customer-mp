import alovaInstance from './core/instance'

const BASE = '/mock'

export const patientApi = {
  scan: () => alovaInstance.Get(`${BASE}/patient/scan`),
  bindDoctor: (data: { doctorId: string }) => alovaInstance.Post(`${BASE}/patient/bind-doctor`, data),
  sendSms: (phone: string) => alovaInstance.Post(`${BASE}/patient/send-sms`, { phone }),
  register: (data: { phone: string; code: string; name: string; idCard: string }) =>
    alovaInstance.Post(`${BASE}/patient/register`, data),
  ocr: (type: string, filePath: string) =>
    alovaInstance.Post(`${BASE}/patient/ocr`, { type, filePath }),
  uploadDocs: (data: any) => alovaInstance.Post(`${BASE}/patient/upload-docs`, data),
  uploadMaterial: (data: any) => alovaInstance.Post(`${BASE}/patient/material`, data),
  saveProfile: (data: any) => alovaInstance.Post(`${BASE}/patient/profile`, data),
  submitConsent: (data: any) => alovaInstance.Post(`${BASE}/patient/consent`, data),
  submitComplaint: (data: any) => alovaInstance.Post(`${BASE}/patient/complaint`, data),
  reportMedStatus: (data: any) => alovaInstance.Post(`${BASE}/patient/report-med`, data),
  reportSymptoms: (data: any) => alovaInstance.Post(`${BASE}/patient/report-symptoms`, data),
  authorizeSpecialist: (data: any) => alovaInstance.Post(`${BASE}/patient/authorize-specialist`, data),
  getEducationList: () => alovaInstance.Get(`${BASE}/education/list`),
  getEducationDetail: (id: number) => alovaInstance.Get(`${BASE}/education/detail/${id}`),
  getMessages: () => alovaInstance.Get(`${BASE}/messages/list`),
  getPhoneNumber: (data: { code: string }) => alovaInstance.Post(`${BASE}/patient/get-phone-number`, data),
  withdrawConsent: (data: { reason: string }) => alovaInstance.Post(`${BASE}/patient/consent/withdraw`, data),
}
