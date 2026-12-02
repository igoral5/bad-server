// Убираем HTML-теги из пользовательского текста перед сохранением
export default function sanitizeText(value: string) {
    return value.replace(/<[^>]*>/g, '').trim()
}
