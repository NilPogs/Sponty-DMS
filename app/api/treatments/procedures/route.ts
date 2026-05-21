import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { 
  getProcedures, 
  createProcedure,
  updateProcedure,
  deleteProcedure 
} from '@/lib/db/treatments';
import { z } from 'zod';

const procedureSchema = z.object({
  category_id: z.string().uuid('Invalid category ID'),
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  default_cost: z.number().min(0, 'Cost must be positive'),
  default_duration_minutes: z.number().int().min(1, 'Duration must be at least 1 minute'),
  requires_anesthesia: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

// GET /api/treatments/procedures - Get all procedures
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('category_id');
    const includeInactive = searchParams.get('include_inactive') === 'true';

    const procedures = await getProcedures(supabase, categoryId || undefined, includeInactive);

    return NextResponse.json({
      success: true,
      data: procedures,
      count: procedures.length,
    });
  } catch (error: any) {
    console.error('Error fetching procedures:', error);
    return NextResponse.json(
      { error: 'Failed to fetch procedures', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/treatments/procedures - Create a new procedure
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check role (only admin and dentist can create procedures)
    const { data: userData } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData || !['admin', 'dentist'].includes(userData.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = procedureSchema.parse(body);

    const procedure = await createProcedure(supabase, validatedData);

    return NextResponse.json({
      success: true,
      data: procedure,
      message: 'Procedure created successfully',
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating procedure:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create procedure', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/treatments/procedures - Update a procedure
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
      return NextResponse.json({ error: 'Procedure ID is required' }, { status: 400 });
    }

    const validatedData = procedureSchema.partial().parse(updateData);

    const procedure = await updateProcedure(supabase, id, validatedData);

    return NextResponse.json({
      success: true,
      data: procedure,
      message: 'Procedure updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating procedure:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update procedure', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/treatments/procedures - Delete a procedure
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check role (only admin can delete)
    const { data: userData } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData || userData.role !== 'admin') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Procedure ID is required' }, { status: 400 });
    }

    await deleteProcedure(supabase, id);

    return NextResponse.json({
      success: true,
      message: 'Procedure deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting procedure:', error);
    return NextResponse.json(
      { error: 'Failed to delete procedure', details: error.message },
      { status: 500 }
    );
  }
}
