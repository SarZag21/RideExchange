<script>
    // Imports the account sidebar.
    import Sidebar from '$lib/components/sidebar.svelte';

    // Imports the required icons.
    import {
        ClipboardList,
        AlertTriangle,
        CheckCircle
    } from 'lucide-svelte';

    // Enables form submissions without reloading the page.
    import { enhance } from '$app/forms';

    // Receives server data and form responses.
    let { data, form } = $props();

    // Stores the selected booking and damage description.
    let selectedBooking = $state('');
    let description = $state('');
</script>

<div class="flex min-h-screen bg-gray-50">

    <Sidebar />

    <main class="min-w-0 flex-1 p-8">

        <div class="mx-auto max-w-4xl">

            <!-- Page heading. -->
            <div class="flex items-center gap-3">
                <ClipboardList size={30} class="text-red-700" />

                <h1 class="text-3xl font-bold text-gray-900">
                    Damage Report
                </h1>
            </div>

            <p class="mt-2 text-gray-500">
                Report and manage damage to your rented vehicles.
            </p>

            <!-- Displays error messages. -->
            {#if form?.error}
                <div class="mt-6 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700">
                    <AlertTriangle size={20} />
                    {form.error}
                </div>
            {/if}

            <!-- Displays success messages. -->
            {#if form?.success}
                <div class="mt-6 flex items-center gap-3 rounded-xl bg-green-50 p-4 text-green-700">
                    <CheckCircle size={20} />
                    {form.message}
                </div>
            {/if}

            <!-- Damage report form. -->
            <div class="mt-8 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">

                <h2 class="text-xl font-bold text-gray-900">
                    Submit a damage report
                </h2>

                <p class="mt-2 text-sm text-gray-500">
                    Select a past rental and describe the damage you noticed.
                </p>

                {#if data.bookings.length > 0}

                    <form
                        method="POST"
                        action="?/create"
                        use:enhance={() => {
                            return async ({ result, update }) => {
                                await update();

                                if (result.type === 'success') {
                                    selectedBooking = '';
                                    description = '';
                                }
                            };
                        }}
                        class="mt-6"
                    >

                        <!-- Booking selection. -->
                        <label
                            for="booking"
                            class="block font-medium text-gray-700"
                        >
                            Select booking
                        </label>

                        <select
                            id="booking"
                            name="booking_id"
                            bind:value={selectedBooking}
                            required
                            class="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-red-700"
                        >
                            <option value="" disabled>
                                Choose a booking
                            </option>

                            {#each data.bookings as booking}
                                <option value={booking.booking_id}>
                                    #{booking.booking_id} —
                                    {booking.brand_name}
                                    {booking.type} —
                                    {booking.end_date}
                                </option>
                            {/each}
                        </select>

                        <!-- Damage description. -->
                        <label
                            for="description"
                            class="mt-6 block font-medium text-gray-700"
                        >
                            Damage description
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            bind:value={description}
                            required
                            maxlength="1000"
                            rows="5"
                            class="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-700"
                            placeholder="Describe the damage you noticed..."
                        ></textarea>

                        <!-- Displays the character count. -->
                        <p class="mt-1 text-right text-xs text-gray-400">
                            {description.length}/1000
                        </p>

                        <button
                            type="submit"
                            disabled={!selectedBooking || !description.trim()}
                            class="mt-6 rounded-lg bg-red-700 px-6 py-3 font-medium text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                            Submit report
                        </button>

                    </form>

                {:else}

                    <!-- Displays an empty state when no bookings are eligible. -->
                    <div class="mt-6 rounded-xl bg-gray-50 p-6 text-center">

                        <ClipboardList
                            size={36}
                            class="mx-auto text-gray-400"
                        />

                        <p class="mt-3 font-medium text-gray-700">
                            No eligible bookings
                        </p>

                        <p class="mt-1 text-sm text-gray-500">
                            You can report damage after an eligible rental has ended.
                        </p>

                    </div>

                {/if}

            </div>

            <!-- Previously submitted reports. -->
            <section class="mt-10">

                <h2 class="text-xl font-bold text-gray-900">
                    Previous damage reports
                </h2>

                <div class="mt-5 space-y-4">

                    {#each data.reports as report (report.id)}

                        <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                            <div class="flex flex-wrap items-center justify-between gap-3">

                                <h3 class="font-semibold text-gray-900">
                                    {report.brand_name} {report.type}
                                </h3>

                                <span class="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                                    Reported
                                </span>

                            </div>

                            <p class="mt-1 text-sm text-gray-500">
                                Booking #{report.booking_id}
                            </p>

                            <p class="mt-4 whitespace-pre-wrap break-words text-gray-700">
                                {report.text}
                            </p>

                        </div>

                    {:else}

                        <div class="rounded-xl border border-gray-200 bg-white p-8 text-center">
                            <p class="text-gray-500">
                                You have not submitted any damage reports yet.
                            </p>
                        </div>

                    {/each}

                </div>

            </section>

        </div>

    </main>

</div>