import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * 获取获取字典信息列表
*/
export async function getDictList(params:Object) {
  return requestClient.post('/dict/info/index',params);
}

// 添加字典信息
export async function setDictInfo(params:Object) {
  return requestClient.post('/dict/info/create',params);
}
// 删除字典信息
export async function delDictInfo(params:Object) {
  return requestClient.post('/dict/info/delete',params);
}
// 修改字典信息
export async function editDictInfo(params:Object) {
  return requestClient.post('/dict/info/update',params);
}
// 查看字典信息
export async function getDictInfo(params:Object) {
  return requestClient.post('/dict/info/read',params);
}



/**
 * 获取字典详情列表
 */
export async function getDictDetailList(params:Object) {
  return requestClient.post('/dict/detail/index',params);
}

// 添加字典
export async function setDictDetailInfo(params:Object) {
  return requestClient.post('/dict/detail/create',params);
}
// 删除字典
export async function delDictDetailInfo(params:Object) {
  return requestClient.post('/dict/detail/delete',params);
}
// 修改字典
export async function editDictDetailInfo(params:Object) {
  return requestClient.post('/dict/detail/update',params);
}
// 查看字典
export async function getDictDetailInfo(params:Object) {
  return requestClient.post('/dict/detail/read',params);
}

//批量导出字典信息
export async function exportDictMulti(params:Object) {
  return requestClient.post('/dict/info/multi-export',params);
}
// 导入字典信息
export async function importDictMulti(params:Object) {
  return requestClient.post('/dict/info/multi-import',params);
}


//获取任务分组列表
export async function getJobTaskGroupList(params:Object) {
  return requestClient.post('/job/task/group/index',params);
}

//新建任务分组
export async function setJobTaskGroupInfo(params:Object) {
  return requestClient.post('/job/task/group/create',params);
}

//删除任务分组
export async function delJobTaskGroupInfo(params:Object) {
  return requestClient.post('/job/task/group/delete',params);
}

//修改任务分组
export async function editJobTaskGroupInfo(params:Object) {
  return requestClient.post('/job/task/group/update',params);
}

//查看任务分组
export async function getJobTaskGroupInfo(params:Object) {
  return requestClient.post('/job/task/group/read',params);
}

//获取任务列表
export async function getJobTaskList(params:Object) {
  return requestClient.post('/job/task/info/index',params);
}


//添加任务
export async function setJobTaskInfo(params:Object) {
  return requestClient.post('/job/task/info/create',params);
}

//删除任务
export async function delJobTaskInfo(params:Object) {
  return requestClient.post('/job/task/info/delete',params);
}

//修改任务
export async function editJobTaskInfo(params:Object) {
  return requestClient.post('/job/task/info/update',params);
}

//查看任务
export async function getJobTaskInfo(params:Object) {
  return requestClient.post('/job/task/info/read',params);
}

//任务日志
export async function getJobTaskLogList(params:Object) {
  return requestClient.post('/job/task/log/index',params);
}

//发送延时请求,如果任务不存在,则会自动创建,但是自动创建的需要填写param
export async function setJobTaskSend(params:Object) {
  return requestClient.post('/job/task/send',params);
}
