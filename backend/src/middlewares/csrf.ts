import crypto from 'crypto'
import { NextFunction, Request, Response } from 'express'
import { REFRESH_TOKEN } from '../config'
import ForbiddenError from '../errors/forbidden-error'

const CSRF_COOKIE = 'csrfToken'
const CSRF_HEADER = 'x-csrf-token'
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']
// Вход и регистрация доступны до появления CSRF-куки
const EXEMPT_PATHS = ['/auth/login', '/auth/register']

// Double-submit cookie: клиент присылает значение куки в заголовке X-CSRF-Token
const csrfProtection = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const cookieToken = req.cookies?.[CSRF_COOKIE]

    if (!cookieToken) {
        res.cookie(CSRF_COOKIE, crypto.randomBytes(32).toString('hex'), {
            httpOnly: false,
            sameSite: 'lax',
            path: '/',
            // Живёт столько же, сколько refresh-токен
            maxAge: REFRESH_TOKEN.cookie.options.maxAge,
        })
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
