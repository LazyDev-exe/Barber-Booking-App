import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import { createServer as createViteServer } from 'vite'

const rootDirectory = dirname(fileURLToPath(import.meta.url))
const production = process.argv.includes('--production')
const maxRequestSize = 16 * 1024
const barberTokenCookie = 'barber_session'
const barberTokenDurationSeconds = 60 * 60 * 8
let databaseConnection
let shopOwnerModel

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  response.end(JSON.stringify(payload))
}

function getJwtSecret() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    const error = new Error('Authentication is not configured. Set a JWT_SECRET of at least 32 characters.')
    error.statusCode = 503
    throw error
  }
  return process.env.JWT_SECRET
}

async function getShopOwnerModel() {
  const mongoUri = process.env.MONGODB_URI
  if (!mongoUri || mongoUri.includes('<db_password>') || mongoUri.includes('<db_username>')) {
    const error = new Error('MongoDB Atlas is not configured. Add your rotated database password to MONGODB_URI in the local .env file.')
    error.statusCode = 503
    throw error
  }

  if (mongoose.connection.readyState !== 1) {
    if (!databaseConnection) {
      databaseConnection = mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 })
        .catch((error) => {
          databaseConnection = null
          throw error
        })
    }
    await databaseConnection
  }

  if (!shopOwnerModel) {
    const shopOwnerSchema = new mongoose.Schema({
      shopName: { type: String, required: true, trim: true, maxlength: 120 },
      address: { type: String, required: true, trim: true, maxlength: 240 },
      description: { type: String, default: 'A welcoming shop focused on sharp cuts and standout service.', maxlength: 500 },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
      passwordHash: { type: String, required: true, select: false },
      tokenVersion: { type: Number, required: true, default: 0 },
    }, { timestamps: true })
    shopOwnerModel = mongoose.models.ShopOwner || mongoose.model('ShopOwner', shopOwnerSchema)
  }
  return shopOwnerModel
}

function setBarberSession(response, userId, tokenVersion = 0) {
  const token = jwt.sign(
    { sub: userId, ver: tokenVersion },
    getJwtSecret(),
    { expiresIn: barberTokenDurationSeconds, issuer: 'barberhub' },
  )
  const secure = production || process.env.NODE_ENV === 'production' ? '; Secure' : ''
  response.setHeader(
    'Set-Cookie',
    `${barberTokenCookie}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${barberTokenDurationSeconds}${secure}`,
  )
}

function clearBarberSession(response) {
  const secure = production || process.env.NODE_ENV === 'production' ? '; Secure' : ''
  response.setHeader(
    'Set-Cookie',
    `${barberTokenCookie}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`,
  )
}

function getBarberSession(request) {
  const cookieHeader = request.headers.cookie || ''
  const token = cookieHeader.split(';').map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${barberTokenCookie}=`))
    ?.slice(barberTokenCookie.length + 1)
  if (!token) return null

  try {
    const payload = jwt.verify(token, getJwtSecret(), { issuer: 'barberhub' })
    if (
      typeof payload !== 'object' ||
      typeof payload.sub !== 'string' ||
      !Number.isInteger(payload.ver)
    ) return null
    return { userId: payload.sub, tokenVersion: payload.ver }
  } catch {
    return null
  }
}

function publicShopOwner(owner) {
  return {
    id: owner._id.toString(),
    shopName: owner.shopName,
    address: owner.address,
    description: owner.description,
    email: owner.email,
  }
}

async function readJsonBody(request) {
  const chunks = []
  let size = 0

  for await (const chunk of request) {
    size += chunk.length
    if (size > maxRequestSize) {
      const error = new Error('Request body is too large.')
      error.statusCode = 413
      throw error
    }
    chunks.push(chunk)
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    const error = new Error('Request body must be valid JSON.')
    error.statusCode = 400
    throw error
  }
}

function validateRegistration(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Registration details are required.'
  if (typeof data.shopName !== 'string' || !data.shopName.trim() || data.shopName.trim().length > 120) return 'Enter a shop name up to 120 characters.'
  if (typeof data.address !== 'string' || !data.address.trim() || data.address.trim().length > 240) return 'Enter a shop address up to 240 characters.'
  if (typeof data.email !== 'string' || data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return 'Enter a valid email address.'
  if (
    typeof data.password !== 'string' ||
    data.password.length < 8 ||
    Buffer.byteLength(data.password, 'utf8') > 72
  ) return 'Password must be at least 8 characters and no more than 72 UTF-8 bytes.'
  return null
}

async function handleBarberAuth(request, response, pathname) {
  const expectedMethod = {
    '/api/barber/register': 'POST',
    '/api/barber/login': 'POST',
    '/api/barber/logout': 'POST',
    '/api/barber/me': 'GET',
    '/api/barber/account': 'PATCH',
    '/api/barber/password': 'POST',
  }[pathname]
  if (request.method !== expectedMethod) {
    sendJson(response, 405, { error: 'Method not allowed.' })
    return
  }

  if (request.method === 'POST' && !request.headers['content-type']?.includes('application/json')) {
    sendJson(response, 415, { error: 'Content-Type must be application/json.' })
    return
  }

  if (pathname === '/api/barber/logout') {
    clearBarberSession(response)
    sendJson(response, 200, { message: 'Signed out.' })
    return
  }

  getJwtSecret()
  const Owner = await getShopOwnerModel()

  if (pathname === '/api/barber/register' && request.method === 'POST') {
    const data = await readJsonBody(request)
    const validationError = validateRegistration(data)
    if (validationError) {
      sendJson(response, 400, { error: validationError })
      return
    }

    const email = data.email.trim().toLowerCase()
    const passwordHash = await bcrypt.hash(data.password, 12)
    try {
      const owner = await Owner.create({
        shopName: data.shopName.trim(),
        address: data.address.trim(),
        email,
        passwordHash,
      })
      setBarberSession(response, owner._id.toString())
      sendJson(response, 201, { barber: publicShopOwner(owner) })
    } catch (error) {
      if (error.code === 11000) {
        sendJson(response, 409, { error: 'An account with this email already exists.' })
        return
      }
      throw error
    }
    return
  }

  if (pathname === '/api/barber/login' && request.method === 'POST') {
    const data = await readJsonBody(request)
    if (
      !data ||
      typeof data.email !== 'string' ||
      typeof data.password !== 'string' ||
      data.email.length > 254 ||
      Buffer.byteLength(data.password, 'utf8') > 72
    ) {
      sendJson(response, 400, { error: 'Enter a valid email and password.' })
      return
    }

    const owner = await Owner.findOne({ email: data.email.trim().toLowerCase() }).select('+passwordHash')
    if (!owner || !(await bcrypt.compare(data.password, owner.passwordHash))) {
      sendJson(response, 401, { error: 'Email or password is incorrect.' })
      return
    }
    setBarberSession(response, owner._id.toString())
    sendJson(response, 200, { barber: publicShopOwner(owner) })
    return
  }

  const session = getBarberSession(request)
  if (!session) {
    sendJson(response, 401, { error: 'Please sign in to continue.' })
    return
  }

  const owner = await Owner.findById(session.userId).select('+passwordHash')
  if (!owner || owner.tokenVersion !== session.tokenVersion) {
    clearBarberSession(response)
    sendJson(response, 401, { error: 'Please sign in to continue.' })
    return
  }

  if (pathname === '/api/barber/me' && request.method === 'GET') {
    sendJson(response, 200, { barber: publicShopOwner(owner) })
    return
  }

  if (pathname === '/api/barber/account' && request.method === 'PATCH') {
    const data = await readJsonBody(request)
    if (
      !data ||
      typeof data.shopName !== 'string' ||
      !data.shopName.trim() ||
      data.shopName.trim().length > 120 ||
      typeof data.address !== 'string' ||
      !data.address.trim() ||
      data.address.trim().length > 240 ||
      typeof data.description !== 'string' ||
      data.description.length > 500
    ) {
      sendJson(response, 400, { error: 'Provide a valid shop name, address, and description.' })
      return
    }
    owner.shopName = data.shopName.trim()
    owner.address = data.address.trim()
    owner.description = data.description.trim()
    await owner.save()
    sendJson(response, 200, { barber: publicShopOwner(owner) })
    return
  }

  if (pathname === '/api/barber/password' && request.method === 'POST') {
    const data = await readJsonBody(request)
    if (
      !data ||
      typeof data.currentPassword !== 'string' ||
      typeof data.newPassword !== 'string' ||
      data.newPassword.length < 8 ||
      Buffer.byteLength(data.newPassword, 'utf8') > 72
    ) {
      sendJson(response, 400, { error: 'Enter your current password and a new password of at least 8 characters and no more than 72 UTF-8 bytes.' })
      return
    }
    if (!(await bcrypt.compare(data.currentPassword, owner.passwordHash))) {
      sendJson(response, 400, { error: 'Current password is incorrect.' })
      return
    }
    owner.passwordHash = await bcrypt.hash(data.newPassword, 12)
    owner.tokenVersion += 1
    await owner.save()
    setBarberSession(response, owner._id.toString(), owner.tokenVersion)
    sendJson(response, 200, { message: 'Password updated successfully.' })
  }
}

function validateAppointment(appointment) {
  if (!appointment || typeof appointment !== 'object' || Array.isArray(appointment)) {
    return 'Appointment details are required.'
  }

  const requiredFields = ['clientName', 'clientEmail', 'barberName', 'serviceName', 'date', 'slotTime']
  if (requiredFields.some((field) => typeof appointment[field] !== 'string' || !appointment[field].trim())) {
    return 'Please provide the client email and complete appointment details.'
  }

  if (
    appointment.clientName.length > 120 ||
    appointment.clientEmail.length > 254 ||
    appointment.barberName.length > 120 ||
    appointment.serviceName.length > 120 ||
    (appointment.shopName && (typeof appointment.shopName !== 'string' || appointment.shopName.length > 160)) ||
    (appointment.shopAddress && (typeof appointment.shopAddress !== 'string' || appointment.shopAddress.length > 240))
  ) {
    return 'Appointment details exceed the allowed length.'
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(appointment.clientEmail)) {
    return 'Please provide a valid client email address.'
  }

  const date = new Date(`${appointment.date}T00:00:00Z`)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(appointment.date) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== appointment.date ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(appointment.slotTime)
  ) {
    return 'Please provide a valid appointment date and time.'
  }

  return null
}

async function sendAppointmentEmail(appointment) {
  const emailUser = process.env.EMAIL_USER
  const emailAppPassword = process.env.EMAIL_APP_PASSWORD
  const emailFrom = process.env.EMAIL_FROM || emailUser
  if (!emailUser || !emailAppPassword || !emailFrom) {
    return { statusCode: 503, error: 'Email is not configured. Set EMAIL_USER, EMAIL_APP_PASSWORD, and EMAIL_FROM on the server.' }
  }

  const message = [
    `Hello ${appointment.clientName.trim()},`,
    '',
    'Your appointment is confirmed.',
    appointment.shopName && `Shop: ${appointment.shopName.trim()}`,
    appointment.shopAddress && `Address: ${appointment.shopAddress.trim()}`,
    `Barber: ${appointment.barberName.trim()}`,
    `Service: ${appointment.serviceName.trim()}`,
    `Date: ${appointment.date}`,
    `Time: ${appointment.slotTime}`,
    '',
    'We look forward to seeing you!',
  ].filter(Boolean).join('\n')

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: emailUser,
        pass: emailAppPassword,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000,
    })
    await transporter.sendMail({
      from: emailFrom,
      to: appointment.clientEmail.trim(),
      subject: `Appointment confirmed${appointment.shopName ? ` - ${appointment.shopName.trim()}` : ''}`,
      text: message,
    })
  } catch (error) {
    console.error('Gmail SMTP delivery failed:', error instanceof Error ? error.message : 'Unknown SMTP error')
    return { statusCode: 502, error: 'Gmail could not send the confirmation. Check the Gmail address and App Password.' }
  }

  return { statusCode: 200, message: 'Confirmation email sent.' }
}

async function serveProductionFile(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' })
    response.end()
    return
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  } catch {
    response.writeHead(400)
    response.end('Invalid URL.')
    return
  }

  if (pathname === '/') pathname = '/index.html'
  const distDirectory = resolve(rootDirectory, 'dist')
  const requestedFile = resolve(distDirectory, `.${pathname}`)
  if (requestedFile !== distDirectory && !requestedFile.startsWith(`${distDirectory}${sep}`)) {
    response.writeHead(403)
    response.end('Forbidden.')
    return
  }

  let filePath = requestedFile
  try {
    const contents = await readFile(filePath)
    response.writeHead(200, {
      'Content-Type': getContentType(filePath),
      'Cache-Control': filePath.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
    })
    response.end(request.method === 'HEAD' ? undefined : contents)
    return
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }

  if (extname(pathname)) {
    response.writeHead(404)
    response.end('Not found.')
    return
  }

  filePath = resolve(distDirectory, 'index.html')
  const contents = await readFile(filePath)
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
  response.end(request.method === 'HEAD' ? undefined : contents)
}

function getContentType(filePath) {
  const types = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.ico': 'image/x-icon',
    '.jpg': 'image/jpeg',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
  }
  return types[extname(filePath).toLowerCase()] || 'application/octet-stream'
}

async function main() {
  const vite = production ? null : await createViteServer({
    configFile: resolve(rootDirectory, 'vite.config.js'),
    root: rootDirectory,
    server: { middlewareMode: true },
    appType: 'spa',
  })

  const server = createServer(async (request, response) => {
    const requestUrl = new URL(request.url, 'http://localhost')
    if (
      requestUrl.pathname === '/api/barber/register' ||
      requestUrl.pathname === '/api/barber/login' ||
      requestUrl.pathname === '/api/barber/logout' ||
      requestUrl.pathname === '/api/barber/me' ||
      requestUrl.pathname === '/api/barber/account' ||
      requestUrl.pathname === '/api/barber/password'
    ) {
      try {
        await handleBarberAuth(request, response, requestUrl.pathname)
      } catch (error) {
        const statusCode = error.statusCode || 500
        if (statusCode === 500) console.error('Barber authentication request failed:', error)
        sendJson(response, statusCode, {
          error: statusCode === 500
            ? 'Barber authentication is temporarily unavailable.'
            : error.message,
        })
      }
      return
    }

    if (requestUrl.pathname === '/api/appointment-confirmation') {
      if (request.method !== 'POST') {
        sendJson(response, 405, { error: 'Method not allowed.' })
        return
      }

      if (!request.headers['content-type']?.includes('application/json')) {
        sendJson(response, 415, { error: 'Content-Type must be application/json.' })
        return
      }

      try {
        const appointment = await readJsonBody(request)
        const validationError = validateAppointment(appointment)
        if (validationError) {
          sendJson(response, 400, { error: validationError })
          return
        }

        const result = await sendAppointmentEmail(appointment)
        sendJson(response, result.statusCode, result.statusCode === 200 ? { message: result.message } : { error: result.error })
      } catch (error) {
        const statusCode = error.statusCode || 500
        if (statusCode === 500) {
          console.error('Appointment confirmation request failed:', error)
        }
        sendJson(response, statusCode, {
          error: statusCode === 500 ? 'The confirmation email could not be sent.' : error.message,
        })
      }
      return
    }

    try {
      if (production) {
        await serveProductionFile(request, response)
      } else {
        vite.middlewares(request, response, (error) => {
          if (error) {
            console.error('Vite middleware failed:', error)
            if (!response.headersSent) response.writeHead(500)
            response.end('Internal server error.')
          } else if (!response.writableEnded) {
            response.writeHead(404)
            response.end('Not found.')
          }
        })
      }
    } catch (error) {
      console.error('Application request failed:', error)
      if (!response.headersSent) response.writeHead(500)
      response.end('Internal server error.')
    }
  })

  const port = Number(process.env.PORT || 5173)
  server.listen(port, '0.0.0.0', () => {
    console.log(`BarberHub ${production ? 'server' : 'development server'} running at http://localhost:${port}`)
  })

  const shutdown = async () => {
    server.close()
    await vite?.close()
  }
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

main().catch((error) => {
  console.error('Unable to start BarberHub server:', error)
  process.exitCode = 1
})
