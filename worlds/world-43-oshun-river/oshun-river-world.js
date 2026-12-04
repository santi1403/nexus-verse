import { PlanetDiveWorld } from '../planet-dive.js?v=33';

export class OshunRiverWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-43-oshun-river', 'oshun-river-data.json');
    }
}
