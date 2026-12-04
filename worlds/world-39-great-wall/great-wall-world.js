import { PlanetDiveWorld } from '../planet-dive.js?v=38';

export class GreatWallWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-39-great-wall', 'great-wall-data.json');
    }
}
