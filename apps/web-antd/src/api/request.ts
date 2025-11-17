/**
 * 该文件可自行根据业务逻辑进行调整
 */
import type { RequestClientOptions } from '@vben/request';

import { useAppConfig } from '@vben/hooks';
import { preferences } from '@vben/preferences';
import {
  authenticateResponseInterceptor,
  defaultResponseInterceptor,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@vben/request';
import { useAccessStore } from '@vben/stores';

import { message } from 'ant-design-vue';

import { useAuthStore } from '#/store';

import { refreshTokenApi } from './core';
import { router } from '#/router';

const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

// console.log(apiURL,'请求地址')

function createRequestClient(baseURL: string, options?: RequestClientOptions) {
  const client = new RequestClient({
    ...options,
    baseURL,
  });

  /**
   * 重新认证逻辑
   */
  async function doReAuthenticate() {
    // console.warn('Access token or refresh token is invalid or expired. ');
    const accessStore = useAccessStore();
    const authStore = useAuthStore();
    accessStore.setAccessToken(null);
    if (
      preferences.app.loginExpiredMode === 'modal' &&
      accessStore.isAccessChecked
    ) {
      accessStore.setLoginExpired(true);
    } else {
      await authStore.logout();
    }
  }

  /**
   * 刷新token逻辑
   */
  async function doRefreshToken() {
    const accessStore = useAccessStore();
    const resp = await refreshTokenApi();
    const newToken = resp.data;
    accessStore.setAccessToken(newToken);
    return newToken;
  }

  function formatToken(token: null | string) {
    return token ? `Bearer ${token}` : null;
  }

  // 请求头处理
  client.addRequestInterceptor({
    fulfilled: async (config) => {
      // console.log('config',config)
      const accessStore = useAccessStore();
      let token = localStorage.getItem('token');
      let tenantCode = localStorage.getItem('tenantCode');
      token = JSON.parse(token)
      // console.log(token,"token")
      if(config.url == "/loan/contract_h5/upload" || config.url == "/access/info/multi-import" || config.url == "/loan/contract-template/upload" || config.url == "/loan/contract/application/upload"){
         config.headers['Content-Type'] = 'multipart/form-data'
      }
      if(token){
       config.headers['ithings-token'] = token.accessToken;
      }
      config.headers['ithings-tenant-code'] = tenantCode;
      // if(tenantCode){
      //  config.url == "/user/self/profile/update" ? '' :
      //  config.url == "/user/self/module/index" ? '' :
      //  config.url == "/user/self/profile/read" ? '' :
      //   config.headers['tenant-code'] = tenantCode;
      // }
      // else{
      //   router.push('/auth/login')
      // }
      // config.headers.Authorization = formatToken(accessStore.accessToken);
      config.headers['Accept-Language'] = preferences.app.locale;
      // console.log("headers",config)
      return config;
    },
  });

  // 处理返回的响应数据格式
  client.addResponseInterceptor({
    // defaultResponseInterceptor({
    //   codeField: 'code',
    //   dataField: 'data',
    //   successCode: 0,
    // }),
     fulfilled: (response) => {
      const { data: responseData, status } = response;
      // console.log(responseData)
      //  if (responseData.code >= 401400 && responseData.code < 402000) {
      //   console.log("跳转到登录页面",responseData.code)
      //   // router.go('/auth/login')
      //   router.push('/auth/login');
      //   return
      // }
      // if(response.data.code == 1000007){
      //   // router.push('/auth/login')
      //   console.log('尚未登录')
      //   return
      // }
      // TODO 根据Kratos进行定制
      if (status >= 200 && status < 400) {
        return responseData;
      }


      const { code } = responseData;
      if (code !== null) {
        throw Object.assign({}, responseData, { responseData });
      }

      console.error('parse HttpResponse failed!', response);
      throw Object.assign({}, response, { response });
    },
  });

  // token过期的处理
  client.addResponseInterceptor(
    authenticateResponseInterceptor({
      client,
      doReAuthenticate,
      doRefreshToken,
      enableRefreshToken: preferences.app.enableRefreshToken,
      formatToken,
    }),
  );

  // 通用的错误处理,如果没有进入上面的错误处理逻辑，就会进入这里
  client.addResponseInterceptor(
    errorMessageResponseInterceptor((msg: string, error) => {
      console.log('error',error.code)
      if(error.code == "ECONNABORTED" || error.code == "ERR_NETWORK"){
      // if(error.code == "ERR_NETWORK"){
        router.push('/demos/fallback/500')
        console.log("服务器挂")
        return;
      }
      // if(error.code == "ECONNABORTED"){
      //   router.push('/console')
      // }
      console.log(error.status)
      
      if(error.status == '404'){
        // localStorage.setItem("userInfo","null")
        // localStorage.setItem("token","null")
        // router.push('/auth/login')
        return;
      }
      // 这里可以根据业务进行定制,你可以拿到 error 内的信息进行定制化处理，根据不同的 code 做不同的提示，而不是直接使用 message.error 提示 msg
      // 当前mock接口返回的错误字段是 error 或者 message
      const responseData = error?.response?.data ?? {};
      const errorMessage = responseData?.error ?? responseData?.message ?? '';
      // 如果没有错误信息，则会根据状态码进行提示
      message.error(errorMessage || msg);
    }),
  );
  console.log("client",client)
  return client;
}

export const requestClient = createRequestClient(apiURL, {
  responseReturn: 'data',
});

export const baseRequestClient = new RequestClient({ baseURL: apiURL });
