import { PlanetDiveWorld } from '../planet-dive.js?v=33';

export class MictlanWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-33-mictlan', 'mictlan-data.json');
    }
}
