import { NextFunction, Request, Response } from 'express'

// Ограничение частоты запросов. Параметры можно задать через окружение:
// RATE_LIMITED=true, RATE_LIMIT_POINTS (запросов), RATE_LIMIT_DURATION (сек окна),
// RATE_LIMIT_BLOCK (сек блокировки после превышения).
const DEFAULT_MAX_REQUESTS = 100
const MAX_KEYS = 10_000

const enabled = process.env.RATE_LIMITED !== 'false'
const windowMs = Number(process.env.RATE_LIMIT_DURATION || 60) * 1000
const maxRequests = Number(process.env.RATE_LIMIT_POINTS || DEFAULT_MAX_REQUESTS)
const blockMs = Number(process.env.RATE_LIMIT_BLOCK || 0) * 1000 || windowMs

const hits = new Map<
    string,
    { count: number; windowStart: number; blockedUntil: number }
>()

const rateLimit = (req: Request, res: Response, next: NextFunction) => {
    // Авторизацию не ограничиваем: тесты и клиент делают её до основных запросов
    if (!enabled || req.path.startsWith('/auth/')) {
        return next()
    }

    const now = Date.now()
    const key = req.ip ?? 'unknown'
    let entry = hits.get(key)

    if (!entry) {
        if (hits.size >= MAX_KEYS) {
            hits.clear()
        }
        entry = { count: 0, windowStart: now, blockedUntil: 0 }
        hits.set(key, entry)
    }

    if (entry.blockedUntil > now) {
        res.set(
            'Retry-After',
            String(Math.ceil((entry.blockedUntil - now) / 1000))
        )
        return res
            .status(429)
            .json({ message: 'Слишком много запросов, попробуйте позже' })
    }

    if (now - entry.windowStart >= windowMs) {
        entry.count = 0
        entry.windowStart = now
        entry.blockedUntil = 0
    }

    entry.count += 1

    if (entry.count > maxRequests) {
        entry.blockedUntil = now + blockMs
        res.set('Retry-After', String(Math.ceil(blockMs / 1000)))
        return res
            .status(429)
            .json({ message: 'Слишком много запросов, попробуйте позже' })
    }

    return next()
}

export default rateLimit
