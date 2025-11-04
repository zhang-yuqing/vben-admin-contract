<script setup lang="ts">
import type { Recordable } from '@vben/types';

import type { VbenFormSchema } from '@vben-core/form-ui';

import type { AuthenticationProps } from './types';

import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { MenuProps } from '@vben-core/menu-ui';
import { Switch,Menu,Radio,RadioGroup,RadioButton,Form,FormItem ,Input,InputPassword,Image,Button,message,Steps } from 'ant-design-vue';
import { $t } from '@vben/locales';

import { useVbenForm } from '@vben-core/form-ui';
import { VbenButton, VbenCheckbox } from '@vben-core/shadcn-ui';

import Title from './auth-title.vue';
import ThirdPartyLogin from './third-party-login.vue';


// import { authLogin } from '../../../../../../../apps/web-antd/src/api/index'

interface Props extends AuthenticationProps {
  formSchema?: VbenFormSchema[];
}

defineOptions({
  name: 'AuthenticationLogin',
});

const props = withDefaults(defineProps<Props>(), {
  codeLoginPath: '/auth/code-login',
  forgetPasswordPath: '/auth/forget-password',
  formSchema: () => [],
  loading: false,
  qrCodeLoginPath: '/auth/qrcode-login',
  registerPath: '/auth/register',
  showCodeLogin: true,
  showForgetPassword: true,
  showQrcodeLogin: true,
  showRegister: true,
  showRememberMe: true,
  showThirdPartyLogin: true,
  submitButtonText: '',
  subTitle: '',
  title: '',
});

const emit = defineEmits<{
  submit: [Recordable<any>];
}>();

const [Form, formApi] = useVbenForm(
  reactive({
    commonConfig: {
      hideLabel: true,
      hideRequiredMark: true,
    },
    schema: computed(() => props.formSchema),
    showDefaultActions: false,
  }),
);
const router = useRouter();

const REMEMBER_ME_KEY = `REMEMBER_ME_USERNAME_${location.hostname}`;

const localUsername = localStorage.getItem(REMEMBER_ME_KEY) || '';

const rememberMe = ref(!!localUsername);


// const authStore = useAuthStore();
const handleSubmit = async() => {
  // console.log(authStore)
  // const res = await authLogin()
  // console.log(res)
  // const { valid } = await formApi.validate();
  // const values = await formApi.getValues();
  // if (valid) {
  //   localStorage.setItem(
  //     REMEMBER_ME_KEY,
  //     rememberMe.value ? values?.username : '',
  //   );
    if(!isValue())return;
    
    emit('submit', formInfo.value);
  // }
}
const resetPassword = ref(0)
const handleNext = async() => {
  resetFormInfo.value.type = resetPwdSwitch.value == false ? "email" : "phone";
  resetFormInfo.value.codeID = formInfo.value.codeID
  console.log(resetFormInfo.value)
  emit('resetPwd', resetFormInfo.value)
  // const { code,data,msg } = await resetPassWord(resetFormInfo.value);
  // console.log(code,data,msg)
}

const isValue = () => {
  let state = true;
  if(!formInfo.value.account){
    message.error($t('authentication.accountTips'));
    state = false
  }
  if(!formInfo.value.passwordValue){
    message.error($t('authentication.passwordTip'));
    state = false;
  }
  if(!formInfo.value.code){
    message.error($t('authentication.imageCode'));
    state = false;
  }
  return state;
}

function handleGo(path: string) {
  router.push(path);
}

const tenantCode = ref('default')
const tenantType = ref(false)
const codeImageInfo = ref({"type":"image","use":"login","account":""})

const handleSwitch = (e) => {
  tenantType.value = e
  if(!e){
    formInfo.value.tenantCode = "default"
  }
  // if(e) tenantCode.value = 'default';
  emit('handleSwitch',e)
}
const menuList = ref<MenuProps['items']>([
    { key: 'pwd',  },
    { key: 'phone',  },
    {  key: 'email',  },
    { key: 'wechat',  }
])

const isLogin = ref(true)

const loginType = ref("pwd")

const formInfo = ref({
  "account": "",
  "pwdType": 2,
  "passwordValue": "",
  "password": "",
  "loginType": loginType.value,
  "code": "",
  "codeID": "",
  "isSsl": 2,
  "tenantCode": "default"
}) 

const setImageInfo = (obj) => {
  codeImageInfo.value = obj;
  formInfo.value.codeID = obj.codeID;
}

const setLogin = () =>{
  isLogin.value = true;
}

const showImageCode = ref(false);

const getCode = () => {
  if(!formInfo.value.account){
    message.error($t('authentication.mobileTip'));
    return
  }
  emit('getCodeImg');
  showImageCode.value = true;
}

const switchImage = () => {
  emit('getCodeImg')
}
 
const switchNav = (val) => {
  loginType.value = val;
  emit('getCodeImg')
}

onMounted(() => {
  if (localUsername) {
    formApi.setFieldValue('username', localUsername);
  }
});
const resetPwdSwitch = ref(false)

const resetFormInfo = ref({
  type: "",
  account:"",
  code:"",
  codeID:"",
  password:"",
})
const handleResetPwdSwitch = () => {
   
}

defineExpose({
  getFormApi: () => formApi,
  setImageInfo,
  setLogin

});

</script>

<template>
  <div @keydown.enter.prevent="handleSubmit">
    <slot name="title">
      <Title v-if="isLogin">
        <slot name="title">
          {{ title || `${$t('authentication.welcomeBack')} 👋🏻` }}
        </slot>
        <template #desc>
          <span class="text-muted-foreground">
            <slot name="subTitle">
              {{ subTitle || $t('authentication.loginSubtitle') }}
            </slot>
          </span>
          <div class="text-right mt-10">
              <Switch 
                @click="handleSwitch"
                v-model:checked="tenantCode"
                :checked-children="$t('authentication.tenant')"
                :un-checked-children="$t('authentication.tenant')"
                class="ml-auto"
              />
          </div>
          <div class="mt-20">
            <div class="login-tabs flex">
              <div v-for="(item,i) in menuList" :key="i" :value="item.key" :class="loginType ===  item.key ? 'nav-list-item is-nav-active' : 'nav-list-item'" @click="switchNav(item.key)">
                {{ item.key == 'pwd' ? $t('authentication.navTitle1') : item.key == 'phone' ? 
                  $t('authentication.navTitle2') : item.key == 'email' ? 
                  $t('authentication.navTitle3') : $t('authentication.navTitle4')
                }}
              </div>
            </div>
            <!-- <Menu v-model="current" mode="horizontal" :items="menuList"/> -->
            <div v-if="loginType == 'pwd'" class="mt-20">
              <a-form
                :model="formInfo"
                name="basic"
                :label-col="{ span: 8 }"
                :wrapper-col="{ span: 16 }"
                autocomplete="off"
              >
                <FormItem name="tenantCode" v-if="tenantType">
                  <Input class="login-input" v-model:value="formInfo.tenantCode" :placeholder="$t('authentication.tenant')" />
                </FormItem>
                <FormItem>
                  <Input class="login-input" v-model:value="formInfo.account" :placeholder="$t('authentication.account')"/>
                </FormItem>
                <FormItem>
                  <InputPassword class="login-input" v-model:value="formInfo.passwordValue" :placeholder="$t('authentication.password')"/>
                </FormItem>
                <FormItem>
                  <div class="p-relative">
                    <Input class="login-input" v-model:value="formInfo.code" :placeholder="$t('authentication.imageCode')"/>
                    <!--  -->
                    <div class="auth-code" @click="switchImage"><Image :preview="false" :src="codeImageInfo.url" class="code-image"/></div>
                  </div>
                </FormItem>
              </a-form>
            </div>
            <div v-else-if="loginType == 'phone'" class="mt-20">
              <a-form
                :model="formInfo"
                name="basic"
                :label-col="{ span: 8 }"
                :wrapper-col="{ span: 16 }"
                autocomplete="off"
              >
                <FormItem>
                  <Input class="login-input" v-model:value="formInfo.account" :placeholder="$t('authentication.mobileTip')"/>
                </FormItem>
                <FormItem v-if="showImageCode">
                  <div class="p-relative">
                    <Input class="login-input" v-model:value="formInfo.code" :placeholder="$t('authentication.imageCode')"/>
                    <!--  -->
                    <div class="auth-code" @click="switchImage"><Image :preview="false" :src="codeImageInfo.url" class="code-image"/></div>
                  </div>
                </FormItem>
                <FormItem>
                  <div class="p-relative flex">
                    <div class="code-con">
                      <Input class="login-input" v-model:value="formInfo.code" :placeholder="$t('authentication.sendCode')"/>
                    </div>
                    <!--  -->
                    <div class="getcode-con">
                      <Button class="code-btn" type="primary" @click="getCode">{{ $t('authentication.sendCode') }}</Button>
                    </div>
                  </div>
                </FormItem>
              </a-form>
            </div>
            <div v-else-if="loginType == 'email'" class="mt-20">
              <a-form
                :model="formInfo"
                name="basic"
                :label-col="{ span: 8 }"
                :wrapper-col="{ span: 16 }"
                autocomplete="off"
              >
                <FormItem>
                  <Input class="login-input" v-model:value="formInfo.account" :placeholder="$t('authentication.emailTip')"/>
                </FormItem>
                <FormItem v-if="showImageCode">
                  <div class="p-relative">
                    <Input class="login-input" v-model:value="formInfo.code" :placeholder="$t('authentication.imageCode')"/>
                    <div class="auth-code" @click="switchImage"><Image :preview="false" :src="codeImageInfo.url" class="code-image"/></div>
                  </div>
                </FormItem>
                <FormItem>
                  <div class="p-relative flex">
                    <div class="code-con">
                      <Input class="login-input" v-model:value="formInfo.code" :placeholder="$t('authentication.sendCode')"/>
                    </div> 
                    <div class="getcode-con">
                      <Button class="code-btn" type="primary" @click="getCode">{{ $t('authentication.sendCode') }}</Button>
                    </div>
                  </div>
                </FormItem>
              </a-form>
            </div>
            <div v-else class="mt-20">
              <div class="developing">
                {{ $t('page.development') }}  ...
              </div> 
            </div>
          </div>
        </template>
      </Title>
      <Title v-else>
        <template #desc>
          <div class="my-20 text-center font-bold color-white p-relative" style="font-size:20px">
            {{ $t('page.auth.resetPassword') }}
            <div class="reset-close-btn" @click="isLogin = true">×</div>
          </div>
          <!-- <Steps
            :current="resetPassword"
            size="small"
            :items="[{title: $t('authentication.navVerify1')},{title:$t('authentication.navVerify2')},{title:$t('authentication.navVerify3')}]"
          ></Steps> -->
          <div class="my-20 ">
          </div>
          <a-form
            :model="formInfo"
            name="basic"
            :label-col="{ span: 8 }"
            :wrapper-col="{ span: 16 }"
            autocomplete="off"
          >
          <!-- <Switch 
                @click="handleSwitch"
                v-model:checked="tenantCode"
                :checked-children="$t('authentication.tenant')"
                :un-checked-children="$t('authentication.tenant')"
                class="ml-auto"
              /> -->
            <FormItem>
              <Switch 
                @click="handleResetPwdSwitch"
                v-model:checked="resetPwdSwitch"
                :checked-children="$t('authentication.mobile')"
                :un-checked-children="$t('authentication.email')"
                class="ml-auto"
              />
            </FormItem>
            <FormItem>
              <Input class="login-input" v-model:value="resetFormInfo.account" :placeholder="resetPwdSwitch == true ?  $t('authentication.mobileTip'):$t('authentication.emailTip')"/>
            </FormItem>
            <FormItem><!-- v-if="showImageCode" -->
              <div class="p-relative">
                <Input class="login-input" v-model:value="resetFormInfo.code" :placeholder="$t('authentication.imageCode')"/>
                <div class="auth-code" @click="switchImage"><Image :preview="false" :src="codeImageInfo.url" class="code-image"/></div>
              </div>
            </FormItem>
            <FormItem>
              <Input class="login-input" v-model:value="resetFormInfo.password" :placeholder="$t('authentication.navVerify2')"/>
            </FormItem>
            <!-- <FormItem>
              <div class="p-relative flex">
                <div class="code-con">
                  <Input class="login-input" v-model:value="formInfo.code" :placeholder="$t('authentication.sendCode')"/>
                </div> 
                <div class="getcode-con">
                  <Button class="code-btn" type="primary" @click="getCode">{{ $t('authentication.sendCode') }}</Button>
                </div>
              </div>
            </FormItem> -->
          </a-form>
        </template>
      </Title>
    </slot>
    
    <!-- <Form /> -->

    <!-- <div
      v-if="showRememberMe || showForgetPassword"
      class="mb-6 flex justify-between"
    >
      <div class="flex-center">
        <VbenCheckbox
          v-if="showRememberMe"
          v-model:checked="rememberMe"
          name="rememberMe"
        >
          {{ $t('authentication.rememberMe') }}
        </VbenCheckbox>
      </div>

      <span
        v-if="showForgetPassword"
        class="vben-link text-sm font-normal"
        @click="handleGo(forgetPasswordPath)"
      >
        {{ $t('authentication.forgetPassword') }}
      </span>
    </div> -->
    <div v-if="isLogin">
        <VbenButton
          :class="{
            'cursor-wait': loading,
          }"
          :loading="loading"
          aria-label="login"
          class="w-full"
          @click="handleSubmit"
        >
          {{ submitButtonText || $t('common.login') }}
        </VbenButton>

        <div class="text-right mt-20" @click="isLogin = false" style="color:#006be6">
          {{ $t('authentication.forgetPassword')}}
        </div>
    </div>
    <div v-if="!isLogin">
        <VbenButton
          :class="{
            'cursor-wait': loading,
          }"
          :loading="loading"
          aria-label="login"
          class="w-full"
          @click="handleNext"
        >
          {{ submitButtonText || $t('common.save') }}
        </VbenButton>
    </div>
    <!-- <div
      v-if="showCodeLogin || showQrcodeLogin"
      class="mb-2 mt-4 flex items-center justify-between"
    >
      <VbenButton
        v-if="showCodeLogin"
        class="w-1/2"
        variant="outline"
        @click="handleGo(codeLoginPath)"
      >
        {{ $t('authentication.mobileLogin') }}
      </VbenButton>
      <VbenButton
        v-if="showQrcodeLogin"
        class="ml-4 w-1/2"
        variant="outline"
        @click="handleGo(qrCodeLoginPath)"
      >
        {{ $t('authentication.qrcodeLogin') }}
      </VbenButton>
    </div> -->

    <!-- 第三方登录 -->
    <!-- <slot name="third-party-login">
      <ThirdPartyLogin v-if="showThirdPartyLogin" />
    </slot>

    <slot name="to-register">
      <div v-if="showRegister" class="mt-3 text-center text-sm">
        {{ $t('authentication.accountTip') }}
        <span
          class="vben-link text-sm font-normal"
          @click="handleGo(registerPath)"
        >
          {{ $t('authentication.createAccount') }}
        </span>
      </div> 
    </slot>-->
  </div>
</template>

<style lang="scss" scoped>
.radio-btn{
  display: block;
  width: 25%;
}
</style>

