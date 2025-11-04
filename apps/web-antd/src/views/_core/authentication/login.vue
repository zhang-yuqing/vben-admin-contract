<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { BasicOption } from '@vben/types';
import { useRouter } from 'vue-router';

import { computed,ref, markRaw, onMounted } from 'vue';

import { AuthenticationLogin, SliderCaptcha, z } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { Md5 } from 'ts-md5';

import { message } from 'ant-design-vue';
import { useAuthStore } from '#/store';
import { useAccessStore, useUserStore } from '@vben/stores';
import { getCodeImage,loginApi,getModelMenus,resetPassWord } from  '#/api'

import { handleIsCode } from  '#/common'


defineOptions({ name: 'Login' });

const authStore = useAuthStore();
const userStore = useUserStore();
const router = useRouter();
const accessStore = useAccessStore();
const loginLoading = ref(false); 

// const MOCK_USER_OPTIONS: BasicOption[] = [
//   {
//     label: 'Super',
//     value: 'vben',
//   },
//   {
//     label: 'Admin',
//     value: 'admin',
//   },
//   {
//     label: 'User',
//     value: 'jack',
//   },
// ];

// const formSchema = computed((): VbenFormSchema[] => {
//   return [
//     // {
//     //   component: 'Switch',
//     //   componentProps: {
//     //     class: 'w-auto ml-auto color-red',
//     //   },
//     //   fieldName: 'switch',
//     //   children: ['租户'],
//     //   label: '租户',
//     // },
//     {
//       component: 'VbenSelect',
//       componentProps: {
//         options: MOCK_USER_OPTIONS,
//         placeholder: $t('authentication.selectAccount'),
//       },
//       fieldName: 'selectAccount',
//       label: $t('authentication.selectAccount'),
//       rules: z
//         .string()
//         .min(1, { message: $t('authentication.selectAccount') })
//         .optional()
//         .default('vben'),
//     },
//     {
//       component: 'VbenInput',
//       componentProps: {
//         placeholder: $t('authentication.usernameTip'),
//       },
//       dependencies: {
//         trigger(values, form) {
//           if (values.selectAccount) {
//             const findUser = MOCK_USER_OPTIONS.find(
//               (item) => item.value === values.selectAccount,
//             );
//             if (findUser) {
//               form.setValues({
//                 password: '123456',
//                 username: findUser.value,
//               });
//             }
//           }
//         },
//         triggerFields: ['selectAccount'],
//       },
//       fieldName: 'username',
//       label: $t('authentication.username'),
//       rules: z.string().min(1, { message: $t('authentication.usernameTip') }),
//     },
//     {
//       component: 'VbenInputPassword',
//       componentProps: {
//         placeholder: $t('authentication.password'),
//       },
//       fieldName: 'password',
//       label: $t('authentication.password'),
//       rules: z.string().min(1, { message: $t('authentication.passwordTip') }),
//     },
//     // {
//     //   component: markRaw(SliderCaptcha),
//     //   fieldName: 'captcha',
//     //   rules: z.boolean().refine((value) => value, {
//     //     message: $t('authentication.verifyRequiredTip'),
//     //   }),
//     // },
//   ];
// });

// const formSchema = ref([
//     // {
//     //   component: 'VbenSelect',
//     //   componentProps: {
//     //     options: MOCK_USER_OPTIONS,
//     //     placeholder: $t('authentication.selectAccount'),
//     //   },
//     //   fieldName: 'selectAccount',
//     //   label: $t('authentication.selectAccount'),
//     //   rules: z
//     //     .string()
//     //     .min(1, { message: $t('authentication.selectAccount') })
//     //     .optional()
//     //     .default('vben'),
//     // },
//     {
//       component: 'VbenInput',
//       componentProps: {
//         placeholder: $t('authentication.usernameTip'),
//       },
//       dependencies: {
//         trigger(values, form) {
//           if (values.selectAccount) {
//             const findUser = MOCK_USER_OPTIONS.find(
//               (item) => item.value === values.selectAccount,
//             );
//             if (findUser) {
//               form.setValues({
//                 password: '123456',
//                 username: findUser.value,
//               });
//             }
//           }
//         },
//         triggerFields: ['selectAccount'],
//       },
//       fieldName: 'username',
//       label: $t('authentication.username'),
//       rules: z.string().min(1, { message: $t('authentication.usernameTip') }),
//     },
//     {
//       component: 'VbenInputPassword',
//       componentProps: {
//         placeholder: $t('authentication.password'),
//       },
//       fieldName: 'password',
//       label: $t('authentication.password'),
//       rules: z.string().min(1, { message: $t('authentication.passwordTip') }),
//     }
// ]);

// const handleSwitchFrom = (e) => {
//   if(!e){
//     console.log('租户为false')
    
//     formSchema.value[0].fieldName == 'tenantcode' ? formSchema.value = formSchema.value.slice(1) : '';
//     return;
//   };
//   formSchema.value.unshift({
//       component: 'VbenInput',
//       componentProps: {
//         placeholder: $t('authentication.tenant'),
//       },
//       dependencies: {
//         trigger(values, form) {
//           form.setValues({
//             tenantcode: 'default',
//           });
//         },
//         triggerFields: ['selectAccount'],
//       },
//       fieldName: 'tenantcode',
//       label: $t('authentication.tenant')
//       // rules: z.string().min(1, { message: $t('authentication.tenant') })
//   })
//   console.log(formSchema.value)
// }
const submitAuth = async(obj) => {
  localStorage.setItem("tenantCode",obj.tenantCode)
  obj.password = Md5.hashStr(obj.passwordValue)
  console.log("登陆测试函数",obj)
  const { code,data,msg } = await loginApi(obj)
  if(!handleIsCode(code)){
     message.error(msg);
     getCodeImg();
     obj.code = ""
    return
  }
  accessStore.setAccessToken(data.token);
  userStore.setUserInfo(data);

  // userStore.setUserInfo(data);
  // authStore.authLogin(obj)
  getMenuModel();
  localStorage.setItem("token",JSON.stringify(data.token))
  localStorage.setItem("userInfo",JSON.stringify(data))
  router.push('/console');
  // router.push(
  //   userInfo.homePath || preferences.app.defaultHomePath,
  // )
}

const getMenuModel = async () => {
  const { code,data,msg } = await getModelMenus();
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  localStorage.setItem("modelMenuInfo",JSON.stringify(data.list))
}

const loginChildren = ref(null);
const getCodeImg = async () => {
  const parameters = {"type":"image","use":"login","account":""}
  const {code,data,msg} = await getCodeImage(parameters);
  handleIsCode(code) == true ? loginChildren.value.setImageInfo(data) :  message.error(msg);
  console.log("缓存数据",authStore)
}
const handleSwitch = (val) => {
  console.log(val)
  val == false ? localStorage.setItem("tenantCode","default") : '';
}

const resetPwdFunc = async (obj) => {
  // console.log(obj)
  const {code,data,msg} = await resetPassWord(obj)
  if(!handleIsCode(code)){
    message.error(msg)
    return;
  }
  loginChildren.value.setLogin()
}

onMounted(() => {
  localStorage.clear('userInfo');
  localStorage.clear('token');
  getCodeImg()
})
</script>

<template>
  <AuthenticationLogin
    ref="loginChildren"
    :form-schema="formSchema"
    :loading="authStore.loginLoading"
    @submit="submitAuth"
    @getCodeImg="getCodeImg"
    @handleSwitch="handleSwitch"
    @resetPwd="resetPwdFunc"
  />
   <!-- @submit="authStore.authLogin" -->
</template>
