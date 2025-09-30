
<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watch,nextTick } from "vue";
import { Input, message,Button,Select,Tag,Tabs,InputSearch, Upload,Table,Image,Radio,Card,RadioGroup,RadioButton,Checkbox,Spin,TabPane } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import { useVbenForm, z  } from '#/adapter/form';
import { editTenantConfiguration } from '#/api' 
import { handleTimestamp } from '#/common' 
import SystemTemp from './component/system.vue'
import ApplicationTemp from './component/application.vue'

const emit = defineEmits<{ select: [string] }>();
const tabType = ref("system")

const fromInfo = ref({
    tenantCode: "",
    registerRoleID: 0,
    weatherKey: "",
    operLogKeepDays: 0,
    loginLogKeepDays: 0,
    checkUserDelete: 0,
    isSsl: 0,
    deviceLimit: 0,
    feedbackNotifyUserIDs: [],
    registerAutoCreateProject: [
        {
            id: 0,
            projectName: "",
            isSysCreated: 0,
            areas: [
                {
                    id: 0,
                    areaName: "",
                    areaImg: "",
                    isUpdateAreaImg: true,
                    isSysCreated: 0
                }
            ]
        }
    ]
})

</script>

<template>
  <div class="w-100 px-5">
    <div class="w-100">
      <Tabs v-model:activeKey="tabType" @change="swithTabFunc">
        <TabPane key="system" :tab="$t('page.systemManage.tab1')"></TabPane>
        <TabPane key="application" :tab="$t('page.systemManage.tab2')"></TabPane>
      </Tabs>
    </div>
    <div class="w-100">
      <SystemTemp v-if="tabType == 'system'" />  
      <ApplicationTemp v-else />  
    </div>
  </div>
</template>
