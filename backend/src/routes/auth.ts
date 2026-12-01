import { Router } from 'express'
import {
    getCurrentUser,
    getCurrentUserRoles,
    login,
    logout,
    refreshAccessToken,
    register,
    updateCurrentUser,
} from '../controllers/auth'
import auth from '../middlewares/auth'
import {
    CSRF_COOKIE,
    csrfCookieOptions,
    createCsrfToken,
} from '../middlewares/csrf'
import {
    validateAuthentication,
    validateUpdateUserBody,
    validateUserBody,
} from '../middlewares/validations'

const authRouter = Router()

// Выдаём CSRF-токен клиенту (double-submit cookie)
authRouter.get('/csrf-token', (_req, res) => {
    const csrfToken = createCsrfToken()
    res.cookie(CSRF_COOKIE, csrfToken, csrfCookieOptions)
    res.json({ csrfToken })
})

authRouter.get('/user', auth, getCurrentUser)
authRouter.patch('/me', auth, validateUpdateUserBody, updateCurrentUser)
authRouter.get('/user/roles', auth, getCurrentUserRoles)
authRouter.post('/login', validateAuthentication, login)
authRouter.post('/token', refreshAccessToken)
authRouter.post('/logout', logout)
authRouter.post('/register', validateUserBody, register)

export default authRouter
