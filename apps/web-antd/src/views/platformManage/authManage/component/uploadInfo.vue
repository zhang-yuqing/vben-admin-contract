

<script setup>
import { ref } from 'vue';
import { Input, message,Button,Select,Tag,Tabs,Popconfirm ,Table,Upload,InputNumber,SelectOption } from "ant-design-vue";
import { $t } from '#/locales';
import { importMultiAccess } from '#/api'
import { handleIsCode,getNeedMerge } from '#/common'
// 存储选中的文件
const selectedFile = ref(null);
// 存储模块参数
const moduleValue = ref('');

// 处理文件选择
const handleFileChange = (e) => {
  selectedFile.value = e.target.files[0];
};

// 提交表单（文件 + 参数）
const submitForm = async () => {
  // if (!selectedFile.value || !moduleValue.value) {
  //   message.error($t('page.platformauthManage.authName')+$t('page.platformauthManage.isNullText'))
  //   return;
  // }

  // 1. 构造 FormData
  const formData = new FormData();
  formData.append('file', selectedFile.value); // 追加文件
  formData.append('module', moduleValue.value);    // 追加参数
  const { code,msg } = await importMultiAccess(formData)
  if(!handleIsCode(code)){
    message.error(msg)
    return
  }
  emit('handleModel')
  // try {
  //   // 2. 发送请求（axios）
  //   const response = await axios.post('/api/upload', formData, {
  //     headers: {
  //       'Content-Type': 'multipart/form-data', // 关键：声明表单数据类型
  //     },
  //   });

  //   console.log('上传成功', response.data);
  //   alert('上传成功');
  // } catch (error) {
  //   console.error('上传失败', error);
  //   alert('上传失败');
  // }
};
</script>
<template>
  <div>
    
    <!-- 模块参数输入 -->
    <div class="flex">
      <div class="left-label">{{ $t('page.platformauthManage.authName') }} : </div>
      <div class="right-con">
        <Input v-model:value="moduleValue" :placeholder="$t('page.platformauthManage.authName')" />
      </div>
    </div>
    <div class="flex mt-20">
      <div class="left-label">{{ $t('page.platformauthManage.authFile') }} : </div>
      <div class="right-con">
        <!-- <label type="primary" ghost  for="upload"> {{ $t('page.common.upFile') }} </label> -->
        <Input class="file-style" type="file" @change="handleFileChange" />
      </div>
    </div>
    <!-- 文件选择 -->
    <div class="text-center my-20">
      <!-- 提交按钮 -->
      <Button type="primary" @click="submitForm">{{ $t('page.common.save') }}</Button>
    </div>
  </div>
</template>
<style lang="less" scoped>
  .left-label{
    width: 30%;
    font-size: 12px;
    line-height: 30px;
    text-align: right;
    padding-right: 10px;
  }
  .file-style{
    padding: 0 !important;
    border-radius: 0 !important;
    border: none !important;
  }
</style>
