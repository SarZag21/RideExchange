
<script>
    import * as m from '$lib/paraglide/messages.js';
</script>

<main class="min-h-screen bg-white text-slate-900">

    <!-- Hero section -->
    <section class="bg-gray-50 px-6 py-24">
        <div class="mx-auto max-w-5xl text-center">

            <p class="mb-5 text-sm font-bold tracking-[0.25em] text-red-700">
                {m.guide_intro_label()}
            </p>

            <h1 class="text-4xl font-bold tracking-tight md:text-6xl">
                {m.guide_title()}
            </h1>

            <p class="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-500 md:text-lg">
                {m.guide_subtitle()}
            </p>

            <div class="mt-9 flex justify-center">
                <a href="/browse"
                    class="rounded-lg bg-red-700 px-8 py-4 font-semibold text-white shadow-lg shadow-red-700/20 transition hover:-translate-y-1 hover:bg-red-800">
                    {m.explore_cars()} →
                </a>
            </div>

        </div>
    </section>


    <!-- Renter section -->
    <section class="mx-auto max-w-6xl px-6 py-24">

        <div class="mb-14 text-center">
            <p class="text-sm font-bold tracking-widest text-red-700">
                {m.renters()}
            </p>

            <h2 class="mt-3 text-3xl font-bold md:text-4xl">
                {m.renters_title()}
            </h2>

            <p class="mx-auto mt-4 max-w-xl leading-7 text-gray-500">
                {m.renters_description()}
            </p>
        </div>

        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            <!-- Step 1 -->
            <div class="rounded-2xl border border-gray-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div class="flex items-center justify-between">
                    <span class="text-4xl">👤</span>
                    <span class="text-4xl font-bold text-gray-100">01</span>
                </div>
                <p class="mt-7 text-xs font-bold tracking-widest text-red-700">
                    {m.step_01()}
                </p>
                <h3 class="mt-2 text-xl font-bold">{m.create_account()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.create_account_description()}
                </p>
            </div>

            <!-- Step 2 -->
            <div class="rounded-2xl border border-gray-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div class="flex items-center justify-between">
                    <span class="text-4xl">🔍</span>
                    <span class="text-4xl font-bold text-gray-100">02</span>
                </div>
                <p class="mt-7 text-xs font-bold tracking-widest text-red-700">
                    {m.step_02()}
                </p>
                <h3 class="mt-2 text-xl font-bold">{m.find_car()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.find_car_description()}
                </p>
            </div>

            <!-- Step 3 -->
            <div class="rounded-2xl border border-gray-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div class="flex items-center justify-between">
                    <span class="text-4xl">📅</span>
                    <span class="text-4xl font-bold text-gray-100">03</span>
                </div>
                <p class="mt-7 text-xs font-bold tracking-widest text-red-700">
                    {m.step_03()}
                </p>
                <h3 class="mt-2 text-xl font-bold">{m.choose_dates()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.choose_dates_description()}
                </p>
            </div>

            <!-- Step 4 -->
            <div class="rounded-2xl border border-gray-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div class="flex items-center justify-between">
                    <span class="text-4xl">💳</span>
                    <span class="text-4xl font-bold text-gray-100">04</span>
                </div>
                <p class="mt-7 text-xs font-bold tracking-widest text-red-700">
                    {m.step_04()}
                </p>
                <h3 class="mt-2 text-xl font-bold">{m.complete_booking()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.complete_booking_description()}
                </p>
            </div>

            <!-- Step 5 -->
            <div class="rounded-2xl border border-gray-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div class="flex items-center justify-between">
                    <span class="text-4xl">🚗</span>
                    <span class="text-4xl font-bold text-gray-100">05</span>
                </div>
                <p class="mt-7 text-xs font-bold tracking-widest text-red-700">
                    {m.step_05()}
                </p>
                <h3 class="mt-2 text-xl font-bold">{m.enjoy_journey()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.enjoy_journey_description()}
                </p>
            </div>

            <!-- Bonus -->
            <div class="rounded-2xl border border-red-100 bg-red-50/50 p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div class="flex items-center justify-between">
                    <span class="text-4xl">⭐</span>
                    <span class="text-4xl font-bold text-red-100">06</span>
                </div>
                <p class="mt-7 text-xs font-bold tracking-widest text-red-700">
                    {m.after_trip()}
                </p>
                <h3 class="mt-2 text-xl font-bold">{m.share_experience()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.share_experience_description()}
                </p>
            </div>

        </div>
    </section>


    <!-- Car owners -->
    <section class="bg-gray-50 px-6 py-24">

        <div class="mx-auto max-w-6xl">

            <div class="text-center">
                <p class="text-sm font-bold tracking-widest text-red-700">
                    {m.car_owners()}
                </p>

                <h2 class="mt-3 text-3xl font-bold md:text-4xl">
                    {m.owner_title()}
                </h2>

                <p class="mx-auto mt-5 max-w-2xl leading-8 text-gray-500">
                    {m.owner_description()}
                </p>
            </div>

            <div class="mt-16 grid gap-12 md:grid-cols-3">

                <div class="text-center">
                    <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                        📝
                    </div>
                    <h3 class="mt-5 text-xl font-bold">{m.list_vehicle()}</h3>
                    <p class="mt-3 leading-7 text-gray-500">
                        {m.list_vehicle_description()}
                    </p>
                </div>

                <div class="text-center">
                    <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                        📩
                    </div>
                    <h3 class="mt-5 text-xl font-bold">{m.manage_bookings()}</h3>
                    <p class="mt-3 leading-7 text-gray-500">
                        {m.manage_bookings_description()}
                    </p>
                </div>

                <div class="text-center">
                    <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                        🤝
                    </div>
                    <h3 class="mt-5 text-xl font-bold">{m.share_car()}</h3>
                    <p class="mt-3 leading-7 text-gray-500">
                        {m.share_car_description()}
                    </p>
                </div>

            </div>

            <div class="mt-14 text-center">
                <a href="/register"
                    class="inline-block rounded-lg bg-red-700 px-8 py-4 font-semibold text-white transition hover:bg-red-800">
                    {m.become_owner()} →
                </a>
            </div>

        </div>
    </section>


    <!-- Safety -->
    <section class="mx-auto max-w-6xl px-6 py-24">

        <div class="text-center">
            <p class="text-sm font-bold tracking-widest text-red-700">
                {m.drive_confidence()}
            </p>

            <h2 class="mt-3 text-3xl font-bold md:text-4xl">
                {m.safety_title()}
            </h2>
        </div>

        <div class="mt-14 grid gap-10 md:grid-cols-3">

            <div class="text-center">
                <span class="text-4xl">🔒</span>
                <h3 class="mt-5 text-lg font-bold">{m.secure_accounts()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.secure_accounts_description()}
                </p>
            </div>

            <div class="text-center">
                <span class="text-4xl">📋</span>
                <h3 class="mt-5 text-lg font-bold">{m.clear_information()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.clear_information_description()}
                </p>
            </div>

            <div class="text-center">
                <span class="text-4xl">🛠️</span>
                <h3 class="mt-5 text-lg font-bold">{m.report_damages()}</h3>
                <p class="mt-3 leading-7 text-gray-500">
                    {m.report_damages_description()}
                </p>
            </div>

        </div>
    </section>


    <!-- Final CTA -->
    <section class="px-6 pb-24">
        <div class="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-black px-8 py-16 text-center text-white md:py-20">

            <p class="text-sm font-bold tracking-widest text-red-500">
                RIDEEXCHANGE
            </p>

            <h2 class="mt-4 text-3xl font-bold md:text-4xl">
                {m.final_title()}
            </h2>

            <p class="mx-auto mt-5 max-w-xl leading-8 text-gray-300">
                {m.final_description()}
            </p>

            <a href="/cars"
                class="mt-9 inline-block rounded-lg bg-red-700 px-8 py-4 font-semibold text-white transition hover:bg-red-800">
                {m.explore_cars()} →
            </a>

        </div>
    </section>

</main>

<footer class="border-t border-gray-200 bg-gray-50 px-6 py-8 text-center text-sm text-gray-400">
    {m.footer_copyright()}
</footer>
