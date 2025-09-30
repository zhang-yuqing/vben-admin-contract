<script lang="ts" setup>
import type { NotificationItem } from '@vben/layouts';

import { computed, ref, watch } from 'vue';

import { AuthenticationLoginExpiredModal,useVbenDrawer, VbenButton } from '@vben/common-ui';
import { VBEN_DOC_URL, VBEN_GITHUB_URL } from '@vben/constants';
import { useWatermark } from '@vben/hooks';
import { BookOpenText, CircleHelp, MdiGithub } from '@vben/icons';
import {
  BasicLayout,
  LockScreen,
  Notification,
  UserDropdown,
} from '@vben/layouts';
import { preferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
import { openWindow } from '@vben/utils';

import { $t } from '#/locales';
import { useAuthStore } from '#/store';
import LoginForm from '#/views/_core/authentication/login.vue';
import userInfoComponent from './component/userInfo.vue'
import editPasswordComponent from './component/editPassword.vue'

const componentInfo = ref(userInfoComponent);


const [Drawer, drawerApi] = useVbenDrawer({
  onConfirm() {
    console.log("点击确认按钮")
  },
});

const notifications = ref<NotificationItem[]>([
  {
    avatar: 'https://avatar.vercel.sh/vercel.svg?text=VB',
    date: '3小时前',
    isRead: true,
    message: '描述信息描述信息描述信息',
    title: '收到了 14 份新周报',
  },
  {
    avatar: 'https://avatar.vercel.sh/1',
    date: '刚刚',
    isRead: false,
    message: '描述信息描述信息描述信息',
    title: '朱偏右 回复了你',
  },
  {
    avatar: 'https://avatar.vercel.sh/1',
    date: '2024-01-01',
    isRead: false,
    message: '描述信息描述信息描述信息',
    title: '曲丽丽 评论了你',
  },
  {
    avatar: 'https://avatar.vercel.sh/satori',
    date: '1天前',
    isRead: false,
    message: '描述信息描述信息描述信息',
    title: '代办提醒',
  },
]);

const userStore = useUserStore();
const authStore = useAuthStore();
const accessStore = useAccessStore();
const { destroyWatermark, updateWatermark } = useWatermark();
const showDot = computed(() =>
  notifications.value.some((item) => !item.isRead),
);

const modelTitle = ref("");

const menus = computed(() => [
  {
    handler: () => {
      modelTitle.value = $t('ui.widgets.userInfo.title');
      componentInfo.value = userInfoComponent;
      drawerApi.open()
    },
    icon: BookOpenText,
    text: $t('ui.widgets.userInfoTitle'),
  },
  {
    handler: () => {
      modelTitle.value = $t('ui.widgets.editUserInfo.title');
      componentInfo.value = editPasswordComponent;
     drawerApi.open()
    },
    icon: CircleHelp,
    text: $t('ui.widgets.editPassword'),
  },
]);

const userInfo = ref('{info:{}}');
userInfo.value = localStorage.getItem("userInfo");//userStore.userInfo.info
userInfo.value = JSON.parse(userInfo.value);
const imageUrl = ref(import.meta.env.VITE_FILE_API_URL)
const avatar = computed(() => {
     return imageUrl.value + userInfo.value?.info.headImg ?? preferences.app.defaultAvatar;
  // return userStore.userInfo?.info.headImg ?? preferences.app.defaultAvatar;
});

async function handleLogout() {
  await authStore.logout(false);
}

function handleNoticeClear() {
  notifications.value = [];
}

function handleMakeAll() {
  notifications.value.forEach((item) => (item.isRead = true));
}

watch(
  () => preferences.app.watermark,
  async (enable) => {
    if (enable) {
      await updateWatermark({
        content: `${userStore.userInfo?.username} - ${userStore.userInfo?.realName}`,
      });
    } else {
      destroyWatermark();
    }
  },
  {
    immediate: true,
  },
);
</script>

<template>
  <BasicLayout @clear-preferences-and-logout="handleLogout">
    <template #user-dropdown>
      <UserDropdown
        :avatar
        :menus
        :text="userStore.userInfo?.realName"
        description="ann.vben@gmail.com"
        tag-text="Pro"
        @logout="handleLogout"
      />
    </template>
    <template #notification>
      <Notification
        :dot="showDot"
        :notifications="notifications"
        @clear="handleNoticeClear"
        @make-all="handleMakeAll"
      />
    </template>
    <template #extra>
      <AuthenticationLoginExpiredModal
        v-model:open="accessStore.loginExpired"
        :avatar
      >
        <LoginForm />
      </AuthenticationLoginExpiredModal>
    </template>
    <template #lock-screen>
      <LockScreen :avatar @to-login="handleLogout" />
    </template>
  </BasicLayout>
    <Drawer class="w-[600px]" :title="modelTitle" :showCancelButton="false" :showConfirmButton="false"> 
      <component  :is="componentInfo"></component>
    </Drawer>
</template>
