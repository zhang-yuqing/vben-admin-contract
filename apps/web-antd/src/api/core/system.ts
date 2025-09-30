import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * 获取部门单个
 */
export async function getDeptInfoList(params:Object) {
  return requestClient.post<UserInfo>('/dept/info/read',params);
}

//获取用户列表
export async function getUserList(params:Object) {
  return requestClient.post('/user/info/index',params)
}

//添加用户
export async function setUserInfo(params:Object) {
  return requestClient.post('/user/info/create',params)
}

//删除用户
export async function deleteUserInfo(params:Object) {
  return requestClient.post('/user/info/delete',params)
}

//修改用户
export async function editUserInfos(params:Object) {
  return requestClient.post('/user/info/update',params)
}

//查看用户
export async function viewUserInfo(params:Object) {
  return requestClient.post('/user/info/read',params)
}

//获取根据用户id获取角色
export async function getUserRoleList(params:Object) {
  return requestClient.post('/user/role/index',params)
}

//获取用户反馈列表
export async function getFeedbackList(params:Object) {
  return requestClient.post('/ops/feedback/index',params)
}

//获取同步中心列表
export async function getSyncCenterList(params:Object) {
  return requestClient.post('/dept/sync-job/index',params)
}

//添加同步信息
export async function setSyncCenterInfo(params:Object) {
  return requestClient.post('/dept/sync-job/create',params)
}

//删除同步信息
export async function delSyncCenterInfo(params:Object) {
  return requestClient.post('/dept/sync-job/delete',params)
}

//更新同步信息
export async function editSyncCenterInfo(params:Object) {
  return requestClient.post('/dept/sync-job/update',params)
}


//查看同步信息
export async function viewSyncCenterInfo(params:Object) {
  return requestClient.post('/dept/sync-job/read',params)
}

//执行同步任务/dept/sync-job/execute
export async function executeSyncCenterInfo(params:Object) {
  return requestClient.post('/dept/sync-job/execute',params)
}

//获取第三方的部门信息详情,Children只能获取一层,需要递归获取
export async function getCommonThirdDept(params:Object) {
  return requestClient.post('/common/third/dept/read',params)
}

//获取部门管理列表
export async function getDeptList(params:Object) {
  return requestClient.post('/dept/info/index',params)
}

//新增部门管理信息
export async function addDeptList(params:Object) {
  return requestClient.post('/dept/info/create',params)
}

//删除部门管理信息
export async function delDeptList(params:Object) {
  return requestClient.post('/dept/info/delete',params)
}

//修改部门管理信息
export async function editDeptList(params:Object) {
  return requestClient.post('/dept/info/update',params)
}

//查看部门管理信息
export async function viewDeptList(params:Object) {
  return requestClient.post('/dept/info/read',params)
}


//获取角色列表
export async function getRoleList(params:Object) {
  return requestClient.post('/role/info/index',params)
}

//获取角色授权类型列表 
export async function getRoleAuthTypeList(params:Object) {
  return requestClient.post('/tenant/access/info/tree',params)
}

//添加角色
export async function setRoleInfo(params:Object) {
  return requestClient.post('/role/info/create',params)
}

//删除角色
export async function delRoleInfo(params:Object) {
  return requestClient.post('/role/info/delete',params)
}

//编辑角色
export async function editRoleInfo(params:Object) {
  return requestClient.post('/role/info/update',params)
}


//更新权限 
export async function updateRolePermission(params:Object) {
  return requestClient.post('/role/access/multi-update',params)
}


//获取角色应用类型列表 
export async function getRoleApplicationTypeList(params:Object) {
  return requestClient.post('/tenant/app/index',params)
}

//获取用户角色权限
export async function getRolePermissionsList(params:Object) {
  return requestClient.post('/role/access/index',params)
}

//获取APP权限列表
export async function getRoleAppAuthList(params:Object) {
  return requestClient.post('/role/app/index',params)
}

//更新APP权限列表/role/app/multi-update
export async function editRoleAppAuthList(params:Object) {
  return requestClient.post('/role/app/multi-update',params)
}

//获取项目列表
export async function getProjectList(params:Object) {
  return requestClient.post('/project/info/index',params)
}

//添加项目信息
export async function setProjectInfo(params:Object) {
  return requestClient.post('/project/info/create',params)
}

//删除项目信息
export async function delProjectInfo(params:Object) {
  return requestClient.post('/project/info/delete',params)
}

//修改项目信息
export async function editProjectInfo(params:Object) {
  return requestClient.post('/project/info/update',params)
}

//查看项目信息
export async function viewProjectInfo(params:Object) {
  return requestClient.post('/project/info/read',params)
}


//获取项目权限列表
export async function getProjectAuthList(params:Object) {
  return requestClient.post('/data/project/index',params)
}

//批量删除授权项目权限
export async function delMultiProjectAuth(params:Object) {
  return requestClient.post('/data/project/multi-delete',params)
}

//批量创建授权项目权限
export async function setCreateProjectAuth(params:Object) {
  return requestClient.post('/data/project/multi-create',params)
}

//删除授权项目权限
export async function delProjectAuth(params:Object) {
  return requestClient.post('/data/project/delete',params)
}

//创建授权项目权限
export async function setProjectAuth(params:Object) {
  return requestClient.post('/data/project/create',params)
}


//获取开放认证列表
export async function getOpenAccessList(params:Object) {
  return requestClient.post('/open/access/index',params)
}

//创建开放认证
export async function setOpenAccessInfo(params:Object) {
  return requestClient.post('/open/access/create',params)
}

//删除开放认证
export async function delOpenAccessInfo(params:Object) {
  return requestClient.post('/open/access/delete',params)
}

//更新开放认证
export async function editOpenAccessInfo(params:Object) {
  return requestClient.post('/open/access/update',params)
}

//获取开放认证详情
export async function viewOpenAccessInfo(params:Object) {
  return requestClient.post('/open/access/read',params)
}




//获取协议管理列表
export async function getProtocolManageList(params:Object) {
  return requestClient.post('/tenant/agreement/index',params)
}

//添加协议
export async function setProtocolAgreement(params:Object) {
  return requestClient.post('/tenant/agreement/create',params)
}

//删除协议
export async function delProtocolAgreement(params:Object) {
  return requestClient.post('/tenant/agreement/delete',params)
}

//修改协议
export async function editProtocolAgreement(params:Object) {
  return requestClient.post('/tenant/agreement/update',params)
}

//查看协议
export async function viewProtocolAgreement(params:Object) {
  return requestClient.post('/tenant/agreement/read',params)
}
 
//获取租户配置
export async function getTenantConfiguration(params:Object) {
  return requestClient.post('/tenant/config/read',params)
}


//更新租户配置
export async function editTenantConfiguration(params:Object) {
  return requestClient.post('/tenant/config/update',params)
}


//获取租户应用列表
export async function getTenantAppList(params:Object) {
  return requestClient.post('/tenant/app/index',params)
}

//更新租户应用
export async function editTenantApp(params:Object) {
  return requestClient.post('/tenant/app/update',params)
}

//更新租户
export async function editTenant(params:Object) {
  return requestClient.post('/tenant/info/update',params)
}


//更新用户配置
export async function editUserProfileInfo(params:Object) {
  return requestClient.post('/user/self/profile/update',params)
}

//租户详情
export async function getTenantAppInfo(params:Object) {
  return requestClient.post('/tenant/info/read',params)
}

//获取租户应用模块列表
export async function getTenantAppModuleList(params:Object) {
  return requestClient.post('/tenant/app/module/index',params)
}

//删除租户应用模块
export async function delTenantAppModule(params:Object) {
  return requestClient.post('/tenant/app/module/delete',params)
}

//批量新增租户应用模块
export async function setMultiTenantAppModuleData(params:Object) {
  return requestClient.post('/tenant/app/module/multi-create',params)
}

//更新角色对应模块列表
export async function editRoleModuleData(params:Object) {
  return requestClient.post('/role/module/multi-update',params)
}

//获取角色对应模块列表
export async function getRoleModuleData(params:Object) {
  return requestClient.post('/role/module/index',params)
}

//获取

//表格示例数据
// export async function getDemolist(params:Object) {
//   // https://mock-napi.vben.pro/api/user/info
//   return requestClient.get('/table/list', { params });
// }
