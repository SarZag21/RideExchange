<script>
    import { Bell } from 'lucide-svelte';
    import { enhance } from '$app/forms';
    // Receives notifications loaded by the server.
    let { data } = $props();
</script>

<!-- Displays the notifications page. -->
<main class="min-h-screen bg-gray-50 px-6 py-12">
    <div class="mx-auto max-w-4xl">

        <div class="flex items-center gap-3">
            <Bell size={30} class="text-red-700" />

            <h1 class="text-3xl font-bold text-gray-900">
                Notifications
            </h1>
        </div>

        <p class="mt-2 text-gray-500">
            Stay updated with your booking requests and reservations.
        </p>
        <!-- Displays all notifications belonging to the user. -->
<div class="mt-8 space-y-4">

    {#each data.notifications as notification}

        <div class="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

            <!-- Notification icon. -->
            <div class="rounded-full bg-red-50 p-3 text-red-700">
                <Bell size={22} />
            </div>

            <!-- Notification details. -->
            <div class="flex-1">
                <h2 class="font-semibold text-gray-900">
                    {notification.title}
                </h2>

                <p class="mt-1 text-sm text-gray-600">
                    {notification.message}
                </p>
            </div>

            <!-- Indicates an unread notification. -->
            {#if !notification.is_read}

    <!-- Allows the user to mark the notification as read. -->
    <form method="POST" action="?/markAsRead" use:enhance>

        <input
            type="hidden"
            name="notification_id"
            value={notification.id}
        />

        <button
            type="submit"
            class="text-sm font-medium text-red-700 hover:underline"
        >
            Mark as read
        </button>

    </form>

{/if}

        </div>

    {:else}

        <!-- Displays a message when there are no notifications. -->
        <div class="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <p class="text-gray-500">
                You have no notifications yet.
            </p>
        </div>

    {/each}

</div>
    </div>
</main>