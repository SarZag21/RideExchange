<script>
    // Imports the account sidebar.
    import Sidebar from '$lib/components/sidebar.svelte';

    // Imports the required icons.
    import { CalendarDays, MapPin, Car } from 'lucide-svelte';

    // Enables form submissions without reloading the page.
    import { enhance } from '$app/forms';

    // Receives booking data and form responses.
    let { data, form } = $props();

    // Defines the colors for each booking status.
    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-700',
        accepted: 'bg-blue-100 text-blue-700',
        confirmed: 'bg-green-100 text-green-700',
        completed: 'bg-green-100 text-green-700',
        rejected: 'bg-red-100 text-red-700',
        cancelled: 'bg-gray-100 text-gray-600',
        expired: 'bg-gray-100 text-gray-600'
    };

    // Defines user-friendly booking status labels.
    const statusLabels = {
        pending: 'Pending approval',
        accepted: 'Awaiting payment',
        confirmed: 'Confirmed',
        completed: 'Completed',
        rejected: 'Rejected',
        cancelled: 'Cancelled',
        expired: 'Expired'
    };
</script>

<div class="flex min-h-screen bg-gray-50">

    <Sidebar />

    <main class="min-w-0 flex-1 p-8">

        <!-- Page heading. -->
        <h1 class="text-3xl font-bold text-gray-900">
            My Bookings
        </h1>

        <p class="mt-2 text-gray-500">
            View and manage your vehicle reservations.
        </p>

        <!-- Displays error messages. -->
        {#if form?.error}
            <div class="mt-6 rounded-xl bg-red-50 p-4 text-red-700">
                {form.error}
            </div>
        {/if}

        <!-- Displays success messages. -->
        {#if form?.success}
            <div class="mt-6 rounded-xl bg-green-50 p-4 text-green-700">
                {form.message}
            </div>
        {/if}

        <!-- Booking list. -->
        <div class="mt-8 space-y-5">

            {#each data.bookings as booking (booking.id)}

                <div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                    <div class="flex flex-col gap-6 xl:flex-row">

                        <!-- Vehicle image. -->
                        {#if booking.url_image}
                            <img
                                src={booking.url_image}
                                alt={booking.brand_name}
                                class="h-48 w-full rounded-xl object-cover xl:w-64"
                            />
                        {:else}
                            <div class="flex h-48 w-full items-center justify-center rounded-xl bg-gray-100 xl:w-64">
                                <Car size={48} class="text-gray-400" />
                            </div>
                        {/if}

                        <!-- Booking details. -->
                        <div class="flex-1">

                            <div class="flex flex-wrap items-center justify-between gap-3">

                                <h2 class="text-xl font-bold text-gray-900">
                                    {booking.brand_name} {booking.type}
                                </h2>

                                <!-- Booking status badge. -->
                                <span class="rounded-full px-3 py-1 text-xs font-semibold {statusColors[booking.status] || 'bg-gray-100 text-gray-600'}">
                                    {statusLabels[booking.status] || booking.status}
                                </span>

                            </div>

                            <p class="mt-1 text-sm text-gray-500">
                                Booking #{booking.id}
                            </p>

                            <!-- Vehicle location. -->
                            <div class="mt-4 flex items-center gap-2 text-sm text-gray-600">
                                <MapPin size={17} />
                                {booking.location} · {booking.color}
                            </div>

                            <!-- Rental dates. -->
                            <div class="mt-4 flex items-center gap-3">

                                <CalendarDays size={20} class="text-gray-500" />

                                <div>
                                    <p class="text-xs text-gray-500">
                                        Rental period
                                    </p>

                                    <p class="text-sm font-medium text-gray-800">
                                        {booking.start_date} — {booking.end_date}
                                    </p>
                                </div>

                            </div>

                            <!-- Total rental price. -->
                            <div class="mt-5">
                                <p class="text-xs text-gray-500">
                                    Total price
                                </p>

                                <p class="text-2xl font-bold text-red-700">
                                    €{Number(booking.total_price).toFixed(2)}
                                </p>
                            </div>

                        </div>

                    </div>

                    <!-- Booking actions. -->
                    {#if ['pending', 'accepted'].includes(booking.status)}

                        <div class="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 pt-5">

                            {#if booking.status === 'pending'}

                                <p class="mr-auto text-sm text-gray-500">
                                    Waiting for the owner's approval.
                                </p>

                            {/if}

                            <!-- Allows the renter to cancel an unpaid booking. -->
                            <form
                                method="POST"
                                action="?/cancel"
                                use:enhance={({ cancel }) => {
                                    if (!confirm('Are you sure you want to cancel this booking?')) {
                                        cancel();
                                    }
                                }}
                            >
                                <input
                                    type="hidden"
                                    name="booking_id"
                                    value={booking.id}
                                />

                                <button
                                    type="submit"
                                    class="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:border-red-700 hover:text-red-700"
                                >
                                    Cancel booking
                                </button>

                            </form>

                            <!-- Placeholder for the future payment system. -->
                            {#if booking.status === 'accepted'}

                                <button
                                    type="button"
                                    disabled
                                    class="cursor-not-allowed rounded-lg bg-red-700 px-5 py-2.5 text-sm font-medium text-white opacity-60"
                                >
                                    Proceed to payment
                                </button>

                            {/if}

                        </div>

                    {/if}

                </div>

            {:else}

                <!-- Empty booking state. -->
                <div class="rounded-2xl border border-gray-200 bg-white p-12 text-center">

                    <CalendarDays
                        size={48}
                        class="mx-auto text-gray-300"
                    />

                    <h2 class="mt-4 text-xl font-semibold text-gray-900">
                        No bookings yet
                    </h2>

                    <p class="mt-2 text-gray-500">
                        Your vehicle reservations will appear here.
                    </p>

                    <a
                        href="/browse"
                        class="mt-6 inline-block rounded-lg bg-red-700 px-6 py-3 font-medium text-white hover:bg-red-800"
                    >
                        Explore cars
                    </a>

                </div>

            {/each}

        </div>

    </main>

</div>