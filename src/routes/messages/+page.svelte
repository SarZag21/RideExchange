
<script>
    import { messages_page_title } from '$lib/paraglide/messages/messages_page_title.js';
import { messages_title } from '$lib/paraglide/messages/messages_title.js';
import { messages_subtitle } from '$lib/paraglide/messages/messages_subtitle.js';
import { messages_conversations } from '$lib/paraglide/messages/messages_conversations.js';
import { messages_new_chat } from '$lib/paraglide/messages/messages_new_chat.js';
import { messages_select_user } from '$lib/paraglide/messages/messages_select_user.js';
import { messages_start } from '$lib/paraglide/messages/messages_start.js';
import { messages_empty } from '$lib/paraglide/messages/messages_empty.js';
import { messages_start_chatting } from '$lib/paraglide/messages/messages_start_chatting.js';
import { messages_conversation } from '$lib/paraglide/messages/messages_conversation.js';
import { messages_profile_alt } from '$lib/paraglide/messages/messages_profile_alt.js';
import { messages_no_messages } from '$lib/paraglide/messages/messages_no_messages.js';
import { messages_first } from '$lib/paraglide/messages/messages_first.js';
import { messages_placeholder } from '$lib/paraglide/messages/messages_placeholder.js';
import { messages_send } from '$lib/paraglide/messages/messages_send.js';
import { messages_empty_title } from '$lib/paraglide/messages/messages_empty_title.js';
import { messages_empty_description } from '$lib/paraglide/messages/messages_empty_description.js';
import { messages_error_invalid_user } from '$lib/paraglide/messages/messages_error_invalid_user.js';
import { messages_error_user_not_found } from '$lib/paraglide/messages/messages_error_user_not_found.js';
import { messages_error_start_failed } from '$lib/paraglide/messages/messages_error_start_failed.js';
import { messages_error_empty } from '$lib/paraglide/messages/messages_error_empty.js';
import { messages_error_too_long } from '$lib/paraglide/messages/messages_error_too_long.js';
import { messages_error_no_access } from '$lib/paraglide/messages/messages_error_no_access.js';

    // Imports the account sidebar.
    import Sidebar from '$lib/components/sidebar.svelte';

    // Imports icons used in the messaging interface.
    import { Send, MessageSquare, UserRound } from 'lucide-svelte';

    // Gets data loaded by the server.
    let { data, form } = $props();

    // Stores the currently selected message.
    let messageText = $state('');
</script>

<svelte:head>
    <title>Messages | RideExchange</title>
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
                Messages
            </h1>

            <p class="mt-2 text-gray-600">
                Communicate with car owners and renters.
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
                            Your conversations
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
                                Start a new chat
                            </label>

                            <!-- Selects the user who should receive the message. -->
                            <select
                                id="receiverId"
                                name="receiverId"
                                required
                                class="w-full rounded-lg border border-gray-300
                                    px-3 py-2 text-sm"
                            >
                                <option value="">
                                    Select a user
                                </option>

                                {#each data.users as user}
                                    <option value={user.id}>
                                        {user.username}
                                    </option>
                                {/each}
                            </select>

                            <!-- Starts or opens the conversation. -->
                            <button
                                type="submit"
                                class="w-full rounded-lg bg-red-700 px-4 py-2
                                    text-sm font-medium text-white
                                    transition hover:bg-red-800"
                            >
                                Start conversation
                            </button>
                        </form>

                        <!-- Displays an error if a conversation cannot be started. -->
                        {#if form?.startError}
                            <p class="mt-3 text-sm text-red-700">
                                {form.startError}
                            </p>
                        {/if}
                    </div>

                    <!-- Displays all existing conversations. -->
                    <div class="divide-y divide-gray-100">

                        {#if data.conversations.length === 0}
                            <div class="p-6 text-center text-sm text-gray-500">
                                You don't have any conversations yet.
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
                                                ?? 'Start chatting'}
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
                                    RideExchange conversation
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
                                        No messages yet.
                                    </p>

                                    <p class="text-sm">
                                        Send the first message!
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
                                {form.messageError}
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
                                placeholder="Write your message..."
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
                                aria-label="Send message"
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
                                Your messages
                            </h2>

                            <p class="mt-2 max-w-sm text-gray-500">
                                Select a conversation or start a new chat
                                with another RideExchange user.
                            </p>
                        </div>

                    {/if}
                </section>
            </div>
        </div>
    </main>
</div>
