import { createClient } from '@/utils/supabase/server'
import { BusinessInfo, Profile } from '@/types'

export async function getBusinessByPhone(phoneNumber: string): Promise<Profile | null> {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('business_phone', phoneNumber)
        .single()

    if (error) {
        console.error('Error fetching business profile:', error)
        return null
    }
    return data
}

export async function getBusinessInfo(userId: string): Promise<BusinessInfo[]> {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('business_info')
        .select('*')
        .eq('user_id', userId)

    if (error) {
        console.error('Error fetching business info:', error)
        return []
    }
    return data
}
