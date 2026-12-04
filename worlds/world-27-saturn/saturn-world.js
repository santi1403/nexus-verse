// Viaje al interior de : orquestador del sistema planetario
import { PlanetDiveWorld } from '../planet-dive.js?v=40';

export class SaturnWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-27-saturn', 'saturn-data.json');
    }
}