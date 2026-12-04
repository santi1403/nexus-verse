import { PlanetDiveWorld } from '../planet-dive.js?v=42';

export class PompeiiVesuviusWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-44-pompeii-vesuvius', 'pompeii-vesuvius-data.json');
    }
}
