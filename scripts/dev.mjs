import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const backendDir = resolve(rootDir, 'backend')
const isWin = process.platform === 'win32'
const npmCmd = isWin ? 'npm.cmd' : 'npm'

const apiProc = spawn(npmCmd, ['run', 'dev'], {
  cwd: backendDir,
  stdio: 'inherit',
  shell: isWin,
})

const webProc = spawn(npmCmd, ['run', 'dev:web'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWin,
})

function shutdown() {
  apiProc.kill('SIGTERM')
  webProc.kill('SIGTERM')
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

apiProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[API] exited with code ${code}`)
  }
})
webProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[WEB] exited with code ${code}`)
  }
})
