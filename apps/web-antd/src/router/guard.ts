import type { Router } from 'vue-router';
import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
import { startProgress, stopProgress } from '@vben/utils';
import { ref } from 'vue'
import { accessRoutes, coreRouteNames } from '#/router/routes';
import { useAuthStore } from '#/store';

import { generateAccess } from './access';
import { getAllMenusApi,editUserSelfInfo } from '#/api'
import { message } from 'ant-design-vue';
import { handleIsCode } from '#/common'
// import { router } from '#/router';

/**
 * 通用守卫配置
 * @param router
 */
function setupCommonGuard(router: Router) {
  // 记录已经加载的页面
  const loadedPaths = new Set<string>();
  router.beforeEach((to) => {
    to.meta.loaded = loadedPaths.has(to.path);

    // 页面加载进度条
    if (!to.meta.loaded && preferences.transition.progress) {
      startProgress();
    }
    return true;
  });

  router.afterEach((to) => {
    // 记录页面是否加载,如果已经加载，后续的页面切换动画等效果不在重复执行
    // console.log("路由跳转",to)
    // 关闭页面加载进度条
    if (preferences.transition.progress) {
      stopProgress();
    }
    if(to.path.indexOf('/auth/login') != -1){
      
    }
    if(to.path == "/auth/login")return;
    loadedPaths.add(to.path);
    getMenuList();
    userSelft();
  });
}

/**
 * 权限访问守卫配置
 * @param router
 */
function setupAccessGuard(router: Router) {
    // console.log('from',router)
  router.beforeEach(async (to, from) => {
    const accessStore = useAccessStore();
    const userStore = useUserStore();
    const authStore = useAuthStore();

    // 基本路由，这些路由不需要进入权限拦截
    if (coreRouteNames.includes(to.name as string)) {
      if (to.path === LOGIN_PATH && accessStore.accessToken) {
        return decodeURIComponent(
          (to.query?.redirect as string) ||
            userStore.userInfo?.homePath ||
            preferences.app.defaultHomePath,
        );
      }
      return true;
    }

    // accessToken 检查
    if (!accessStore.accessToken) {
      // 明确声明忽略权限访问权限，则可以访问
      if (to.meta.ignoreAccess) {
        return true;
      }

      // 没有访问权限，跳转登录页面
      if (to.fullPath !== LOGIN_PATH) {
        return {
          path: LOGIN_PATH,
          // 如不需要，直接删除 query
          query:
            to.fullPath === preferences.app.defaultHomePath
              ? {}
              : { redirect: encodeURIComponent(to.fullPath) },
          // 携带当前跳转的页面，登录后重新跳转该页面
          replace: true,
        };
      }
      return to;
    }

    // 是否已经生成过动态路由
    if (accessStore.isAccessChecked) {
      return true;
    }

    // 生成路由表
    // 当前登录用户拥有的角色标识列表
    // const userInfo = userStore.userInfo || (await authStore.fetchUserInfo());
    const userInfo = userStore.userInfo || {roles:null};
    const userRoles = userInfo.roles ?? [];

    // 生成菜单和路由
    const { accessibleMenus, accessibleRoutes } = await generateAccess({
      roles: userRoles,
      router,
      // 则会在菜单中显示，但是访问会被重定向到403
      routes: accessRoutes,
    });
    
    //获取菜单栏数据
    // 保存菜单信息和路由信息
    // console.log("动态路由",accessibleMenus)
    // accessStore.setAccessMenus(accessibleMenus);
    accessStore.setAccessRoutes(accessibleRoutes);
    accessStore.setIsAccessChecked(true);
    const redirectPath = (from.query.redirect ??
      (to.path === preferences.app.defaultHomePath
        ? userInfo.homePath || preferences.app.defaultHomePath
        : to.fullPath)) as string;
      console.log('redirectPath',redirectPath)
    return {
      ...router.resolve(decodeURIComponent(redirectPath)),
      replace: true,
    };
  });
}

async function userSelft() {
  let info = localStorage.getItem('userSelft')
  await editUserSelfInfo(JSON.parse(info))
}

/**
 * 获取不同模块的左侧导航数据
 * 
 */
const isExecution = ref<boolean>(true);
async function getMenuList(){
    if(!isExecution.value) return;
    let modelType = localStorage.getItem('moduleCode')
    if(!modelType)return;
    const accessStore = useAccessStore();//
    const { code ,data ,msg } = await getAllMenusApi({"moduleCode":modelType});
    if(!handleIsCode(code)){
      isExecution.value = false;
      message.error(msg)
      return
    }
    data.list = data.list?.map((item:any) => {
      item.children = item.children?.filter((obj:any) => obj.hideInMenu != 1)
      return item
    })
    data.list != null ? accessStore.setAccessMenus(data.list) : ''; 
    // console.log("导航",accessStore.accessMenus)
    data.list != null ? localStorage.setItem('routers',JSON.stringify(data.list)) : ''; 
}


/**
 * 项目守卫配置
 * @param router
 */
function createRouterGuard(router: Router) {
  /** 通用 */
  setupCommonGuard(router);
  /** 权限访问 */
  setupAccessGuard(router);
  // console.log("权限访问")
}

export { createRouterGuard };
