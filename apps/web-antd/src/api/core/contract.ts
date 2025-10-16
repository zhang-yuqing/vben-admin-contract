import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';
import qs from 'qs'

/**
 * 合同
 * 
*/
//合同上传模版
export async function setContractList() {
  return requestClient.post('/loan/contract/upload');
}


//获取合同模版列表
export async function getUserApplicationContractList() {
  return requestClient.post('/user/contract/list');
}


//获取用户认证列表
export async function getUserAuthenticationList() {
  return requestClient.post('/user/list');
}

//提交用户审核信息
export async function setUserAuthenticationCheckInfo() {
  return requestClient.post('/user/review/real');
}
