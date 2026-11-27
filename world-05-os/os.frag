uniform float uTime;
uniform int uAppType;
varying vec2 vUv;

void main() {
    vec2 st = vUv;
    vec3 color = vec3(0.01, 0.03, 0.08); // Fondo translúcido oscuro

    // Borde brillante de ventana holográfica
    float border = smoothstep(0.0, 0.02, st.x) * smoothstep(1.0, 0.98, st.x) *
                   smoothstep(0.0, 0.02, st.y) * smoothstep(1.0, 0.98, st.y);

    if (uAppType == 0) {
        // Simulación de Terminal (Líneas de comandos)
        float line = step(0.85, fract(st.y * 15.0 - uTime * 2.0));
        color += vec3(0.0, 0.95, 1.0) * line * 0.6;
    } else if (uAppType == 1) {
        // Simulación de Monitor de Gráficas de Rendimiento
        float wave = sin(st.x * 20.0 + uTime * 4.0) * 0.2 + 0.5;
        float graph = step(abs(st.y - wave), 0.03) ? 1.0 : 0.0;
        color += vec3(0.0, 1.0, 0.4) * graph;
    } else {
        // Simulación de Editor de Código Fuente
        float codeLines = step(0.7, fract(st.x * 10.0)) * step(0.8, fract(st.y * 20.0));
        color += vec3(1.0, 0.0, 0.4) * codeLines * 0.8;
    }

    // Tinte cian holográfico general
    color += vec3(0.0, 0.6, 1.0) * (1.0 - border) * 0.8;

    gl_FragColor = vec4(color, 0.85);
}