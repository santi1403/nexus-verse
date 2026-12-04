import { PlanetDiveWorld } from '../planet-dive.js?v=42';

export class IndraVimanaWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-38-indra-vimana', 'indra-vimana-data.json');
    }
}
