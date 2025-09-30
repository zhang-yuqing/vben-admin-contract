import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * 操作日志列表
 */
export async function getOperList(params:Object) {
  return requestClient.post<UserInfo>('/log/oper/index',params);
}

/**
 * 操作日志列表
 */
export async function getLoginList(params:Object) {
  return requestClient.post<UserInfo>('/log/login/index',params);
}
