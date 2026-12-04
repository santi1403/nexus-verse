import { PlanetDiveWorld } from '../planet-dive.js?v=40';

export class EgyptRaWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-31-egypt-ra', 'egypt-ra-data.json');
    }
}
