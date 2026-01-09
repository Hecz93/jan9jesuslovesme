import { createClient } from '@/utils/supabase/server'
import { getBusinessByPhone, getBusinessInfo } from '@/lib/retrieval'
import { checkAvailability, createAppointment } from '@/lib/booking'
import { NextRequest, NextResponse } from 'next/server'

// Types for Vapi Webhook - simplified
type VapiMessage = {
    message: {
        type: 'assistant-request' | 'tool-calls' | 'end-of-call-report'
        call?: {
            phone_number?: string // The business number called (Twilio)
            customer?: {
                number: string // The caller's number
            }
            id?: string
        }
        toolCalls?: Array<{
            id: string
            type: 'function'
            function: {
                name: string
                arguments: string // JSON string
            }
        }>
        recordingUrl?: string
        transcript?: string
        analysis?: {
            sentiment?: number // Vapi might provide this or similar
        }
        durationSeconds?: number
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as VapiMessage
        const { type } = body.message

        if (type === 'assistant-request') {
            return handleAssistantRequest(body)
        } else if (type === 'tool-calls') {
            return handleToolCalls(body)
        } else if (type === 'end-of-call-report') {
            return handleEndOfCall(body)
        }

        return NextResponse.json({ message: 'Unhandled message type' }, { status: 200 })

    } catch (error) {
        console.error('Error in Vapi webhook:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

async function handleAssistantRequest(body: VapiMessage) {
    const businessPhone = body.message.call?.phone_number

    if (!businessPhone) {
        console.error('No business phone number in request')
        // Fallback or reject.
        return NextResponse.json({ error: 'Missing phone number' }, { status: 400 })
    }

    const profile = await getBusinessByPhone(businessPhone)

    if (!profile) {
        // If no profile found for this number, maybe generic error or specific handling
        return NextResponse.json({
            assistant: {
                firstMessage: "I'm sorry, I cannot find the business configuration for this number."
            }
        })
    }

    const info = await getBusinessInfo(profile.id)

    // Construct System Prompt
    let systemPrompt = `You are a receptionist for ${profile.business_name}. Industry: ${profile.industry || 'Service'}.\n`
    systemPrompt += `Your goal is to answer questions and book appointments.\n\n`

    systemPrompt += `Business Information:\n`
    info.forEach(item => {
        systemPrompt += `- ${item.key}: ${item.value}\n`
    })

    systemPrompt += `\nTools available:\n`
    systemPrompt += `- checkAvailability(startTime: string): Checks if a slot is open.\n`
    systemPrompt += `- bookAppointment(name: string, startTime: string): Books the appointment.\n`

    systemPrompt += `\nGuidelines:\n`
    systemPrompt += `1. Always check availability before booking.\n`
    systemPrompt += `2. Be polite and professional.\n`
    systemPrompt += `3. If you don't know an answer, ask for the caller's contact info to follow up.\n`

    return NextResponse.json({
        assistant: {
            firstMessage: `Hello! You've reached ${profile.business_name}. How can I help you today?`,
            model: {
                provider: "groq", // Or openai, as per user selection. Vapi uses this config.
                model: "llama3-8b-8192", // Example, user mentioned Groq.
                messages: [
                    {
                        role: "system",
                        content: systemPrompt
                    }
                ]
            },
            // Define tools for Vapi
            tools: [
                {
                    type: "function",
                    function: {
                        name: "checkAvailability",
                        description: "Check if a time slot is available for an appointment.",
                        parameters: {
                            type: "object",
                            properties: {
                                startTime: { type: "string", description: "ISO 8601 timestamp for the start of the appointment." }
                            },
                            required: ["startTime"]
                        }
                    }
                },
                {
                    type: "function",
                    function: {
                        name: "bookAppointment",
                        description: "Book an appointment for the caller.",
                        parameters: {
                            type: "object",
                            properties: {
                                name: { type: "string" },
                                startTime: { type: "string" }
                            },
                            required: ["name", "startTime"]
                        }
                    }
                }
            ]
        }
    })
}

async function handleToolCalls(body: VapiMessage) {
    const { toolCalls, call } = body.message

    if (!toolCalls || !call || !call.phone_number) {
        return NextResponse.json({ error: 'Invalid tool call payload' }, { status: 400 })
    }

    const businessPhone = call.phone_number
    const profile = await getBusinessByPhone(businessPhone)

    if (!profile) {
        return NextResponse.json({ error: 'Business not found' }, { status: 404 })
    }

    const results = []

    for (const tool of toolCalls) {
        if (tool.function.name === 'checkAvailability') {
            const args = JSON.parse(tool.function.arguments)
            const available = await checkAvailability(profile.id, args.startTime)
            results.push({
                toolCallId: tool.id,
                result: available ? "Available" : "Not Available"
            })
        } else if (tool.function.name === 'bookAppointment') {
            const args = JSON.parse(tool.function.arguments)
            const { success, id } = await createAppointment(
                profile.id,
                call.customer?.number || 'Unknown',
                args.name,
                args.startTime
            )
            results.push({
                toolCallId: tool.id,
                result: success ? `Appointment Confirmed. ID: ${id}` : "Failed to book."
            })
        }
    }

    return NextResponse.json({
        results
    })
}

async function handleEndOfCall(body: VapiMessage) {
    const { recordingUrl, transcript, analysis, durationSeconds, call } = body.message

    if (call?.phone_number) {
        const profile = await getBusinessByPhone(call.phone_number)
        if (profile) {
            const supabase = await createClient()
            await supabase.from('call_logs').insert({
                user_id: profile.id,
                recording_url: recordingUrl,
                transcript: transcript,
                sentiment_score: 0, // Placeholder, normally analysis.sentiment
                duration_seconds: durationSeconds
            })
        }
    }

    return NextResponse.json({})
}
