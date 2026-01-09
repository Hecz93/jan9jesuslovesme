import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import { CallLog } from "@/types"

export function RecentCalls({ calls }: { calls: CallLog[] }) {
    if (calls.length === 0) {
        return <div>No recent calls.</div>
    }
    return (
        <div className="space-y-8">
            {calls.map((call) => (
                <div key={call.id} className="flex items-center">
                    {/* Avatar placeholder */}
                    <Avatar className="h-9 w-9">
                        <AvatarFallback>
                            {/* Initials or Icon */}
                            📞
                        </AvatarFallback>
                    </Avatar>
                    <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">
                            {/* We might not have caller name unless booked */}
                            Caller
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {new Date(call.created_at).toLocaleString()}
                        </p>
                    </div>
                    <div className="ml-auto font-medium text-xs">
                        {call.duration_seconds}s
                    </div>
                    {call.recording_url && (
                        <div className="ml-4">
                            <audio controls src={call.recording_url} className="h-8 w-24" />
                        </div>
                    )}
                </div>
            ))}
        </div>
    )
}
