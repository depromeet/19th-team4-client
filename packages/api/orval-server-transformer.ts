import { defineTransformer } from 'orval';

import { getProxyMethods } from './orval-proxy-routes';

export default defineTransformer((spec) => {
  const operations: Partial<Record<string, [operationId: string, tag: string]>> = {
    'post /auth/login': ['login', 'auth'],
    'post /auth/logout': ['logout', 'auth'],
    'post /auth/refresh': ['refresh', 'auth'],
    'get /daily-missions/today': ['getTodayMission', 'missions'],
    'post /daily-missions/{id}/redraw': ['redrawMission', 'missions'],
    'post /daily-missions/{id}/complete': ['completeMission', 'missions'],
    'get /fortunes/today': ['getTodayFortune', 'fortunes'],
    'get /home': ['getHome', 'home'],
    'get /me': ['getMyPage', 'me'],
    'get /me/onboarding': ['getOnboardingStatus', 'me'],
    'get /me/saju/analysis': ['getMySajuAnalysis', 'me'],
    'post /me/saju': ['claimSajuAnalysis', 'me'],
    'put /me/saju': ['editMySajuAnalysis', 'me'],
    'post /saju/analyses': ['requestSajuAnalysis', 'saju'],
    'get /saju/analyses/{requestKey}': ['getSajuAnalysis', 'saju'],
    'get /saju/analyses/{requestKey}/wish-suggestions': ['getSajuWishSuggestions', 'saju'],
    'get /stones/{id}': ['getStone', 'stones'],
    'post /stones/{id}/stack': ['stackStone', 'stones'],
    'post /wishes': ['createWish', 'wishes'],
  };

  delete spec.paths?.['/error'];
  // 회원 탈퇴는 OAuth 콜백에서만 요청한다.
  delete spec.paths?.['/me']?.delete;
  for (const [path, item] of Object.entries(spec.paths ?? {})) {
    for (const method of getProxyMethods()) {
      const operation = item?.[method];
      if (!operation) continue;
      const entry = operations[`${method} ${path}`];
      if (!entry) throw new Error(`Name the API operation ${method} ${path}`);
      const [operationId, tag] = entry;
      operation.operationId = operationId;
      operation.tags = [tag];

      // Swagger lists the success DTO for mission errors. The server uses the same error body as other APIs.
      if (tag === 'missions') {
        for (const [status, response] of Object.entries(operation.responses ?? {})) {
          if (
            Number(status) < 400 ||
            !response ||
            typeof response !== 'object' ||
            !('content' in response)
          )
            continue;
          response.content = {
            'application/json': { schema: { $ref: '#/components/schemas/ApiErrorResponse' } },
          };
        }
      }
    }
  }
  // Springdoc emits a parent/child reference cycle for the two stone detail variants.
  for (const name of ['Foundation', 'Mission']) {
    const schema = spec.components?.schemas?.[name];
    if (
      !schema ||
      typeof schema !== 'object' ||
      !('allOf' in schema) ||
      !Array.isArray(schema.allOf)
    )
      continue;
    const parent = schema.allOf.findIndex(
      (part) =>
        part &&
        typeof part === 'object' &&
        '$ref' in part &&
        part.$ref === '#/components/schemas/StoneDetailResponse',
    );
    if (parent >= 0) {
      schema.allOf[parent] = {
        type: 'object',
        properties: { date: { type: 'string', format: 'date' } },
      };
    }
  }
  const wish = spec.components?.schemas?.WishCreationRequest;
  if (wish && typeof wish === 'object' && 'properties' in wish) {
    const content = wish.properties?.content;
    if (content && typeof content === 'object') Object.assign(content, { maxLength: 18 });
  }
  return spec;
});
