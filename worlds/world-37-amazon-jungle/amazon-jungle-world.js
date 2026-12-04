import { PlanetDiveWorld } from '../planet-dive.js?v=40';

export class AmazonJungleWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-37-amazon-jungle', 'amazon-jungle-data.json');
    }
}
