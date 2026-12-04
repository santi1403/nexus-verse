import { PlanetDiveWorld } from '../planet-dive.js?v=40';

export class MachuPicchuWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-42-machu-picchu', 'machu-picchu-data.json');
    }
}
