uniform float uTime;
uniform int uPatternType;
varying vec2 vUv;

#define PI 3.14159265359

// Patrones generativos matemáticos para los cuadros del museo
void main() {
    vec2 st = vUv * 2.0 - 1.0;
    vec3 color = vec3(0.0);

    if (uPatternType == 0) {
        // Patrón Nebulosa / Plasma
        float d = length(st);
        vec2 q = vec2(sin(uTime * 0.2 + st.x), cos(uTime * 0.3 + st.y));
        float f = length(q);
        color = vec3(0.0, 0.6, 1.0) * (1.0 - f) + vec3(1.0, 0.0, 0.4) * d;
        color += sin(st.x * 10.0 + uTime) * 0.15;
    } 
    else if (uPatternType == 1) {
        // Patrón Hipercubo / Túnel cibernético
        st *= 3.0;
        vec2 grid = fract(st) - 0.5;
        float dist = length(grid);
        float circ = smoothstep(0.4, 0.45, dist);
        color = vec3(0.0, 0.95, 1.0) * (1.0 - circ) + vec3(0.9, 0.1, 0.8) * abs(sin(uTime));
    } 
    else {
        // Patrón Olas / Interferencias geométricas
        float wave = sin(st.x * 8.0 + uTime * 2.0) * cos(st.y * 8.0 - uTime);
        color = vec3(0.1, 1.0, 0.4) * abs(wave) + vec3(0.0, 0.2, 0.5);
    }

    gl_FragColor = vec4(color, 1.0);
}
