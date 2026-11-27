uniform float uTime;
varying vec2 vUv;
varying vec3 vPosition;

void main() {
    vUv = uv;
    vPosition = position;
    
    // Sutil efecto de flotación ondulatoria en el marco del cuadro
    vec3 newPosition = position;
    newPosition.z += sin(uTime * 1.5 + position.x * 2.0) * 0.03;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}