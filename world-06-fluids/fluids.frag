uniform float uTime;
varying vec3 vVelocity;

void main() {
    // Crear una forma circular difuminada para cada punto/partícula
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) discard;

    // Color líquido brillante cian-verdoso con toque neón
    vec3 fluidColor = vec3(0.0, 0.85, 1.0) + vec3(0.0, 0.4, 0.6) * sin(uTime);
    
    // Desvanecimiento suave en los bordes de la gota
    float alpha = smoothstep(0.5, 0.1, dist) * 0.8;

    gl_FragColor = vec4(fluidColor, alpha);
}