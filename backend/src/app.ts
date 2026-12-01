import { errors } from 'celebrate'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import 'dotenv/config'
import express, { json, urlencoded } from 'express'
import mongoose from 'mongoose'
import path from 'path'
import { DB_ADDRESS, ORIGIN_ALLOW } from './config'
import csrfProtection from './middlewares/csrf'
import errorHandler from './middlewares/error-handler'
import rateLimit from './middlewares/rateLimit'
import serveStatic from './middlewares/serverStatic'
import routes from './routes'

const { PORT = 3000 } = process.env
const app = express()

// Не раскрываем, что сервер работает на Express
app.disable('x-powered-by')
// За nginx (одним прокси) доверяем первому адресу в X-Forwarded-For
app.set('trust proxy', 1)

app.use(cookieParser())
app.use(csrfProtection)
app.use(rateLimit)

// CORS только для разрешённого источника
app.use(cors({ origin: ORIGIN_ALLOW, credentials: true }))

app.use(serveStatic(path.join(__dirname, 'public')))

// Ограничиваем размер тела запроса, чтобы нельзя было переполнить память
app.use(urlencoded({ extended: false, limit: '10kb' }))
app.use(json({ limit: '10kb' }))

app.options('*', cors({ origin: ORIGIN_ALLOW, credentials: true }))
app.use(routes)
app.use(errors())
app.use(errorHandler)

const bootstrap = async () => {
    try {
        await mongoose.connect(DB_ADDRESS)
        await app.listen(PORT, () => console.log('ok'))
    } catch (error) {
        console.error(error)
    }
}

bootstrap()
