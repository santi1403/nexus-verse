// Viaje al interior de : orquestador del sistema planetario
import { PlanetDiveWorld } from '../planet-dive.js?v=37';

export class NeptuneWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-29-neptune', 'neptune-data.json');
    }
}