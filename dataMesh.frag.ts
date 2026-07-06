const fragmentShader = /* glsl */ `
  precision mediump float;

  uniform vec3 uColorSignal;   // --signal
  uniform vec3 uColorVerdict;  // --verdict
  uniform vec3 uColorBase;     // dim resting color

  varying float vDist;
  varying float vRandom;

  void main() {
    // Soft circular point sprite instead of a hard square.
    vec2 uv = gl_PointCoord - 0.5;
    float circle = smoothstep(0.5, 0.15, length(uv));
    if (circle <= 0.0) discard;

    // Points near the cursor shift from base -> signal -> verdict, giving
    // the impression of data being "read" as the scan passes over it.
    float proximity = smoothstep(0.9, 0.0, vDist);
    vec3 color = mix(uColorBase, uColorSignal, proximity);
    color = mix(color, uColorVerdict, proximity * proximity * 0.6);

    float twinkle = 0.75 + 0.25 * sin(vRandom * 40.0);
    gl_FragColor = vec4(color * twinkle, circle * (0.35 + proximity * 0.65));
  }
`;

export default fragmentShader;
