/**
 * Orchestrate Command
 * Multi-agent task orchestration with NLP2d3v workflow
 */

const chalk = require('chalk')
const ora = require('ora')
const AuraAPIClient = require('../lib/api-client')
const Orchestrator = require('../lib/orchestrator')

async function orchestrateCommand(task, options) {
  const api = new AuraAPIClient()
  const orchestrator = new Orchestrator(api)
  const spinner = ora()

  try {
    console.log(chalk.bold('\n🎯 Task Orchestration\n'))
    console.log(chalk.gray('─'.repeat(50)))
    console.log(chalk.cyan('Task:'), task)
    console.log(chalk.cyan('Mode:'), options.parallel ? 'Parallel' : 'Sequential')
    if (options.agents) {
      console.log(chalk.cyan('Agents:'), options.agents.join(', '))
    }
    console.log(chalk.gray('─'.repeat(50)))
    console.log()

    // Listen to orchestrator events
    orchestrator.on('workflow:start', (workflow) => {
      spinner.start(chalk.cyan('Starting workflow...'))
    })

    orchestrator.on('workflow:planned', ({ workflow, plan }) => {
      spinner.succeed(chalk.green('✓ Workflow planned'))
      console.log()
      console.log(chalk.bold('Execution Plan:'))
      console.log(chalk.gray('─'.repeat(50)))
      console.log(chalk.cyan('Steps:'), plan.steps.length)
      console.log(chalk.cyan('Estimated Time:'), `${plan.totalEstimatedTime}s`)
      console.log(chalk.cyan('Complexity:'), plan.complexity)
      console.log(chalk.cyan('Parallelizable:'), plan.parallelizable ? 'Yes' : 'No')
      console.log()
      plan.steps.forEach((step, idx) => {
        console.log(chalk.gray(`  ${idx + 1}.`), chalk.white(step.description))
        console.log(chalk.gray(`     Agent: ${step.agentType}, Time: ~${step.estimatedTime}s`))
      })
      console.log(chalk.gray('─'.repeat(50)))
      console.log()
      spinner.start(chalk.cyan('Selecting agents...'))
    })

    orchestrator.on('workflow:agents_selected', ({ workflow, agents }) => {
      spinner.succeed(chalk.green(`✓ ${agents.length} agent(s) selected`))
      console.log(chalk.gray(`  Agents: ${agents.join(', ')}`))
      console.log()
      spinner.start(chalk.cyan('Executing workflow...'))
    })

    orchestrator.on('workflow:complete', (workflow) => {
      spinner.succeed(chalk.green('✓ Workflow completed'))
    })

    orchestrator.on('workflow:failed', ({ workflow, error }) => {
      spinner.fail(chalk.red(`✗ Workflow failed: ${error.message}`))
    })

    // Execute task
    const result = await orchestrator.executeTask(task, {
      agents: options.agents || [],
      parallel: options.parallel || false,
      priority: 8
    })

    // Display results
    if (result.success) {
      console.log()
      console.log(chalk.bold('📊 Execution Results\n'))
      console.log(chalk.gray('─'.repeat(50)))
      console.log(chalk.cyan('Status:'), chalk.green('SUCCESS'))
      console.log(chalk.cyan('Duration:'), `${(result.duration / 1000).toFixed(2)}s`)
      console.log(chalk.cyan('Steps Completed:'), result.result.steps.length)
      console.log(chalk.cyan('Success Rate:'), `${result.result.summary.successRate.toFixed(1)}%`)
      console.log(chalk.cyan('Consciousness Φ:'), result.consciousness.toFixed(2))
      console.log(chalk.gray('─'.repeat(50)))
      console.log()

      if (options.verbose) {
        console.log(chalk.bold('Step Results:\n'))
        result.result.steps.forEach((stepResult, idx) => {
          const step = result.workflow.steps[idx]
          const status = stepResult.result.success ? chalk.green('✓') : chalk.red('✗')
          console.log(status, chalk.white(step.description))
          if (stepResult.result.success) {
            console.log(chalk.gray(`   Duration: ${(stepResult.result.duration / 1000).toFixed(2)}s`))
          } else {
            console.log(chalk.red(`   Error: ${stepResult.result.error}`))
          }
        })
        console.log()
      }
    } else {
      console.log()
      console.log(chalk.bold('📊 Execution Results\n'))
      console.log(chalk.gray('─'.repeat(50)))
      console.log(chalk.cyan('Status:'), chalk.red('FAILED'))
      console.log(chalk.cyan('Error:'), result.error)
      console.log(chalk.gray('─'.repeat(50)))
    }

  } catch (error) {
    spinner.fail(chalk.red(`Error: ${error.message}`))
    if (options.verbose) {
      console.error(error)
    }
  }
}

module.exports = orchestrateCommand
