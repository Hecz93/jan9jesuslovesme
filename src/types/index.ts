export type Profile = {
    id: string
    business_name: string
    business_phone: string | null
    industry: string | null
    created_at: string
}

export type BusinessInfo = {
    id: string
    user_id: string
    key: string
    value: string
}

export type Appointment = {
    id: string
    user_id: string
    client_phone: string
    client_name: string | null
    start_time: string
    status: 'pending' | 'confirmed' | 'cancelled'
    created_at: string
}

export type CallLog = {
    id: string
    user_id: string
    recording_url: string | null
    transcript: string | null
    sentiment_score: number | null
    duration_seconds: number | null
    created_at: string
}
