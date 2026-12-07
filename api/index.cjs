const appModule = require('../backend/dist/app.js')
const app = appModule.default || appModule.app || appModule

module.exports = app
