import crypto from 'crypto'
import { NextFunction, Request, Response } from 'express'
import { REFRESH_TOKEN } from '../config'
import ForbiddenError from '../errors/forbidden-error'

export const CSRF_COOKIE = '_csrf'
export const CSRF_HEADER = 'x-csrf-token'
export const CSRF_TOKEN_PATH = '/auth/csrf-token'

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']
// Вход и регистрация доступны до появления CSRF-куки
const EXEMPT_PATHS = ['/auth/login', '/auth/register']

export const csrfCookieOptions = {
    httpOnly: false,
    sameSite: 'lax' as const,
    path: '/',
    // Живёт столько же, сколько refresh-токен
    maxAge: REFRESH_TOKEN.cookie.options.maxAge,
}

export const createCsrfToken = () => crypto.randomBytes(32).toString('hex')

// Double-submit cookie: клиент присылает значение куки _csrf в заголовке X-CSRF-Token
const csrfProtection = (req: Request, res: Response, next: NextFunction) => {
    const cookieToken = req.cookies?.[CSRF_COOKIE]

    // Для /auth/csrf-token куку выставляет сам роут
    if (!cookieToken && req.path !== CSRF_TOKEN_PATH) {
        res.cookie(CSRF_COOKIE, createCsrfToken(), csrfCookieOptions)
    }

    if (
        SAFE_METHODS.includes(req.method) ||
        EXEMPT_PATHS.includes(req.path)
    ) {
        return next()
    }

    if (!cookieToken || req.header(CSRF_HEADER) !== cookieToken) {
        return next(new ForbiddenError('Недействительный CSRF-токен'))
    }

    return next()
}

export default csrfProtection
