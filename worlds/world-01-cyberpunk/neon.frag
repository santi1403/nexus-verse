uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec2 vUv;
varying vec3 vWorldPosition;
varying vec3 vNormal;

float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
    // Cuadrícula procedural de ventanas del rascacielos
    vec2 grid = fract(vec2(vUv.x * 12.0, vWorldPosition.y * 0.35));
    vec2 cellId = floor(vec2(vUv.x * 12.0, vWorldPosition.y * 0.35));
    
    float windowMask = step(0.25, grid.x) * step(grid.x, 0.75) * step(0.3, grid.y) * step(grid.y, 0.75);
    float lit = step(0.45, random(cellId));
    
    // Parpadeo sutil neón
    float flicker = 0.85 + 0.15 * sin(uTime * 3.0 + cellId.y);
    
    // Línea de escaneo vertical holográfica
    float scanline = smoothstep(0.95, 1.0, sin(vWorldPosition.y * 0.2 - uTime * 2.5));
    
    vec3 baseBuilding = vec3(0.02, 0.02, 0.06);
    vec3 windowColor = mix(uColorA, uColorB, random(cellId + 5.0)) * windowMask * lit * flicker;
    vec3 scanColor = uColorA * scanline * 0.6;
    
    // Iluminación de borde (Fresnel)
    float edge = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
    vec3 rimLight = uColorB * pow(edge, 3.0) * 0.4;

    gl_FragColor = vec4(baseBuilding + windowColor + scanColor + rimLight, 1.0);
}