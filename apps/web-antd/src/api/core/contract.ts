import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';
import qs from 'qs'

/**
 * 合同
 * 
*/
//合同上传模版文件
export async function setContractTempInfo(params:Object) {
  return requestClient.post('/loan/contract-template/upload',params);
}
 
//获取合同模版列表
export async function getUserApplicationContractList(params:Object) {
  return requestClient.get('/loan/contract-template?'+qs.stringify(params));
}

//添加合同模版信息
export async function setUserApplicationContractInfo(params:Object) {
  return requestClient.post('/loan/contract-template',params);
}

//删除合同模版信息
export async function delUserApplicationContractInfo(id:number) {
  return requestClient.delete(`/loan/contract-template?id=` + id);
}

//修改合同模版信息
export async function editUserApplicationContractInfo(params:Object) {
  return requestClient.put('/loan/contract-template',params);
}

//查看合同模版信息
export async function viewUserApplicationContractInfo(params:number) {
  return requestClient.get('/loan/contract-template/detail/' + params);
}

//获取用户认证列表
export async function getUserAuthenticationList(params:Object) {
  return requestClient.get('/loan/user/authentication/list?'+qs.stringify(params));
}


//获取合同管理列表
export async function getUserContractManagementList(params:Object) {
  return requestClient.get('/loan/contract/application/list?'+qs.stringify(params));
}

//客服填写合同文件上传
export async function setContractFileInfo(params:Object) {
  return requestClient.post('/loan/contract/application/upload',params);
}

//客服审核用户签名后的文件
export async function setCheckContractInfo(params:Object) {
  return requestClient.put('/loan/contract/application/review',params);
}

//编辑合同管理信息
export async function editUserContractManagementInfo(params:Object) {
  return requestClient.put('/loan/contract/application/update-original-contract', params);
}

//提交用户审核信息
export async function setUserAuthenticationCheckInfo(params:Object) {
  return requestClient.put('/loan/user/authentication/review',params);
}

//获取合同数据统计《列表》
export async function getContractManagementList(params:Object) {
  return requestClient.get('/loan/contract/application/statistics?'+qs.stringify(params));
}

