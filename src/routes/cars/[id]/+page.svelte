<script>
    import { resolve } from '$app/paths';
    // Empfängt die Fahrzeugdaten vom Server.
    let { data } = $props();
    // Speichert die verfügbaren Fahrzeugbilder.
    let images = $derived(
        data.images.length > 0
            ? data.images.map(image => image.image_url)
            : data.car.url_image ? [data.car.url_image] : []
    );

    // Speichert das aktuell ausgewählte Bild.
    let selectedImage = $state(0);

    // Setzt die Bildauswahl beim Fahrzeugwechsel zurück.
    $effect(() => {
        if (data.car.id) selectedImage = 0;
    });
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

             <!-- Zeigt die Fahrzeuggalerie an. -->
                <section class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    {#if images.length > 0}
                        <img src={images[selectedImage] || images[0]}
                            alt={`${data.car.brand_name} ${data.car.type}`}
                            class="h-80 w-full object-cover sm:h-96" />

                        <!-- Ermöglicht die Auswahl weiterer Fahrzeugbilder. -->
                        <div class="flex gap-3 overflow-x-auto p-4">
                            {#each images as image, index (index)}
                                <button type="button" onclick={() => selectedImage = index}
                                    aria-label={`View image ${index + 1}`}
                                    aria-pressed={selectedImage === index}
                                    class={`shrink-0 overflow-hidden rounded-lg border-2 ${selectedImage === index ? 'border-red-700' : 'border-transparent'}`}>
                                    <img src={image} alt={`Vehicle ${index + 1}`}
                                        class="h-20 w-28 object-cover" />
                                </button>
                            {/each}
                        </div>
                    {:else}
                        <div class="flex min-h-80 items-center justify-center bg-gray-100 text-gray-500">
                            No image available
                        </div>
                    {/if}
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