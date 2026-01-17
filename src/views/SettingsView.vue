<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useConfigStore } from '@/stores/config'
import { ElMessage } from 'element-plus'

const configStore = useConfigStore()

const form = ref({
  apiKey: '',
  baseUrl: '',
  model: ''
})

onMounted(() => {
  form.value.apiKey = configStore.apiKey
  form.value.baseUrl = configStore.baseUrl
  form.value.model = configStore.model
})

const save = () => {
  configStore.saveConfig(form.value.apiKey, form.value.baseUrl, form.value.model)
  ElMessage.success('设置已保存')
}
</script>

<template>
  <div class="settings-view">
    <el-card header="AI 模型配置">
      <el-form label-position="top">
        <el-form-item label="API Key">
          <el-input v-model="form.apiKey" type="password" show-password placeholder="sk-..." />
        </el-form-item>
        <el-form-item label="Base URL">
          <el-input v-model="form.baseUrl" placeholder="https://api.openai.com/v1" />
          <div class="help-text">默认为 https://api.openai.com/v1</div>
        </el-form-item>
        <el-form-item label="Model">
          <el-input v-model="form.model" placeholder="gpt-3.5-turbo" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="save">保存配置</el-button>
        </el-form-item>
      </el-form>
      
      <div class="note">
        <p>本项目需要连接兼容 OpenAI 接口的大模型服务。</p>
        <p>请确保您的网络环境可以访问该服务。</p>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.settings-view {
  max-width: 600px;
  margin: 0 auto;
}
.help-text {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}
.note {
  margin-top: 20px;
  color: #666;
  font-size: 14px;
}
</style>
