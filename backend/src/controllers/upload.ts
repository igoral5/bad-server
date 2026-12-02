import { NextFunction, Request, Response } from 'express'
import { constants } from 'http2'
import { closeSync, openSync, readSync, unlinkSync } from 'fs'
import BadRequestError from '../errors/bad-request-error'

// Файлы меньше 2 КБ и не-картинки не принимаем
const MIN_FILE_SIZE = 2 * 1024
const SIGNATURE_LENGTH = 8

function isImage(filePath: string) {
    const fd = openSync(filePath, 'r')
    const buffer = Buffer.alloc(SIGNATURE_LENGTH)
    try {
        readSync(fd, buffer, 0, SIGNATURE_LENGTH, 0)
    } finally {
        closeSync(fd)
    }

    const isPng =
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    const head = buffer.subarray(0, 6).toString('latin1')
    const isGif = head === 'GIF87a' || head === 'GIF89a'

    return isPng || isJpeg || isGif
}

export const uploadFile = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (!req.file) {
        return next(new BadRequestError('Файл не загружен'))
    }

    try {
        if (req.file.size < MIN_FILE_SIZE) {
            unlinkSync(req.file.path)
            return next(new BadRequestError('Файл слишком маленький'))
        }

        if (!isImage(req.file.path)) {
            unlinkSync(req.file.path)
            return next(
                new BadRequestError('Файл не является изображением')
            )
        }

        const fileName = process.env.UPLOAD_PATH
            ? `/${process.env.UPLOAD_PATH}/${req.file.filename}`
            : `/${req.file?.filename}`
        return res.status(constants.HTTP_STATUS_CREATED).send({
            fileName,
            originalName: req.file?.originalname,
        })
    } catch (error) {
        return next(error)
    }
}

export default {}
