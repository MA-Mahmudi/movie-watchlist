import { requireAdmin } from '../../utils/requireAdmin'
import { validateBody } from '../../utils/validateBody'
import { updateTitleMetadataSchema } from '../../../shared/validators/title.schema'
import { useDb } from '../../db/client'
import { watchTitles } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { sendError, notFound } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const id = getRouterParam(event, 'id') as string

  const body = await validateBody(event, updateTitleMetadataSchema)
  if (body && 'statusCode' in body) return body

  const db = useDb()
  const title = db.select().from(watchTitles).where(eq(watchTitles.id, id)).get()
  if (!title) {
    return sendError(event, notFound('Title not found'))
  }

  const updateData: any = { updatedAt: new Date().toISOString() }
  if (body.title !== undefined) updateData.title = body.title
  if (body.description !== undefined) updateData.description = body.description
  if (body.posterUrl !== undefined) updateData.posterUrl = body.posterUrl
  if (body.backdropUrl !== undefined) updateData.backdropUrl = body.backdropUrl
  if (body.genres !== undefined) updateData.genresJson = JSON.stringify(body.genres)
  if (body.languages !== undefined) updateData.languagesJson = JSON.stringify(body.languages)

  db.update(watchTitles).set(updateData).where(eq(watchTitles.id, id)).run()

  return { success: true }
})
