<script>
    // Imports the lifecycle function and Leaflet styles.
    import { onMount } from 'svelte';
    import 'leaflet/dist/leaflet.css';

    // Receives the selected coordinates from the parent component.
    let {
        latitude = $bindable(null),
        longitude = $bindable(null)
    } = $props();

    // Stores the map container.
    let mapContainer;

    onMount(() => {
        let map;
        let marker;
        let destroyed = false;

        // Initializes the map in the browser.
        async function initializeMap() {
            const L = (await import('leaflet')).default;

            if (destroyed) return;

            // Centers the map on Albania.
            map = L.map(mapContainer).setView([41.1533, 20.1683], 7);

            // Adds the OpenStreetMap tiles.
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors',
                maxZoom: 19
            }).addTo(map);

            // Zeigt den bereits gespeicherten Abholstandort an.
            if (latitude != null && longitude != null) {
                map.setView([latitude, longitude], 14);

                marker = L.circleMarker([latitude, longitude], {
                    radius: 9,
                    color: '#b91c1c',
                    fillColor: '#b91c1c',
                    fillOpacity: 1
                }).addTo(map);
            }

            // Allows the owner to select a pickup location.
            map.on('click', (event) => {
                // Stores the selected coordinates.
                latitude = Number(event.latlng.lat.toFixed(6));
                longitude = Number(event.latlng.lng.toFixed(6));

                // Removes the previous marker.
                if (marker) {
                    marker.remove();
                }

                // Displays the selected pickup location.
                marker = L.circleMarker([latitude, longitude], {
                    radius: 9,
                    color: '#b91c1c',
                    fillColor: '#b91c1c',
                    fillOpacity: 1
                }).addTo(map);
            });
        }

        initializeMap();

        // Removes the map when the component is destroyed.
        return () => {
            destroyed = true;
            map?.remove();
        };
    });
</script>

<!-- Displays the interactive location picker. -->
<div
    bind:this={mapContainer}
    class="h-87.5 w-full rounded-xl border border-gray-300"
></div>