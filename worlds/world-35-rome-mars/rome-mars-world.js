import { PlanetDiveWorld } from '../planet-dive.js?v=37';

export class RomeMarsWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-35-rome-mars', 'rome-mars-data.json');
    }
}
