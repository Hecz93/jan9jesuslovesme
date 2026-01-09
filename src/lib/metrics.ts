import { createClient } from '@/utils/supabase/server'
import { CallLog } from '@/types'

export async function getDashboardMetrics(userId: string) {
    const supabase = await createClient()

    // 1. Total Calls (Missed Calls Answered)
    const { count: totalCalls, error: callsError } = await supabase
        .from('call_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

    // 2. Recent Calls
    const { data: recentCalls, error: recentError } = await supabase
        .from('call_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5)

    // 3. Appointments count (optional metric)
    const { count: appointmentsCount } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', 'confirmed')

    // Calculate Revenue Saved
    // Assumption: Average Job Value = $150 (Service business avg)
    const AVG_JOB_VALUE = 150
    const revenueSaved = (totalCalls || 0) * AVG_JOB_VALUE

    return {
        totalCalls: totalCalls || 0,
        recentCalls: recentCalls as CallLog[] || [],
        appointmentsCount: appointmentsCount || 0,
        revenueSaved
    }
}

export async function getDailyCallStats(userId: string) {
    const supabase = await createClient()
    const { data } = await supabase
        .from('call_logs')
        .select('created_at')
        .eq('user_id', userId)
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()) // Last 7 days

    // Group by day
    const stats: Record<string, number> = {}
    data?.forEach(log => {
        const day = new Date(log.created_at).toLocaleDateString('en-US', { weekday: 'short' })
        stats[day] = (stats[day] || 0) + 1
    })

    return Object.entries(stats).map(([name, total]) => ({ name, total }))
}
