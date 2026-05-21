import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { 
  getTreatmentCategories, 
  createTreatmentCategory,
  updateTreatmentCategory,
  deleteTreatmentCategory 
} from '@/lib/db/treatments';
import { z } from 'zod';

const categorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  is_active: z.boolean().default(true),
});

// GET /api/treatments/categories - Get all treatment categories
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get('include_inactive') === 'true';

    const categories = await getTreatmentCategories(supabase, includeInactive);

    return NextResponse.json({
      success: true,
      data: categories,
      count: categories.length,
    });
  } catch (error: any) {
    console.error('Error fetching treatment categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch treatment categories', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/treatments/categories - Create a new treatment category
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check role (only admin and dentist can create categories)
    const { data: userData } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData || !['admin', 'dentist'].includes(userData.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = categorySchema.parse(body);

    const category = await createTreatmentCategory(supabase, validatedData);

    return NextResponse.json({
      success: true,
      data: category,
      message: 'Treatment category created successfully',
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating treatment category:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create treatment category', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/treatments/categories - Update a treatment category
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
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });
    }

    const validatedData = categorySchema.partial().parse(updateData);

    const category = await updateTreatmentCategory(supabase, id, validatedData);

    return NextResponse.json({
      success: true,
      data: category,
      message: 'Treatment category updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating treatment category:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update treatment category', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/treatments/categories - Delete a treatment category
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
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });
    }

    await deleteTreatmentCategory(supabase, id);

    return NextResponse.json({
      success: true,
      message: 'Treatment category deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting treatment category:', error);
    return NextResponse.json(
      { error: 'Failed to delete treatment category', details: error.message },
      { status: 500 }
    );
  }
}
