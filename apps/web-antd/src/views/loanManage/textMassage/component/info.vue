<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert, } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { getTenantList,setLoanConfigInfo,editLoanConfigInfo } from '#/api'
import { handleIsCode,ArrObjectConversion,ObjectArrConversion } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui';
import Codemirror from "codemirror-editor-vue3";


const emit = defineEmits<{ select: [string] }>();
const detailInfo = ref(null)
const setInfoFunc = (obj) => {
  detailInfo.value = obj;
}

defineExpose({
  setInfoFunc
}) 
</script>

<template>
  <div class="w-100">
    
  </div>
</template>
<style lang="less" scoped>

</style>
