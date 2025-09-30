<script lang="ts" setup>
import { ref,onMounted,h } from "vue";

import { Input, message,Image,Button } from "ant-design-vue";
import { $t } from '#/locales';
import { editPassword } from '#/api'
import { useVbenForm } from '#/adapter/form';
import { getCodeImage } from  '#/api'
const codeImageInfo = ref({"type":"image","use":"login","account":""})

const getCodeImg = async () => {
  const parameters = {"type":"image","use":"login","account":""}
  const {code,data} = await getCodeImage(parameters);
  code == "200" ? codeImageInfo.value = data : '';
}


const userInfo = ref('{}');
userInfo.value = localStorage.getItem("userInfo");//userStore.userInfo.info
userInfo.value = JSON.parse(userInfo.value);
const phone = userInfo.value.info.phone;
const email = userInfo.value.info.email;
//表单信息
const [Form,{getValues,setValues,updateSchema  }] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  // showDefaultActions: false, //隐藏操作按钮
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 140
    // labelClass: 'w-2/6',
  },
  layout: 'horizontal',
  handleSubmit: onSubmit,
  schema: [
    {
      component: 'Input',
      fieldName: 'code',
      label: $t('ui.widgets.editUserInfo.imgCode'),
    },
    {
      component: 'Input',
      fieldName: 'oldPassword',
      disabled: false,
      label: $t('ui.widgets.editUserInfo.oldPassword'), 
    },
    {
      component: 'InputPassword',
      fieldName: 'password',
      label: $t('ui.widgets.editUserInfo.newPassword'), 
    },
    {
      component: 'InputPassword',
      fieldName: 'confirmPassword',
      label: $t('ui.widgets.editUserInfo.confirmPassword'), 
    },
  ],
  wrapperClass: 'grid-cols-1',
});

//表单信息
const [FormType] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  showDefaultActions: false, //隐藏操作按钮
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 120
    // labelClass: 'w-2/6',
  },
  layout: 'horizontal',
  schema: [
    {
      fieldName: 'account',
      label: $t('ui.widgets.editUserInfo.account'),
    },
    {
      component: 'Input',
      fieldName: 'code',
      label: $t('ui.widgets.userInfo.code'),
    },
    {
      component: 'Input',
      fieldName: 'newPassword',
      label: $t('ui.widgets.editUserInfo.newPassword'), 
    },
    {
      component: 'Input',
      fieldName: 'confirmPassword',
      label: $t('ui.widgets.editUserInfo.confirmPassword'), 
    },
  ],
  wrapperClass: 'grid-cols-1',
});

const navList = ref([
  {key: "pwd"},
  {key: "phone"},
  {key: "email"},
])

const navActive = ref<String>("pwd")


async function onSubmit(values: Record<string, any>){
  console.log(values)
  const info = {
    "type":navActive.value,
    "oldPassword":values.oldPassword,
    "codeID":codeImageInfo.value.codeID,
    "code":values.code,
    "password":values.password}
  const { code,data,msg } = await editPassword(info);
  if(!handleIsCode(code)) {
    message.error(msg);
    return
  }
}

onMounted(() => {
  getCodeImg()
})
</script>
<template>
  <div class="container">
    <div class="flex nav">
      <div :class="item.key == navActive ?'is-nav-active nav-list':'nav-list'" v-for="(item,i) in navList" :key="i" @click="navActive = item.key"> {{ 
          item.key == "pwd" ? $t('ui.widgets.editUserInfo.navPassword') : 
          item.key == "phone" ? $t('ui.widgets.editUserInfo.navPhone') :
          $t('ui.widgets.editUserInfo.navEmail')
        }} </div>
    </div>
    <div v-if="navActive == 'pwd'">
      <Form>
        <template #code="slotProps">
          <div class="flex w-100">
            <div class="group-input">
              <Input :placeholder="$t('ui.widgets.userInfo.placeholder')" v-bind="slotProps" />
            </div>
            <div class="group-btn text-right">
             <div class="auth-code" @click="getCodeImg"><Image :preview="false" :src="codeImageInfo.url" class="code-image"/></div>
            </div>
          </div>
        </template>
      </Form>
    </div>
    <div v-else>
      <FormType>
        <template #account="slotProps">
          <div class="flex w-100">
            <div class="group-input" v-bind="slotProps">
              {{ navActive == 'phone' ? phone || '188XXXXXXXX' : email || 'XXXXXXX@163.com' }}
            </div>
            <div class="group-btn text-right">
              <Button type="primary" @click="bindCodeBtn('email')">{{$t('ui.widgets.editUserInfo.sendCode')}}</Button>
            </div>
          </div>
        </template>
      </FormType>
    </div>
  </div>
</template>
<style lang="less" scoped>
.nav{
  width: 90%;
  height: 30px;
  margin: auto;
  margin-bottom: 20px;
  line-height: 24px;
  // border-bottom: 1px solid #eee;
}
.nav-list {
  font-size: 14px;
  margin-right: 40px;
  cursor: pointer;
  z-index: 2;
}
.group-input{
  width: 50%;
  font-size: 12px;
  line-height: 32px;
}
.group-btn{
  width: 50%;
}
</style>
