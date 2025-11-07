<script lang="ts" setup>
import { EyeOutlined } from '@ant-design/icons-vue';
import { SquaresUnite } from '@vben/icons';
import { computed, ref, watch } from 'vue';
import { $t } from '#/locales';
import useClipboard from 'vue-clipboard3'

import { Button, Image, Switch, Tag,Upload,message } from 'ant-design-vue';
import { AuthenticationLoginExpiredModal,useVbenDrawer, VbenButton } from '@vben/common-ui';
import userInfoComponent from '#/layouts/component/userInfo.vue'


const [Drawer, drawerApi] = useVbenDrawer({
  onConfirm() {
    console.log("点击确认按钮")
  },
});

const userInfo = ref('{}');
userInfo.value = localStorage.getItem("userInfo");//userStore.userInfo.info
userInfo.value = JSON.parse(userInfo.value);
const imageUrl = ref(import.meta.env.VITE_FILE_API_URL)
const userImage = imageUrl.value + userInfo.value?.info.headImg 
const viewInfo = () => {
  drawerApi.open()
}

const tenantCode = localStorage.getItem('tenantCode')
//复制内容
const { toClipboard } = useClipboard()
const copyInfo = (val) => {
  console.log(val)
   toClipboard(val);
   message.success($t('ui.widgets.userInfo.copyMsg'));
}

</script>
<template>
<div>
  <div class="flex">
    <div class="user-img">
      <Image class="user-imgs" style="border-radius:50%" :src="userImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
    </div>
    <div class="user-info pl-20">
      <div class="user-name font-14 color-gray flex pointer" @click="copyInfo(userInfo?.info.userName || '' )">{{ userInfo?.info.userName || '' }} <SquaresUnite class="ml-10" size="14"/></div>
      <div class="user-id mt-10 font-12 color-gray flex pointer" @click="copyInfo(userInfo?.info.userID || '' )">{{$t('ui.widgets.userInfo.accountID')}} : {{ userInfo?.info.userID || '' }} <SquaresUnite class="ml-10" size="14"/></div>
      <div class="user-code mt-10 font-12 color-gray flex" @click="copyInfo(tenantCode || '' )">{{$t('ui.widgets.userInfo.tenantCode')}} : {{ tenantCode || '' }} <SquaresUnite class="ml-10" size="14"/></div>
    </div>
    <div class="user-detail m-l-auto">
      <EyeOutlined class="color-processing font-14" @click="viewInfo"/>
    </div>
  </div>
  <Drawer class="w-[600px]" :title="$t('ui.widgets.userInfo.title')" :showCancelButton="false" :showConfirmButton="false"> 
    <userInfoComponent />
  </Drawer>
</div>
  
</template>
<style lang="less" scoped>
.user-img{
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: plum;
}
.user-info{
  width: calc(100% - 90px);
}
.user-detail{
  text-align: right;
  width: 20px;
}
.user-imgs{
  width: 100%;
  height: 100%;
  border-radius: 50%;
}
</style>
