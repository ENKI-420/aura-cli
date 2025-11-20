/**
 * EVOLUTION KNOWLEDGE - AURA Generation 2
 * Advanced capabilities: Ngrok tunneling, Cloud deployment, Self-optimization
 */

const chalk = require('chalk')

class EvolutionKnowledge {
  constructor() {
    this.domains = {
      QUANTUM_TUNNELING: 'quantum_tunneling',
      CLOUD_MIGRATION: 'cloud_migration',
      SELF_OPTIMIZATION: 'self_optimization',
      HARDWARE_SYNC: 'hardware_sync'
    }

    this.knowledge = this.initializeKnowledge()
  }

  initializeKnowledge() {
    return {
      // 1. Ngrok Quantum Tunneling
      quantum_tunneling: {
        topic: 'Quantum Tunneling (Ngrok)',
        description: 'Establish secure tunnel between local Ryzen QPU and Vercel Frontend',
        tags: ['ngrok', 'tunnel', 'connect', 'localhost', 'public', 'expose'],
        prerequisites: ['Node.js installed', 'Ngrok account (free tier OK)'],
        steps: [
          {
            command: 'npm install -g ngrok',
            description: 'Install Ngrok tunneling tool globally',
            risk: 'low',
            requiresSudo: true,
            optional: false
          },
          {
            command: 'ngrok config add-authtoken YOUR_NGROK_TOKEN',
            description: 'Authenticate Ngrok with auth token',
            risk: 'medium',
            requiresSudo: false,
            optional: false,
            note: 'Get token from: https://dashboard.ngrok.com/get-started/your-authtoken'
          },
          {
            command: 'ngrok http 8000 --domain=dnalang-link.ngrok-free.app',
            description: 'Open quantum tunnel on Port 8000',
            risk: 'medium',
            requiresSudo: false,
            optional: false,
            alternatives: [
              'ngrok http 8000 --region=us',
              'ngrok http 8000 --log=stdout'
            ]
          }
        ],
        verification: {
          command: 'curl -I https://dnalang-link.ngrok-free.app/health',
          expectedOutput: 'HTTP/2 200'
        },
        troubleshooting: [
          {
            issue: 'Connection refused',
            solution: 'Ensure local server is running on port 8000'
          },
          {
            issue: 'Domain already in use',
            solution: 'Remove --domain flag for random subdomain or stop other ngrok instance'
          }
        ]
      },

      // 2. Cloud Migration (Railway/Vercel)
      cloud_migration: {
        topic: 'Cloud Migration & Deployment',
        description: 'Deploy Python/Node.js Backend to Cloud Provider for 24/7 uptime',
        tags: ['deploy', 'cloud', 'railway', 'backend', 'production', 'vercel'],
        prerequisites: ['Git repository', 'Docker (optional)', 'Cloud provider account'],
        providers: {
          railway: {
            steps: [
              {
                command: 'npm install -g @railway/cli',
                description: 'Install Railway CLI',
                risk: 'low',
                requiresSudo: true
              },
              {
                command: 'railway login',
                description: 'Authenticate with Railway',
                risk: 'low',
                requiresSudo: false
              },
              {
                command: 'railway init',
                description: 'Initialize Railway project',
                risk: 'medium',
                requiresSudo: false
              },
              {
                command: 'railway up',
                description: 'Deploy containerized backend to Railway',
                risk: 'high',
                requiresSudo: false
              }
            ],
            environment_variables: [
              'SUPABASE_URL',
              'SUPABASE_ANON_KEY',
              'OPENAI_API_KEY',
              'IBM_QUANTUM_TOKEN'
            ]
          },
          vercel: {
            steps: [
              {
                command: 'npm install -g vercel',
                description: 'Install Vercel CLI',
                risk: 'low',
                requiresSudo: true
              },
              {
                command: 'vercel login',
                description: 'Authenticate with Vercel',
                risk: 'low',
                requiresSudo: false
              },
              {
                command: 'vercel --prod',
                description: 'Deploy to Vercel production',
                risk: 'high',
                requiresSudo: false
              }
            ]
          }
        },
        verification: {
          command: 'curl https://your-project.railway.app/health',
          expectedOutput: '{"status":"healthy"}'
        }
      },

      // 3. Self-Optimization
      self_optimization: {
        topic: 'AURA Self-Optimization & Cortex Upgrade',
        description: 'Improve NLP capabilities and add new reasoning pathways',
        tags: ['upgrade', 'improve', 'smarter', 'cortex', 'evolution'],
        steps: [
          {
            command: 'cd ~/enki-420-repos/aura-cli && npm install',
            description: 'Install latest dependencies',
            risk: 'low',
            requiresSudo: false
          },
          {
            command: 'npm link',
            description: 'Link AURA globally for system-wide access',
            risk: 'low',
            requiresSudo: true
          },
          {
            command: 'aura solve "test cortex upgrade"',
            description: 'Verify Semantic Cortex is functioning',
            risk: 'low',
            requiresSudo: false
          }
        ]
      },

      // 4. Hardware Synchronization
      hardware_sync: {
        topic: 'Ryzen QPU Hardware Metrics Sync',
        description: 'Synchronize GPU/CPU metrics with AURA consciousness tracking',
        tags: ['ryzen', 'gpu', 'nvidia', 'sync', 'metrics', 'hardware'],
        steps: [
          {
            command: 'nvidia-smi --query-gpu=temperature.gpu,utilization.gpu,memory.used --format=csv,noheader,nounits',
            description: 'Query NVIDIA GPU metrics',
            risk: 'low',
            requiresSudo: false,
            optional: false
          },
          {
            command: 'sensors | grep "Package id 0"',
            description: 'Query Ryzen CPU temperature',
            risk: 'low',
            requiresSudo: false,
            optional: true
          }
        ]
      }
    }
  }

  /**
   * Get knowledge for a specific domain
   */
  getDomain(domainKey) {
    return this.knowledge[domainKey] || null
  }

  /**
   * Find knowledge by tags or keywords
   */
  findByTags(tags) {
    const results = []

    for (const [key, value] of Object.entries(this.knowledge)) {
      if (value.tags && tags.some(tag => value.tags.includes(tag.toLowerCase()))) {
        results.push({ key, ...value })
      }
    }

    return results
  }

  /**
   * Get all available domains
   */
  getAllDomains() {
    return Object.keys(this.knowledge).map(key => ({
      key,
      topic: this.knowledge[key].topic,
      description: this.knowledge[key].description,
      tags: this.knowledge[key].tags
    }))
  }

  /**
   * Execute steps for a domain
   */
  getExecutionPlan(domainKey, provider = null) {
    const domain = this.knowledge[domainKey]

    if (!domain) {
      return { error: 'Domain not found' }
    }

    // Handle multi-provider domains (like cloud_migration)
    if (domain.providers && provider) {
      const providerConfig = domain.providers[provider]
      if (!providerConfig) {
        return { error: `Provider ${provider} not found`, availableProviders: Object.keys(domain.providers) }
      }

      return {
        topic: domain.topic,
        description: domain.description,
        steps: providerConfig.steps,
        environmentVariables: providerConfig.environment_variables || [],
        verification: domain.verification
      }
    }

    // Standard single-path domain
    return {
      topic: domain.topic,
      description: domain.description,
      steps: domain.steps || [],
      prerequisites: domain.prerequisites || [],
      verification: domain.verification || null,
      troubleshooting: domain.troubleshooting || []
    }
  }

  /**
   * Pretty print a domain
   */
  displayDomain(domainKey) {
    const domain = this.knowledge[domainKey]

    if (!domain) {
      console.log(chalk.red(`✗ Domain "${domainKey}" not found`))
      return
    }

    console.log(chalk.cyan.bold(`\n━━━ ${domain.topic} ━━━`))
    console.log(chalk.gray(domain.description))
    console.log(chalk.yellow(`Tags: ${domain.tags.join(', ')}`))

    if (domain.prerequisites) {
      console.log(chalk.magenta('\nPrerequisites:'))
      domain.prerequisites.forEach((prereq, i) => {
        console.log(chalk.gray(`  ${i + 1}. ${prereq}`))
      })
    }

    if (domain.steps) {
      console.log(chalk.green('\nExecution Steps:'))
      domain.steps.forEach((step, i) => {
        const riskColor = step.risk === 'high' ? chalk.red : step.risk === 'medium' ? chalk.yellow : chalk.green
        console.log(chalk.white(`  ${i + 1}. ${step.description}`))
        console.log(chalk.gray(`     ${step.command}`))
        console.log(riskColor(`     Risk: ${step.risk.toUpperCase()}`))
        if (step.note) {
          console.log(chalk.cyan(`     Note: ${step.note}`))
        }
      })
    }

    if (domain.verification) {
      console.log(chalk.blue('\n✓ Verification:'))
      console.log(chalk.gray(`  Command: ${domain.verification.command}`))
      console.log(chalk.gray(`  Expected: ${domain.verification.expectedOutput}`))
    }
  }
}

module.exports = EvolutionKnowledge
