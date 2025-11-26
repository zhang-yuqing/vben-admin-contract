import { router } from '#/router';

export function handleIsCode(val:number){
  // router.push('/auth/login')
  // if (val >= 401400 && val < 402000) {
  if (val >= 401400 && val < 402000) {
    localStorage.clear(); // 清空所有 localStorage
    sessionStorage.clear(); // 清空所有 sessionStorage
    location.reload()
    window.location.replace('/');
		return
	}

  // router.push('/demos/fallback/500')
  const isNotMeet = (val >= 2000000 && val < 3000000);
  // const isNotMeet = (val == 200);
  // console.log(isNotMeet)
  return isNotMeet;
}


export function handleTimestamp(val:string){
  let time = Number(val);
  let unixTimestamp = new Date(time * 1000)
  let commonTime = unixTimestamp.toLocaleString()
  return commonTime;
}

export function handleTimesString(val:string){
  // 解析为Date对象
  const date = new Date(val);
  // 获取年月日时分秒（注意月份从0开始，需+1）
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // 补0确保两位数
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  // 拼接成目标格式
  const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  return formattedTime;
}


export function handleDateYYDDMM(val:string){
  if(!val)return;
  // 解析为Date对象
  const date = new Date(val);
  // 获取年月日（注意月份从0开始，需+1）
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // 补0确保两位数
  const day = String(date.getDate()).padStart(2, '0');

  // 拼接成目标格式
  const formattedTime = `${year}-${month}-${day}`;
  return formattedTime;
}


/**
 * 导出json文件
 * @param name 文件名称
 * @param params 文件参数
 */

export function exportJson(name:string,params:string) {
   // 2. 创建 Blob 对象（二进制数据）
    const blob = new Blob([params], { type: 'application/json' });

    // 3. 创建下载链接
    const url = URL.createObjectURL(blob);

    // 4. 创建 a 标签并模拟点击
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}.json`;
    // a.download = `data-${new Date().getTime()}.json`; // 文件名，可自定义
    document.body.appendChild(a);
    a.click();

    // 5. 清理资源
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

}



/**
 * 将Vue3响应式Proxy文件对象转换为标准File对象
 * @param {Proxy} proxyFile - 被Proxy包装的文件对象
 * @returns {File} 标准File对象
 */
export function convertProxyToFile(proxyFile:any) {
  // 提取Proxy对象中的原始文件数据
  const { name, lastModified, size, type, originFileObj, raw } = proxyFile;

  // 优先使用原始文件对象（如果存在）
  if (originFileObj instanceof Blob) {
    return new File([originFileObj], name, {
      type: type || originFileObj.type,
      lastModified: lastModified || Date.now()
    });
  }

  if (raw instanceof Blob) {
    return new File([raw], name, {
      type: type || raw.type,
      lastModified: lastModified || Date.now()
    });
  }

  // 如果没有原始Blob对象，则尝试从Proxy中提取数据创建
  // 注意：这种情况需要确保有可用的文件内容数据
  if (proxyFile.content) {
    let blob;
    if (proxyFile.content instanceof ArrayBuffer) {
      blob = new Blob([proxyFile.content], { type });
    } else if (typeof proxyFile.content === 'string') {
      // 处理Base64格式内容
      const base64Data = proxyFile.content.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteArrays = [];
      
      for (let i = 0; i < byteCharacters.length; i++) {
        byteArrays.push(byteCharacters.charCodeAt(i));
      }
      
      blob = new Blob([new Uint8Array(byteArrays)], { type });
    } else {
      throw new Error('不支持的文件内容类型');
    }
    
    return new File([blob], name, {
      type,
      lastModified: lastModified || Date.now()
    });
  }

  // 最基本的转换方式，适用于大部分情况
  return new File([], name, {
    type: type || 'application/octet-stream',
    lastModified: lastModified || Date.now()
  });
}

/**
 * 
 * @param str  检查字符串是否存在且以 '@/pages/' 开头 .vue结尾
 * @returns 
 */
// 定义一个判断函数
export function startsWithPagesPrefix(str:string) {
  // 检查字符串是否存在且以 '@/pages/' 开头
  if (typeof str !== 'string' || str.trim() === '') {
    return false;
  }
  // 检查开头和结尾
  const startsWithPrefix = str.startsWith('@/pages/');
  const endsWithVue = str.endsWith('.vue');
  
  return startsWithPrefix //&& endsWithVue;
  // return typeof str === 'string' && str.startsWith('@/pages/');
}


/**
 * 
 * @param str 判断字符串是否以/开头
 * @returns 
 */
export function startsWithSlash(str:string) {
  // 先判断是否为字符串类型，避免非字符串调用方法报错
  return typeof str === 'string' && str.startsWith('/');
}


/**
 * 验证字符串是否符合规则：
 * 1. 必须以字母（a-z或A-Z）开头
 * 2. 允许包含字母、数字和中划线（-）
 * 3. 不允许包含其他特殊符号（如!、@、#、$等）
 * @param {string} str - 待验证的字符串
 * @returns {boolean} 符合规则返回true，否则返回false
 */
export function isValidString(str:string) {
  // 首先判断是否为字符串类型
  if (typeof str !== 'string') {
    return false;
  }
  
  // 正则表达式解析：
  // ^[A-Za-z]  - 以字母开头
  // [A-Za-z0-9-]*  - 后续可跟字母、数字或中划线（0个或多个）
  // $  - 匹配字符串结尾
  const regex = /^[A-Za-z][A-Za-z0-9-]*$/;
  
  return regex.test(str);
}



/**
 * 
 * 表格合并
*/

/* data为表格数据
    mergecol：哪几类列需要进行行处理[]
 */
export function getNeedMerge(list:any, mergecol:any) {
  let data = addColAtrr(list, mergecol);
  // 列循环
  mergecol.forEach((key:any, index:any) => {
    let addattr = key + "Merge";
    let pre = index == 0 ? "" : mergecol[index - 1];
    console.log(pre);
    let flag = data[data.length - 1][pre] + data[data.length - 1][key];
    console.log(flag);
    let count = 0;
    for (let i = data.length - 1; i >= 0; i--) {
      if (data[i][pre] + data[i][key] == flag) {
        //  开始计数
        count = count + 1;
        if (i == 0) {
          data[i][addattr] = count;
        }
      } else {
        flag = data[i][pre] + data[i][key];
        // 处理前面一样的合并数
        data[i + 1][addattr] = count;
        for (let x = count; x > 1; x--) {
          data[i + x][addattr] = 0;
        }
        count = 1;
        if (i == 0) {
          data[i][addattr] = 1;
        }
      }
    }
  });
  console.log(data);
  return data;
}
/* 添加新字段*/
function addColAtrr(data:any, mergecol:any) {
  let obj = {};
  let arr = data.concat();
  mergecol.forEach((ele:string) => {
    obj[ele + "Merge"] = 0;
  });
  arr.forEach((element:any, index:any) => {
    arr.splice(index, 1, Object.assign({}, element, obj));
  });
  return arr;
}


/**
 * [{key:val}]转[{key:key,val:val}]
*/
export function ObjectArrConversion(obj:any){
  console.log(obj)
  // 转换逻辑
const result = Object.entries(obj).map(([key, value]) => ({
  key: key,
  value: String(value) // 转为字符串，若需保留原类型可直接用 value
}));
  return result;
}

/**
 * [{key:key,val:val}]转{key:val}
*/
export function ArrObjectConversion(data:any){
  const result = data?.reduce((acc:any, item:any) => {
    acc[item.key] = item.value;
    return acc;
  }, {}); 
  return result;
}

//文件下载
export function downloadFile(url: string, fileName: any) {
  const fileUrl = url;
  
  // 在新窗口中打开下载
  const newWindow = window.open('', '_blank');
  
  // 创建下载链接
  const link = document.createElement('a');
  link.href = fileUrl;
  link.setAttribute('download', fileName);
  
  // 在新窗口中添加链接并触发点击
  if (newWindow) {
    newWindow.document.body.appendChild(link);
    link.click();
    
    // 可选：延迟关闭新窗口
    setTimeout(() => {
      newWindow.close();
    }, 500);
  } else {
    // 如果浏览器阻止了新窗口，使用传统方式
    link.click();
  }
}
// export function downloadFile(url:string,fileName:any) {
//   const fileUrl = url; // 文件的 URL
//   const newWindow = window.open('', '_blank');
//   const link = document.createElement('a');
//   link.href = fileUrl;
//   link.setAttribute('download', fileName);
//   document.body.appendChild(link);
//   link.click();
//   document.body.removeChild(link);
// }


//pdf文件下载
export function downloadPDFFile(url:string,fileName:any) {
  // const fileUrl = url; // 文件的 URL
  // const link = document.createElement('a');
  // link.href = fileUrl;
  // link.setAttribute('download', fileName);
  // document.body.appendChild(link);
  // link.click();
  // document.body.removeChild(link);
  // const xhr = new XMLHttpRequest();
  // xhr.open('GET', url, true);
  // xhr.responseType = 'blob';

  // xhr.onload = () => {
  //   if (xhr.status === 200) {
  //     const blob = new Blob([xhr.response], { type: 'application/pdf' });
  //     const url = URL.createObjectURL(blob);

  //     const link = document.createElement('a');
  //     link.href = url;
  //     link.download = fileName;
  //     link.click();

  //     URL.revokeObjectURL(url);
  //   }
  // };

  // xhr.send();
  try {
        // 创建表单
        const form = document.createElement('form');
        form.method = 'GET';
        form.action = url;
        form.target = '_blank';
        
        // 添加到文档并提交
        document.body.appendChild(form);
        form.submit();
        document.body.removeChild(form);
        
    } catch (error) {
        console.error('文件下载失败:', error);
    }
}

// 防抖处理
export function debounceFunc(fn: Function, delay: number){
	let valid = true;
	console.log(valid,'throttle 外部 valid 只执行一次？');
	return function(){
		console.log(valid,'return function valid 内部');
		if(valid) { //如果阀门已经打开，就继续往下
			fn();
			setTimeout(()=> {
				// fn.apply(this, arguments);//定时器结束后执行
				valid = true;//执行完成后打开阀门
			}, delay)
			valid = false;//关闭阀门
		}
	}
}

// export function debounceFunc(func: Function, delay: number): Function {
//   let timer: number | null = null;
//   return function (...args: any[]) {
//     if (timer) {
//       clearTimeout(timer);
//     }
//     timer = setTimeout(() => {
//       func.apply(this, args);
//     }, delay);
//   };
// }

//通过文件扩展名判断文件是否是图片
export function isImageByExtension(filename:string) {
  if (!filename) return false;
  // 常见图片扩展名
  const imageExtensions = [
    '.jpg', '.jpeg', '.png', '.gif', '.bmp', 
    '.tiff', '.webp', '.svg', '.heic', '.heif'
  ];
  // 获取文件扩展名（小写）
  const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
  return imageExtensions.includes(ext);
}

//获取文件名称
export function handleFileName(filename:string) {
  if (!filename) return false;
  // 常见图片扩展名
  let fileArr = filename.split("/");
  let name = fileArr[fileArr.length - 1]
  return name
}
