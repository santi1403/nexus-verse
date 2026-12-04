// Viaje al interior de : orquestador del sistema planetario
import { PlanetDiveWorld } from '../planet-dive.js?v=38';

export class VenusWorld extends PlanetDiveWorld {
    constructor(scene, camera, renderer) {
        super(scene, camera, renderer, 'world-23-venus', 'venus-data.json');
    }
}