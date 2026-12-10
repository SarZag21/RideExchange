<script>
    import { resolve } from '$app/paths';
    // Importiert die Übersetzungen für die Fahrzeugdetailseite.
    import * as m from '$lib/paraglide/messages.js';
    import { getLocale } from '$lib/paraglide/runtime.js';
    // Importiert die Symbole für die Fahrzeugdaten.
    import { Calendar, Armchair, Palette, MapPin, CalendarCheck,  ArrowRight  } from 'lucide-svelte';
    // Empfängt die Fahrzeugdaten vom Server.
    let { data } = $props();
    // Ordnet jeder Sprache das passende Gebietsschema zu.
    const localeMap = {
        en: 'en-GB',
        de: 'de-AT',
        sq: 'sq-AL'
    };
    // Albanische Monatsnamen für Browser ohne Albanisch-Unterstützung.
    const albanianMonths = [
        'janar', 'shkurt', 'mars', 'prill',
        'maj', 'qershor', 'korrik', 'gusht',
        'shtator', 'tetor', 'nëntor', 'dhjetor'
    ];
   // Formatiert das Datum entsprechend der ausgewählten Sprache.
function formatDate(date) {
    if (!date) return m.vehicle_details_not_specified();

    const parsedDate = new Date(date);
    const locale = getLocale();

    if (locale === 'sq') {
        const day = parsedDate.getUTCDate();
        const month = albanianMonths[parsedDate.getUTCMonth()];
        const year = parsedDate.getUTCFullYear();

        return `${day} ${month} ${year}`;
    }

    return new Intl.DateTimeFormat(localeMap[locale], {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(parsedDate);
}
    // Formatiert den Mietpreis entsprechend der ausgewählten Sprache.
    function formatPrice(price) {
        const locale = getLocale() === 'sq'
            ? 'de-DE'
            : localeMap[getLocale()];

        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: 'EUR'
        }).format(Number(price));
    }

    // Enthält die Übersetzungen der Fahrzeugfarben.
    const colorTranslations = {
        black: { en: 'Black', de: 'Schwarz', sq: 'E zezë' },
        white: { en: 'White', de: 'Weiß', sq: 'E bardhë' },
        red: { en: 'Red', de: 'Rot', sq: 'E kuqe' },
        blue: { en: 'Blue', de: 'Blau', sq: 'Blu' },
        green: { en: 'Green', de: 'Grün', sq: 'E gjelbër' },
        gray: { en: 'Gray', de: 'Grau', sq: 'Gri' },
        grey: { en: 'Grey', de: 'Grau', sq: 'Gri' },
        silver: { en: 'Silver', de: 'Silber', sq: 'E argjendtë' },
        yellow: { en: 'Yellow', de: 'Gelb', sq: 'E verdhë' },
        brown: { en: 'Brown', de: 'Braun', sq: 'Kafe' },
        orange: { en: 'Orange', de: 'Orange', sq: 'Portokalli' },
        beige: { en: 'Beige', de: 'Beige', sq: 'Bezhë' }
    };

    // Übersetzt die Fahrzeugfarbe in die ausgewählte Sprache.
    function formatColor(color) {
        if (!color?.trim()) return '—';

        const normalizedColor = color.trim().toLowerCase();

        return colorTranslations[normalizedColor]?.[getLocale()] ?? color;
    }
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
<div class="min-h-screen bg-gray-50 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
    <div class="mx-auto max-w-7xl">

        <!-- Navigation zurück zur Fahrzeugübersicht. -->
        <a href={resolve('/browse')} class="text-sm font-semibold text-red-700 hover:underline">
            {m.vehicle_details_back()}
        </a>

        <!-- Zeigt die Marke und das Modell des Fahrzeugs an. -->
        <h1 class="mt-4 text-2xl font-bold text-gray-900 sm:mt-6 sm:text-4xl">
            {data.car.brand_name} {data.car.type}
        </h1>

        <!-- Zweispaltiges Layout für Fahrzeug- und Mietinformationen. -->
       <div class="mt-5 grid gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-3">

          <div class="contents lg:col-span-2 lg:block lg:min-w-0 lg:space-y-6">

             <!-- Zeigt die Fahrzeuggalerie an. -->
               <section class="order-1 min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    {#if images.length > 0}
                        <img src={images[selectedImage] || images[0]}
                            alt={`${data.car.brand_name} ${data.car.type}`}
                            class="h-56 w-full object-cover sm:h-80 lg:h-96" />

                        <!-- Ermöglicht die Auswahl weiterer Fahrzeugbilder. -->
                        <div  class="flex gap-2 overflow-x-auto p-3 sm:gap-3 sm:p-4">
                            {#each images as image, index (index)}
                                <button type="button" onclick={() => selectedImage = index}
                                  aria-label={m.vehicle_details_view_image({ number: index + 1 })}
                                    aria-pressed={selectedImage === index}
                                    class={`shrink-0 overflow-hidden rounded-lg border-2 ${selectedImage === index ? 'border-red-700' : 'border-transparent'}`}>
                                    <img src={image} alt={m.vehicle_details_image_alt({ number: index + 1 })}
                                       class="h-16 w-20 object-cover sm:h-20 sm:w-28"/>
                                </button>
                            {/each}
                        </div>
                    {:else}
                        <div class="flex min-h-80 items-center justify-center bg-gray-100 text-gray-500">
                           {m.vehicle_details_no_image()}
                        </div>
                    {/if}
                </section>

               <!-- Zeigt die technischen Daten des Fahrzeugs an. -->
           <section class="order-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
                <h2 class="text-xl font-semibold text-gray-900">
                    {m.vehicle_details_specifications()}
                </h2>

                <div class="mt-5 grid gap-4 sm:grid-cols-2">
                    <!-- Zeigt das Baujahr an. -->
                    <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                        <Calendar class="h-6 w-6 text-red-700" />
                        <div>
                            <p class="text-sm text-gray-500">{m.vehicle_details_production_year()}</p>
                            <p class="font-semibold">{data.car.production_year ?? '—'}</p>
                        </div>
                    </div>

                    <!-- Zeigt die Anzahl der Sitzplätze an. -->
                    <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                        <Armchair class="h-6 w-6 text-red-700" />
                        <div>
                            <p class="text-sm text-gray-500">{m.vehicle_details_seats()}</p>
                            <p class="font-semibold">{data.car.number_of_seats ?? '—'}</p>
                        </div>
                    </div>

                    <!-- Zeigt die Fahrzeugfarbe an. -->
                    <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                        <Palette class="h-6 w-6 text-red-700" />
                        <div>
                            <p class="text-sm text-gray-500">{m.vehicle_details_color()}</p>
                            <p class="font-semibold">{formatColor(data.car.color)}</p>
                        </div>
                    </div>

                    <!-- Zeigt den Abholstandort an. -->
                    <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                        <MapPin class="h-6 w-6 text-red-700" />
                        <div>
                            <p class="text-sm text-gray-500">{m.vehicle_details_pickup_location()}</p>
                            <p class="font-semibold">{data.car.location || '—'}</p>
                        </div>
                    </div>
                </div>
            </section>
            </div>

         <!-- Zeigt den Mietpreis und den Verfügbarkeitszeitraum an. -->
       <aside class="order-2 self-start rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 class="text-xl font-semibold text-gray-900">
                {m.vehicle_details_rental_information()}
            </h2>

            <!-- Zeigt den Mietpreis pro Tag an. -->
            <div class="mt-5 flex items-baseline gap-2">
                <span class="text-3xl font-bold text-red-700">
                   {formatPrice(data.car.price_per_day)}
                </span>
                <span class="text-gray-500">{m.vehicle_details_per_day()}</span>
            </div>

            <!-- Zeigt den verfügbaren Mietzeitraum an. -->
            <div class="mt-6 space-y-3 border-t border-gray-200 pt-5">
                <h3 class="font-semibold text-gray-900">{m.vehicle_details_availability()}</h3>

                <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                    <Calendar class="h-6 w-6 text-red-700" />
                    <div>
                        <p class="text-sm text-gray-500">{m.vehicle_details_available_from()}</p>
                        <p class="font-semibold">{formatDate(data.car.available_from)}</p>
                    </div>
                </div>

                <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                    <CalendarCheck class="h-6 w-6 text-red-700" />
                    <div>
                        <p class="text-sm text-gray-500">{m.vehicle_details_available_until()}</p>
                        <p class="font-semibold">{formatDate(data.car.available_until)}</p>
                    </div>
                </div>
            </div>
            <!-- Leitet zur Buchungsseite des ausgewählten Fahrzeugs weiter. -->
            <a
                href={resolve(`/booking?auto_id=${data.car.id}`)}
                class="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-red-800"
            >
                {m.vehicle_details_book_now()}
                <ArrowRight class="h-5 w-5" />
            </a>
        </aside>
        </div>
    </div>
</div>