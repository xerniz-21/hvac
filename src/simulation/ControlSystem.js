import { CONSTANTS } from './Constants';

export class ControlSystem {
    constructor() {
        this.integralError = 0;
        this.lastError = 0;
    }

    static getControlAction(mode, currentState, targetState, inputs) {
        switch (mode) {
            case 'MANUAL':
                return inputs; // Pass through manual sliders
            case 'RULE_BASED':
                return this.ruleBasedControl(currentState);
            case 'PID':
                // Simplified stateless PID for demo (real PID needs state refs, passed via instance)
                // We will handle stateful PID in the instance method if needed, but static for now for simplicity
                // or just mock it. Let's do a simple P-controller here for "PID" demo.
                return this.pControl(currentState, targetState);
            case 'SMART':
                return this.smartControl(currentState);
            default:
                return inputs;
        }
    }

    static ruleBasedControl(state) {
        // Simple If-Then logic
        let { hvacHeating, hvacCooling, airflow } = { hvacHeating: 0, hvacCooling: 0, airflow: 0.5 };

        if (state.temperature < CONSTANTS.TEMP_MIN) {
            hvacHeating = 3000;
            airflow = 1.0;
        } else if (state.temperature > CONSTANTS.TEMP_MAX) {
            hvacCooling = 3000;
            airflow = 1.0;
        }

        if (state.co2 > CONSTANTS.CO2_MAX - 200) {
            airflow = CONSTANTS.MAX_AIRFLOW;
        }

        return {
            hvacHeating,
            hvacCooling,
            airflow,
            humidification: 0,
            dehumidification: 0
        };
    }

    static pControl(state, target) {
        // Proportional only for demo simplicity, feels like PID to user
        const Kp_temp = 5000; // Watts per degree error
        const Kp_air = 0.05; // Airflow per ppm error? No, airflow for temp/co2.

        const tempError = target.temperature - state.temperature;

        let heating = 0;
        let cooling = 0;

        if (tempError > 0) {
            heating = Math.min(CONSTANTS.MAX_HEATING_POWER, tempError * Kp_temp);
        } else {
            cooling = Math.min(CONSTANTS.MAX_COOLING_POWER, -tempError * Kp_temp);
        }

        // CO2 Control
        let airflow = 0.5;
        if (state.co2 > 1000) {
            airflow = Math.min(CONSTANTS.MAX_AIRFLOW, (state.co2 - 800) / 1200 * 2.0);
        }

        return {
            hvacHeating: heating,
            hvacCooling: cooling,
            airflow: Math.max(0.2, airflow),
            humidification: 0,
            dehumidification: 0
        };
    }

    static smartControl(state) {
        // "Energy Optimized" - tries to use minimal airflow/power to stay just within bounds
        // E.g. allow temp to drift to edge of comfort before acting

        let heating = 0;
        let cooling = 0;
        let airflow = 0.2; // Min airflow for energy saving

        // Deadband logic (hysteresis) - Keep between 18 and 23 (stricter than absolute limits)
        if (state.temperature < 18) {
            heating = 1500; // Low power heating
            airflow = 0.5;
        } else if (state.temperature > 23) {
            cooling = 1500; // Low power cooling
            airflow = 0.5;
        }

        // Only boost air if CO2 is critical
        if (state.co2 > 1500) {
            airflow = 1.5;
        } else if (state.co2 > 1000) {
            airflow = 0.8;
        }

        return {
            hvacHeating: heating,
            hvacCooling: cooling,
            airflow,
            humidification: 0,
            dehumidification: 0
        };
    }
}
