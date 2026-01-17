import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useConfigStore = defineStore('config', () => {
  const apiKey = ref(localStorage.getItem('ai_api_key') || '')
  const baseUrl = ref(localStorage.getItem('ai_base_url') || 'https://api.openai.com/v1')
  const model = ref(localStorage.getItem('ai_model') || 'gpt-3.5-turbo')

  function saveConfig(newKey: string, newUrl: string, newModel: string) {
    apiKey.value = newKey
    baseUrl.value = newUrl
    model.value = newModel
    localStorage.setItem('ai_api_key', newKey)
    localStorage.setItem('ai_base_url', newUrl)
    localStorage.setItem('ai_model', newModel)
  }

  return { apiKey, baseUrl, model, saveConfig }
})
