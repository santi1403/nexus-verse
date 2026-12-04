// Viaje al interior de : orquestador del sistema planetario
import { PlanetDiveWorld } from '../planet-dive.js?v=33';

export class EarthWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-24-earth', 'earth-data.json');
    }
}