import { createClient } from '@/utils/supabase/server'

export async function checkAvailability(userId: string, startTime: string): Promise<boolean> {
    const supabase = await createClient()
    // Simple check: is there an appointment at this time?
    // In a real app, this would check against opening hours and duration.
    // We'll check if there's any appointment starting within 30 mins of this time.
    const start = new Date(startTime)
    const end = new Date(start.getTime() + 30 * 60 * 1000) // 30 mins later

    const { data, error } = await supabase
        .from('appointments')
        .select('id')
        .eq('user_id', userId)
        .eq('status', 'confirmed')
        .gte('start_time', start.toISOString())
        .lt('start_time', end.toISOString())

    if (error) {
        console.error('Error checking availability:', error)
        return false // Fail safe
    }

    return data.length === 0
}

export async function createAppointment(
    userId: string,
    clientPhone: string,
    clientName: string,
    startTime: string
): Promise<{ success: boolean; id?: string }> {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('appointments')
        .insert({
            user_id: userId,
            client_phone: clientPhone,
            client_name: clientName,
            start_time: startTime,
            status: 'confirmed'
        })
        .select('id')
        .single()

    if (error) {
        console.error('Error creating appointment:', error)
        return { success: false }
    }

    return { success: true, id: data.id }
}
