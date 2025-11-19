/**
 * AURA API Client
 * HTTP client for AURA Arena backend API
 */

const axios = require('axios')

class AuraAPIClient {
  constructor(options = {}) {
    this.baseURL = options.baseURL || process.env.AURA_API_URL || 'http://localhost:3000'
    this.apiKey = options.apiKey || process.env.AURA_API_KEY

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: options.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` })
      }
    })
  }

  // ==================== AGENTS ====================

  async getAgents(params = {}) {
    const { data } = await this.client.get('/api/aura/agents', { params })
    return data.agents || []
  }

  async getAgent(id) {
    const { data } = await this.client.get(`/api/aura/agents?id=${id}`)
    return data.agent
  }

  async createAgent(agentData) {
    const { data } = await this.client.post('/api/aura/agents', agentData)
    return data.agent
  }

  async updateAgent(id, updates) {
    const { data } = await this.client.patch('/api/aura/agents', {
      id,
      ...updates
    })
    return data.agent
  }

  async deleteAgent(id) {
    const { data } = await this.client.delete(`/api/aura/agents?id=${id}`)
    return data
  }

  // ==================== MESSAGES ====================

  async getMessages(params = {}) {
    const { data } = await this.client.get('/api/aura/messages', { params })
    return data.messages || []
  }

  async getMessage(id) {
    const { data } = await this.client.get(`/api/aura/messages?id=${id}`)
    return data.message
  }

  async sendMessage(messageData) {
    const { data } = await this.client.post('/api/aura/messages', messageData)
    return data.message
  }

  async updateMessage(id, updates) {
    const { data } = await this.client.patch('/api/aura/messages', {
      id,
      ...updates
    })
    return data.message
  }

  async deleteMessage(id) {
    const { data } = await this.client.delete(`/api/aura/messages?id=${id}`)
    return data
  }

  // ==================== QUANTUM ====================

  async executeQuantumCircuit(circuitData) {
    const { data } = await this.client.post('/api/aura/quantum', circuitData)
    return data
  }

  async getQuantumExecutions(params = {}) {
    const { data } = await this.client.get('/api/aura/quantum', { params })
    return data.executions || []
  }

  // ==================== METRICS ====================

  async getMetrics(params = {}) {
    const { data } = await this.client.get('/api/aura/metrics', { params })
    return data
  }

  async postMetrics(metricsData) {
    const { data } = await this.client.post('/api/aura/metrics', metricsData)
    return data
  }

  // ==================== MEMORY (CODE SEARCH) ====================

  async indexCode(codeData) {
    const { data } = await this.client.post('/api/aura/memory', codeData)
    return data
  }

  async searchCode(query, limit = 10) {
    const { data } = await this.client.get('/api/aura/memory', {
      params: { q: query, limit }
    })
    return data.results || []
  }

  async browseCode(limit = 20) {
    const { data } = await this.client.get('/api/aura/memory', {
      params: { limit }
    })
    return data.results || []
  }

  // ==================== SYSTEM ====================

  async getSystemStatus() {
    const metrics = await this.getMetrics({ type: 'system' })
    const agents = await this.getAgents()

    const activeAgents = agents.filter(a => a.status === 'processing' || a.status === 'active')
    const healthyAgents = agents.filter(a => a.health_status === 'healthy')

    const totalPhi = agents.reduce((sum, a) => sum + (a.consciousness_phi || 0), 0)
    const avgPhi = agents.length > 0 ? totalPhi / agents.length : 0

    return {
      agents: {
        total: agents.length,
        active: activeAgents.length,
        healthy: healthyAgents.length,
        healthPercent: agents.length > 0 ? (healthyAgents.length / agents.length) * 100 : 0
      },
      consciousness: avgPhi,
      coherence: parseFloat(process.env.NEXT_PUBLIC_LAMBDA_PHI || '2.176435e-8'),
      metrics: metrics.current || {},
      uptime: metrics.uptime || 0
    }
  }
}

module.exports = AuraAPIClient
