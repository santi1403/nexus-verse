uniform float uTime;
uniform float uAudioTreble;
varying vec2 vUv;
varying float vElevation;

void main() {
    vec2 st = vUv;
    
    // Color dinámico basado en agudos y elevación de malla
    vec3 colorA = vec3(0.0, 0.95, 1.0); // Cian
    vec3 colorB = vec3(1.0, 0.0, 0.35); // Magenta
    
    float mixFactor = sin(st.x * 10.0 + uTime * 2.0) * 0.5 + 0.5;
    mixFactor += vElevation * 2.0 + (uAudioTreble * 0.2);

    vec3 finalColor = mix(colorA, colorB, clamp(mixFactor, 0.0, 1.0));
    
    // Líneas de rejilla cibernética lumínica
    float grid = step(0.92, fract(st.x * 20.0)) + step(0.92, fract(st.y * 20.0));
    finalColor += vec3(grid * 0.4 * uAudioTreble);

    gl_FragColor = vec4(finalColor, 0.9);
}
