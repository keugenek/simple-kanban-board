import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import {
  createTaskInputSchema,
  updateTaskStatusInputSchema,
  updateTaskInputSchema,
  deleteTaskInputSchema,
  taskStatusSchema
} from './schema';

// Import handlers
import { createTask } from './handlers/create_task';
import { getTasks } from './handlers/get_tasks';
import { getTasksByStatus } from './handlers/get_tasks_by_status';
import { updateTaskStatus } from './handlers/update_task_status';
import { updateTask } from './handlers/update_task';
import { deleteTask } from './handlers/delete_task';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Create a new task
  createTask: publicProcedure
    .input(createTaskInputSchema)
    .mutation(({ input }) => createTask(input)),

  // Get all tasks
  getTasks: publicProcedure
    .query(() => getTasks()),

  // Get tasks by status (for Kanban columns)
  getTasksByStatus: publicProcedure
    .input(taskStatusSchema)
    .query(({ input }) => getTasksByStatus(input)),

  // Update task status (move between columns)
  updateTaskStatus: publicProcedure
    .input(updateTaskStatusInputSchema)
    .mutation(({ input }) => updateTaskStatus(input)),

  // Update task details (title, description)
  updateTask: publicProcedure
    .input(updateTaskInputSchema)
    .mutation(({ input }) => updateTask(input)),

  // Delete a task
  deleteTask: publicProcedure
    .input(deleteTaskInputSchema)
    .mutation(({ input }) => deleteTask(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();