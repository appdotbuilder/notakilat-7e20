
import { initTRPC, TRPCError } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import {
  loginInputSchema,
  registerInputSchema,
  updateProfileInputSchema,
  createClientInputSchema,
  updateClientInputSchema,
  idInputSchema,
  createInvoiceInputSchema,
  updateInvoiceInputSchema,
  createExpenseInputSchema,
  updateExpenseInputSchema,
} from './schema';

// Import handlers
import { login, register, getCurrentUser } from './handlers/auth';
import { updateProfile, upgradePlan } from './handlers/profile';
import { getDashboardMetrics, getAdminDashboardMetrics } from './handlers/dashboard';
import {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  getAllClientsAdmin,
} from './handlers/clients';
import {
  getAllInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  generateInvoicePdf,
  getAllInvoicesAdmin,
} from './handlers/invoices';
import {
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getAllExpensesAdmin,
} from './handlers/expenses';

// Mock context type - in real implementation this would come from Next-Auth
type Context = {
  user?: {
    id: string;
    role: string;
    plan: string;
  };
};

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'ADMIN') {
    throw new TRPCError({ code: 'FORBIDDEN' });
  }
  return next();
});

const proProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.plan !== 'pro') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Pro plan required' });
  }
  return next();
});

const router = t.router;

// Auth router
const authRouter = router({
  login: publicProcedure
    .input(loginInputSchema)
    .mutation(({ input }) => login(input)),
  register: publicProcedure
    .input(registerInputSchema)
    .mutation(({ input }) => register(input)),
  getCurrentUser: protectedProcedure
    .query(({ ctx }) => getCurrentUser(ctx.user.id)),
});

// Profile router
const profileRouter = router({
  update: protectedProcedure
    .input(updateProfileInputSchema)
    .mutation(({ ctx, input }) => updateProfile(ctx.user.id, input)),
  upgradePlan: protectedProcedure
    .mutation(({ ctx }) => upgradePlan(ctx.user.id)),
});

// Dashboard router
const dashboardRouter = router({
  getMetrics: protectedProcedure
    .query(({ ctx }) => getDashboardMetrics(ctx.user.id)),
  getAdminMetrics: adminProcedure
    .query(() => getAdminDashboardMetrics()),
});

// Client router
const clientRouter = router({
  getAll: protectedProcedure
    .query(({ ctx }) => getAllClients(ctx.user.id)),
  getById: protectedProcedure
    .input(idInputSchema)
    .query(({ ctx, input }) => getClientById(ctx.user.id, input.id)),
  create: protectedProcedure
    .input(createClientInputSchema)
    .mutation(({ ctx, input }) => createClient(ctx.user.id, input)),
  update: protectedProcedure
    .input(updateClientInputSchema)
    .mutation(({ ctx, input }) => updateClient(ctx.user.id, input)),
  delete: protectedProcedure
    .input(idInputSchema)
    .mutation(({ ctx, input }) => deleteClient(ctx.user.id, input.id)),
  getAllAdmin: adminProcedure
    .query(() => getAllClientsAdmin()),
});

// Invoice router
const invoiceRouter = router({
  getAll: protectedProcedure
    .query(({ ctx }) => getAllInvoices(ctx.user.id)),
  getById: protectedProcedure
    .input(idInputSchema)
    .query(({ ctx, input }) => getInvoiceById(ctx.user.id, input.id)),
  create: protectedProcedure
    .input(createInvoiceInputSchema)
    .mutation(({ ctx, input }) => createInvoice(ctx.user.id, input)),
  update: protectedProcedure
    .input(updateInvoiceInputSchema)
    .mutation(({ ctx, input }) => updateInvoice(ctx.user.id, input)),
  delete: protectedProcedure
    .input(idInputSchema)
    .mutation(({ ctx, input }) => deleteInvoice(ctx.user.id, input.id)),
  generatePdf: proProcedure // Pro feature
    .input(idInputSchema)
    .mutation(({ ctx, input }) => generateInvoicePdf(ctx.user.id, input.id)),
  getAllAdmin: adminProcedure
    .query(() => getAllInvoicesAdmin()),
});

// Expense router
const expenseRouter = router({
  getAll: protectedProcedure
    .query(({ ctx }) => getAllExpenses(ctx.user.id)),
  getById: protectedProcedure
    .input(idInputSchema)
    .query(({ ctx, input }) => getExpenseById(ctx.user.id, input.id)),
  create: protectedProcedure
    .input(createExpenseInputSchema)
    .mutation(({ ctx, input }) => createExpense(ctx.user.id, input)),
  update: protectedProcedure
    .input(updateExpenseInputSchema)
    .mutation(({ ctx, input }) => updateExpense(ctx.user.id, input)),
  delete: protectedProcedure
    .input(idInputSchema)
    .mutation(({ ctx, input }) => deleteExpense(ctx.user.id, input.id)),
  getAllAdmin: adminProcedure
    .query(() => getAllExpensesAdmin()),
});

// Main app router
const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),
  auth: authRouter,
  profile: profileRouter,
  dashboard: dashboardRouter,
  client: clientRouter,
  invoice: invoiceRouter,
  expense: expenseRouter,
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req: any, res: any, next: any) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext(): Context {
      // In real implementation, this would extract user from Next-Auth session
      return {
        user: {
          id: 'mock_user_id',
          role: 'USER',
          plan: 'free',
        },
      };
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();
