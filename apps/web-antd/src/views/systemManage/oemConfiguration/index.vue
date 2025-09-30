<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,InputSearch, Upload,Table,Image,Radio,SelectOption,
Card,RadioGroup,RadioButton,CheckboxGroup,Checkbox,Spin,TabPane,Textarea ,InputNumber } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
// import { ColorPicker } from "antd";

import { ColorPicker } from "vue3-colorpicker";
import "vue3-colorpicker/style.css";
import useClipboard from 'vue-clipboard3'

import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import { useVbenForm, z  } from '#/adapter/form';
import { getTenantAppInfo,editTenant,editUserProfileInfo } from '#/api' 
import { handleIsCode } from '#/common'


const tableList = ref([
  {
    data: [
      {
        label: $t('page.oemConfiguration.zhTitle'),
        key: 'title',
        type: 'input'
      },
      {
        label: $t('page.oemConfiguration.enTitle'),
        key: 'titleEn',
        type: 'input'
      },
    ]
  },
  {
    data: [
      {
        label: $t('page.oemConfiguration.color'),
        key: 'backgroundColour',
        type: 'color'
      },
      {
        label: $t('page.oemConfiguration.info'),
        key: 'companyInfo',
        type: 'input'
      },
    ]
  },
  {
    data: [
      {
        label: $t('page.oemConfiguration.filing'),
        key: 'beiAnNum',
        type: 'filing'
      },
      {
        label: $t('page.oemConfiguration.icp'),
        key: 'ICPbeiAnNum',
        type: 'input'
      },
    ]
  },
  {
    label: $t('page.oemConfiguration.filing'),
    key: 'zhTitle',
  },
])

const fromInfo = ref({})
const subFromInfo = ref({
  backgroundColour:"",
  code:"default",
  footer:"",
  name:"",
  title:"",
  titleEn:"",
  logoImg:"",
  backgroundImg:"",
})

const filingInfo = ref({
  province:"",
  beiAnNum:"",
  ICPbeiAnNum:null,
  companyInfo:"",
})
const getInfo = async () => {
  const { code,data,msg } = await getTenantAppInfo({"code":"default"})
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  fromInfo.value = data;
  filingInfo.value = JSON.parse(data.footer);
  subFromInfo.value.name = data.name
  logoImage.value = data.logoImg != false ? imageUrl.value + data.logoImg : ''
  bgImage.value = data.backgroundImg != false ? imageUrl.value + data.backgroundImg : ''
}



const provinceObj = ref({
  "jing": "京",
  "tianjing": "津",
  "shanxi": "晋",
  "xiang": "湘",
  "gan": "赣",
  "hu": "沪",
  "yu": "渝",
  "hebei": "冀",
  "liao": "辽",
  "jilin": "吉",
  "he": "黑",
  "su": "苏",
  "zhe": "浙",
  "wan": "皖",
  "min": "闽",
  "lv": "鲁",
  "henan": "豫",
  "e": "鄂",
  "qing": "青",
  "yue": "粤",
  "qong": "琼",
  "chuan": "川",
  "qian": "黔",
  "dian": "滇",
  "shan": "陕",
  "gansu": "甘",
  "zang": "藏",
  "gui": "桂",
  "nei": "内蒙古",
  "ning": "宁",
  "xin": "新",
  "gang": "港",
  "ao": "澳",
  "tai": "台"
})
// 转换逻辑：遍历对象的 key 和 value，组装成目标数组
const provinceArr = Object.entries(provinceObj.value).map(([key, value]) => ({
  label: key,   // 对象的 key 对应目标数组的 label
  value: value  // 对象的 value 对应目标数组的 value
}));

const submitInfo = async () => {
  let footer = JSON.stringify(filingInfo.value)
  // console.log(JSON.stringify(footer))
  subFromInfo.value.footer = JSON.stringify(footer);
  subFromInfo.value.backgroundImg = bgFileInfo.value.filePath
  subFromInfo.value.logoImg = logoFileInfo.value.filePath
  // console.log(subFromInfo.value)
  const { code,msg } = await editTenant(subFromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg);
    return;
  }
  message.success(msg);
}

//图片处理
const imageUrl = ref(import.meta.env.VITE_FILE_API_URL)
const uploadFileUrl = ref(import.meta.env.VITE_UPLOAD_FILE_API_URL)
const loading = ref<boolean>(false);

const token = ref('')
token.value = localStorage.getItem("token")
token.value = JSON.parse(token.value).accessToken
const requestHeaders = ref({
  "ithings-token": token.value,
  "ithings-user-role": 1,
})
function getBase64(img: Blob, callback: (base64Url: string) => void) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
}
const bgFileInfo = ref({filePath:null,fileUri:null})
const logoFileInfo = ref({filePath:null,fileUri:null})
const bgImage = ref(null)
const logoImage = ref(null);
const imgType = ref('logo')

const clickImgTypeFunc = (type) => {
  imgType.value = type;
}

const handleChange = (info: UploadChangeParam) => {
  if (info.file.status === 'uploading') {
    loading.value = true;
    return;
  }
  if (info.file.status === 'done') {
    let res = info.file.response;
    if(handleIsCode(res.code)){
      if(imgType.value == 'logo'){
       logoFileInfo.value = res.data
       logoImage.value = imageUrl.value + res.data.fileUri
      }else{
        bgFileInfo.value = res.data
        bgImage.value = imageUrl.value + res.data.fileUri
      }
      return
    }
    message.error(res.data.msg);
  }
  if (info.file.status === 'error') {
    loading.value = false;
    message.error('upload error');
  }
};

//复制内容
const { toClipboard } = useClipboard()
const copyInfo = (val) => {
   toClipboard(val);
   message.success($t('ui.widgets.userInfo.copyMsg'));
}

onMounted(() => {
  getInfo()
})

</script>

<template>
  <div class="w-100 p-20">
    <Card>
      <div class="title-con">
        {{$t('page.system.oemConfiguration')}}
      </div>
      <div class="w-100" v-for="v in tableList" :key="v">
        <div class="w-100 flex" v-if="v.data">
          <div class="tab-list-con" v-for="(item,i) in v.data" :key="i">
            <div class="label-item">
              <div class="label-title">
                {{ item.label }}
              </div>
              <div class="list-items">
                <div v-if="item.type == 'input'">
                  <Input v-model:value="subFromInfo[item.key]"></Input>
                </div>
                <div v-if="item.type == 'color'">
                  <ColorPicker v-model:pureColor="subFromInfo.backgroundColour"/>
                </div>
                <div v-if="item.type == 'filing'">
                  <InputNumber class="w-100" v-model:value="filingInfo.beiAnNum">
                    <template #addonBefore>
                      <Select style="min-width: 120px" v-model:value="filingInfo.province">
                        <SelectOption v-for="(item,i) in provinceArr" :key="i" :value="item.value">{{ $t('page.province.'+item.label) }}</SelectOption>
                      </Select>
                    </template>
                  </InputNumber>
                </div>
                <!-- {{ item.key }} number-->
              </div>
            </div>
          </div>
        </div>
        <div class="w-100" v-else>
          <div class="tab-list-con w-100" >
            <div class="label-title">
              {{ $t('page.oemConfiguration.background') }}
            </div>
            <div class="img-con" @click="clickImgTypeFunc('bg')">
              <Upload 
                name="file"
                :headers="requestHeaders"
                :show-upload-list="false"
                :action="uploadFileUrl"
                :before-upload="beforeUpload"
                @change="handleChange"> 
                  <div v-if="!bgImage" type="primary" class="img-style">
                    <div class="text-center icon-style">
                      <PlusOutlined />
                    </div>
                    {{ $t('page.common.upload') }}
                  </div>
                  <div v-else>
                    <Image class="user-imgs" style="width: 200px;height:100px;border-radius:50%" :src="bgImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
                  </div>
              </Upload>
            </div>
          </div>
          <div class="tab-list-con w-100" >
            <div class="label-title">
              {{ $t('page.oemConfiguration.logo') }}
            </div>
            <div class="img-con" @click="clickImgTypeFunc('logo')">
              <Upload 
                name="file"
                :headers="requestHeaders"
                :show-upload-list="false"
                :action="uploadFileUrl"
                :before-upload="beforeUpload"
                @change="handleChange"> 
                  <div v-if="!logoImage" type="primary" class="img-style">
                    <div class="text-center icon-style">
                      <PlusOutlined />
                    </div>
                    {{ $t('page.common.upload') }}
                  </div>
                  <div v-else>
                    <Image class="user-imgs" style="width: 200px;height:100px;border-radius:50%" :src="logoImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
                  </div>
              </Upload>
            </div>
          </div>
          <div class="tab-list-con w-100" >
            <div class="label-title"> 
              {{ $t('page.oemConfiguration.url') }}
            </div>
            <div class="flex w-100">
             <div> http://38.148.242.174:7777/app/core/#/?tenantcode=default </div>
             <div>
               <Tag type="text" color="success" @click="copyInfo('http://38.148.242.174:7777/app/core/#/?tenantcode=default')" class="pointer">{{ $t('page.common.copy') }}</Tag>
             </div>
            </div>
          </div>
        </div>
      </div>
      <div class="w-100 text-center mt-10">
        <Button type="primary" @click="submitInfo">{{ $t('page.common.save') }}</Button>
      </div>
    </Card>
  </div>
</template>
<style lang="less" scoped>
.w-100{
  width: 100% !important;
}
.tab-list-con{
  width: 50%;
  // height: 40px;
  padding: 10px;
  font-size: 12px;
  min-height: 52px;
  vertical-align: middle; 
  align-items: center !important;
}
.label-item{
  line-height: 32px;
}
.tab-list-con:nth-child(odd){
  // width: 13%;
  min-width: 80px;
  background-color: rgba(238, 238, 238, 0.3);
  border-bottom: 1px solid rgba(238, 238, 238, 0.1);

}
.tab-list-con:nth-child(even){
  background-color: rgba(238, 238, 238, 0.1);
  border-bottom: 1px solid rgba(238, 238, 238, 0.3);
}
.img-style{
  height: 100px;
  width: 100px;
  border: 1px dashed #eee;
  border-radius: 5px;
  background-color: rgba(238, 238, 238, 0.1);
  text-align: center;
  // line-height: 100px;
  font-size: 12px;
  align-items: baseline !important;
  padding-top: 30px;
  display: block;
}
</style>
