import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import { getDashboardMetrics, getDailyCallStats } from "@/lib/metrics"
import { Overview } from "@/components/dashboard/overview"
import { RecentCalls } from "@/components/dashboard/recent-calls"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
// import { CalendarDateRangePicker } from "@/components/dashboard/date-range-picker" // Optional placeholder
import { Button } from "@/components/ui/button"

export default async function DashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        // For demo purposes, if no user logic is fully set up, we might want to fail gracefully or redirect.
        // redirect("/login")
        // Temporary: If no user, show empty dashboard or error.
        return <div className="p-8">Please log in to view the dashboard.</div>
    }

    const metrics = await getDashboardMetrics(user.id)
    const dailyStats = await getDailyCallStats(user.id)

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                {/* Actions like Download or DatePicker can go here */}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Revenue Saved
                        </CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${metrics.revenueSaved}</div>
                        <p className="text-xs text-muted-foreground">
                            Based on {metrics.totalCalls} calls
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Appointments
                        </CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.appointmentsCount}</div>
                        <p className="text-xs text-muted-foreground">
                            Confirmed bookings
                        </p>
                    </CardContent>
                </Card>
                {/* More cards... */}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Call Activity</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <Overview data={dailyStats} />
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Calls</CardTitle>
                        <CardDescription>
                            You had {metrics.recentCalls.length} calls recently.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <RecentCalls calls={metrics.recentCalls} />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
