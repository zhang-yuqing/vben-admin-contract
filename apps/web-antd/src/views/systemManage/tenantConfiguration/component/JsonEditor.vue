<template>
  <div ref="editorContainer" class="json-editor"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import JSONEditor from '@json-editor/json-editor/dist/jsoneditor.js';
// import '@json-editor/json-editor/dist/jsoneditor.css';

// 定义 props
const props = defineProps<{
  value: object | array;
  options?: Partial<JSONEditor.Options>;
}>();

// 定义 emits
const emit = defineEmits<{
  (e: 'input', value: object | array): void;
}>();

// 编辑器实例
const editor = ref<JSONEditor | null>(null);
const editorContainer = ref<HTMLDivElement | null>(null);

// 初始化编辑器
onMounted(() => {
  if (!editorContainer.value) return;

  // 合并默认配置和用户配置
  const defaultOptions: JSONEditor.Options = {
    mode: 'tree',
    onChange: () => {
      if (editor.value) {
        emit('input', editor.value.get());
      }
    },
    ...props.options
  };

  // 创建编辑器
  editor.value = new JSONEditor(editorContainer.value, defaultOptions);
  // 设置初始值
  editor.value.set(props.value);
});

// 监听 value 变化，同步到编辑器
watch(
  () => props.value,
  (newValue) => {
    if (editor.value) {
      editor.value.set(newValue);
    }
  },
  { deep: true }
);

// 销毁编辑器
onUnmounted(() => {
  editor.value?.destroy();
});
</script>

<style scoped>
.json-editor {
  width: 100%;
  height: 500px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}
</style>
