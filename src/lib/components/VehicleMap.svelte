<script>
    // Imports the Svelte onMount lifecycle function.
    import { onMount } from 'svelte';
    // Imports the Leaflet library for interactive maps.
    import 'leaflet/dist/leaflet.css';
    // Imports the styles for marker clustering.
    import 'leaflet.markercluster/dist/MarkerCluster.css';
    import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

    // Imports the function for finding city coordinates.
    import { getCityCoordinates } from '$lib/cityCoordinates.js';

    // Receives the filtered vehicles from the browse page.
    let { cars = [] } = $props();

    // Stores the HTML element containing the map.
    let mapContainer;

    // Stores the Leaflet map instance.
    let map;

    // Stores the Leaflet library.
    let leaflet;

    // Stores the layer containing all vehicle markers.
    let markerLayer = $state.raw(null);

    // Initializes the map after the component is mounted.
    onMount(() => {
        let destroyed = false;

        async function initializeMap() {

            // Imports the original Leaflet object.
            const L = (await import('leaflet')).default;

            // Imports the marker clustering extension.
            await import('leaflet.markercluster');

            if (destroyed) return;

            // Stores Leaflet for updating the markers later.
            leaflet = L;

            // Creates a map centered on Albania.
            map = L.map(mapContainer).setView([41.1533, 20.1683], 7);

            // Adds the map background with improved resolution.
            L.tileLayer(
                'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                {
                    attribution: '&copy; OpenStreetMap contributors',
                    maxZoom: 19,
                    detectRetina: true
                }
            ).addTo(map);

            // Groups nearby vehicle markers into clusters.
            markerLayer = L.markerClusterGroup().addTo(map);
        }

        // Starts the map initialization.
        initializeMap();

        // Removes the map when the component is destroyed.
        return () => {
            destroyed = true;
            map?.remove();
        };
    });

    // Updates the markers whenever the filtered vehicles change.
    $effect(() => {

        // Waits until the marker layer is initialized.
        if (!markerLayer) return;

        // Removes all previous vehicle markers.
        markerLayer.clearLayers();

        // Stores the coordinates of the matching vehicles.
        const bounds = [];

        // Creates a marker for each matching vehicle.
        for (const car of cars) {

           // Uses the saved pickup coordinates when available.
        const coordinates =
            car.latitude != null && car.longitude != null
                ? [Number(car.latitude), Number(car.longitude)]
                : getCityCoordinates(car.location);

            // Skips vehicles with unknown locations.
            if (!coordinates) continue;

            // Adds the vehicle location to the map boundaries.
            bounds.push(coordinates);

            // Creates a marker displaying the daily rental price.
            const priceIcon = leaflet.divIcon({
                className: 'vehicle-price-marker',
                html: `€${Number(car.price_per_day).toFixed(2)}`,
                iconSize: [80, 32],
                iconAnchor: [40, 16]
            });

    // Adds the marker to the vehicle marker layer.
        leaflet.marker(coordinates, {
        icon: priceIcon
        })
        .addTo(markerLayer)
        .on('click', () => {
            // Removes the highlight from the previously selected vehicle.
            document.querySelectorAll('.selected-vehicle').forEach((card) => {
                card.classList.remove(
                    'selected-vehicle',
                    'ring-2',
                    'ring-red-700',
                    'ring-inset'
                );
            });

        // Finds the corresponding vehicle card.
            const card = document.getElementById(`vehicle-${car.id}`);

            if (!card) return;

            // Scrolls smoothly to the vehicle card.
            card.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest'
            });

            // Highlights the selected vehicle with an inner red border.
            card.classList.add(
                'selected-vehicle',
                'ring-2',
                'ring-red-700',
                'ring-inset'
            );
        });
    }

        // Adjusts the map to display all matching vehicles.
        if (bounds.length > 0) {
            map.fitBounds(bounds, {
                padding: [50, 50],
                maxZoom: 12
            });
        } 
            });
</script>

<!-- Container for the interactive vehicle map. -->
<div
    bind:this={mapContainer}
    class="h-[480px] w-full lg:h-[600px]"
></div>

<style>
    /* Styles the vehicle price marker. */
    :global(.vehicle-price-marker) {
        background: #b91c1c;
        color: white;
        border: 2px solid white;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
    }
</style>