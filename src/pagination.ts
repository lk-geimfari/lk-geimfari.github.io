export const pageSize = 8

export function pageCount(posts: number) {
  return Math.max(1, Math.ceil(posts / pageSize))
}

export function archivePath(page: number) {
  return page === 1 ? '/' : `/page/${page}/`
}

export function extraPages(posts: number) {
  return Array.from({ length: pageCount(posts) - 1 }, (_, index) => index + 2)
}
