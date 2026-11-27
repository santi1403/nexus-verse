uniform float uTime;
uniform float uAudioBass;
varying vec2 vUv;
varying float vElevation;

void main() {
    vUv = uv;

    vec3 newPosition = position;
    
    // Deformación de vértices impulsada por las bajas frecuencias (Bass)
    float wave = sin(newPosition.x * 2.0 + uTime * 3.0) * cos(newPosition.z * 2.0 + uTime * 2.0);
    float elevation = wave * (uAudioBass * 0.03);
    newPosition.y += elevation;
    vElevation = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}