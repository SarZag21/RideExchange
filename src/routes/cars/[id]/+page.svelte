<script>
    import { resolve } from '$app/paths';
    // Empfängt die Fahrzeugdaten vom Server.
    let { data } = $props();
</script>

<!-- Erstellt die Grundstruktur der Fahrzeugdetailseite. -->
<div class="mx-auto max-w-7xl px-6 py-10">
    <a href={resolve('/browse')} class="text-red-700 hover:underline">
        ← Back to Browse Cars
    </a>

   <h1 class="mt-6 text-3xl font-bold text-gray-900">
    {data.car.brand_name} {data.car.type}
    </h1>
</div>