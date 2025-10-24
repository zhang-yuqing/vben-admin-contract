import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * 获取租户列表
 */
export async function getTenantList(params:Object) {
  return requestClient.post('/tenant/info/index',params);
}

//添加租户
export async function setTenantInfo(params:Object) {
  return requestClient.post<UserInfo>('/tenant/info/create',params);
}

//更新租户
// export async function editTenant(params:Object) {
//   return requestClient.post<UserInfo>('/tenant/info/update',params);
// }

//更新租户数据库信息
export async function editTenantDb(params:Object) {
  return requestClient.put<UserInfo>('/tenant/db',params);
}

//获取租户数据库信息
export async function getTenantDb(params:number) {
  return requestClient.get<UserInfo>('/tenant/db/' + params);
}

//删除租户
export async function deleteTenant(params:Object) {
  return requestClient.post<UserInfo>('/tenant/info/delete',params);
}

//获取租户详情
// export async function getTenant(params:Object) {
//   return requestClient.post<UserInfo>('/tenant/info/read',params);
// }


//获取系统菜单栏列表
export async function getSystemMenuList(params:Object) {
  return requestClient.post<UserInfo>('/tenant/menu/sys',params);
}
//获取租户菜单栏列表/api/v1/system/
export async function getTenantMenuList(params:Object) {
  return requestClient.post<UserInfo>('/tenant/menu',params);
}
//更改租户菜单/api/v1/system/tenant/menu
export async function editTenantMenuInfo(params:Object) {
  return requestClient.put<UserInfo>('/tenant/menu',params);
}

//获取租户操作权限树
export async function getTenantAccessTree(params:Object) {
  return requestClient.post<UserInfo>('/tenant/access/info/tree',params);
}


//更新租户授权信息
export async function setTenantAuthInfo(params:Object) {
  return requestClient.post('/tenant/access/info/multi-update',params);
}

//获取租户操作权限列表
export async function getTenantAuthAccessTree(params:Object) {
  return requestClient.post<UserInfo>('/tenant/access/info/index',params);
}

//获取所有的应用列表
export async function getAllAppList(params:Object) {
  return requestClient.post<UserInfo>('/app/info/index',params);
}

//添加应用
export async function setAllAppInfo(params:Object) {
  return requestClient.post<UserInfo>('/app/info/create',params);
}

//删除应用
export async function delAllAppInfo(params:Object) {
  return requestClient.post<UserInfo>('/app/info/delete',params);
}

//更新应用
export async function editAllAppInfo(params:Object) {
  return requestClient.post<UserInfo>('/app/info/update',params);
}

//查看应用
export async function viewAppInfo(params:Object) {
  return requestClient.post<UserInfo>('/app/info/read',params);
}

//绑定租户应用
export async function bindTenantAppInfo(params:Object) {
  return requestClient.post<UserInfo>('/tenant/app/create',params);
}

//解绑租户应用
export async function delBindTenantAppInfo(params:Object) {
  return requestClient.post<UserInfo>('/tenant/app/delete',params);
}


//更新APP权限
export async function updateAppAuth(params:Object) {
  return requestClient.post<UserInfo>('/app/module/multi-update',params);
}

//获取app权限
export async function getAppAuth(params:Object) {
  return requestClient.post<UserInfo>('/app/module/index',params);
}

//获取模块列表
export async function getModuleList(params:Object) {
  return requestClient.post<UserInfo>('/module/info/index',params);
}

//添加模块
export async function setModuleInfo(params:Object) {
  return requestClient.post<UserInfo>('/module/info/create',params);
}

//删除模块
export async function delModuleInfo(params:Object) {
  return requestClient.post<UserInfo>('/module/info/delete',params);
}

//更新模块
export async function editModuleInfo(params:Object) {
  return requestClient.post<UserInfo>('/module/info/update',params);
}

//获取模块详情
export async function getModuleInfo(params:Object) {
  return requestClient.post<UserInfo>('/module/info/read',params);
}

//导出模块/module/info/multi-export
export async function exportModuleMulti(params:Object) {
  return requestClient.post<UserInfo>('/module/info/multi-export',params);
}


// 批量导入菜单
export async function importModuleMenuMulti(params:Object) {
  return requestClient.post<UserInfo>('/module/menu/multi-import',params);
}

// 批量导入模块
export async function importModuleMulti(params:Object) {
  return requestClient.post<UserInfo>('/module/info/multi-import',params);
}

//获取模块菜单列表
export async function getModuleMenuList(params:Object) {
  return requestClient.post<UserInfo>('/module/menu/index',params);
}

//添加菜单
export async function setModuleMenuInfo(params:Object) {
  return requestClient.post<UserInfo>('/module/menu/create',params);
}

//删除菜单
export async function delModuleMenuInfo(params:Object) {
  return requestClient.post<UserInfo>('/module/menu/delete',params);
}

//编辑菜单
export async function editModuleMenuInfo(params:Object) {
  return requestClient.post<UserInfo>('/module/menu/update',params);
}

//获取授权管理访问权限列表/access/info/index
export async function getAccessInfoList(params:Object) {
    return requestClient.post<UserInfo>('/access/info/index',params);
}

//添加授权管理访问权限信息
export async function setAccessInfo(params:Object) {
    return requestClient.post<UserInfo>('/access/info/create',params);
}

//删除授权管理访问权限信息
export async function delAccessInfo(params:Object) {
    return requestClient.post<UserInfo>('/access/info/delete',params);
}

//编辑授权管理访问权限信息
export async function editAccessInfo(params:Object) {
    return requestClient.post<UserInfo>('/access/info/update',params);
}


//获取授权接口列表
export async function getAccessApiList(params:Object) {
  return requestClient.post<UserInfo>('/access/api/index',params);
}

//添加授权接口
export async function setAccessApiInfo(params:Object) {
  return requestClient.post<UserInfo>('/access/api/create',params);
}

//删除授权接口
export async function delAccessApiInfo(params:Object) {
  return requestClient.post<UserInfo>('/access/api/delete',params);
}

//修改授权接口
export async function editAccessApiInfo(params:Object) {
  return requestClient.post<UserInfo>('/access/api/update',params);
}

//批量导入授权接口

export async function importMultiAccess(params:Object) {
  return requestClient.post<UserInfo>('/access/info/multi-import',params);
}


//获取通知列表树notify
export async function getNotifyList(params:Object) {
  return requestClient.post<UserInfo>('/notify/config/tree',params);
}


//添加通知配置
export async function setNotifyInfo(params:Object) {
  return requestClient.post<UserInfo>('/notify/config/create',params);
}
//删除通知配置
export async function delNotifyInfo(params:Object) {
  return requestClient.post<UserInfo>('/notify/config/delete',params);
}
//修改通知配置
export async function editNotifyInfo(params:Object) {
  return requestClient.post<UserInfo>('/notify/config/update',params);
}
//查看通知配置
export async function getNotifyInfo(params:Object) {
  return requestClient.post<UserInfo>('/notify/config/read',params);
}


/**
 * 语言管理
 */
//获取语言列表
export async function getLangList(val:number) {
  return requestClient.get('/multilang/languages?enabled='+ val);
}

//添加语言
export async function setLangInfo(params:Object) {
  return requestClient.post('/multilang/languages',params);
}

//删除语言
export async function delLangInfo(id:number) {
  return requestClient.delete('/multilang/language?id='+ id);
}

//修改语言
export async function editLangInfo(params:Object) {
  return requestClient.put('/multilang/languages',params);
}

//获取多语言列表
export async function getMuleiLangList(searchInfo:string) {
  return requestClient.get('/multilang/response?'+searchInfo);
}

//添加多语言
export async function setMuleiLangInfo(params:Object) {
  return requestClient.post('/multilang/response',params);
}

//删除多语言
export async function delMuleiLangInfo(id:number) {
  return requestClient.delete('/multilang/response?id='+id);
}

//修改多语言
export async function editMuleiLangInfo(params:Object) {
  return requestClient.put('/multilang/response',params);
} 
