uniform float uTime;
uniform float uRefraction;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;

void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    // Fresnel y refracción aproximada: el índice desplaza las vetas internas.
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.0);
    float shift = uRefraction * 5.0;
    float internal = sin(vPosition.y * shift + uTime * 1.8 + sin(vPosition.x * 3.0)) * 0.5 + 0.5;
    float bands = sin(vUv.y * 26.0 - uTime * 2.0 + fresnel * 4.0) * 0.5 + 0.5;
    vec3 color = mix(uColorA, uColorB, internal * 0.7 + bands * 0.3);
    color = mix(color, uColorC, fresnel * 0.85);

    // Destello especular en las caras mejor orientadas.
    vec3 lightDir = normalize(vec3(0.4, 0.8, 0.6));
    float sparkle = pow(max(dot(normal, lightDir), 0.0), 18.0);
    color += vec3(1.0) * sparkle * 0.6;

    gl_FragColor = vec4(color, 0.55 + fresnel * 0.4);
}
