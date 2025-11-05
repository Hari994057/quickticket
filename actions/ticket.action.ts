'use server';
import * as Sentry from '@sentry/nextjs';
import { prisma } from '@/db/prisma';
import { revalidatePath } from 'next/cache';

export async function createTicket(
  prevState: { success: boolean; message: string },
  formData: FormData
): Promise<{ success: boolean; message: string }> {
  try {
    
   const subject = (formData.get('subject') as string)?.trim();
   const description = (formData.get('description') as string)?.trim();


    if (!subject || !description || !priority) {
      return { success: false, message: 'All fields are required' };
    }
    if (subject.length < 3) {
      return { success: false, message: 'Subject must be at least 3 characters long' };
    }
    if (description.length < 10) {
      return { success: false, message: 'Description must be at least 10 characters long' };
    }

    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (!validPriorities.includes(priority)) {
      return { success: false, message: 'Invalid priority value' };
    }

    const ticket = await prisma.ticket.create({
      data: { subject, description, priority },
    });

    Sentry.addBreadcrumb({
      category: 'ticket',
      message: `Ticket created: ${ticket.id}`,
      level: 'info',
    });

    revalidatePath('/tickets');

    return { success: true, message: 'Ticket created successfully' };
  } catch (error) {
    Sentry.captureException(error);
    console.error('Ticket creation error:', error);
    return { success: false, message: 'Failed to create ticket. Please try again.' };
  }
}
