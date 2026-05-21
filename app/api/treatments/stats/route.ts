import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getTreatmentStats } from '@/lib/db/treatments';

/**
 * GET /api/treatments/stats
 * Get treatment statistics and analytics
 * Query params:
 * - start_date: Filter from date (YYYY-MM-DD)
 * - end_date: Filter to date (YYYY-MM-DD)
 * - dentist_id: Filter by specific dentist
 * - category_id: Filter by treatment category
 */
export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user role
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      );
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const dentistId = searchParams.get('dentist_id');
    const categoryId = searchParams.get('category_id');

    // Get statistics
    const stats = await getTreatmentStats({
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      dentistId: dentistId || undefined,
      categoryId: categoryId || undefined,
    });

    return NextResponse.json({
      success: true,
      data: stats,
    });

  } catch (error) {
    console.error('Error fetching treatment stats:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch treatment statistics',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
