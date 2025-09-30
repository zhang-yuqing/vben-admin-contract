<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watch  } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,RadioGroup,RadioButton } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';
import type { UploadChangeParam, UploadProps } from 'ant-design-vue';

import { useVbenForm, z  } from '#/adapter/form';
import { getUserList,setProjectInfo } from '#/api'
import InfoTemp from './info.vue'
import Permission from './permission.vue'

const emit = defineEmits<{ select: [string] }>();

const props = defineProps({
  projectId:{
    type: String,
    default: '1'
  },
})

const authorizationType = ref('detail')

onMounted(() => {
  console.log(props.projectId)
})
// 监听对象类型 props（需要深度监听）
watch(
  () => props.projectId,
  (newVal, oldVal) => {
    console.log('projectId 变化:', newVal, oldVal);
  },
  { deep: true } // 深度监听对象内部属性变化
);
</script>




<template>
<div class="con">
  <div class="mt-10">
    <RadioGroup v-model:value="authorizationType" class="w-100" style="margin-bottom: 16px">
      <RadioButton value="detail" class="w-50 text-center"> {{ $t('page.projectManage.projectDetail') }} </RadioButton>
      <RadioButton value="auth" class="w-50 text-center"> {{ $t('page.projectManage.projectPermission') }} </RadioButton>
    </RadioGroup>
  </div>
  <div class="">
    <InfoTemp :projectId="props.projectId" v-if="authorizationType == 'detail'"/>
    <Permission :projectId="props.projectId" v-else />
  </div>
</div>
</template>
