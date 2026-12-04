import { PlanetDiveWorld } from '../planet-dive.js?v=42';

export class KukulkanPyramidWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-45-kukulkan-pyramid', 'kukulkan-pyramid-data.json');
    }
}
