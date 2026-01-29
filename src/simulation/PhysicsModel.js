import { CONSTANTS } from './Constants';

export class PhysicsModel {
    static calculateGeneric(current, changeRate, dt) {
        return current + changeRate * dt;
    }

    static getAirMass() {
        return CONSTANTS.AIR_DENSITY * CONSTANTS.ROOM_VOLUME;
    }

    /**
     * Calculates next temperature step
     * @param {number} currentTemp current room temp (C)
     * @param {object} inputs
     *   - hvacHeating (W)
     *   - hvacCooling (W)
     *   - airflow (m^3/s)
     *   - occupantCount (number)
     *   - outdoorTemp (C)
     * @param {number} dt time step in seconds
     */
    static nextTemperature(currentTemp, inputs, dt) {
        const { hvacHeating, hvacCooling, airflow, occupantCount, outdoorTemp } = inputs;
        const airMass = this.getAirMass();
        const Cp = CONSTANTS.SPECIFIC_HEAT_AIR;

        // Heat Sources (Watts)
        const occupantHeat = occupantCount * CONSTANTS.HEAT_PER_PERSON;
        const hvacNetPower = hvacHeating - hvacCooling;

        // Transmission Loss/Gain (through walls)
        // Q = U * A * deltaT
        const transmissionLoss = CONSTANTS.THERMAL_TRANSMITTANCE_WALLS * CONSTANTS.WALL_AREA_EXPOSED * (currentTemp - outdoorTemp);

        // Ventilation Loss/Gain (mixing with outdoor air)
        // Q_vent = m_dot * Cp * deltaT
        // m_dot = airflow * density
        const massFlowRate = airflow * CONSTANTS.AIR_DENSITY;
        const ventilationLoss = massFlowRate * Cp * (currentTemp - outdoorTemp);

        const totalPowerIn = hvacNetPower + occupantHeat - transmissionLoss - ventilationLoss;

        // dT = Q / (m * Cp) * dt
        const degChange = (totalPowerIn / (airMass * Cp)) * dt;

        return currentTemp + degChange;
    }

    /**
     * Humidity (Relative Humidity approximation)
     * Real psychrometrics are complex, simplifying to generic mass balance of "moisture units"
     * mapped to RH %.
     */
    static nextHumidity(currentHumidity, inputs, dt) {
        const { occupantCount, humidification, dehumidification, airflow, outdoorHumidity } = inputs;
        // Simplified model: Treat humidity as a concentration that mixes

        // Source: People add moisture
        const peopleSource = occupantCount * 0.05; // % RH per sec (Arbitrary visual scaling)

        // Source: AC (dehumidifies when cooling strongly? Ignoring for now, using explicit inputs)
        const hvacSource = (humidification * 0.5) - (dehumidification * 0.5); // Arbitrary scaling

        // Mixing with outdoor air
        const volume = CONSTANTS.ROOM_VOLUME;
        const mixingRate = airflow / volume; // air changes per second
        const ventilationChange = (outdoorHumidity - currentHumidity) * mixingRate;

        const totalChange = (peopleSource + hvacSource + ventilationChange) * dt;

        return Math.max(0, Math.min(100, currentHumidity + totalChange));
    }

    /**
     * CO2 Concentration (ppm)
     */
    static nextCO2(currentCO2, inputs, dt) {
        const { occupantCount, airflow, outdoorCO2 } = inputs;

        // Generation
        const generation = occupantCount * CONSTANTS.CO2_RATE_PER_PERSON;

        // Removing via ventilation
        const volume = CONSTANTS.ROOM_VOLUME;
        const mixingRate = airflow / volume;
        const ventilationChange = (outdoorCO2 - currentCO2) * mixingRate;

        const change = (generation + ventilationChange) * dt;
        return Math.max(150, currentCO2 + change); // Floor at reasonable level
    }
}
