<script lang="ts" setup>
import { ref,onMounted,h } from "vue";
import { Input, message,Button,Select,Tag,Tabs  } from "ant-design-vue";
import { $t } from '#/locales';


const emit = defineEmits<{ select: [string] }>();

const selectType = (type) => {
  if(type == "wechat"){
    message.error($t('page.common.noDeveloped'))
    return;
  }
    emit('handleModelEvent',type)
}



</script>


<template>
  <div class="flex">
    <div class="list-items" @click="selectType('dingtalk')">
      {{ $t('page.common.dingtalk') }}
    </div>
    <div class="list-items" @click="selectType('wechat')">
     {{ $t('page.common.wechat') }}
    </div>
  </div>
</template>
<style lang="less" scoped>
.list-items{
  width: 50%;
  border-radius: 10px;
  margin-right: 20px;
  background-color: rgba(3, 94, 199,0.1);
  line-height: 200px;
  text-align: center;
}
</style>
