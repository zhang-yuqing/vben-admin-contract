import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    username?: string;
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    accessToken: string;
  }

  export interface RefreshTokenResult {
    data: string;
    status: number;
  }
}

/**
 * 获取验证码图片
 */

export async function getCodeImage(data:any) {
  console.log('获取验证码图片',data)
  return requestClient.post('/user/self/captcha',data);
}

/**
 * 登录
 */
export async function loginApi(data:any) {
  return requestClient.post<AuthApi.LoginResult>('/user/self/login', data);
}
/**
 * 获取用户信息
 */
export async function getUserInfo(data:any) {
  return requestClient.post<AuthApi.LoginResult>('/user/self/read', data);
}

/**
 * 修改用户信息
 */
export async function editUserInfo(data:any) {
  return requestClient.post<AuthApi.LoginResult>('/user/self/update', data);
}

/**
 * 修改密码
 */
export async function editPassword(data:any) {
  return requestClient.post<AuthApi.LoginResult>('/user/self/change-pwd', data);
}


/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  return baseRequestClient.post<AuthApi.RefreshTokenResult>('/auth/refresh', {
    withCredentials: true,
  });
}

/**
 * 退出登录
 */
export async function logoutApi() {
  console.log(1)
  // return baseRequestClient.post('/auth/logout', {
  //   withCredentials: true,
  // });
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.get<string[]>('/auth/codes');
}


//获取用户配置详情
export async function getUserSelfInfo(params:Object) {
  return requestClient.post('/user/self/profile/read',params);
}


//更新用户配置
export async function editUserSelfInfo(params:Object) {
  return requestClient.post('/user/self/profile/update',params);
}


export async function resetPassWord(params:Object) {
  return requestClient.post('/user/self/forget-pwd',params);
}
