<script lang="ts" setup>
import { ref,onMounted,h,nextTick,onUnmounted } from "vue";
import { Input, message,Button,Select,Tag,Tabs,Popconfirm,Alert  } from "ant-design-vue";
import { MacCommandOutlined,LaptopOutlined,LayoutOutlined,FolderOutlined,FolderTwoTone,FolderFilled } from '@ant-design/icons-vue';
import { notification } from 'ant-design-vue'
import { $t } from '#/locales';
import { getModelMenus,getAllMenusApi } from '#/api'
import { handleIsCode } from '#/common'

import { useRoute,useRouter } from 'vue-router';

import { useAuthStore } from '#/store';
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const active = ref('')
const moduleData = ref(null)
const getList = async () => {
  const { code,data,msg } = await getModelMenus();
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  moduleData.value = data.list
  localStorage.setItem("modelMenuInfo",JSON.stringify(data.list))
}

const switchModel = (url,obj) => {
  console.log(obj)
  // let info = JSON.stringify(obj)
  localStorage.setItem('moduleCode',obj.code)
  localStorage.setItem('modulePath',obj.path)
  switch (url) {
    case "system":
       active.value = '/' + url
      //  router.push('/user-manage')
       getMenu();
      break;
    case "console":
       active.value = '/' + url
       router.push('/' + url)
      break;
    default:
       active.value = '/' + url
       router.push('/' + url)
      break;
  } 
}

//获取导航列表
const getMenu = async() => {
  const { code ,data ,msg } = await getAllMenusApi({"moduleCode":localStorage.getItem('moduleCode')});
  if (code >= 401400 && code < 402000) {
    message.error(msg)
    handleLogout();
    return 
  }
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  if(!data.list) return;
  let path = data.list[0]?.children[0]?.path;
  if(!path)return
  router.push(path)
}
async function handleLogout() {
  await authStore.logout(false);
}
onMounted(() => {
  getList()
})

</script>
<template>
  <div class="flex">
    <div class="list" v-for="(item,i) in moduleData" :key="i" @click="switchModel(item.path,item)">
      <div class="list-item-icon">
        <LayoutOutlined :style="{fontSize: '32px', color: '#1677ff'}"/>
      </div>
      <div class="list-item-text">
        {{ item.name}}
      </div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.list{
  padding: 0 10px;
  margin: 0 10px 10px 10px;
  text-align: center;
  cursor: pointer;
}
</style>
