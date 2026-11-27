uniform float uTime;
varying vec2 vUv;

void main() {
    vUv = uv;
    vec3 newPosition = position;
    
    // Sutil efecto de fluctuación cuántica en los paneles de las ventanas
    newPosition.z += sin(uTime * 2.0 + position.x * 3.0) * 0.02;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}