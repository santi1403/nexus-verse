import { PlanetDiveWorld } from '../planet-dive.js?v=37';

export class AsgardThorWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-32-asgard-thor', 'asgard-thor-data.json');
    }
}
