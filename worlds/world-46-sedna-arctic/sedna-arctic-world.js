import { PlanetDiveWorld } from '../planet-dive.js?v=34';

export class SednaArcticWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-46-sedna-arctic', 'sedna-arctic-data.json');
    }
}
