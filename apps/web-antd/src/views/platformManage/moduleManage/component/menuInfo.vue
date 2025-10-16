<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Popconfirm } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import { useVbenForm, z  } from '#/adapter/form';

import { useVbenModal, VbenButton, useVbenDrawer } from '@vben/common-ui';
import type { VxeGridProps,UploadProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportJson,convertProxyToFile,handleIsCode,startsWithPagesPrefix,startsWithSlash,isValidString } from '#/common'



import { getModuleMenuList,setModuleMenuInfo,delModuleMenuInfo,editModuleMenuInfo } from '#/api'

const [Modal, modalApi] = useVbenModal();


const emit = defineEmits<{ select: [string] }>();

const tenantCode = localStorage.getItem('tenantCode');

const fromInfo = ref({
   page:{
    page: 1,
    size: 20
  },
  isRetTree:true,
  moduleCode:"",
})

const moduleInfo = ref(null)
const tableData = ref([]);
const columns = ref([
    { key: 'name',dataIndex: 'name', title: $t('page.moduleManage.modelMenuName') },
    { key: 'path',dataIndex: 'path', title: $t('page.moduleManage.pageUrl')},
    { key: 'type',dataIndex: 'type', title: $t('page.moduleManage.pageType') },
    { key: 'isAllTenant',dataIndex: 'isAllTenant', title: $t('page.moduleManage.modelMenuTenant')},
    { key: 'isCommon',dataIndex: 'isCommon', title: $t('page.moduleManage.commonMune') },
    { key: 'order',dataIndex: 'order', title: $t('page.moduleManage.modelMenuSort')},
    {
      key: 'action',
      dataIndex: 'action',
      fixed: 'right',
      align: 'left',
      slots: { default: 'action' },
      title:$t('page.common.action'),
      width: 220,
    },
])

//获取列表
const getList = async() =>{
  const { code,data,msg } = await getModuleMenuList(fromInfo.value);
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  tableData.value = data.list;
}

const modelType = ref('add');
const menuInfo = (type,obj) => {
  modelType.value = type;
}

//删除菜单列表数据
const delInfo = async(obj) => {
  const { code,msg } = await delModuleMenuInfo({id:obj.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  getList()
}

//显示菜单弹窗
const menuType = ref('add')
const menuObj = ref(null)
const showModel = (type,obj) => {
  console.log(obj)
  menuType.value = type;
  menuObj.value = obj;
  modalApi.open();
  if(obj && type == 'edit'){
    setValues(obj)
  }
}


//菜单表单
const isTypeWei = ref(false);
const [Form,{resetForm,setFieldValue,setValues,updateSchema}] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 150,

  },
  // 提交函数
  showCollapseButton:false,
  handleSubmit: onSubmit,
  // 垂直布局，label和input在不同行，值为vertical
  // 水平布局，label和input在同一行
  scrollToFirstError: true,
  layout: 'horizontal',
  schema: [
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      // 字段名
      fieldName: 'name',
      // 界面显示的label
      label: $t('page.moduleManage.modelMenuName'),
      // rules: 'required',
      rules: z.string().min(1, { message:  $t('page.moduleManage.modelMenuName')}),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: $t('page.moduleManage.menuType1'),
            value: 2,
          },
          {
            label: $t('page.moduleManage.menuType2'),
            value: 4,
          },
          {
            label: $t('page.moduleManage.menuType3'),
            value: 5,
          },
          {
            label: $t('page.moduleManage.menuType4'),
            value: 6,
          },
          {
            label: $t('page.moduleManage.menuType5'),
            value: 3,
          },
          {
            label: $t('page.moduleManage.menuType6'),
            value: 1,
          },
        ],
        onChange: (value) => {
          value == 4 ? isTypeWei.value = true : isTypeWei.value = false;
          isFromShow(); 
        },
      },
      defaultValue: 2,
      fieldName: 'type',
      label: $t('page.moduleManage.modelMenuType'), 
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.errorObj.str2'),
      },
      fieldName: 'path',
      label: $t('page.moduleManage.modelMenuPath'),
      rules: z.string().min(1, { message:  $t('page.moduleManage.modelMenuPath')}),
    }, 
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.errorObj.str1'),
      },
      fieldName: 'component',
      label: $t('page.moduleManage.modelMenuFile'),
      rules: z.string().min(1, { message:  $t('page.moduleManage.modelMenuFile')}),
    },  
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'redirect',
      label: $t('page.moduleManage.modelMenuUrl'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppUrl',
      label: $t('page.moduleManage.minUrl'),
      rules: isTypeWei.value == false ? '' : z.string().min(1, { message:  $t('page.moduleManage.minUrl')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppDevUrl',
      label: $t('page.moduleManage.devUrl'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppName',
      label: $t('page.moduleManage.minName'),
      rules: isTypeWei.value == false ? '' : z.string().min(1, { message:  $t('page.moduleManage.minName')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppHttpUrl',
      label: $t('page.moduleManage.devHttp'),
      rules: isTypeWei.value == false ? '' : z.string().min(1, { message:  $t('page.moduleManage.devHttp')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppBaseroute',
      label: $t('page.moduleManage.minPath'),
      rules: isTypeWei.value == false ? '' : z.string().min(1, { message:  $t('page.moduleManage.minPath')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      defaultValue: '/',
      fieldName: 'microAppPage',
      label: $t('page.moduleManage.pages'),
    },
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Select',
      // 对应组件的参数
      componentProps: {
        placeholder: $t('page.common.selectPlaceholder'),
        options: [
          {
            label: 'MenuOutlined',
            value: 'MenuOutlined',
          },
        ],
        onChange: (value) => {
          // selectSubType.value = value;
          //   type.value != 'edit' ? subAppTypeFunc() : '';
        },
      },
      fieldName: 'icon',
      label: $t('page.moduleManage.modelMenuIcon'), 
      rules: 'required',
    }, 
    {
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('page.moduleManage.modelMenuSort'),
      },
      fieldName: 'order',
      label: $t('page.moduleManage.modelMenuSort'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.yes'),
            value: 1,
          },
          {
            label: $t('page.common.no'),
            value: 2,
          },
        ],
      },
      defaultValue: 2,
      fieldName: 'hideInMenu',
      label: $t('page.moduleManage.isShow'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.yes'),
            value: 1,
          },
          {
            label: $t('page.common.no'),
            value: 2,
          },
        ],
      },
      defaultValue: 2,
      fieldName: 'isCommon',
      label: $t('page.moduleManage.modelMenuIsCommonly'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: $t('page.common.yes'),
            value: 1,
          },
          {
            label: $t('page.common.no'),
            value: 2,
          },
        ],
      },
      defaultValue: 1,
      fieldName: 'isAllTenant',
      label: $t('page.moduleManage.modelMenuTenant'),
    },  
  ]
})


//表单内容显示
const isFromShow = () => {
  updateSchema([
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'redirect',
      label: $t('page.moduleManage.modelMenuUrl'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppUrl',
      label: $t('page.moduleManage.minUrl'),
      rules: isTypeWei.value == false ? '' : z.string().min(1, { message:  $t('page.moduleManage.minUrl')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppDevUrl',
      label: $t('page.moduleManage.devUrl'),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.errorObj.str3'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppName',
      label: $t('page.moduleManage.minName'),
      rules: isTypeWei.value == false ? '' : z.string().min(1, { message:  $t('page.moduleManage.minName')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppHttpUrl',
      label: $t('page.moduleManage.devHttp'),
      rules: isTypeWei.value == false ? '' : z.string().min(1, { message:  $t('page.moduleManage.devHttp')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      fieldName: 'microAppBaseroute',
      label: $t('page.moduleManage.minPath'),
      rules: isTypeWei.value == false ? '' : z.string().min(1, { message:  $t('page.moduleManage.minPath')}),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.common.placeholder'),
      },
      formItemClass: isTypeWei.value == true ? '' : 'hidden',
      defaultValue: '/',
      fieldName: 'microAppPage',
      label: $t('page.moduleManage.pages'),
    },
  ])
}

//保存菜单信息
async function onSubmit(values) {
  if(!startsWithPagesPrefix(values.component)){ 
    message.error($t('page.errorObj.str1'))
    return;
  }
  if(!startsWithSlash(values.path)){ 
    message.error($t('page.errorObj.str2'))
    return;
  }
  if(isTypeWei.value == true){
    if(!isValidString(values.microAppName)){
      message.error($t('page.errorObj.str3'));
      return;
    }
  }
  const params = menuType.value == 'add' ? values : values = {...menuObj.value,...values}
  menuType.value == 'addChildern' ? (params.parentID = menuObj.value.id, delete params.id) : ''
  // console.log("params",params.body)
  params.body = JSON.stringify(params.body)
  // console.log("paramsbody",params.body)
  // console.log(menuType.value,menuObj.value,moduleInfo.value)
  params.moduleCode = menuType.value == 'add' ? moduleInfo.value.code : menuObj.value.moduleCode
  // params.moduleCode = menuObj.value == undefined ? moduleInfo.value.code : menuObj.value.code
  // console.log(params.moduleCode)
  const { code,msg } = menuType.value == 'edit' ? await editModuleMenuInfo(params) : await setModuleMenuInfo(params)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  message.success(msg)
  modalApi.close()
  isTypeWei.value = false
  resetForm()
  await getList()
}

const expandedRowKeys = ref(['1'])
//树状操作
const openRow = (expanded,record) => {
  console.log(expanded,record)
  if(expanded){
    // expandedRowKeys.value = [];
    expandedRowKeys.value.push(record.id)
    return
  }
  expandedRowKeys.value.length != 0 ? expandedRowKeys.value = expandedRowKeys.value?.filter(item => item != record.id) :

  expandedRowKeys.value = [];
}

//
const setInfoFunc = (obj) => {
  moduleInfo.value = obj
  fromInfo.value.moduleCode = obj.code;
  getList()
}

defineExpose({
  setInfoFunc
})


</script>
<template>
  <div class="w-100">
    <div class="text-right">
      <Button type="primary" @click="showModel('add')">{{ $t('page.common.add') }}</Button>
    </div>
    <Table :columns="columns" :data-source="tableData"
      :expandedRowKeys="expandedRowKeys"
      :row-key="(record) => record.id" @expand="openRow"
      :scroll="{ x: 300, y: 700 }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'type'">
          {{ record.type == 1 ? $t('page.moduleManage.menuType6') : 
            record.type == 2 ? $t('page.moduleManage.menuType1') : 
            record.type == 3 ? $t('page.moduleManage.menuType5') : 
            record.type == 4 ? $t('page.moduleManage.menuType2') :
            record.type == 5 ? $t('page.moduleManage.menuType3') : 
            $t('page.moduleManage.menuType4') }}
        </template>
        <template v-if="column.dataIndex === 'isAllTenant'">
          {{ record.isAllTenant == 1 ? $t('page.common.yes') : $t('page.common.no') }}
        </template>
        <template v-if="column.dataIndex === 'isCommon'">
           {{ record.isCommon == 1 ? $t('page.common.yes') : $t('page.common.no') }}
        </template>
        <template v-if="column.dataIndex === 'action'">
            <Tag type="text" color="success" class="pointer" @click="showModel('edit',record)">{{ $t('page.common.edit') }}</Tag>
            <Popconfirm
                :title="$t('page.common.delTipTitle')"
                :ok-text="$t('page.common.confirm')"
                :cancel-text="$t('page.common.cancel')"
                @confirm="delInfo(record)"
                @cancel="cancel"
              >
                <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
            </Popconfirm>
            <Tag type="text" color="orange" class="pointer" @click="showModel('addChildern',record)">{{ $t('page.moduleManage.addChilderMenu') }}</Tag>
          </template>
      </template>
    </Table> 
    <!-- <Grid>
      <template #action="{ row }">
          <Tag type="text" color="success" class="pointer" @click="showModel('edit',row)">{{ $t('page.common.edit') }}</Tag>
          <Popconfirm
              :title="$t('page.common.delTipTitle')"
              :ok-text="$t('page.common.confirm')"
              :cancel-text="$t('page.common.cancel')"
              @confirm="delInfo(row)"
              @cancel="cancel"
            >
              <Tag type="text" color="error" class="pointer" >{{ $t('page.common.delete') }}</Tag>
          </Popconfirm>
          <Tag type="text" color="orange" class="pointer" @click="showModel('addChildern',row)">{{ $t('page.moduleManage.addChilderMenu') }}</Tag>
        </template>
    </Grid> -->
    <Modal class="w-[600px]" :footer="false" :title="menuType == 'addChildern' ?  $t('page.moduleManage.addChilderMenu') : menuType == 'edit' ?  $t('page.common.edit') : $t('page.common.add')">
      <Form></Form>
    </Modal>
  </div>
</template>
