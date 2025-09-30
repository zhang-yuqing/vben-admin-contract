import type { RouteRecordStringComponent } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * 获取用户所有菜单
 */
export async function getAllMenusApi(data:any) {
  return requestClient.post<RouteRecordStringComponent[]>('/user/self/menu/index', data);
}

/**
 * 获取用户所有资源模块
 * 《头部模块导航栏》
 */
export async function getModelMenus() {
  return requestClient.post<RouteRecordStringComponent[]>('/user/self/module/index');
}
