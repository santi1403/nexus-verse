import { PlanetDiveWorld } from '../planet-dive.js?v=42';

export class RagnarokWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-49-ragnarok', 'ragnarok-data.json');
    }
}
