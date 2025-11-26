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

/**
 * h5合同模块
**/
//获取H5合同列表
export async function getH5ContractManagementList(params:Object) {
  return requestClient.get('/loan/contract_h5/list?'+qs.stringify(params));
}

//创建H5合同
export async function setH5ContractManagementInfo(params:Object) {
  return requestClient.post('/loan/contract_h5/create',params);
}

//获取H5合同详情
export async function getH5ContractManagementInfo(params:Object) {
  return requestClient.post('/loan/contract_h5/getById',params);
}

//H5合同审核
export async function checkH5ContractManagementInfo(params:Object) {
  return requestClient.post('/loan/contract_h5/review',params);
}

//H5合同文件上传
export async function uploadH5ContractManagementFile(params:Object) {
  return requestClient.post('/loan/contract_h5/upload',params);
}

//H5合同设置分享
export async function  shareH5ContractManagement(params:Object) {
  return requestClient.post('/loan/contract_h5/setShare',params);
}

//H5合同数据统计
export async function getH5ContractStatisticsList(params:Object) {
  return requestClient.get('/loan/contract_h5/statistics?'+qs.stringify(params));
}

// h5合同公共列表
export async function getH5CommonContractList(params:Object) {
  return requestClient.get('/loan/contract_h5/public/list?'+qs.stringify(params));
}

//h5合同批次列表
export async function getH5ContractBatchList(params:Object) {
  return requestClient.get('/loan/contract_h5_repayment/list?'+qs.stringify(params));
}


//分期上传还款证明
export async function setH5ContractBatchInstallmentRepaymentCertificate(params:Object) {
  return requestClient.post('/loan/contract_h5_repayment/updateStatus',params);
}


//逾期黑名单列表
export async function getOverdueBlacklistUserList(params:Object) {
  return requestClient.get('/loan/blacklist/list?'+qs.stringify(params));
}

//创建黑名单
export async function setOverdueBlacklistUserInfo(params:Object) {
  return requestClient.post('/loan/blacklist/create',params);
}

//删除黑名单
export async function delOverdueBlacklistUserInfo(id:number) {
  return requestClient.delete('/loan/blacklist/delete?id=' + id);
}

//编辑黑名单
export async function editOverdueBlacklistUserInfo(params:Object) {
  return requestClient.put('/loan/blacklist/update',params);
}
//判断用户是否在黑名单
export async function isUserOverdueBlacklist(phone:string) {
  return requestClient.get('/loan/blacklist/check?phone=' + phone);
}
