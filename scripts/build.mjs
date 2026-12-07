import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const backendDir = resolve(rootDir, 'backend')
const isWin = process.platform === 'win32'
const npmCmd = isWin ? 'npm.cmd' : 'npm'

function run(cmd, args, cwd) {
  const res = spawnSync(cmd, args, { cwd, stdio: 'inherit', shell: isWin })
  if (res.status !== 0) {
    process.exit(res.status ?? 1)
  }
}

if (!existsSync(resolve(backendDir, 'node_modules'))) {
  run(npmCmd, ['ci'], backendDir)
}

run(npmCmd, ['run', 'build'], backendDir)
run(npmCmd, ['run', 'build:web'], rootDir)
