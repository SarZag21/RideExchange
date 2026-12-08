<script>
    import { onMount } from 'svelte';
    import 'leaflet/dist/leaflet.css';

    // Receives the filtered vehicles from the browse page.
    let { cars = [] } = $props();

    // Stores the HTML element containing the map.
    let mapContainer;

    // Stores the Leaflet map instance.
    let map;

    // Initializes the map after the component is mounted.
    onMount(() => {
        let destroyed = false;

        async function initializeMap() {
            // Imports Leaflet only in the browser.
            const L = await import('leaflet');
            
            // Checks whether the vehicle data is received correctly.
            console.log('Map vehicles:', cars);

            if (destroyed) return;

            // Creates a map centered on Albania.
            map = L.map(mapContainer).setView([41.1533, 20.1683], 7);

          // Adds a clean, high-resolution map background.
       // Adds the map background with improved resolution.
        L.tileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
                attribution: '&copy; OpenStreetMap contributors',
                maxZoom: 19,
                detectRetina: true
            }
        ).addTo(map);

        // Creates a custom red price marker.
        const priceIcon = L.divIcon({
            className: 'vehicle-price-marker',
            html: '<span>€45</span>',
            iconSize: [60, 32],
            iconAnchor: [30, 16]
        });

        // Adds a test vehicle marker in Tirana.
        L.marker([41.3275, 19.8187], {
            icon: priceIcon
        })
            .addTo(map)
            .bindPopup('Test vehicle – Tirana');
        }

        initializeMap();

        // Removes the map when the component is destroyed.
        return () => {
            destroyed = true;
            map?.remove();
        };
    });
</script>

<!-- Container for the interactive vehicle map. -->
<div
    bind:this={mapContainer}
    class="h-[480px] w-full"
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