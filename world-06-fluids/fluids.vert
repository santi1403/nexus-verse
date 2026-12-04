uniform float uTime;
uniform float uMode;
attribute vec3 aVelocity;
varying vec3 vVelocity;
varying vec2 vUv;

void main() {
    vUv = uv;
    vVelocity = aVelocity;

    vec3 newPosition = position;
    
    // Movimiento ondulatorio fluido impulsado por el tiempo y velocidad de partícula
    newPosition.y += sin(uTime * 2.0 + position.x * 0.5) * 0.5;
    newPosition.x += cos(uTime * 1.5 + position.z * 0.5) * 0.5;

    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Tamaño de las partículas dinámico basado en la distancia a la cámara
    gl_PointSize = (20.0 / -mvPosition.z) * (1.0 + sin(uTime + position.x) * 0.3);
}