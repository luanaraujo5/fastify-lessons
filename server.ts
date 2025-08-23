import fastify from 'fastify'
import { fastifySwagger } from '@fastify/swagger'
import { validatorCompiler, serializerCompiler, type ZodTypeProvider, jsonSchemaTransform } from 'fastify-type-provider-zod'
import { CreateCourseRoute } from './src/routes/create-course.ts'
import { GetCourseById } from './src/routes/get-course-by-id.ts'
import { GetCoursesRoute } from './src/routes/get-courses.ts'
import scalarAPIReference from '@scalar/fastify-api-reference'

const server = fastify({
    logger: {
        transport: {
            target: 'pino-pretty',
            options: {
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname',
            },
        },
    },
}).withTypeProvider<ZodTypeProvider>()

if (process.env.NODE_ENV === 'development') {
    server.register(fastifySwagger, {
        openapi: {
            info: {
                title: 'Desafio Node.js',
                version: '1.0.0',
            }
        },
        transform: jsonSchemaTransform
    })
    server.register(scalarAPIReference, {
        routePrefix: '/docs',
        configuration: {
            theme:'bluePlanet'
        }
    })
}
server.setSerializerCompiler(serializerCompiler)
server.setValidatorCompiler(validatorCompiler)
server.register(CreateCourseRoute)
server.register(GetCourseById)
server.register(GetCoursesRoute)


server.listen({ port: 3333 }).then(() => {
    console.log('HTTP Server Running⚽')
})