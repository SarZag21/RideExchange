// Stores the latitude and longitude of Albanian cities.
export const cityCoordinates = {
    tirana: [41.3275, 19.8187],
    shkoder: [42.0683, 19.5126],
    durres: [41.3231, 19.4414],
    vlore: [40.4661, 19.4914],
    elbasan: [41.1125, 20.0822],
    fier: [40.7239, 19.5561],
    berat: [40.7058, 19.9522],
    korce: [40.6186, 20.7808],
    sarande: [39.8756, 20.0053],
    gjirokaster: [40.0758, 20.1389],
    lezhe: [41.7836, 19.6436],
    kukes: [42.0769, 20.4219],
    kavaje: [41.1856, 19.5569],
    pogradec: [40.9025, 20.6525],
    kruje: [41.5092, 19.7928],
    lushnje: [40.9419, 19.7050]
};

// Returns the coordinates of a city.
export function getCityCoordinates(location) {
    // Normalizes the city name to avoid spelling differences.
    const city = location
        ?.trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    // Returns the coordinates or null if the city is unknown.
    return cityCoordinates[city] || null;
}