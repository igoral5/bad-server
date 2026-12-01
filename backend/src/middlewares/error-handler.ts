import { ErrorRequestHandler } from 'express'

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    const statusCode = err.statusCode || 500
    // Наружу не отдаём детали внутренних ошибок и стек
    const message =
        statusCode === 500 ? 'На сервере произошла ошибка' : err.message

    // Логируем только серверные ошибки, чтобы не забивать диск логами
    if (statusCode === 500) {
        console.error(err)
    }

    res.status(statusCode).send({ message })
}

export default errorHandler
