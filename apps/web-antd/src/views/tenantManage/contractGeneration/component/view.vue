<script lang="ts" setup>
import { ref,onMounted,h,defineProps,watchEffect,watch,nextTick,defineExpose,reactive } from "vue";
import { Input, message,Button,Select,Tag,Tabs, Upload,Table,Image,Switch,Alert,Textarea,Descriptions,DescriptionsItem } from "ant-design-vue";
import { CloseCircleOutlined,PlusOutlined,LeftSquareOutlined,RightSquareOutlined,ExclamationCircleOutlined,MinusSquareOutlined } from '@ant-design/icons-vue';
import { $t } from '#/locales';

import type { UploadChangeParam, UploadProps } from 'ant-design-vue';
import { useVbenForm, z  } from '#/adapter/form';

import { getH5ContractManagementInfo  } from '#/api'
import { handleIsCode,convertProxyToFile,isImageByExtension,downloadFile } from '#/common'
import { useVbenModal, VbenButton, useVbenDrawer,AnalysisChartCard } from '@vben/common-ui'; 
const emit = defineEmits<{ select: [string] }>();

const [Modal, modalApi] = useVbenModal();

const viewFile = reactive(import.meta.env.VITE_FILE_API_URL);

const setInfoFunc = (type,obj) => {
  let loanUrl = obj.loanDisbursementCertificateUrl;
  obj.loanDisbursementCertificateUrl = typeof(loanUrl) == "string" ? [loanUrl] : loanUrl
  detailInfo.value = obj
  console.log(detailInfo.value)
  // getInfo(obj)
}

const detailInfo = ref({
  "username": "",//借款人
  "mobile": "",//联系方式
  "borrowingAmount": 0,//借款金额
  "loanDate": "",//借款日期
  "repaymentDueDate": "",//还款日期
  "repaymentDate": "",//实际还款日期
  "originalContractUrl": "",//原文件合同
  "originalContractImageUrls": [],//原始合同图片URL数组
  "signedContractUrl": "",//签名后合同文件
  "signedContractImageUrls": [],
  "repaymentRemark": "",//还款备注信息
  "repaymentProofUrls": [],//还款证明图片
  "frontIdCardUrl": "",//身份证正面照片
  "backIdCardUrl": "",//身份证背面照片
  "holdingIdCardUrl": "",//手持身份证照片
  "repaymentCertificateUrl": "",//还款证明文件
  "repaymentCertificateRemark": "",//还款证明备注
  "loanDisbursementCertificateUrl": [],//放款凭证文件
  "loanDisbursementCertificateRemark": "",//放款凭证备注
  "shareIdentifier": "",//分享标识
  "shareExpireTime": "",//分享链接过期时间
  "status": 0,
  "createdAt": "",//创建时间
  "installmentCount": "",
  "installmentType": ""
})

const getInfo = async(obj) => {
  const { code,data,msg } = await getH5ContractManagementInfo({id: obj.id})
  if(!handleIsCode(code)){
    message.error(msg)
    return
  } 
  console.log(data)
  detailInfo.value = data.data;
} 
defineExpose({
  setInfoFunc
})

</script>

<template>
  <div class="w-100">
     <Descriptions><!--基本信息-->
        <DescriptionsItem :label="$t('page.contractGeneration.username')"> <Tag color="blue" :bordered="false">{{detailInfo.username}}</Tag></DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.mobile')"> <Tag color="blue" :bordered="false">{{detailInfo.mobile}}</Tag></DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.amount')"> <Tag color="blue" :bordered="false">{{detailInfo.borrowingAmount}}</Tag></DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.loanDate')"> <Tag color="blue" :bordered="false">{{detailInfo.loanDate}}</Tag></DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.periods')"> <Tag color="blue" :bordered="false">{{detailInfo.installmentCount }}</Tag></DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.periodsType')"> 
          <Tag color="blue" :bordered="false">
            {{
              detailInfo.installmentType == "day" ? $t('page.contractGeneration.day') :
              detailInfo.installmentType == "week" ? $t('page.contractGeneration.week') : $t('page.contractGeneration.month')
            }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.repaymentDueDate')"> <Tag color="blue" :bordered="false">{{detailInfo.repaymentDueDate}}</Tag></DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.repaymentDate')"> <Tag color="blue" :bordered="false">{{detailInfo.repaymentDate}}</Tag></DescriptionsItem>
        <DescriptionsItem :label="$t('page.common.status')">
          <Tag color="blue" :bordered="false">
            {{
              detailInfo.status == 7 ? $t('page.contractGeneration.status7') : 
              detailInfo.status == 0 ? $t('page.contractGeneration.status0') : 
              detailInfo.status == 1 ? $t('page.contractGeneration.status1') : 
              detailInfo.status == 2 ? $t('page.contractGeneration.status2') : 
              detailInfo.status == 3 ? $t('page.contractGeneration.status3') : 
              detailInfo.status == 4 ? $t('page.contractGeneration.status4') : 
              detailInfo.status == 5 ? $t('page.contractGeneration.status5') : 
              detailInfo.status == 6 ? $t('page.contractGeneration.status6') : 
              $t('page.contractGeneration.status')
            }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.shareExpireTime')"> <Tag color="blue" :bordered="false">{{detailInfo.shareExpireTime}}</Tag></DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.createdAt')"> <Tag color="blue" :bordered="false">{{detailInfo.createdAt}}</Tag></DescriptionsItem>
        
      </Descriptions>
      <Descriptions layout="vertical" v-if="detailInfo.status != 0"><!--身份证信息-->
        <DescriptionsItem :label="$t('page.contractGeneration.frontIdCardUrl')">
          <Image :src="viewFile + detailInfo.frontIdCardUrl" :width="150"/>
        </DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.backIdCardUrl')">
          <Image :src="viewFile + detailInfo.backIdCardUrl"  :width="150"/>
        </DescriptionsItem>
        <DescriptionsItem :label="$t('page.contractGeneration.holdingIdCardUrl')">
          <Image :src="viewFile + detailInfo.holdingIdCardUrl" :width="150" />
        </DescriptionsItem>
      </Descriptions>
      <Descriptions  layout="vertical" v-if="detailInfo.status >= 4"><!--放款信息-->
        <!-- <DescriptionsItem :label="$t('page.contractGeneration.loanDisbursementCertificateRemark')">{{detailInfo.loanDisbursementCertificateRemark}}</DescriptionsItem> -->
        <DescriptionsItem :label="$t('page.contractGeneration.loanDisbursementCertificateUrl')">
         <div class="flex" style="gap: 10px; flex-wrap: wrap; justify-content: center;">
            <div v-for="(item,i) in detailInfo.loanDisbursementCertificateUrl" :key="i" class="flex mr-20">
              <Button v-if="!isImageByExtension(item)" type="primary" ghost  @click="downloadFile(viewFile + item)" >{{ $t('page.contractManage.downFile') }}</Button>
              <div v-else :key="i" class="mr-20 w-50">
                <Image :src="viewFile + item" :width="300" :height="150"/> 
              </div>
            </div>
          </div>
          <!-- <Button v-if="!isImageByExtension(detailInfo.loanDisbursementCertificateUrl)" type="primary" ghost @click="downloadFile(viewFile + detailInfo.loanDisbursementCertificateUrl)">{{ $t('page.contractManage.downFile') }}</Button>
          <Image v-else :src="viewFile + detailInfo.loanDisbursementCertificateUrl" /> -->
        </DescriptionsItem>
      </Descriptions>
      <Descriptions  layout="vertical" v-if="detailInfo.status == 5 || detailInfo.status == 7"><!--还款信息-->
        <!-- <DescriptionsItem :label="$t('page.contractGeneration.repaymentRemark')">{{detailInfo.repaymentRemark}}</DescriptionsItem> -->
        <DescriptionsItem :label="$t('page.contractGeneration.repaymentProofUrls')">
          <div class="flex" style="gap: 10px; flex-wrap: wrap; justify-content: center;">
            <div v-for="(item,i) in detailInfo.repaymentProofUrls" :key="i" class=" mr-20">
              <Button v-if="!isImageByExtension(item)" type="primary" ghost  @click="downloadFile(viewFile + item)" >{{ $t('page.contractManage.downFile') }}</Button>
              <div v-else :key="i" class="mr-20 w-50">
                <Image :src="viewFile + item" :width="300" :height="150"/> 
              </div>
            </div>
          </div>
        </DescriptionsItem>
      </Descriptions>
      <Descriptions layout="vertical">
        <DescriptionsItem :label="$t('page.contractGeneration.originalContractUrl')">
          <div v-if="detailInfo.status != 0" >
            <div class="mr-10" v-for="(item,i) in detailInfo.signedContractImageUrls" :key="i">
              <Image :src="viewFile + item" :preview="false" />
            </div>
          </div>
          <div v-else>
            <div class="mr-10" v-for="(item,i) in detailInfo.originalContractImageUrls" :key="i">
              <Image :src="viewFile + item" :preview="false" />
            </div>
          </div>
        </DescriptionsItem>
      </Descriptions>
  </div>
</template>
 
