uniform float uTime;
varying vec2 vUv;
varying vec3 vPosition;

void main() {
    vUv = uv;
    vPosition = position;
    
    vec3 newPosition = position;
    
    // Deformación de onda clásica de terreno estilo retro 80s
    if (newPosition.y < 0.1) {
        newPosition.z += sin(newPosition.x * 0.5 + uTime * 3.0) * 1.5;
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}