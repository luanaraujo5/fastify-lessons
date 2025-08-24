import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { db } from '../database/client.ts'
import { courses } from '../database/schema.ts'
import z from 'zod'
import { ilike, asc } from 'drizzle-orm'

export const GetCoursesRoute: FastifyPluginAsyncZod = async (server) => {
  server.get('/courses', {
    schema: {
      tags: ['courses'],
      summary: 'list all courses',
      querystring: z.object({
        search: z.string().optional(),
        orderBy: z.enum(['id', 'title']).optional().default('id'),
        page: z.coerce.number().optional().default(1),
      }),
      response: {
        200: z.object({
          courses: z.array(z.object({
            id: z.uuid(),
            title: z.string(),
            description: z.string().nullable(),
          })),
          total: z.number(),
        }),
      },
    },
  }, async (request, reply) => {
    const { search, orderBy, page } = request.query

    const where = search ? ilike(courses.title, `%${search}%`) : undefined

    const listQuery = db.select({
      id: courses.id,
      title: courses.title,
      description: courses.description,
    })
      .from(courses)
      .where(where)
      .orderBy(asc(courses[orderBy]))
      .offset((page - 1) * 2)
      .limit(10)

    const countQuery = db.$count(courses, where)

    const [result, total] = await Promise.all([listQuery, countQuery])

    return reply.send({ courses: result, total })
  })
}
