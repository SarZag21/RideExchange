<script>
    import * as m from '$lib/paraglide/messages.js';
    // Importiert die Sidebar für die Navigation im Benutzerkonto
    import Sidebar from '$lib/components/sidebar.svelte';
    // Importiert das Symbol zum Ändern des Profilbildes.
    import { Pencil } from 'lucide-svelte';
   
    // data enthält die Benutzerdaten aus +page.server.js.
    // form enthält mögliche Fehlermeldungen nach dem Speichern
    let { data, form } = $props();

    // Verwendet nach dem Hochladen das neue Profilbild.
    let profileImage = $derived(form?.photoUrl ?? data.user.profile_image);

    // Speichert das ausgewählte Foto.
    let photoInput = $state(null);

    // Öffnet die Dateiauswahl.
    function selectPhoto() {
        photoInput?.click();
    }

    // Speichert eine Fehlermeldung für das Foto.
    let photoError = $state('');

    function validatePhoto() {
        // Überprüft das ausgewählte Foto auf Dateiformat und Dateigröße.
        const file = photoInput?.files?.[0];

        // Setzt die vorherige Fehlermeldung zurück.
        photoError = '';

        // Prüft, ob eine Datei ausgewählt wurde.
        if (!file) return;

        // Verhindert das Hochladen einer leeren Datei.
        if (file.size === 0) {
            photoError = m.profile_error_photo_empty();
            photoInput.value = '';
            return;
        }

        // Prüft das Dateiformat.
        if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
            photoError = m.profile_error_photo_type();
            photoInput.value = '';
            return;
        }

        // Prüft die maximale Dateigröße.
        if (file.size > 2 * 1024 * 1024) {
            photoError = m.profile_error_photo_size();
            photoInput.value = '';
            return;
        }
    }

// Prüft das Foto und sendet das Formular automatisch.
function handlePhotoChange() {
    validatePhoto();

    // Stoppt den Upload bei einem ungültigen Foto.
    if (photoError || !photoInput?.files?.length) return;

    // Sendet das Foto an den Server.
    photoInput.form?.requestSubmit();
}

</script>

<!-- Legt den Titel des Browser-Tabs fest. -->
<svelte:head>
    <title>{m.profile_title()}</title>
</svelte:head>

<!-- Ordnet Sidebar und Hauptinhalt responsiv an. -->
<div class="flex min-h-screen flex-col bg-gray-50 lg:flex-row">
    <!-- Passt die Sidebar an kleine Bildschirme an. -->
    <div class="w-full lg:w-64 lg:shrink-0 [&>aside]:min-h-0 [&>aside]:w-full lg:[&>aside]:min-h-screen">
        <Sidebar />
    </div>
  <!-- Erstellt den Hauptbereich neben der Sidebar. -->
   <main class="relative min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

        <div class="mx-auto max-w-4xl">

        <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">
        	{m.profile_title()}
        </h1>

        <p class="mt-2 text-gray-600">
           {m.profile_subtitle()}
        </p>


    <!-- Erstellt eine weiße Karte mit abgerundeten Ecken und Schatten. -->
    <div class="mt-6 rounded-2xl bg-white p-4 shadow-lg sm:mt-8 sm:p-6 lg:p-8">
    
        <!-- Ordnet das Profilbild und die Benutzerdaten responsiv an. -->
        <div class="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <!-- Erstellt den Bereich für das Profilbild. --> 
        <div class="mx-auto w-full max-w-48 text-center lg:mx-0 lg:w-48 lg:shrink-0 lg:pr-8">
           
       <!-- Zeigt das Profilbild oder den Anfangsbuchstaben des Benutzernamens an. -->
           <div class="mx-auto flex h-24 w-24 items-center justify-center
             overflow-hidden rounded-full bg-red-100 text-3xl font-medium text-red-800">
          {#if profileImage}
            <!-- Zeigt das aktuelle Profilbild. -->
            <img
                src={profileImage}
                alt={m.profile_photo_alt()}
                class="h-full w-full object-cover"
            />
            {:else}
                <!-- Zeigt den Anfangsbuchstaben ohne Profilbild. -->
                {data.user.username?.charAt(0).toUpperCase()}
            {/if}
        </div>

<!-- Sendet das ausgewählte Foto an den Server. -->
<form method="POST" action="?/uploadPhoto" enctype="multipart/form-data">
           <!--
            type="file": Erlaubt die Auswahl einer Datei.
            accept: Erlaubt nur JPG- und PNG-Bilder.
            bind:this: Speichert das Input-Element in photoInput.
            class="hidden": Versteckt das Input-Feld.
            -->
            <input
                type="file"
                name="photo"
                accept="image/jpeg,image/png"
                bind:this={photoInput}
                onchange={handlePhotoChange}
                class="hidden"
            />

    <!-- Öffnet die Dateiauswahl und lädt das Foto automatisch hoch. -->
    <button
        type="button"
        onclick={selectPhoto}
        class="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-red-700 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
    >
        <Pencil size={16} />
       	{m.profile_change_photo()}
    </button>

    </form>

            <p class="mt-2 text-xs text-gray-500">
           	{m.profile_photo_format()}
            </p>

        <!-- Zeigt Fehler bei der Auswahl oder beim Hochladen des Fotos. -->
        {#if photoError || form?.photoError}
            <p role="alert" class="mt-2 text-xs text-red-700">
                {photoError || form.photoError}
            </p>
        {:else if form?.photoUrl}
            <!-- Zeigt eine Meldung nach erfolgreichem Hochladen. -->
            <p role="status" class="mt-2 text-xs text-green-700">
                {m.profile_photo_success()}
            </p>
        {/if}

        </div>

    <!-- Erstellt den Bereich für die persönlichen Informationen. -->
    <div class="min-w-0 flex-1">

        <h2 class="text-xl font-semibold text-gray-900">
      {m.profile_information()}
        </h2>

        <p class="mt-1 text-sm text-gray-500">
       	{m.profile_information_description()}
        </p>


        <!-- Zeigt eine Meldung nach erfolgreichem Speichern. -->
        {#if form?.success}
            <p role="status" class="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
               	{m.profile_success()}
            </p>
        {/if}

        <!-- Zeigt eine Fehlermeldung beim Speichern. -->
        {#if form?.error}
            <p role="alert" class="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                {form.error}
            </p>
        {/if}    
    <!--
    Erstellt das Formular zum Bearbeiten der Profildaten.
    POST sendet die Daten an den Server.
    ?/update ruft die update-Aktion in +page.server.js auf.
    -->
    <form method="POST" action="?/update">
        <div class="mt-6">
    <label for="username" class="block text-sm font-medium text-gray-700">
       {m.profile_username()}
    </label>

    <!--
    value zeigt den aktuellen Benutzernamen an.
    name="username" bestimmt den Namen in den Formulardaten.
    focus ändert die Rahmenfarbe und den Schatten, wenn das Feld aktiv ist.
    -->
    <input
        id="username"
        name="username"
        type="text"
        required
        minlength="3"
        value={form?.values?.username ?? data.user.username}
        class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
    />
</div>


    <div class="mt-4">
     <label for="email" class="block text-sm font-medium text-gray-700">
       	{m.profile_email()}
     </label>

     <input
        id="email"
        name="email"
        type="email"
        required
        value={form?.values?.email ?? data.user.email}
        class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
     />
    </div>



<div class="mt-4">
    <label for="phone_number" class="block text-sm font-medium text-gray-700">
   	{m.profile_phone()}
    </label>

    <!--
    type="tel" ist für Telefonnummern vorgesehen.
    value zeigt die gespeicherte Telefonnummer an.
    ?? '' verwendet einen leeren Text, wenn keine Telefonnummer vorhanden ist.
    -->
    <input
        id="phone_number"
        name="phone_number"
        type="tel"
        maxlength="25"
       value={form?.values?.phoneNumber ?? data.user.phone_number ?? ''}
        class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
    />
</div>

<button
    type="submit"
    class="mt-6 w-full rounded-lg bg-red-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 sm:w-auto"
>
    {m.profile_save()}
</button>

</form>

</div>
</div>

</div>
</div>

</main>
</div>