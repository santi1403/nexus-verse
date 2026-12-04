uniform float uTime;
varying vec2 vUv;
varying vec3 vPosition;

void main() {
    vec2 st = vUv;
    
    // Fondo de cielo degradado magenta-violeta
    vec3 skyColor = mix(vec3(0.1, 0.0, 0.25), vec3(0.8, 0.1, 0.4), st.y);
    
    // Cuadrícula de suelo brillante luminiscente
    vec3 gridColor = vec3(0.0, 0.95, 1.0);
    float gridX = step(0.9, fract(st.x * 20.0));
    float gridY = step(0.9, fract(st.y * 20.0));
    float grid = max(gridX, gridY);

    vec3 finalColor = mix(skyColor, gridColor, grid * (1.0 - st.y));

    gl_FragColor = vec4(finalColor, 1.0);
}