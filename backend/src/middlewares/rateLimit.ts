import { NextFunction, Request, Response } from 'express'

// Простой счётчик запросов в памяти: не больше MAX_REQUESTS за WINDOW_MS с одного IP
const WINDOW_MS = 60_000
const MAX_REQUESTS = 100
const MAX_KEYS = 10_000

const hits = new Map<string, { count: number; resetAt: number }>()

const rateLimit = (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now()
    const key = req.ip ?? 'unknown'
    const entry = hits.get(key)

    if (!entry || entry.resetAt <= now) {
        // Защищаем память от роста при большом числе уникальных адресов
        if (hits.size >= MAX_KEYS) {
            hits.clear()
        }
        hits.set(key, { count: 1, resetAt: now + WINDOW_MS })
        return next()
    }

    entry.count += 1

    if (entry.count > MAX_REQUESTS) {
        res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)))
        return res
            .status(429)
            .json({ message: 'Слишком много запросов, попробуйте позже' })
    }

    return next()
}

export default rateLimit
