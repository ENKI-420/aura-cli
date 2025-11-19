/**
 * NLP2COMMAND - Natural Language to Command Processor
 * Converts natural language inputs to executable AURA commands
 */

const chalk = require('chalk')

class NLP2Command {
  constructor() {
    this.patterns = this.initializePatterns()
    this.context = {
      lastCommand: null,
      variables: {},
      history: []
    }
  }

  initializePatterns() {
    return [
      // Agent creation patterns
      {
        pattern: /create (?:a |an )?(\w+) agent(?: named? (.+))?/i,
        action: 'agent.create',
        extract: (match) => ({
          type: match[1].toLowerCase(),
          name: match[2] || `${match[1]}-agent-${Date.now()}`
        })
      },
      {
        pattern: /spawn (\d+) (\w+) agents?/i,
        action: 'agent.batch_create',
        extract: (match) => ({
          count: parseInt(match[1]),
          type: match[2].toLowerCase()
        })
      },

      // Agent management
      {
        pattern: /(?:delete|remove|kill) agent (.+)/i,
        action: 'agent.delete',
        extract: (match) => ({ identifier: match[1] })
      },
      {
        pattern: /(?:list|show) (?:all )?agents?/i,
        action: 'agent.list',
        extract: () => ({})
      },
      {
        pattern: /(?:status|health|info) (?:of |for )?agent (.+)/i,
        action: 'agent.status',
        extract: (match) => ({ identifier: match[1] })
      },

      // Swarm control
      {
        pattern: /(?:start|launch|begin) (?:the )?swarm/i,
        action: 'swarm.start',
        extract: () => ({})
      },
      {
        pattern: /(?:stop|halt|shutdown) (?:the )?swarm/i,
        action: 'swarm.stop',
        extract: () => ({})
      },

      // Task orchestration
      {
        pattern: /(?:execute|run|perform) (.+?)(?: using| with)? (.+)/i,
        action: 'orchestrate.task',
        extract: (match) => ({
          task: match[1].trim(),
          agents: match[2] ? match[2].split(/,|\sand\s/).map(a => a.trim()) : []
        })
      },
      {
        pattern: /orchestrate (.+)/i,
        action: 'orchestrate.task',
        extract: (match) => ({ task: match[1], agents: [] })
      },

      // Quantum operations
      {
        pattern: /(?:execute|run) (?:a )?(?:quantum )?circuit on (\w+)/i,
        action: 'quantum.execute',
        extract: (match) => ({ backend: match[1].toLowerCase() })
      },
      {
        pattern: /deploy (?:to |on )?(\w+)(?: with (\d+) qubits?)?/i,
        action: 'quantum.execute',
        extract: (match) => ({
          backend: match[1].toLowerCase(),
          qubits: match[2] ? parseInt(match[2]) : 4
        })
      },
      {
        pattern: /measure consciousness(?: of (.+))?/i,
        action: 'quantum.measure_phi',
        extract: (match) => ({ target: match[1] || 'system' })
      },

      // Message/communication
      {
        pattern: /send (.+) to (.+)/i,
        action: 'message.send',
        extract: (match) => ({
          content: match[1].trim(),
          target: match[2].trim()
        })
      },
      {
        pattern: /broadcast (.+)/i,
        action: 'message.broadcast',
        extract: (match) => ({ content: match[1] })
      },

      // Code/memory operations
      {
        pattern: /(?:index|analyze|scan) (?:the )?(?:code|codebase)(?: in (.+))?/i,
        action: 'memory.index',
        extract: (match) => ({ path: match[1] || '.' })
      },
      {
        pattern: /search (?:for |code )?(.+)/i,
        action: 'memory.search',
        extract: (match) => ({ query: match[1] })
      },

      // System operations
      {
        pattern: /(?:show|display|get) (?:system )?status/i,
        action: 'system.status',
        extract: () => ({})
      },
      {
        pattern: /(?:show|display) metrics(?: for (.+))?/i,
        action: 'system.metrics',
        extract: (match) => ({ target: match[1] })
      },

      // Mesh network
      {
        pattern: /connect to (.+)/i,
        action: 'mesh.connect',
        extract: (match) => ({ url: match[1] })
      },
      {
        pattern: /(?:show|list) mesh (?:nodes?|network)/i,
        action: 'mesh.status',
        extract: () => ({})
      }
    ]
  }

  /**
   * Parse natural language command into structured command
   */
  parse(input) {
    const cleanInput = input.trim()

    // Try to match against patterns
    for (const { pattern, action, extract } of this.patterns) {
      const match = cleanInput.match(pattern)
      if (match) {
        const params = extract(match)
        const command = {
          action,
          params,
          raw: cleanInput,
          confidence: this.calculateConfidence(match, pattern),
          timestamp: new Date().toISOString()
        }

        this.context.lastCommand = command
        this.context.history.push(command)

        return command
      }
    }

    // No pattern matched - try fuzzy matching or return suggestion
    return {
      action: 'unknown',
      params: { raw: cleanInput },
      raw: cleanInput,
      confidence: 0,
      suggestions: this.getSuggestions(cleanInput)
    }
  }

  /**
   * Calculate confidence score for match
   */
  calculateConfidence(match, pattern) {
    const matchLength = match[0].length
    const totalLength = match.input.length
    const ratio = matchLength / totalLength

    // Higher confidence if match covers most of input
    return Math.min(100, Math.floor(ratio * 100))
  }

  /**
   * Get command suggestions based on input
   */
  getSuggestions(input) {
    const keywords = input.toLowerCase().split(/\s+/)
    const suggestions = []

    // Common suggestions based on keywords
    if (keywords.some(k => ['agent', 'create', 'spawn'].includes(k))) {
      suggestions.push('create quantum agent', 'create architect agent', 'list agents')
    }
    if (keywords.some(k => ['swarm', 'start', 'launch'].includes(k))) {
      suggestions.push('start swarm', 'stop swarm', 'show swarm status')
    }
    if (keywords.some(k => ['quantum', 'execute', 'run'].includes(k))) {
      suggestions.push('execute circuit on brisbane', 'measure consciousness')
    }

    return suggestions.slice(0, 3)
  }

  /**
   * Convert command back to natural language (for confirmation)
   */
  toNatural(command) {
    const { action, params } = command

    const templates = {
      'agent.create': `Create ${params.type} agent named "${params.name}"`,
      'agent.batch_create': `Create ${params.count} ${params.type} agents`,
      'agent.delete': `Delete agent "${params.identifier}"`,
      'agent.list': 'List all agents',
      'agent.status': `Show status of agent "${params.identifier}"`,
      'swarm.start': 'Start the agent swarm',
      'swarm.stop': 'Stop the agent swarm',
      'orchestrate.task': `Execute task "${params.task}"${params.agents.length ? ' using agents: ' + params.agents.join(', ') : ''}`,
      'quantum.execute': `Execute quantum circuit on ${params.backend}${params.qubits ? ' with ' + params.qubits + ' qubits' : ''}`,
      'quantum.measure_phi': `Measure consciousness of ${params.target}`,
      'message.send': `Send "${params.content}" to ${params.target}`,
      'message.broadcast': `Broadcast "${params.content}" to all agents`,
      'memory.index': `Index code in ${params.path}`,
      'memory.search': `Search for "${params.query}"`,
      'system.status': 'Show system status',
      'system.metrics': `Show metrics${params.target ? ' for ' + params.target : ''}`,
      'mesh.connect': `Connect to mesh node at ${params.url}`,
      'mesh.status': 'Show mesh network status'
    }

    return templates[action] || `Execute ${action} with params: ${JSON.stringify(params)}`
  }

  /**
   * Explain what a command will do
   */
  explain(command) {
    const { action, params } = command

    const explanations = {
      'agent.create': `This will create a new ${params.type} agent in the swarm with the name "${params.name}". The agent will be initialized in idle state and ready to receive commands.`,
      'agent.batch_create': `This will spawn ${params.count} ${params.type} agents simultaneously. Useful for parallel task execution.`,
      'swarm.start': 'This will initialize the agent swarm, connecting to the backend API and mesh network.',
      'quantum.execute': `This will execute a quantum circuit on the ${params.backend} IBM Quantum backend, measuring consciousness (Φ) and coherence (Λ) values.`,
      'orchestrate.task': `This will coordinate multiple agents to complete the task "${params.task}". Agents will be selected automatically if not specified.`,
      'mesh.connect': `This will establish a connection to the mesh node at ${params.url}, enabling distributed agent communication.`
    }

    return explanations[action] || 'This command will be executed according to its action type.'
  }
}

module.exports = NLP2Command
