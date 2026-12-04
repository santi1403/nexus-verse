import { PlanetDiveWorld } from '../planet-dive.js?v=42';

export class OlympusZeusWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-30-olympus-zeus', 'olympus-zeus-data.json');
    }
}
