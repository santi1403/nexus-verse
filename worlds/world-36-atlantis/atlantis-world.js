import { PlanetDiveWorld } from '../planet-dive.js?v=42';

export class AtlantisWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-36-atlantis', 'atlantis-data.json');
    }
}
