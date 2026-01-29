export const CONSTANTS = {
    // Physics Constants
    AIR_DENSITY: 1.225, // kg/m^3
    SPECIFIC_HEAT_AIR: 1005, // J/(kg*K)
    ROOM_VOLUME: 150, // m^3 (Example: 10m x 5m x 3m)
    THERMAL_TRANSMITTANCE_WALLS: 0.5, // W/(m^2*K) (U-value)
    WALL_AREA_EXPOSED: 50, // m^2

    // Sources
    HEAT_PER_PERSON: 100, // Watts (approx)
    CO2_GENERATION_PER_PERSON: 0.005, // L/s (approx need to convert) => mg/s or similar
    // Better units for CO2: ppm change. 
    // 1 person ~ 15 L/h CO2 = ~4 ml/s. 
    // Let's use simplified rate: +ppm/sec in our volume per person.
    // Rate = (Generation Rate / Volume)
    CO2_RATE_PER_PERSON: 0.2, // ppm/sec (Simplified for visual scaling)
    MOISTURE_PER_PERSON: 0.01, // g/s (approx)

    // System Limits
    MAX_HEATING_POWER: 5000, // W
    MAX_COOLING_POWER: 5000, // W
    MAX_AIRFLOW: 2.0, // m^3/s

    // Thresholds / Defaults
    DEFAULT_TEMP: 20, // C
    DEFAULT_HUMIDITY: 50, // %
    DEFAULT_CO2: 420, // ppm
    OUTDOOR_TEMP: 10,
    OUTDOOR_HUMIDITY: 40,
    OUTDOOR_CO2: 400,

    // Comfort Bounds
    TEMP_MIN: 16,
    TEMP_MAX: 24.5,
    HUMIDITY_MIN: 20,
    HUMIDITY_MAX: 82,
    CO2_MAX: 2000,
};
