<script>
    import { resolve } from '$app/paths';
    // Empfängt die Fahrzeugdaten vom Server.
    let { data } = $props();
</script>

<!-- Hauptcontainer der Fahrzeugdetailseite. -->
<div class="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
    <div class="mx-auto max-w-7xl">

        <!-- Navigation zurück zur Fahrzeugübersicht. -->
        <a href={resolve('/browse')} class="text-sm font-semibold text-red-700 hover:underline">
            ← Back to Browse Cars
        </a>

        <!-- Zeigt die Marke und das Modell des Fahrzeugs an. -->
        <h1 class="mt-6 text-3xl font-bold text-gray-900 sm:text-4xl">
            {data.car.brand_name} {data.car.type}
        </h1>

        <!-- Zweispaltiges Layout für Fahrzeug- und Mietinformationen. -->
        <div class="mt-8 grid gap-6 lg:grid-cols-3">

            <div class="space-y-6 lg:col-span-2">

                <!-- Bereich für die Fahrzeugbilder. -->
                <section class="flex min-h-80 items-center justify-center rounded-2xl border border-gray-200 bg-gray-100">
                    <p class="text-gray-500">Vehicle gallery</p>
                </section>

                <!-- Bereich für die technischen Fahrzeugdaten. -->
                <section class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 class="text-xl font-semibold text-gray-900">
                        Vehicle specifications
                    </h2>
                </section>
            </div>

            <!-- Bereich für Preis und Verfügbarkeit. -->
            <aside class="self-start rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 class="text-xl font-semibold text-gray-900">
                    Rental information
                </h2>
            </aside>

        </div>
    </div>
</div>