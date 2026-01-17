import axios from 'axios'
import { useConfigStore } from '@/stores/config'

export class AIService {
  static async chat(messages: { role: string, content: string }[]) {
    const config = useConfigStore()
    if (!config.apiKey) {
      throw new Error('请先在设置页面配置 API Key')
    }

    // 移除末尾的斜杠（如果有）
    const baseUrl = config.baseUrl.replace(/\/$/, '')

    // 处理不同的 API 格式。有些用户可能会输入完整的 URL，例如 /v1/chat/completions
    let url = `${baseUrl}/chat/completions`
    // 简单的防止重复如果用户已经输入了 chat/completions
    if (baseUrl.endsWith('/chat/completions')) {
        url = baseUrl
    }

    try {
      const response = await axios.post(
        url,
        {
          model: config.model,
          messages,
          temperature: 0.3 // 降低随机性，对于SQL生成和查询更准确
        },
        {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )
      return response.data.choices[0].message.content
    } catch (error: any) {
      console.error('AI Request Error:', error)
      throw new Error(error.response?.data?.error?.message || error.message || 'AI 请求失败')
    }
  }

  static async chatStream(
    messages: { role: string, content: string }[],
    onMessage: (content: string) => void,
    onComplete?: (fullContent: string) => void
  ) {
    const config = useConfigStore()
    if (!config.apiKey) {
      throw new Error('请先在设置页面配置 API Key')
    }

    const baseUrl = config.baseUrl.replace(/\/$/, '')
    let url = `${baseUrl}/chat/completions`
    if (baseUrl.endsWith('/chat/completions')) {
        url = baseUrl
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: config.model,
          messages,
          temperature: 0.3,
          stream: true
        })
      })

      if (!response.ok) {
        throw new Error(`AI Request Failed: ${response.statusText}`)
      }

      const reader = response.body!.getReader()
      const decoder = new TextDecoder('utf-8')
      let fullContent = ''
      let buffer = ''
      
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' 
        
        for (const line of lines) {
          if (line.trim() === '') continue
          if (line.trim() === 'data: [DONE]') continue
          if (line.startsWith('data: ')) {
            try {
              const json = JSON.parse(line.substring(6))
              const content = json.choices[0]?.delta?.content || ''
              if (content) {
                fullContent += content
                onMessage(content)
              }
            } catch (e) {
              console.error('Error parsing stream chunk', e)
            }
          }
        }
      }
      
      if (onComplete) onComplete(fullContent)
      return fullContent

    } catch (error: any) {
      console.error('AI Stream Error:', error)
      throw error
    }
  }
}
