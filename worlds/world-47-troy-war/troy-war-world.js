import { PlanetDiveWorld } from '../planet-dive.js?v=33';

export class TroyWarWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-47-troy-war', 'troy-war-data.json');
    }
}
