import { Request, Express } from 'express'
import multer, { FileFilterCallback } from 'multer'
import { randomUUID } from 'crypto'
import { mkdirSync } from 'fs'
import { extname, join } from 'path'

type DestinationCallback = (error: Error | null, destination: string) => void
type FileNameCallback = (error: Error | null, filename: string) => void

const storage = multer.diskStorage({
    destination: (
        _req: Request,
        _file: Express.Multer.File,
        cb: DestinationCallback
    ) => {
        const destinationPath = join(
            __dirname,
            process.env.UPLOAD_PATH_TEMP
                ? `../public/${process.env.UPLOAD_PATH_TEMP}`
                : '../public'
        )

        mkdirSync(destinationPath, { recursive: true })

        cb(null, destinationPath)
    },

    filename: (
        _req: Request,
        file: Express.Multer.File,
        cb: FileNameCallback
    ) => {
        // Не используем originalname: в нём могут быть путь или опасные символы
        cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`)
    },
})

// svg не принимаем: он может содержать скрипты и исполняться в браузере
const types = ['image/png', 'image/jpg', 'image/jpeg', 'image/gif']

const fileFilter = (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
) => {
    if (!types.includes(file.mimetype)) {
        return cb(null, false)
    }

    return cb(null, true)
}

export default multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024, files: 1 },
})
