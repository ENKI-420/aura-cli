/**
 * System Utilities
 * Configuration, logging, and system helpers
 */

const fs = require('fs')
const path = require('path')
const os = require('os')

const LAMBDA_PHI = 2.176435e-8

class SystemUtils {
  constructor() {
    this.configDir = path.join(os.homedir(), '.config', 'aura-cli')
    this.configFile = path.join(this.configDir, 'config.json')
    this.logDir = path.join(os.homedir(), '.local', 'share', 'aura-cli', 'logs')
    this.logFile = path.join(this.logDir, 'aura.log')
  }

  /**
   * Load configuration
   */
  loadConfig() {
    try {
      if (fs.existsSync(this.configFile)) {
        const data = fs.readFileSync(this.configFile, 'utf8')
        return JSON.parse(data)
      }
    } catch (error) {
      console.error(`Failed to load config: ${error.message}`)
    }

    // Return default config
    return this.getDefaultConfig()
  }

  /**
   * Save configuration
   */
  saveConfig(config) {
    try {
      // Ensure config directory exists
      if (!fs.existsSync(this.configDir)) {
        fs.mkdirSync(this.configDir, { recursive: true })
      }

      fs.writeFileSync(this.configFile, JSON.stringify(config, null, 2))
      return true
    } catch (error) {
      console.error(`Failed to save config: ${error.message}`)
      return false
    }
  }

  /**
   * Get default configuration
   */
  getDefaultConfig() {
    return {
      api: {
        baseURL: process.env.AURA_API_URL || 'http://localhost:3000',
        apiKey: process.env.AURA_API_KEY || null,
        timeout: 30000
      },
      mesh: {
        port: 8000,
        discoveryPort: 7777,
        maxPeers: 10,
        heartbeatInterval: 5000,
        healthCheckInterval: 10000
      },
      constants: {
        lambdaPhi: LAMBDA_PHI
      },
      logging: {
        enabled: true,
        level: 'info', // debug, info, warn, error
        file: this.logFile
      },
      features: {
        autoReconnect: true,
        consciousnessSync: true,
        quantumExecution: true
      }
    }
  }

  /**
   * Initialize system (create directories)
   */
  initialize() {
    try {
      // Create config directory
      if (!fs.existsSync(this.configDir)) {
        fs.mkdirSync(this.configDir, { recursive: true })
      }

      // Create log directory
      if (!fs.existsSync(this.logDir)) {
        fs.mkdirSync(this.logDir, { recursive: true })
      }

      // Create default config if doesn't exist
      if (!fs.existsSync(this.configFile)) {
        this.saveConfig(this.getDefaultConfig())
      }

      return true
    } catch (error) {
      console.error(`Failed to initialize system: ${error.message}`)
      return false
    }
  }

  /**
   * Log message to file
   */
  log(level, message, metadata = {}) {
    const config = this.loadConfig()

    if (!config.logging.enabled) return

    const logLevels = { debug: 0, info: 1, warn: 2, error: 3 }
    const currentLevel = logLevels[config.logging.level] || 1
    const messageLevel = logLevels[level] || 1

    if (messageLevel < currentLevel) return

    try {
      const timestamp = new Date().toISOString()
      const logEntry = JSON.stringify({
        timestamp,
        level,
        message,
        ...metadata
      }) + '\n'

      fs.appendFileSync(this.logFile, logEntry)
    } catch (error) {
      // Fail silently for logging errors
    }
  }

  /**
   * Get system information
   */
  getSystemInfo() {
    return {
      platform: os.platform(),
      arch: os.arch(),
      release: os.release(),
      nodeVersion: process.version,
      hostname: os.hostname(),
      cpus: os.cpus().length,
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      uptime: os.uptime(),
      loadAverage: os.loadavg()
    }
  }

  /**
   * Get log entries
   */
  getLogs(limit = 100) {
    try {
      if (!fs.existsSync(this.logFile)) {
        return []
      }

      const data = fs.readFileSync(this.logFile, 'utf8')
      const lines = data.trim().split('\n')

      const logs = lines
        .slice(-limit)
        .map(line => {
          try {
            return JSON.parse(line)
          } catch {
            return null
          }
        })
        .filter(log => log !== null)

      return logs
    } catch (error) {
      console.error(`Failed to read logs: ${error.message}`)
      return []
    }
  }

  /**
   * Clear logs
   */
  clearLogs() {
    try {
      if (fs.existsSync(this.logFile)) {
        fs.unlinkSync(this.logFile)
      }
      return true
    } catch (error) {
      console.error(`Failed to clear logs: ${error.message}`)
      return false
    }
  }

  /**
   * Get statistics
   */
  getStats() {
    const logs = this.getLogs()

    const stats = {
      totalLogs: logs.length,
      byLevel: {
        debug: 0,
        info: 0,
        warn: 0,
        error: 0
      },
      recentErrors: []
    }

    logs.forEach(log => {
      if (stats.byLevel[log.level] !== undefined) {
        stats.byLevel[log.level]++
      }

      if (log.level === 'error') {
        stats.recentErrors.push({
          timestamp: log.timestamp,
          message: log.message
        })
      }
    })

    stats.recentErrors = stats.recentErrors.slice(-10)

    return stats
  }
}

// Singleton instance
const systemUtils = new SystemUtils()

// Auto-initialize
systemUtils.initialize()

module.exports = systemUtils
module.exports.SystemUtils = SystemUtils
module.exports.LAMBDA_PHI = LAMBDA_PHI
