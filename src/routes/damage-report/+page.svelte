<script>
    // Imports the account sidebar.
    import Sidebar from '$lib/components/sidebar.svelte';

    // Imports the required icons.
    import {
        ClipboardList,
        AlertTriangle,
        CheckCircle,
        ShieldCheck
    } from 'lucide-svelte';

    import { enhance } from '$app/forms';

    // Receives server data and form responses.
    let { data, form } = $props();

    // Stores the form values.
    let selectedBooking = $state('');
    let description = $state('');
    let incidentDate = $state('');
    let incidentLocation = $state('');
    let estimatedCost = $state();
    let insuranceCompany = $state('');
    let policyNumber = $state('');

    // Displays only bookings belonging to the vehicle owner.
    let bookings = $derived(
        data.bookings.filter(booking => booking.reporter_role === 'owner')
    );

    // Retrieves the selected booking.
    let currentBooking = $derived(
        bookings.find(booking => booking.booking_id === Number(selectedBooking))
    );

    // Resets the form after successful submission.
    function resetForm() {
        selectedBooking = '';
        description = '';
        incidentDate = '';
        incidentLocation = '';
        estimatedCost = undefined;
        insuranceCompany = '';
        policyNumber = '';
    }

    // Defines readable report statuses.
    const statuses = {
        reported: 'Reported',
        under_review: 'Under review',
        ready_for_insurance: 'Ready for insurance',
        forwarded: 'Forwarded to insurance',
        resolved: 'Resolved',
        rejected: 'Rejected'
    };
</script>

<div class="flex min-h-screen bg-gray-50">

    <Sidebar />

    <main class="min-w-0 flex-1 p-4 md:p-8">

        <div class="mx-auto max-w-4xl">

            <!-- Page heading. -->
            <div class="flex items-center gap-3">
                <ClipboardList size={30} class="text-red-700" />

                <h1 class="text-3xl font-bold text-gray-900">
                    Damage Report
                </h1>
            </div>

            <p class="mt-2 text-gray-500">
                Report and manage damage to your vehicles.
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
            <div class="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                <h2 class="text-xl font-bold text-gray-900">
                    Submit a damage report
                </h2>

                <p class="mt-2 text-sm text-gray-500">
                    Select a past rental and provide information about the damage.
                </p>

                {#if bookings.length > 0}

                    <form
                        method="POST"
                        action="?/create"
                        use:enhance={() => {
                            return async ({ result, update }) => {
                                await update({ reset: false });

                                if (result.type === 'success') {
                                    resetForm();
                                }
                            };
                        }}
                        class="mt-6 space-y-6"
                    >

                        <!-- Booking selection. -->
                        <div>
                            <label for="booking" class="block font-medium text-gray-700">
                                Select booking *
                            </label>

                            <select
                                id="booking"
                                name="booking_id"
                                bind:value={selectedBooking}
                                onchange={() => incidentDate = ''}
                                required
                                class="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-red-700"
                            >
                                <option value="" disabled>
                                    Choose a booking
                                </option>

                                {#each bookings as booking}
                                    <option value={booking.booking_id}>
                                        #{booking.booking_id} —
                                        {booking.brand_name}
                                        {booking.type} —
                                        {booking.end_date}
                                    </option>
                                {/each}
                            </select>
                        </div>

                        <!-- Incident date and location. -->
                        <div class="grid gap-4 md:grid-cols-2">

                            <div>
                                <label for="incident_date" class="block font-medium text-gray-700">
                                    Incident date *
                                </label>

                                <input
                                    id="incident_date"
                                    name="incident_date"
                                    type="date"
                                    bind:value={incidentDate}
                                    min={currentBooking?.start_date}
                                    max={currentBooking?.end_date}
                                    required
                                    class="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-700"
                                />
                            </div>

                            <div>
                                <label for="incident_location" class="block font-medium text-gray-700">
                                    Incident location *
                                </label>

                                <input
                                    id="incident_location"
                                    name="incident_location"
                                    type="text"
                                    bind:value={incidentLocation}
                                    maxlength="255"
                                    placeholder="City or address"
                                    required
                                    class="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-700"
                                />
                            </div>

                        </div>

                        <!-- Damage description. -->
                        <div>
                            <label for="description" class="block font-medium text-gray-700">
                                Damage description *
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                bind:value={description}
                                required
                                maxlength="1000"
                                rows="5"
                                placeholder="Describe the damage you noticed..."
                                class="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-700"
                            ></textarea>

                            <p class="mt-1 text-right text-xs text-gray-400">
                                {description.length}/1000
                            </p>
                        </div>

                        <!-- Estimated repair cost. -->
                        <div>
                            <label for="estimated_cost" class="block font-medium text-gray-700">
                                Estimated repair cost (€)
                            </label>

                            <input
                                id="estimated_cost"
                                name="estimated_cost"
                                type="number"
                                bind:value={estimatedCost}
                                min="0"
                                max="99999999.99"
                                step="0.01"
                                placeholder="0.00"
                                class="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-700"
                            />
                        </div>

                        <!-- Insurance information. -->
                        <div class="border-t border-gray-200 pt-6">

                            <div class="flex items-center gap-2">
                                <ShieldCheck size={22} class="text-red-700" />

                                <h3 class="text-lg font-semibold text-gray-900">
                                    Insurance information
                                </h3>
                            </div>

                            <p class="mt-2 text-sm text-gray-500">
                                Provide insurance details if available.
                            </p>

                            <div class="mt-4 grid gap-4 md:grid-cols-2">

                                <div>
                                    <label for="insurance_company" class="block font-medium text-gray-700">
                                        Insurance company
                                    </label>

                                    <input
                                        id="insurance_company"
                                        name="insurance_company"
                                        type="text"
                                        bind:value={insuranceCompany}
                                        maxlength="255"
                                        placeholder="Insurance provider"
                                        class="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-700"
                                    />
                                </div>

                                <div>
                                    <label for="policy_number" class="block font-medium text-gray-700">
                                        Policy number
                                    </label>

                                    <input
                                        id="policy_number"
                                        name="policy_number"
                                        type="text"
                                        bind:value={policyNumber}
                                        maxlength="100"
                                        placeholder="Policy number"
                                        class="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-700"
                                    />
                                </div>

                            </div>

                        </div>

                        <!-- Submit button. -->
                        <button
                            type="submit"
                            disabled={
                                !selectedBooking ||
                                !description.trim() ||
                                !incidentDate ||
                                !incidentLocation.trim()
                            }
                            class="rounded-lg bg-red-700 px-6 py-3 font-medium text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                            Submit report
                        </button>

                    </form>

                {:else}

                    <!-- Displays an empty state. -->
                    <div class="mt-6 rounded-xl bg-gray-50 p-6 text-center">

                        <ClipboardList size={36} class="mx-auto text-gray-400" />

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

                    {#each data.reports.filter(report => report.reporter_role === 'owner') as report (report.id)}

                        <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                            <div class="flex flex-wrap items-center justify-between gap-3">

                                <h3 class="font-semibold text-gray-900">
                                    {report.brand_name} {report.type}
                                </h3>

                                <span class="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                                    {statuses[report.status] ?? report.status}
                                </span>

                            </div>

                            <p class="mt-1 text-sm text-gray-500">
                                Booking #{report.booking_id}
                            </p>

                            {#if report.incident_date}
                                <p class="mt-2 text-sm text-gray-500">
                                    Incident date: {report.incident_date}
                                </p>
                            {/if}

                            {#if report.incident_location}
                                <p class="text-sm text-gray-500">
                                    Location: {report.incident_location}
                                </p>
                            {/if}

                            <p class="mt-4 whitespace-pre-wrap break-words text-gray-700">
                                {report.text}
                            </p>

                            {#if report.estimated_cost != null}
                                <p class="mt-3 font-medium text-gray-900">
                                    Estimated cost: €{Number(report.estimated_cost).toFixed(2)}
                                </p>
                            {/if}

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