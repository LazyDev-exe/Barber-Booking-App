import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const appModule = require('../backend/dist/app.js')
const app = appModule.default || appModule.app || appModule

export default app
