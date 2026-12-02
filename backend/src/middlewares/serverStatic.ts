import { NextFunction, Request, Response } from 'express'
import fs from 'fs'
import path from 'path'

export default function serveStatic(baseDir: string) {
    const root = path.resolve(baseDir)

    return (req: Request, res: Response, next: NextFunction) => {
        let filePath: string

        try {
            // Определяем полный путь к запрашиваемому файлу
            filePath = path.resolve(root, `.${decodeURIComponent(req.path)}`)
        } catch {
            // Некорректный URL (например, битая процентная последовательность)
            return next()
        }

        // Защита от Path Traversal: отдаём только файлы внутри baseDir
        if (!filePath.startsWith(`${root}${path.sep}`)) {
            return next()
        }

        // Проверяем, существует ли файл
        fs.access(filePath, fs.constants.F_OK, (err) => {
            if (err) {
                // Файл не существует отдаем дальше мидлварам
                return next()
            }

            // Часто запрашиваемые ресурсы можно кэшировать
            res.set('Cache-Control', 'public, max-age=86400')

            // Файл существует, отправляем его клиенту
            return res.sendFile(filePath, (sendErr) => {
                if (sendErr) {
                    next(sendErr)
                }
            })
        })
    }
}
