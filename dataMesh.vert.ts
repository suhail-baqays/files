const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;      // normalized cursor position, -1..1
  uniform float uPointerStrength;

  attribute float aRandom;    // per-point random seed, drives independent drift

  varying float vDist;
  varying float vRandom;

  void main() {
    vec3 pos = position;

    // Ambient drift: each point bobs on its own phase so the mesh feels
    // organic rather than a uniform sine wave.
    float driftX = sin(uTime * 0.35 + aRandom * 6.2831) * 0.06;
    float driftY = cos(uTime * 0.4 + aRandom * 6.2831) * 0.06;
    pos.x += driftX;
    pos.y += driftY;

    // Cursor influence: points near the projected pointer position push
    // outward along their own normal-ish direction (from origin), giving a
    // "data repelling from the scan point" feel without per-vertex CPU work.
    vec2 toPoint = pos.xy - uPointer * 2.0;
    float dist = length(toPoint);
    float influence = smoothstep(0.9, 0.0, dist) * uPointerStrength;
    pos.xy += normalize(toPoint + 0.0001) * influence * 0.25;
    pos.z += influence * 0.15;

    vDist = dist;
    vRandom = aRandom;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (2.0 + influence * 6.0) * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export default vertexShader;
