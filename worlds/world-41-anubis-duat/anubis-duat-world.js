import { PlanetDiveWorld } from '../planet-dive.js?v=38';

export class AnubisDuatWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-41-anubis-duat', 'anubis-duat-data.json');
    }
}
