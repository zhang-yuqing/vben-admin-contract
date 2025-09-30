<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watch } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Radio,RadioGroup,RadioButton,Checkbox,Spin } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';
import { viewProjectInfo,editProjectInfo } from '#/api'
import DetailTemp from './info.vue'
import Permission from './permission.vue'
import { handleIsCode } from '#/common'


const emit = defineEmits<{ select: [string] }>();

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
const fileInfo = ref({filePath:null,fileUri:null})
const userImage = ref(null)

const handleChange = (info: UploadChangeParam) => {
  if (info.file.status === 'uploading') {
    loading.value = true;
    return;
  }
  if (info.file.status === 'done') {
    let res = info.file.response;
    if(handleIsCode(res.code)){
      // console.log(res.data)
      fileInfo.value = res.data;
      userImage.value = imageUrl.value + res.data.fileUri
      // userInfo.value.info.headImg = imageUrl.value + res.data.fileUri;
      // fromInfo.value.headImg = res.data.filePath;
      // isBtnDisabled.value = false
      // localStorage.setItem("userInfo",JSON.stringify(userInfo.value))
      return
    }
    message.error(res.data.msg);
  }
  if (info.file.status === 'error') {
    loading.value = false;
    message.error('upload error');
  }
};

const props = defineProps({
  projectId:{
    type: String,
    default: '1'
  },
})

const authorizationType = ref('detail')
const tableList = ref([
  {
    data: [
      {
        label: $t('page.projectManage.id'),
      },
      {
        label:'projectID',
      },
      {
        label: $t('page.projectManage.name'),
      },
      {
        label:'name',
      },
      {
        label: $t('page.projectManage.administratorAccount'),
      },
      {
        label:'userName',
      }
    ]
  },
  {
    data: [
      {
        label: $t('page.projectManage.administratorPhone'),
      },
      {
        label:'administratorPhone',
      },
      {
        label: $t('page.projectManage.systemCreation'),
      },
      {
        label:'isSysCreated',
      },
      {
        label: $t('page.projectManage.areaStatistics'),
      },
      {
        label:'areaCount',
      }
    ]
  },
  {
    data: [
      {
        label: $t('page.projectManage.devicesStatistics'),
      },
      {
        label:'deviceCount',
      },
      {
        label: $t('page.projectManage.userStatistics'),
      },
      {
        label:'userCount',
      },
      {
        label: $t('page.projectManage.ppsm'),
      },
      {
        label:'ppsm',
      }
    ]
  },
  {
    data: [
      {
        label: $t('page.projectManage.area'),
      },
      {
        label:'area',
      },
      {
        label: $t('page.projectManage.desc'),
      },
      {
        label:'desc',
      },
      {
        label: $t('page.projectManage.address'),
      },
      {
        label:'address',
      }
    ]
  }
])

const formInfo = ref({
  projectName:"",
  desc:"",
  ppsm:"",
  address:"",
  userName:"",
  administratorPhone:""
})

const projectId = ref(null)

const getInfo = async() => {
  projectId.value = projectId.value == null ? props.projectId : projectId.value
  const { code,data,msg } = await viewProjectInfo({projectID:projectId.value,withAdminUser:true})
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  formInfo.value = data
  userImage.value = data.fileUri !== undefined ? imageUrl.value + data.fileUri : userImage.value = null//'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'
  formInfo.value.userName = data.adminUser?.userName
  formInfo.value.administratorPhone = data.adminUser?.phone
}

//更新
const updateFunc = async () => {
  formInfo.value.projectImg = imageUrl.value
  const { code,data,msg } = await editProjectInfo(formInfo.value)
  if(!handleIsCode(code)){
    message.error(msg);
    return
  }
  message.success(msg)
  console.log(formInfo.value)
}
// 地图
const mapSelectType = ref<string>('stand')
const map = ref<any>(null);
const spinning = ref(true)
const mapFunc = () => {
   map.value = new AMap.Map('map', {
        viewMode: '2D', // 默认使用 2D 模式，如果希望使用带有俯仰角的 3D 模式，请设置 viewMode: '3D'
        zoom:11, // 初始化地图层级
        center: [116.397428, 39.90923], // 初始化地图中心点
    });
    spinning.value = false;
}
const timer = ref(null)
const switchLayer = () => {
  spinning.value = true;
  if (!map.value) return
  // map.value.destroy(); // 销毁地图实例，释放资源
  // map.value = null;
  // console.log('旧地图实例已销毁');
  // const defaultLayer = new AMap.TileLayer.createDefaultLayer();
  // const roadNetLayer = new AMap.TileLayer.RoadNet(); // 路网层
  if(mapSelectType.value == 'stand'){
    // map.value.setLayers([defaultLayer]);
    // 添加卫星层（通常需要配合路网层使用）
    map.value = new AMap.Map('map', {
        viewMode: '2D', // 默认使用 2D 模式，如果希望使用带有俯仰角的 3D 模式，请设置 viewMode: '3D'
        zoom:11, // 初始化地图层级
        center: [116.397428, 39.90923], // 初始化地图中心点
         layers: [//只显示默认图层的时候，layers可以缺省
            AMap.createDefaultLayer()//高德默认标准图层
        ],
    });
    timer.value = setTimeout(() => {
      spinning.value = false;
      clearTimeout(timer.value)
    },500)
    return
  }
  // var satelliteLayer = new AMap.TileLayer.Satellite();
  // map.value.setLayers([satelliteLayer]); // 替换当前图层为卫星图层
  map.value = new AMap.Map('map', {
      viewMode: '2D', // 默认使用 2D 模式，如果希望使用带有俯仰角的 3D 模式，请设置 viewMode: '3D'
      zoom:11, // 初始化地图层级
      center: [116.397428, 39.90923], // 初始化地图中心点
      layers: [new AMap.TileLayer.Satellite()],
  });
  timer.value = setTimeout(() => {
    spinning.value = false;
    clearTimeout(timer.value)
  },500)
}

onMounted(async() => {
  console.log(projectId.value,'测试详情接口调用')
  timer.value = setTimeout(async () => {
      await getInfo();
  },500)
  mapFunc()
})


// 监听对象类型 props（需要深度监听）
watch(() => props.projectId,
  (newVal, oldVal) => {
    console.log('projectId 变化:', newVal, oldVal);
    projectId.value = newVal;
    getInfo()
  },
  { deep: true } // 深度监听对象内部属性变化
);
</script>

<template>
<div>
  <div class="mb-10 flex">
    <div class="title font-14 w-50">
      {{ $t('page.projectManage.projectInfo') }}
    </div>
    <div class="w-50 text-right">
      <Button type="primary" size="small" @click="updateFunc">{{ $t('page.common.update') }}</Button>
    </div>
  </div>
  <div class="flex">
    <div class="con">
      <div class="flex w-100" v-for="v in tableList" :key="v">
        <div class="tab-list-con" v-for="(item,i) in v.data" :key="i">
          <div v-if="i % 2 === 0" class="label-item">
            {{ item.label }}
          </div>
          <div v-else>
            <div v-if="item.label == 'name'">
              <Input v-model:value="formInfo.projectName"></Input>
            </div>
            <div v-else-if="item.label == 'ppsm'">
              <Input v-model:value="formInfo.ppsm"></Input>
            </div>
            <div v-else-if="item.label == 'area'">
              <Input v-model:value="formInfo.area"></Input>
            </div>
            <div v-else-if="item.label == 'desc'">
              <Input v-model:value="formInfo.desc"></Input>
            </div>
            <div v-else-if="item.label == 'address'">
              <Input v-model:value="formInfo.address"></Input>
            </div>
            <div v-else class="label-item">
              {{ formInfo[item.label] }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="w-10 ml-10" style="min-width:100px">
      <Upload 
        name="file"
        :headers="requestHeaders"
        :show-upload-list="false"
        :action="uploadFileUrl"
        :before-upload="beforeUpload"
        @change="handleChange"> 
          <div v-if="!userImage" type="primary" class="img-style">
            <div class="text-center icon-style">
              <PlusOutlined />
            </div>
            {{ $t('page.common.upload') }}
          </div>
          <div v-else>
            <Image class="user-imgs" style="width: 200px;height:100px;border-radius:50%" :src="userImage || 'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"/>
          </div>
      </Upload>
    </div>
  </div>
  <Spin :spinning="spinning" tip="Loading...">
  <div class="map-con mt-10 w-100 p-relative">
    <div id="map" class="w-100 h-100"></div>
    <div class="select-con">
      <RadioGroup v-model:value="mapSelectType" @change="switchLayer">
        <Radio value="stand" class="radio-style"> {{ $t('page.projectManage.standard') }} </Radio> <br />
        <Radio value="satel" class="radio-style"> {{ $t('page.projectManage.satellite') }} </Radio>
      </RadioGroup>
    </div>
  </div>
  </Spin>
</div>  
</template>
<style lang="less" scoped>
:deep(.ant-radio-wrapper .ant-radio-inner){
  background-color: aliceblue !important;
  border-color: #676262 !important;
}
:deep(.ant-radio-wrapper .ant-radio-checked .ant-radio-inner){
  background-color: #035ec7 !important;
}
.map-con{
  height: 50vh;
  background-color: plum;
}
.select-con{
  position: absolute;
  top: 10px;
  right: 10px;
  width: 120px;
  padding: 10px;
  border-radius: 5px;
  background-color: aliceblue;
}
.radio-style{
  color: #303030 !important;
}
.tab-list-con{
  width: 25%;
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
  width: 13%;
  min-width: 80px;
  background-color: rgba(238, 238, 238, 0.3);
  border-bottom: 1px solid rgba(238, 238, 238, 0.1);

}
.tab-list-con:nth-child(even){
  background-color: rgba(238, 238, 238, 0.1);
  border-bottom: 1px solid rgba(238, 238, 238, 0.3);
}
</style>
