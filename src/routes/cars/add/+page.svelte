<script>
    // Importiert die lokalisierten Texte der Seite.
    import * as m from '$lib/paraglide/messages.js';
    // Importiert das Kalendersymbol für die Datumsfelder.
    import { CalendarDays } from 'lucide-svelte';
    // Importiert die Sidebar für die Navigation.
    import Sidebar from '$lib/components/sidebar.svelte';
    // Imports the interactive pickup location picker.
    import LocationPicker from '$lib/components/LocationPicker.svelte';
    // Enthält die Rückmeldung der Server-Aktion.
    let { form } = $props();
    
    // Speichert die Fehlermeldung bei zu vielen Bildern.
    let imageError = $state('');

    // Speichert die Vorschau-URLs der ausgewählten Bilder.
    let imagePreviews = $state([]);

    // Speichert die ausgewählten Verfügbarkeitsdaten.
    let availableFrom = $state('');
    let availableUntil = $state('');
    // Stores the selected pickup coordinates.
    let latitude = $state(null);
    let longitude = $state(null);

    // Prüft, ob der Zeitraum gültig ist.
  let invalidDates = $derived(
    Boolean(availableFrom && availableUntil && availableUntil < availableFrom)
);

    // Prüft, ob höchstens sieben Bilder ausgewählt wurden.
    function checkImages(event) {
        const files = event.currentTarget.files;

        // Entfernt die bisherigen Vorschau-URLs.
        imagePreviews.forEach((url) => URL.revokeObjectURL(url));
        imagePreviews = [];

        if (files.length > 7) {
            imageError = m.add_car_image_error();
            event.currentTarget.value = '';
        } else {
    imageError = '';

    // Erstellt eine Vorschau für jedes ausgewählte Bild.
    imagePreviews = Array.from(files, (file) => URL.createObjectURL(file));
    }
}


</script>

<svelte:head>
    <title>	{m.add_car_title()} </title>
</svelte:head>

<!-- Erstellt das Layout mit Sidebar und Hauptbereich. -->
<div class="flex min-h-screen flex-col bg-gray-50 lg:flex-row">

    <!-- Passt die Sidebar an kleine Bildschirme an. -->
    <div class="w-full lg:w-64 lg:shrink-0 [&>aside]:min-h-0 [&>aside]:w-full lg:[&>aside]:min-h-screen">
        <Sidebar />
    </div>

    <main class="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div class="mx-auto max-w-4xl">

            <!-- Zeigt die Überschrift der Seite an. -->
            <h1 class="text-3xl font-bold text-gray-900">
                {m.add_car_title()}
            </h1>

            <p class="mt-2 text-gray-600">
                {m.add_car_subtitle()}
            </p>


<!-- Sendet die Fahrzeugdaten an die Server-Aktion. 
  enctype="multipart/form-data" ermöglicht das Hochladen von Dateien.
-->
<form
    method="POST"
    enctype="multipart/form-data"
    class="mt-10 space-y-6 rounded-2xl bg-white p-4 shadow-sm sm:p-8"
>

    <!-- Ordnet Automarke und Modell nebeneinander an. -->
    <div class="grid grid-cols-1 gap-6 md:grid-cols-2">

    <!-- Eingabefeld für die Automarke. -->
    <div>
        <label for="brand" class="block font-medium text-gray-700">
            	{m.add_car_brand()}
        </label>
        <input
            id="brand"
            name="brand"
            type="text"
            placeholder={m.add_car_brand_placeholder()}
            required
            class="mt-2 w-full rounded-xl border border-gray-300 p-3"
        />
    </div>

    <!-- Eingabefeld für das Automodell. -->
    <div>
        <label for="type" class="block font-medium text-gray-700">
            	{m.add_car_model()}
        </label>
        <input
            id="type"
            name="type"
            type="text"
            placeholder={m.add_car_model_placeholder()}
            required
            class="mt-2 w-full rounded-xl border border-gray-300 p-3"
        />
    </div>
</div>


    <!-- Ordnet Baujahr und Farbe nebeneinander an. -->
    <div class="grid grid-cols-1 gap-6 md:grid-cols-2">

    <!-- Eingabefeld für das Baujahr. -->
    <div>
        <label for="production_year" class="block font-medium text-gray-700">
            {m.add_car_year()}
        </label>
        <input
            id="production_year"
            name="production_year"
            type="number"
            min="1901"
            max="2155"
            required
            class="mt-2 w-full rounded-xl border border-gray-300 p-3"
        />
    </div>

    <!-- Eingabefeld für die Autofarbe. -->
    <div>
        <label for="color" class="block font-medium text-gray-700">
            {m.add_car_color()}
        </label>
        <input
            id="color"
            name="color"
            type="text"
            placeholder={m.add_car_color_placeholder()}
            required
            class="mt-2 w-full rounded-xl border border-gray-300 p-3"
        />
    </div>
</div>

<!-- Ordnet Sitzplätze und Standort nebeneinander an. -->
<div class="grid grid-cols-1 gap-6 md:grid-cols-2">

<!-- Eingabefeld für die Anzahl der Sitzplätze. -->
<div>
    <label for="number_of_seats" class="block font-medium text-gray-700">
     	{m.add_car_seats()}
    </label>
    <input
        id="number_of_seats"
        name="number_of_seats"
        type="number"
        min="1"
        max="100"
        required
        class="mt-2 w-full rounded-xl border border-gray-300 p-3"
    />
</div>

<!-- Input field for the pickup address. -->
<div>
    <label for="location" class="block font-medium text-gray-700">
        {m.add_car_location()}
    </label>

    <input
        id="location"
        name="location"
        type="text"
        placeholder={m.add_car_location_placeholder()}
        required
        class="mt-2 w-full rounded-xl border border-gray-300 p-3"
    />

    <!-- Displays the interactive pickup location picker. -->
    <div class="mt-4">
        <LocationPicker bind:latitude bind:longitude />
    </div>

    <!-- Includes the selected coordinates in the submitted form. -->
    <input type="hidden" name="latitude" value={latitude ?? ''} />
    <input type="hidden" name="longitude" value={longitude ?? ''} />
</div>
</div>

<!-- Eingabefeld für den Tagespreis. -->
<div>
    <label for="price_per_day" class="block font-medium text-gray-700">
	{m.add_car_price()} 
    </label>
    <!-- Erlaubt Tagespreise ab 5,01 € mit zwei Dezimalstellen. -->
    <input
        id="price_per_day"
        name="price_per_day"
        type="number"
        min="5.01"
        step="0.01"
        required
        class="mt-2 w-full rounded-xl border border-gray-300 p-3"
    />
</div>

    <!-- Zeigt den Verfügbarkeitszeitraum des Autos an. -->
   <div class="rounded-2xl bg-orange-50 p-3 sm:p-5">
        <div class="mb-4 flex items-center gap-3">
            <CalendarDays class="h-6 w-6 text-red-700" />
            <div>
                <h2 class="font-semibold text-gray-900">
                   {m.add_car_availability()}
                </h2>
                <p class="text-sm text-gray-600">
                    {m.add_car_availability_description()}
                </p>
            </div>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            {#each [
                { id: 'available_from', label: m.add_car_available_from() },
                { id: 'available_until', label: m.add_car_available_until() }
            ] as field (field.id)}
                <div>
                    <label for={field.id} class="block font-medium text-gray-700">
                        {field.label}
                    </label>
                    <input
                        id={field.id}
                        name={field.id}
                        type="date"
                         value={field.id === 'available_from' ? availableFrom : availableUntil}
                        min={field.id === 'available_until' ? availableFrom || undefined : undefined}
                        oninput={(event) => {
                            if (field.id === 'available_from') {
                                availableFrom = event.currentTarget.value;
                            } else {
                                availableUntil = event.currentTarget.value;
                            }
                        }}
                        required
                       class="mt-2 min-w-0 w-full rounded-xl border border-gray-300 bg-white p-3"
                    />
                </div>
            {/each}
        </div>
            <!-- Zeigt einen Fehler bei ungültigen Daten an. -->
            {#if invalidDates}
                <p class="mt-3 text-sm text-red-600">
                    {m.add_car_invalid_dates()}
                </p>
            {/if}
    </div>

<!-- Ermöglicht das Hochladen von bis zu sieben Autobildern. -->
<div>
    <label for="car_images" class="block font-medium text-gray-700">
      {m.add_car_pictures()}
    </label>

   <!-- Erlaubt mehrere Bilder und prüft ihre Anzahl bei der Auswahl. -->
    <input
        id="car_images"
        name="car_images"
        type="file"
        accept="image/*"
        multiple
        onchange={checkImages}
        class="mt-2 w-full rounded-xl border border-gray-300 p-3"
    />

    <p class="mt-2 text-sm text-gray-500">
       {m.add_car_pictures_description()}
    </p>
    
<!-- Zeigt eine Fehlermeldung bei mehr als sieben Bildern an. -->
{#if imageError}
    <p class="mt-2 text-sm text-red-600">
        {imageError}
    </p>
{/if}

<!-- Zeigt die ausgewählten Autobilder als Vorschau an. -->
{#if imagePreviews.length > 0}
    <div class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {#each imagePreviews as image (image)}
            <img
                src={image}
                alt={m.add_car_preview()}
                class="h-32 w-full rounded-xl object-cover"
            />
        {/each}
    </div>
{/if}



</div>


    <!-- Zeigt die Rückmeldung nach dem Speichern an. -->
    {#if form?.error}
        <p class="text-sm text-red-600">
            {form.error}
        </p>
    {/if}

    {#if form?.success}
        <p class="text-sm text-green-700">
          	{m.add_car_success()}
        </p>
    {/if}

<!-- Deaktiviert den Button bei Bildfehlern oder ungültigen Daten. -->
<button
    type="submit"
    disabled={!!imageError || !!invalidDates}
    class="w-full rounded-xl bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
>
	{m.add_car_save()}
</button>

</form>
</div>
</main>
</div>