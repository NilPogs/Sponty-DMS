import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { 
  getTreatmentPlans, 
  getTreatmentPlanById,
  createTreatmentPlan,
  updateTreatmentPlan,
  deleteTreatmentPlan 
} from '@/lib/db/treatments';
import { z } from 'zod';

const treatmentPlanItemSchema = z.object({
  procedure_id: z.string().uuid('Invalid procedure ID'),
  tooth_number: z.string().optional(),
  quantity: z.number().int().min(1).default(1),
  unit_cost: z.number().min(0),
  discount_amount: z.number().min(0).default(0),
  notes: z.string().optional(),
});

const treatmentPlanSchema = z.object({
  patient_id: z.string().uuid('Invalid patient ID'),
  dentist_id: z.string().uuid('Invalid dentist ID'),
  diagnosis: z.string().min(1, 'Diagnosis is required'),
  treatment_goals: z.string().optional(),
  estimated_total_cost: z.number().min(0),
  estimated_duration_weeks: z.number().int().min(1).optional(),
  priority: z.enum(['urgent', 'high', 'medium', 'low']).default('medium'),
  status: z.enum(['draft', 'proposed', 'approved', 'in_progress', 'completed', 'cancelled']).default('draft'),
  notes: z.string().optional(),
  items: z.array(treatmentPlanItemSchema).optional(),
});

// GET /api/treatments/plans - Get treatment plans
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patient_id');
    const dentistId = searchParams.get('dentist_id');
    const status = searchParams.get('status');
    const planId = searchParams.get('id');

    // If specific plan ID is requested
    if (planId) {
      const plan = await getTreatmentPlanById(supabase, planId);
      
      if (!plan) {
        return NextResponse.json({ error: 'Treatment plan not found' }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        data: plan,
      });
    }

    // Get filtered list of plans
    const plans = await getTreatmentPlans(
      supabase, 
      patientId || undefined, 
      dentistId || undefined, 
      status as any || undefined
    );

    return NextResponse.json({
      success: true,
      data: plans,
      count: plans.length,
    });
  } catch (error: any) {
    console.error('Error fetching treatment plans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch treatment plans', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/treatments/plans - Create a new treatment plan
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check role (only dentist and admin can create plans)
    const { data: userData } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData || !['admin', 'dentist'].includes(userData.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = treatmentPlanSchema.parse(body);

    const plan = await createTreatmentPlan(supabase, validatedData);

    return NextResponse.json({
      success: true,
      data: plan,
      message: 'Treatment plan created successfully',
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating treatment plan:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create treatment plan', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/treatments/plans - Update a treatment plan
export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check role
    const { data: userData } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData || !['admin', 'dentist'].includes(userData.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: 'Plan ID is required' }, { status: 400 });
    }

    const validatedData = treatmentPlanSchema.partial().parse(updateData);

    const plan = await updateTreatmentPlan(supabase, id, validatedData);

    return NextResponse.json({
      success: true,
      data: plan,
      message: 'Treatment plan updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating treatment plan:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update treatment plan', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/treatments/plans - Delete a treatment plan
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check role (only admin and the assigned dentist can delete)
    const { data: userData } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData || !['admin', 'dentist'].includes(userData.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Plan ID is required' }, { status: 400 });
    }

    // If dentist, verify they own the plan
    if (userData.role === 'dentist') {
      const plan = await getTreatmentPlanById(supabase, id);
      if (plan && plan.dentist_id !== user.id) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    }

    await deleteTreatmentPlan(supabase, id);

    return NextResponse.json({
      success: true,
      message: 'Treatment plan deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting treatment plan:', error);
    return NextResponse.json(
      { error: 'Failed to delete treatment plan', details: error.message },
      { status: 500 }
    );
  }
}
