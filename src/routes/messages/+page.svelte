
<script>
import * as m from '$lib/paraglide/messages.js';
    // Imports the account sidebar.
    import Sidebar from '$lib/components/sidebar.svelte';

    // Imports icons used in the messaging interface.
    import { Send, MessageSquare, UserRound } from 'lucide-svelte';

    // Gets data loaded by the server.
    let { data, form } = $props();

    // Stores the currently selected message.
    let messageText = $state('');

    // Stores the username of the selected user.
    let selectedUsername = $state('');
    // Finds the selected user based on the username.
    let selectedUser = $derived(
        data.users.find(user => user.username === selectedUsername)
    );
</script>

<svelte:head>
    <title>{m.messages_title()} | RideExchange</title>
</svelte:head>

<!-- Creates the main account layout. -->
<div class="flex min-h-screen bg-gray-50">

    <!-- Displays the account navigation. -->
    <Sidebar />

    <!-- Main messaging content. -->
    <main class="flex-1 px-4 py-8 sm:px-8">

        <div class="mx-auto max-w-7xl">

            <!-- Page heading. -->
            <h1 class="text-3xl font-bold text-gray-900">
                {m.messages_title()}
            </h1>

            <p class="mt-2 text-gray-600">
                {m.messages_subtitle()}
            </p>

            <!-- Main chat layout with conversations and messages. -->
            <div class="mt-8 grid min-h-[650px] grid-cols-1 overflow-hidden
                rounded-2xl border border-gray-200 bg-white shadow-sm
                lg:grid-cols-[320px_1fr]">

                <!-- Conversation list. -->
                <section class="border-b border-gray-200 lg:border-b-0
                    lg:border-r">

                    <div class="border-b border-gray-200 p-5">

                        <h2 class="text-lg font-semibold text-gray-900">
                            {m.messages_conversations()}
                        </h2>

                        <!-- Form to start a conversation with another user. -->
                        <form
                            method="POST"
                            action="?/startConversation"
                            class="mt-4 space-y-3"
                        >
                            <label
                                for="receiverId"
                                class="block text-sm font-medium text-gray-700"
                            >
                                {m.messages_new_chat()}
                            </label>

                            <!-- Selects the user who should receive the message. -->
                            <input
                                type="text"
                                id="receiverUsername"
                                list="eligibleUsers"
                                bind:value={selectedUsername}
                                placeholder="Search for a user..."
                                autocomplete="off"
                                required
                                class="w-full rounded-lg border border-gray-300
                                    px-3 py-2 text-sm focus:border-blue-500
                                    focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />

                            <!-- Displays only users who have a booking relationship. -->
                            <datalist id="eligibleUsers">
                                {#each data.users as user}
                                    <option value={user.username}></option>
                                {/each}
                            </datalist>

                            <!-- Sends the selected user's ID to the backend. -->
                            <input
                                type="hidden"
                                name="receiverId"
                                value={selectedUser?.id ?? ''}
                            />

                            <!-- Starts or opens the conversation. -->
                            <button
                                type="submit"
                                class="w-full rounded-lg bg-red-700 px-4 py-2
                                    text-sm font-medium text-white
                                    transition hover:bg-red-800"
                            >
                                {m.messages_start()}
                            </button>
                        </form>

                        <!-- Displays an error if a conversation cannot be started. -->
                        {#if form?.startError}
                            <p class="mt-3 text-sm text-red-700">
                                {form.startError === 'invalidUser'
                                    ? m.messages_error_invalid_user()
                                    : form.startError === 'userNotFound'
                                        ? m.messages_error_user_not_found()
                                        : m.messages_error_start_failed()}
                            </p>
                        {/if}
                    </div>

                    <!-- Displays all existing conversations. -->
                    <div class="divide-y divide-gray-100">

                        {#if data.conversations.length === 0}
                            <div class="p-6 text-center text-sm text-gray-500">
                                {m.messages_empty()}
                            </div>
                        {:else}
                            {#each data.conversations as conversation}
                                <!-- Opens the selected conversation. -->
                                <a
                                    href={`/messages?conversation=${conversation.id}`}
                                    class="flex items-center gap-3 p-4
                                        transition hover:bg-gray-50"
                                    class:bg-red-50={
                                        data.selectedConversation?.id === conversation.id
                                    }
                                >

                                    <!-- Displays the other user's profile image. -->
                                    <div class="flex h-12 w-12 shrink-0
                                        items-center justify-center
                                        overflow-hidden rounded-full bg-red-100
                                        text-red-700">

                                        {#if conversation.other_profile_image}
                                            <img
                                                src={conversation.other_profile_image}
                                                alt={conversation.other_username}
                                                class="h-full w-full object-cover"
                                            />
                                        {:else}
                                            <UserRound size={22} />
                                        {/if}
                                    </div>

                                    <!-- Displays the username and latest message. -->
                                    <div class="min-w-0 flex-1">

                                        <p class="font-semibold text-gray-900">
                                            {conversation.other_username}
                                        </p>

                                        <p class="mt-1 truncate text-sm text-gray-500">
                                            {conversation.last_message
                                                ?? m.messages_start_chatting()}
                                        </p>
                                    </div>
                                </a>
                            {/each}
                        {/if}
                    </div>
                </section>

                <!-- Selected conversation area. -->
                <section class="flex min-h-[600px] flex-col">

                    {#if data.selectedConversation}

                        <!-- Conversation header. -->
                        <div class="flex items-center gap-3 border-b
                            border-gray-200 p-5">

                            <!-- Displays the conversation partner's profile image. -->
                            <div class="flex h-11 w-11 items-center
                                justify-center overflow-hidden rounded-full
                                bg-red-100 text-red-700">

                                {#if data.selectedConversation.participant?.profile_image}
                                    <img
                                        src={data.selectedConversation.participant.profile_image}
                                        alt="Profile"
                                        class="h-full w-full object-cover"
                                    />
                                {:else}
                                    <UserRound size={20} />
                                {/if}
                            </div>

                            <div>
                                <h2 class="font-semibold text-gray-900">
                                    {data.selectedConversation.participant?.username}
                                </h2>

                                <p class="text-sm text-gray-500">
                                    {m.messages_conversation()}
                                </p>
                            </div>
                        </div>

                        <!-- Displays the message history. -->
                        <div class="flex-1 space-y-4 overflow-y-auto p-5">

                            {#if data.chatMessages.length === 0}
                                <div class="flex h-full flex-col items-center
                                    justify-center text-center text-gray-500">

                                    <MessageSquare size={40} />

                                    <p class="mt-3">
                                        {m.messages_no_messages()}
                                    </p>

                                    <p class="text-sm">
                                        {m.messages_first()}
                                    </p>
                                </div>
                            {:else}
                                {#each data.chatMessages as message}
                                    <!-- Aligns messages depending on the sender. -->
                                    <div
                                        class="flex"
                                        class:justify-end={
                                            message.sender_id === data.currentUserId
                                        }
                                        class:justify-start={
                                            message.sender_id !== data.currentUserId
                                        }
                                    >

                                        <!-- Message bubble. -->
                                        <div
                                            class="max-w-[80%] rounded-2xl px-4
                                                py-3"
                                            class:bg-red-700={
                                                message.sender_id === data.currentUserId
                                            }
                                            class:text-white={
                                                message.sender_id === data.currentUserId
                                            }
                                            class:bg-gray-100={
                                                message.sender_id !== data.currentUserId
                                            }
                                            class:text-gray-900={
                                                message.sender_id !== data.currentUserId
                                            }
                                        >

                                            <!-- Displays the message text. -->
                                            <p class="whitespace-pre-wrap
                                                break-words text-sm">
                                                {message.message_text}
                                            </p>

                                            <!-- Displays the message timestamp. -->
                                            <p class="mt-2 text-xs opacity-70">
                                                {new Date(message.created_at)
                                                    .toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                {/each}
                            {/if}
                        </div>

                        <!-- Displays message validation errors. -->
                        {#if form?.messageError}
                            <p class="px-5 text-sm text-red-700">
                                {form.messageError === 'emptyMessage'
                                    ? m.messages_error_empty()
                                    : form.messageError === 'messageTooLong'
                                        ? m.messages_error_too_long()
                                        : m.messages_error_no_access()}
                            </p>
                        {/if}

                        <!-- Form for sending a message. -->
                        <form
                            method="POST"
                            action="?/sendMessage"
                            class="flex items-end gap-3 border-t
                                border-gray-200 p-4"
                        >

                            <!-- Sends the conversation ID to the server. -->
                            <input
                                type="hidden"
                                name="conversationId"
                                value={data.selectedConversation.id}
                            />

                            <!-- Text field for the new message. -->
                            <textarea
                                name="message"
                                bind:value={messageText}
                                required
                                maxlength="2000"
                                rows="2"
                                placeholder={m.messages_placeholder()}
                                class="max-h-32 min-h-12 flex-1 resize-y
                                    rounded-xl border border-gray-300
                                    px-4 py-3 text-sm outline-none
                                    focus:border-red-700 focus:ring-2
                                    focus:ring-red-100"
                            ></textarea>

                            <!-- Sends the message. -->
                            <button
                                type="submit"
                                class="flex h-12 w-12 shrink-0
                                    items-center justify-center rounded-xl
                                    bg-red-700 text-white transition
                                    hover:bg-red-800"
                                aria-label={m.messages_send()}
                            >
                                <Send size={20} />
                            </button>
                        </form>

                    {:else}

                        <!-- Empty state when no conversation is selected. -->
                        <div class="flex flex-1 flex-col items-center
                            justify-center p-8 text-center">

                            <div class="flex h-20 w-20 items-center
                                justify-center rounded-full bg-red-50
                                text-red-700">
                                <MessageSquare size={36} />
                            </div>

                            <h2 class="mt-5 text-xl font-semibold text-gray-900">
                                {m.messages_empty_title()}
                            </h2>

                            <p class="mt-2 max-w-sm text-gray-500">
                                {m.messages_empty_description()}
                            </p>
                        </div>

                    {/if}
                </section>
            </div>
        </div>
    </main>
</div>