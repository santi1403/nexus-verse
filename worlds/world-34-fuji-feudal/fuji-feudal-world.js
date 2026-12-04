import { PlanetDiveWorld } from '../planet-dive.js?v=33';

export class FujiFeudalWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-34-fuji-feudal', 'fuji-feudal-data.json');
    }
}
