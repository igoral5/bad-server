// Приводим пагинацию из query к безопасным числам
export function getPagination(
    page: unknown,
    limit: unknown,
    defaultLimit = 10,
    maxLimit = 100
) {
    const pageNumber = Number(page)
    const limitNumber = Number(limit)

    const safePage =
        Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1
    const safeLimit =
        Number.isInteger(limitNumber) && limitNumber > 0
            ? Math.min(limitNumber, maxLimit)
            : defaultLimit

    return {
        page: safePage,
        limit: safeLimit,
        skip: (safePage - 1) * safeLimit,
    }
}

// Сортировка только по разрешённым полям
export function getSort(
    sortField: unknown,
    sortOrder: unknown,
    allowedFields: string[]
) {
    const field =
        typeof sortField === 'string' && allowedFields.includes(sortField)
            ? sortField
            : allowedFields[0]

    return { [field]: sortOrder === 'asc' ? 1 : -1 }
}
