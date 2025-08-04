
import { z } from 'zod';

// User schema
export const userSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  email: z.string().email(),
  hashedPassword: z.string().nullable(),
  emailVerified: z.coerce.date().nullable(),
  image: z.string().nullable(),
  role: z.string().default('USER'),
  businessName: z.string().nullable(),
  businessLogo: z.string().nullable(),
  businessAddress: z.string().nullable(),
  plan: z.string().default('free'),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type User = z.infer<typeof userSchema>;

// Client schema
export const clientSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  userId: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Client = z.infer<typeof clientSchema>;

// Invoice schema
export const invoiceSchema = z.object({
  id: z.string(),
  invoiceNumber: z.string(),
  issueDate: z.coerce.date(),
  dueDate: z.coerce.date(),
  totalAmount: z.number(),
  status: z.enum(['draft', 'sent', 'paid', 'overdue']),
  notes: z.string().nullable(),
  userId: z.string(),
  clientId: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Invoice = z.infer<typeof invoiceSchema>;

// Invoice Item schema
export const invoiceItemSchema = z.object({
  id: z.string(),
  description: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
  invoiceId: z.string(),
});

export type InvoiceItem = z.infer<typeof invoiceItemSchema>;

// Expense schema
export const expenseSchema = z.object({
  id: z.string(),
  category: z.string(),
  amount: z.number().positive(),
  expenseDate: z.coerce.date(),
  description: z.string().nullable(),
  userId: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Expense = z.infer<typeof expenseSchema>;

// Authentication schemas
export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export type LoginInput = z.infer<typeof loginInputSchema>;

export const registerInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerInputSchema>;

// Client input schemas
export const createClientInputSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email().nullable().optional(),
  phone: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
});

export type CreateClientInput = z.infer<typeof createClientInputSchema>;

export const updateClientInputSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required').optional(),
  email: z.string().email().nullable().optional(),
  phone: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
});

export type UpdateClientInput = z.infer<typeof updateClientInputSchema>;

// Invoice input schemas
export const createInvoiceInputSchema = z.object({
  invoiceNumber: z.string().min(1, 'Invoice number is required'),
  issueDate: z.coerce.date(),
  dueDate: z.coerce.date(),
  status: z.enum(['draft', 'sent', 'paid', 'overdue']).default('draft'),
  notes: z.string().nullable().optional(),
  clientId: z.string(),
  items: z.array(z.object({
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().int().positive(),
    price: z.number().positive(),
  })).min(1, 'At least one item is required'),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceInputSchema>;

export const updateInvoiceInputSchema = z.object({
  id: z.string(),
  invoiceNumber: z.string().min(1, 'Invoice number is required').optional(),
  issueDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  status: z.enum(['draft', 'sent', 'paid', 'overdue']).optional(),
  notes: z.string().nullable().optional(),
  clientId: z.string().optional(),
  items: z.array(z.object({
    id: z.string().optional(),
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().int().positive(),
    price: z.number().positive(),
  })).optional(),
});

export type UpdateInvoiceInput = z.infer<typeof updateInvoiceInputSchema>;

// Expense input schemas
export const createExpenseInputSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  amount: z.number().positive(),
  expenseDate: z.coerce.date(),
  description: z.string().nullable().optional(),
});

export type CreateExpenseInput = z.infer<typeof createExpenseInputSchema>;

export const updateExpenseInputSchema = z.object({
  id: z.string(),
  category: z.string().min(1, 'Category is required').optional(),
  amount: z.number().positive().optional(),
  expenseDate: z.coerce.date().optional(),
  description: z.string().nullable().optional(),
});

export type UpdateExpenseInput = z.infer<typeof updateExpenseInputSchema>;

// Profile update schema
export const updateProfileInputSchema = z.object({
  name: z.string().nullable().optional(),
  businessName: z.string().nullable().optional(),
  businessLogo: z.string().nullable().optional(),
  businessAddress: z.string().nullable().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;

// Dashboard metrics schema
export const dashboardMetricsSchema = z.object({
  totalRevenue: z.number(),
  totalOutstanding: z.number(),
  totalExpenses: z.number(),
  recentInvoices: z.array(invoiceSchema),
  recentExpenses: z.array(expenseSchema),
});

export type DashboardMetrics = z.infer<typeof dashboardMetricsSchema>;

// Common input schemas
export const idInputSchema = z.object({
  id: z.string(),
});

export type IdInput = z.infer<typeof idInputSchema>;
