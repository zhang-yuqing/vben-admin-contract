import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';
import qs from 'qs'

/**
 * 贷款数据统计
 * 
*/
//获取贷款用户统计
export async function getLoanUserTotal() {
  return requestClient.get('/loan/user/stats');
}

/**
 * 贷款配置
 */
//获取贷款配置列表
export async function getLoanConfigList(params:Object) {
  return requestClient.get('/loan/config?'+qs.stringify(params));
}

//批量创建贷款配置
export async function setLoanConfigInfo(params:Object) {
  return requestClient.post('/loan/config/batch',params);
}


//删除贷款配置
export async function delLoanConfigInfo(id:number) {
  return requestClient.delete(`/loan/config?id=${id}`);
}


//修改贷款配置
export async function editLoanConfigInfo(params:Object) {
  return requestClient.put(`/loan/config`,params);
}

/**
 * 贷款用户
 */
//获取贷款用户列表
export async function getLoanUserList(params:Object) {
  return requestClient.get('/loan/user?'+qs.stringify(params));
}

//批量创建贷款用户
export async function setLoanUserInfo(params:Object) {
  return requestClient.post('/loan/user',params);
}


//修改贷款用户
export async function editLoanUserInfo(params:Object) {
  return requestClient.put(`/loan/user`,params);
}

/**
 * 贷款短信
*/

//获取短信列表
export async function getSMSTextList(params:Object) {
  return requestClient.get('/loan/sms?'+qs.stringify(params));
}


/**
 * 数据统计
*/

//贷款短信数据统计
export async function getSMSStatistics(params:Object) {
  return requestClient.get('/loan/config/stats?'+qs.stringify(params));
}

//贷款配置数据统计
export async function getConfigStatistics(params:Object) {
  return requestClient.get('/loan/sms/stats?'+qs.stringify(params));
}

//贷款用户数据统计
export async function getUsertatistics(params:Object) {
  return requestClient.get('/loan/user/stats?'+qs.stringify(params));
}
