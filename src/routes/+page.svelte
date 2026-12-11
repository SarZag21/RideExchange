
<script>
  let { data } = $props();
  import * as m from '$lib/paraglide/messages.js';
</script>

 

<div class="min-h-screen bg-white text-slate-900">



  
  <main class="mx-auto max-w-6xl px-8 py-24">
     <section class="grid items-center gap-8 md:grid-cols-2">
      <div>
        <p class="mb-4 font-medium text-red-700">
            {m.home_intro_label()}
        </p>

        <h1 class="mb-6 text-5xl font-bold leading-tight">
          	{m.home_title()}
        </h1>

        <p class="mb-8 text-lg text-gray-500">
          {m.home_description()}
        </p>

        <a href="/browse" class="inline-block rounded-lg bg-red-700 px-6 py-3 text-white hover:bg-red-800">
          {m.home_explore()} →
        </a>
      </div>


<div class="h-80 w-full max-w-xl justify-self-center overflow-hidden rounded-2xl">
  <img
    src="/images/hp_car.jpg"
    alt="Black and white car"
    class="h-full w-full object-cover object-[center_70%]"
  />
</div>
  </section>
  


<div class="mt-20">
    <div class="relative mx-auto max-w-3xl border-t-2 border-dotted border-gray-300">
        <div class="driving-car">🚗</div>
    </div>
</div>

  

<section class="mx-auto mt-20 max-w-6xl px-8">
    <div class="text-center">
        <p class="mb-3 text-sm font-semibold tracking-widest text-red-700">
            {m.home_why()}
        </p>

        <h2 class="text-3xl font-bold tracking-tight text-slate-900">
            {m.home_benefits_title()}
        </h2>

        <p class="mx-auto mt-4 max-w-xl text-gray-500">
            {m.home_benefits_description()}
        </p>
    </div>

    <div class="mt-10 grid gap-6 md:grid-cols-3">
        <div class="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl">
                💰
            </div>

            <h3 class="mt-6 text-xl font-bold text-slate-900">
                {m.home_affordable()}
            </h3>

            <p class="mt-3 leading-relaxed text-gray-500">
                {m.home_affordable_description()}
            </p>
        </div>

        <div class="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl">
                🤝
            </div>

            <h3 class="mt-6 text-xl font-bold text-slate-900">
                {m.home_trusted()}
            </h3>

            <p class="mt-3 leading-relaxed text-gray-500">
                {m.home_trusted_description()}
            </p>
        </div>

        <div class="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl">
                🗺️
            </div>

            <h3 class="mt-6 text-xl font-bold text-slate-900">
                {m.home_flexible()}
            </h3>

            <p class="mt-3 leading-relaxed text-gray-500">
                {m.home_flexible_description()}
            </p>
        </div>
    </div>
</section>

<section class="mx-auto mt-14 max-w-6xl px-8">
    <div class="rounded-2xl bg-red-700 px-8 py-12 text-center text-white">
        <h2 class="text-3xl font-bold">
            {m.home_owner_title()}
        </h2>

        <p class="mx-auto mt-4 max-w-xl text-base leading-relaxed text-red-100">
            {m.home_owner_description()}
        </p>

        {#if data.user}
            <a
                href="/cars/new"
                class="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-semibold text-red-700 transition hover:bg-gray-100"
            >
                {m.home_list_car()} →
            </a>
        {:else}
            <a
                href="/register"
                class="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-semibold text-red-700 transition hover:bg-gray-100"
            >
                {m.home_become_owner()} →
            </a>
        {/if}
    </div>
</section>

</main>
  

<footer class="mt-20 border-t border-gray-200 bg-gray-50">
    <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-8 py-10 md:flex-row">

        <a href="/" class="text-2xl font-bold tracking-tight text-red-700">
            RideExchange
        </a>

        <nav class="flex flex-wrap justify-center gap-8 text-sm font-medium text-gray-600">
            <a href="/guide" class="transition hover:text-red-700">
                {m.home_guide()}
            </a>

            <a href="/browse" class="transition hover:text-red-700">
                {m.home_explore()}
            </a>

            <a href="/login" class="transition hover:text-red-700">
                {m.home_login()}
            </a>
        </nav>

        <p class="text-sm text-gray-400">
            {m.home_copyright()}
        </p>

    </div>
</footer>

</div>



<style>
  .driving-car {
    position: absolute;
    top: -22px;
    left: 0;
    animation: drive 10s linear infinite;
  }

  @keyframes drive {
  from {
    left: calc(100% - 28px);
  }
  to {
    left: 0;
  }
}
</style>