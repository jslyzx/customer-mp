import { defineMock } from '@alova/mock'

export default defineMock({
  '[GET]/*': (_params: any, matchedUrl: string) => ({
    success: true,
    message: `Mock response for GET ${matchedUrl}`,
    params: _params,
  }),

  '[POST]/*': (_params: any, matchedUrl: string) => ({
    success: true,
    message: `Mock response for POST ${matchedUrl}`,
    params: _params,
  }),
})
