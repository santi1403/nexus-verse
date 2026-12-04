import { PlanetDiveWorld } from '../planet-dive.js?v=34';

export class ValhallaWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-40-valhalla', 'valhalla-data.json');
    }
}
