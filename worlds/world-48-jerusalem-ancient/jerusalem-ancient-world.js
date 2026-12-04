import { PlanetDiveWorld } from '../planet-dive.js?v=40';

export class JerusalemAncientWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-48-jerusalem-ancient', 'jerusalem-ancient-data.json');
    }
}
