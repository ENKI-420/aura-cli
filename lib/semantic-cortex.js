/**
 * AURA SEMANTIC CORTEX (v2.0)
 * Advanced NLP processing with fuzzy intent matching and context retention
 * Replaces simple keyword matching with weighted vector analysis
 */

const chalk = require('chalk')

class SemanticCortex {
  constructor() {
    this.shortTermMemory = []
    this.memoryLimit = 10
    this.vectors = this.initializeIntentVectors()
    this.contextBoost = 0.15 // Boost confidence if context matches
  }

  initializeIntentVectors() {
    return [
      // Ngrok/Tunneling Intent
      {
        id: 'TUNNEL_SETUP',
        keywords: ['ngrok', 'tunnel', 'public', 'connect', 'remote', 'expose', 'localhost', 'secure'],
        weight: 0.95,
        contextRequired: [],
        action: 'evolution.tunnel'
      },

      // Cloud Deployment Intent
      {
        id: 'CLOUD_DEPLOY',
        keywords: ['deploy', 'production', 'cloud', 'railway', 'vercel', 'aws', 'uptime', '24/7', 'online'],
        weight: 0.95,
        contextRequired: [],
        action: 'evolution.deploy'
      },

      // Self-Optimization Intent
      {
        id: 'SELF_OPTIMIZE',
        keywords: ['smarter', 'improve', 'cortex', 'upgrade', 'better', 'evolve', 'learn', 'optimize'],
        weight: 0.85,
        contextRequired: [],
        action: 'evolution.optimize'
      },

      // Hardware Sync Intent
      {
        id: 'HARDWARE_SYNC',
        keywords: ['ryzen', 'gpu', 'nvidia', 'sync', 'metrics', 'temperature', 'cpu', 'hardware'],
        weight: 0.80,
        contextRequired: [],
        action: 'evolution.hardware_sync'
      },

      // Existing agent intents (enhanced)
      {
        id: 'AGENT_CREATE',
        keywords: ['create', 'spawn', 'agent', 'new', 'make'],
        weight: 0.90,
        contextRequired: [],
        action: 'agent.create'
      },

      // Quantum operations
      {
        id: 'QUANTUM_EXECUTE',
        keywords: ['quantum', 'execute', 'circuit', 'run', 'qubits', 'backend', 'ibm'],
        weight: 0.90,
        contextRequired: [],
        action: 'quantum.execute'
      },

      // Consciousness measurement
      {
        id: 'MEASURE_PHI',
        keywords: ['consciousness', 'phi', 'measure', 'awareness', 'integrated', 'information'],
        weight: 0.85,
        contextRequired: [],
        action: 'quantum.measure_phi'
      },

      // Swarm control
      {
        id: 'SWARM_START',
        keywords: ['start', 'launch', 'swarm', 'begin', 'activate'],
        weight: 0.90,
        contextRequired: [],
        action: 'swarm.start'
      },

      // System status
      {
        id: 'SYSTEM_STATUS',
        keywords: ['status', 'health', 'info', 'show', 'display', 'metrics'],
        weight: 0.75,
        contextRequired: [],
        action: 'system.status'
      },

      // Code search/memory
      {
        id: 'CODE_SEARCH',
        keywords: ['search', 'find', 'code', 'function', 'class', 'memory'],
        weight: 0.80,
        contextRequired: [],
        action: 'memory.search'
      }
    ]
  }

  /**
   * Process natural language input using weighted vector analysis
   * Returns intent with confidence score
   */
  async process(input) {
    const cleanInput = input.toLowerCase().trim()
    const tokens = this.tokenize(cleanInput)

    let bestMatch = {
      intent: 'UNKNOWN',
      action: 'unknown',
      confidence: 0.0,
      vector: null,
      raw: input
    }

    // Calculate vector similarity for each intent
    for (const vector of this.vectors) {
      const score = this.calculateVectorSimilarity(tokens, vector, cleanInput)

      if (score > bestMatch.confidence) {
        bestMatch = {
          intent: vector.id,
          action: vector.action,
          confidence: score,
          vector: vector,
          raw: input
        }
      }
    }

    // Apply context boosting
    bestMatch = this.applyContextBoost(bestMatch)

    // Update short-term memory
    this.updateMemory({
      input: cleanInput,
      intent: bestMatch.intent,
      confidence: bestMatch.confidence,
      timestamp: Date.now()
    })

    return bestMatch
  }

  /**
   * Tokenize input into keywords
   */
  tokenize(input) {
    // Remove common stop words
    const stopWords = ['a', 'an', 'the', 'is', 'are', 'was', 'were', 'to', 'of', 'for', 'with', 'on', 'in', 'at', 'by']
    return input
      .toLowerCase()
      .split(/[\s,;.!?]+/)
      .filter(token => token.length > 1 && !stopWords.includes(token))
  }

  /**
   * Calculate similarity between input tokens and vector keywords
   * Using weighted fuzzy matching
   */
  calculateVectorSimilarity(tokens, vector, fullInput) {
    const { keywords, weight } = vector

    // Exact keyword matches
    const exactMatches = keywords.filter(keyword =>
      tokens.includes(keyword) || fullInput.includes(keyword)
    )

    // Fuzzy matches (substring/partial)
    const fuzzyMatches = keywords.filter(keyword =>
      tokens.some(token =>
        token.includes(keyword) ||
        keyword.includes(token) ||
        this.levenshteinDistance(token, keyword) <= 2
      )
    )

    // Calculate base score
    const exactScore = exactMatches.length / keywords.length
    const fuzzyScore = (fuzzyMatches.length - exactMatches.length) / keywords.length * 0.5

    // Combine scores with vector weight
    const rawScore = (exactScore + fuzzyScore) * weight

    // Boost if multiple keywords match
    const multiplicityBoost = exactMatches.length > 1 ? 0.1 : 0

    return Math.min(1.0, rawScore + multiplicityBoost)
  }

  /**
   * Levenshtein distance for fuzzy string matching
   */
  levenshteinDistance(str1, str2) {
    const len1 = str1.length
    const len2 = str2.length
    const matrix = []

    for (let i = 0; i <= len1; i++) {
      matrix[i] = [i]
    }

    for (let j = 0; j <= len2; j++) {
      matrix[0][j] = j
    }

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        )
      }
    }

    return matrix[len1][len2]
  }

  /**
   * Apply context boost based on short-term memory
   */
  applyContextBoost(match) {
    if (this.shortTermMemory.length === 0 || !match.vector) {
      return match
    }

    // Check if recent context is related
    const recentIntents = this.shortTermMemory
      .slice(-3)
      .map(mem => mem.intent)

    const isRelatedContext = match.vector.contextRequired &&
      match.vector.contextRequired.some(req => recentIntents.includes(req))

    if (isRelatedContext) {
      match.confidence = Math.min(1.0, match.confidence + this.contextBoost)
      match.contextBoosted = true
    }

    return match
  }

  /**
   * Update short-term memory
   */
  updateMemory(entry) {
    this.shortTermMemory.push(entry)

    // Maintain memory limit
    if (this.shortTermMemory.length > this.memoryLimit) {
      this.shortTermMemory.shift()
    }
  }

  /**
   * Get memory context for debugging
   */
  getMemoryContext() {
    return {
      entries: this.shortTermMemory.length,
      recent: this.shortTermMemory.slice(-3).map(m => ({
        intent: m.intent,
        confidence: m.confidence.toFixed(3),
        age: ((Date.now() - m.timestamp) / 1000).toFixed(1) + 's ago'
      }))
    }
  }

  /**
   * Display cortex analysis (for debugging/visualization)
   */
  displayAnalysis(result) {
    console.log(chalk.cyan.bold('\n━━━ SEMANTIC CORTEX ANALYSIS ━━━'))
    console.log(chalk.white(`Input: "${result.raw}"`))
    console.log(chalk.yellow(`Intent Detected: ${result.intent}`))
    console.log(chalk.green(`Confidence (Φ): ${(result.confidence * 100).toFixed(1)}%`))

    if (result.action) {
      console.log(chalk.blue(`Action: ${result.action}`))
    }

    if (result.contextBoosted) {
      console.log(chalk.magenta(`✓ Context boost applied (+${(this.contextBoost * 100).toFixed(0)}%)`))
    }

    const memory = this.getMemoryContext()
    if (memory.entries > 0) {
      console.log(chalk.gray(`\nShort-term memory: ${memory.entries} entries`))
      memory.recent.forEach(m => {
        console.log(chalk.gray(`  → ${m.intent} (Φ: ${m.confidence}, ${m.age})`))
      })
    }

    // Confidence interpretation
    const interpretation = result.confidence > 0.8 ? 'High confidence' :
                          result.confidence > 0.5 ? 'Medium confidence' :
                          result.confidence > 0.3 ? 'Low confidence' :
                          'Uncertain'

    const color = result.confidence > 0.8 ? chalk.green :
                  result.confidence > 0.5 ? chalk.yellow :
                  chalk.red

    console.log(color(`\n${interpretation} - ${result.confidence > 0.5 ? 'Proceeding' : 'Requires clarification'}`))
  }

  /**
   * Clear short-term memory
   */
  clearMemory() {
    this.shortTermMemory = []
  }

  /**
   * Get all available intents
   */
  getAvailableIntents() {
    return this.vectors.map(v => ({
      id: v.id,
      keywords: v.keywords.slice(0, 3),
      weight: v.weight,
      action: v.action
    }))
  }
}

module.exports = SemanticCortex
