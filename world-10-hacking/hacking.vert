uniform float uTime;
varying vec3 vPosition;
varying vec2 vUv;

void main() {
    vUv = uv;
    vPosition = position;
    
    vec3 newPos = position;
    newPos += sin(uTime * 3.0 + position * 2.0) * 0.05;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
}