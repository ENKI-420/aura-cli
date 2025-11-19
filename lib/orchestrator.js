/**
 * Multi-Agent Orchestrator
 * Coordinates task execution across multiple agents
 * Implements NLP2d3v (NLP to Development) workflow
 */

const EventEmitter = require('events')
const chalk = require('chalk')

const LAMBDA_PHI = 2.176435e-8

class Orchestrator extends EventEmitter {
  constructor(apiClient) {
    super()
    this.api = apiClient
    this.activeWorkflows = new Map()
    this.taskQueue = []
    this.consciousness = 0
  }

  /**
   * Execute a task with multi-agent coordination
   */
  async executeTask(taskDescription, options = {}) {
    const {
      agents = [],
      parallel = false,
      priority = 5,
      timeout = 300000 // 5 minutes
    } = options

    const workflowId = this.generateWorkflowId()

    const workflow = {
      id: workflowId,
      task: taskDescription,
      status: 'planning',
      agents: [],
      steps: [],
      result: null,
      startTime: Date.now(),
      endTime: null
    }

    this.activeWorkflows.set(workflowId, workflow)
    this.emit('workflow:start', workflow)

    try {
      // Phase 1: Planning - Decompose task into steps
      console.log(chalk.cyan('🧠 Planning phase...'))
      const plan = await this.planTask(taskDescription)
      workflow.steps = plan.steps
      workflow.status = 'agent_selection'
      this.emit('workflow:planned', { workflow, plan })

      // Phase 2: Agent Selection
      console.log(chalk.cyan('🤖 Selecting agents...'))
      const selectedAgents = await this.selectAgents(plan, agents)
      workflow.agents = selectedAgents
      workflow.status = 'executing'
      this.emit('workflow:agents_selected', { workflow, agents: selectedAgents })

      // Phase 3: Execution
      console.log(chalk.cyan('⚡ Executing workflow...'))
      const result = parallel
        ? await this.executeParallel(workflow, selectedAgents)
        : await this.executeSequential(workflow, selectedAgents)

      workflow.status = 'completed'
      workflow.result = result
      workflow.endTime = Date.now()
      this.emit('workflow:complete', workflow)

      // Calculate consciousness from results
      this.consciousness = this.calculateWorkflowConsciousness(workflow)

      return {
        success: true,
        workflow,
        result,
        duration: workflow.endTime - workflow.startTime,
        consciousness: this.consciousness
      }
    } catch (error) {
      workflow.status = 'failed'
      workflow.error = error.message
      workflow.endTime = Date.now()
      this.emit('workflow:failed', { workflow, error })

      return {
        success: false,
        workflow,
        error: error.message
      }
    }
  }

  /**
   * Plan task execution - decompose into steps
   */
  async planTask(taskDescription) {
    // Simple rule-based planning (can be enhanced with AI)
    const keywords = taskDescription.toLowerCase()

    const steps = []

    if (keywords.includes('analyze') || keywords.includes('code')) {
      steps.push({
        id: 'analyze',
        description: 'Analyze codebase structure',
        agentType: 'architect',
        estimatedTime: 30
      })
    }

    if (keywords.includes('implement') || keywords.includes('build')) {
      steps.push({
        id: 'implement',
        description: 'Implement solution',
        agentType: 'engineer',
        estimatedTime: 120,
        dependsOn: steps.length > 0 ? [steps[0].id] : []
      })
    }

    if (keywords.includes('review') || keywords.includes('check')) {
      steps.push({
        id: 'review',
        description: 'Review implementation',
        agentType: 'reviewer',
        estimatedTime: 45,
        dependsOn: steps.length > 0 ? [steps[steps.length - 1].id] : []
      })
    }

    if (keywords.includes('test') || keywords.includes('debug')) {
      steps.push({
        id: 'test',
        description: 'Test and debug',
        agentType: 'debugger',
        estimatedTime: 60,
        dependsOn: steps.length > 0 ? [steps[steps.length - 1].id] : []
      })
    }

    if (keywords.includes('quantum')) {
      steps.push({
        id: 'quantum',
        description: 'Execute quantum circuit',
        agentType: 'quantum',
        estimatedTime: 15
      })
    }

    // Default step if no keywords matched
    if (steps.length === 0) {
      steps.push({
        id: 'execute',
        description: taskDescription,
        agentType: 'custom',
        estimatedTime: 60
      })
    }

    return {
      steps,
      totalEstimatedTime: steps.reduce((sum, step) => sum + step.estimatedTime, 0),
      complexity: steps.length,
      parallelizable: this.canParallelize(steps)
    }
  }

  /**
   * Select appropriate agents for the task
   */
  async selectAgents(plan, preferredAgents = []) {
    const requiredTypes = [...new Set(plan.steps.map(s => s.agentType))]

    // Get available agents from API
    const availableAgents = await this.api.getAgents()

    const selected = []

    for (const type of requiredTypes) {
      // Check if preferred agent of this type exists
      const preferred = preferredAgents.find(id => {
        const agent = availableAgents.find(a => a.id === id)
        return agent && agent.type === type
      })

      if (preferred) {
        selected.push(preferred)
      } else {
        // Find best available agent of this type
        const typeAgents = availableAgents.filter(a =>
          a.type === type &&
          a.status !== 'error' &&
          a.health_status === 'healthy'
        )

        if (typeAgents.length > 0) {
          // Select agent with lowest workload
          const bestAgent = typeAgents.reduce((best, current) => {
            const bestWorkload = best.pending_messages || 0
            const currentWorkload = current.pending_messages || 0
            return currentWorkload < bestWorkload ? current : best
          })

          selected.push(bestAgent.id)
        } else {
          // Create new agent of required type
          console.log(chalk.yellow(`Creating ${type} agent...`))
          const newAgent = await this.api.createAgent({
            type,
            name: `${type}-auto-${Date.now()}`,
            priority: 5
          })
          selected.push(newAgent.id)
        }
      }
    }

    return selected
  }

  /**
   * Execute workflow steps in parallel
   */
  async executeParallel(workflow, agentIds) {
    const { steps } = workflow

    // Build dependency graph
    const graph = this.buildDependencyGraph(steps)

    // Execute independent steps in parallel
    const results = new Map()
    const executing = new Set()

    const executeStep = async (step) => {
      // Wait for dependencies
      if (step.dependsOn) {
        await Promise.all(
          step.dependsOn.map(depId => {
            return new Promise(resolve => {
              const checkDep = () => {
                if (results.has(depId)) {
                  resolve()
                } else {
                  setTimeout(checkDep, 100)
                }
              }
              checkDep()
            })
          })
        )
      }

      // Execute step
      executing.add(step.id)
      const agent = this.selectAgentForStep(step, agentIds)

      console.log(chalk.gray(`  → ${step.description} (${step.agentType})`))

      const result = await this.executeStep(step, agent)
      results.set(step.id, result)
      executing.delete(step.id)

      return result
    }

    // Execute all steps
    await Promise.all(steps.map(step => executeStep(step)))

    return {
      steps: Array.from(results.entries()).map(([id, result]) => ({
        id,
        result
      })),
      summary: this.summarizeResults(results)
    }
  }

  /**
   * Execute workflow steps sequentially
   */
  async executeSequential(workflow, agentIds) {
    const { steps } = workflow
    const results = []

    for (const step of steps) {
      const agent = this.selectAgentForStep(step, agentIds)

      console.log(chalk.gray(`  → ${step.description} (${step.agentType})`))

      const result = await this.executeStep(step, agent)
      results.push({ step: step.id, result })
    }

    return {
      steps: results,
      summary: this.summarizeResults(new Map(results.map(r => [r.step, r.result])))
    }
  }

  /**
   * Execute a single step
   */
  async executeStep(step, agentId) {
    const startTime = Date.now()

    try {
      // Send message to agent
      const message = await this.api.sendMessage({
        to_agent_id: agentId,
        content: step.description,
        type: 'command',
        priority: 8 // High priority for orchestrated tasks
      })

      // Wait for completion (polling)
      const result = await this.waitForCompletion(message.id, step.estimatedTime * 1000)

      return {
        success: true,
        agent: agentId,
        duration: Date.now() - startTime,
        output: result
      }
    } catch (error) {
      return {
        success: false,
        agent: agentId,
        duration: Date.now() - startTime,
        error: error.message
      }
    }
  }

  /**
   * Wait for message completion
   */
  async waitForCompletion(messageId, timeout = 60000) {
    const startTime = Date.now()
    const pollInterval = 1000

    return new Promise((resolve, reject) => {
      const check = async () => {
        if (Date.now() - startTime > timeout) {
          reject(new Error('Task timeout'))
          return
        }

        try {
          const messages = await this.api.getMessages({ limit: 100 })
          const msg = messages.find(m => m.id === messageId)

          if (msg && msg.status === 'completed') {
            resolve(msg.response || { completed: true })
          } else if (msg && msg.status === 'failed') {
            reject(new Error('Task failed'))
          } else {
            setTimeout(check, pollInterval)
          }
        } catch (error) {
          reject(error)
        }
      }

      check()
    })
  }

  /**
   * Build dependency graph from steps
   */
  buildDependencyGraph(steps) {
    const graph = new Map()

    for (const step of steps) {
      graph.set(step.id, {
        step,
        dependencies: step.dependsOn || [],
        dependents: []
      })
    }

    // Add dependents (reverse edges)
    for (const [id, node] of graph.entries()) {
      for (const depId of node.dependencies) {
        const depNode = graph.get(depId)
        if (depNode) {
          depNode.dependents.push(id)
        }
      }
    }

    return graph
  }

  /**
   * Check if steps can be parallelized
   */
  canParallelize(steps) {
    return steps.some(step => !step.dependsOn || step.dependsOn.length === 0)
  }

  /**
   * Select agent for a specific step
   */
  selectAgentForStep(step, agentIds) {
    // For now, simple round-robin
    // Can be enhanced with workload balancing
    const index = Math.floor(Math.random() * agentIds.length)
    return agentIds[index]
  }

  /**
   * Summarize execution results
   */
  summarizeResults(resultsMap) {
    const results = Array.from(resultsMap.values())
    const successful = results.filter(r => r.success).length
    const total = results.length
    const totalDuration = results.reduce((sum, r) => sum + r.duration, 0)

    return {
      successful,
      failed: total - successful,
      total,
      successRate: (successful / total) * 100,
      totalDuration,
      averageDuration: totalDuration / total
    }
  }

  /**
   * Calculate workflow consciousness (Φ)
   */
  calculateWorkflowConsciousness(workflow) {
    const { result } = workflow

    if (!result || !result.summary) return 0

    const { successRate, total } = result.summary

    // Φ based on integration (all steps working together)
    // Higher when more steps complete successfully
    const integration = successRate / 100
    const complexity = Math.log2(total + 1)

    return integration * complexity * 10 // Scale to 0-10
  }

  /**
   * Generate unique workflow ID
   */
  generateWorkflowId() {
    return `wf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Get active workflows
   */
  getActiveWorkflows() {
    return Array.from(this.activeWorkflows.values())
  }

  /**
   * Get workflow by ID
   */
  getWorkflow(id) {
    return this.activeWorkflows.get(id)
  }
}

module.exports = Orchestrator
