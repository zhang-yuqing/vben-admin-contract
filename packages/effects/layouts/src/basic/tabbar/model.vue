<script setup>
import { ref,onMounted,watchEffect } from 'vue'
import { message } from 'ant-design-vue';
import { useRoute,useRouter } from 'vue-router';

const modelList = ref(null)
const route = useRoute();
const router = useRouter();
const active = ref('')
localStorage.setItem('cs',1)

const switchModel = (url,obj) => {
  // let info = JSON.stringify(obj)
  localStorage.setItem('moduleCode',obj.code)
  switch (url) {
    case "system":
       active.value = '/' + url
       router.push('/user-manage')
      break;
    case "console":
       active.value = '/' + url
       router.push('/' + url)
      break;
    default:
       active.value = '/' + url
       router.push('/' + url)
      break;
  } 
}

const dealFunc = () => {
    // alert("获取导航栏数据111111111")
  if(!modelList.value){
    modelList.value = JSON.parse(localStorage.getItem("modelMenuInfo"))
  }
}
// dealFunc();
onMounted(() => {
  console.log("获取导航栏数据")
  active.value =  route.path;
  modelList.value = JSON.parse(localStorage.getItem("modelMenuInfo"))
  dealFunc();
})

// watchEffect(() => {
//   console.log('数据监听',localStorage.getItem('cs'));
// });

</script>

<template>
   <div class="flex list-con">
    <div :class="'/'+item.path == active ? 'is-active list-nav-item' : 'list-nav-item'" @click="switchModel(item.path,item)"  v-for="(item,i) in modelList" :key="i">
      {{ item.name }}
    </div>
   </div>
</template>
<style lang="less" scoped>
.list-con{
  line-height: 36px;
  padding: 0 10px;
}
.list-nav-item{
  height: 36px;
  line-height: 36px;
  padding: 0 20px;
  cursor: pointer;
}
.is-active{
  background-color: rgba(251, 248, 248, 0.1);
}
</style>
