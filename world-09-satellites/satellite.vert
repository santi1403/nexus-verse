uniform float uTime;
attribute vec3 aTarget;
varying vec3 vPosition;
varying vec2 vUv;

void main() {
    vUv = uv;
    vPosition = position;
    
    vec3 newPos = position;
    // Oscilación orbital sutil
    newPos.y += sin(uTime + position.x) * 0.1;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
}