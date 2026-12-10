"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uPR;
  varying float vH;
  varying float vD;

  void main() {
    vec3 p = position;
    float t = uTime * 0.32;
    float h = sin(p.x * 0.55 + t) * 0.34
            + sin(p.z * 0.85 - t * 1.25) * 0.22
            + sin((p.x + p.z) * 0.32 + t * 0.7) * 0.42
            + sin(p.x * 1.7 - p.z * 1.1 + t * 1.6) * 0.06;
    float md = length(p.xz - vec2(uMouse.x * 6.0, -uMouse.y * 3.0 - 1.0));
    h += exp(-md * 0.45) * 0.35 * sin(md * 2.2 - uTime * 2.4);
    p.y = h - uScroll * 0.9;
    vH = h;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vD = -mv.z;
    gl_PointSize = (1.6 + max(h, 0.0) * 1.8) * uPR * (7.0 / vD);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  uniform float uFade;
  varying float vH;
  varying float vD;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    vec3 deep = vec3(0.30, 0.08, 0.0);
    vec3 mid  = vec3(1.0, 0.33, 0.0);
    vec3 hi   = vec3(1.0, 0.80, 0.64);
    float k = clamp(vH * 0.8 + 0.5, 0.0, 1.0);
    vec3 col = mix(deep, mid, smoothstep(0.1, 0.65, k));
    col = mix(col, hi, smoothstep(0.78, 1.0, k));
    float fog = smoothstep(18.0, 4.0, vD);
    gl_FragColor = vec4(col, a * fog * uFade);
  }
`;

export default function Field() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    const pr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 2.1, 6.4);
    camera.lookAt(0, -0.4, -2);

    const cols = 240, rows = 130;
    const pos = new Float32Array(cols * rows * 3);
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        pos[i++] = (c / (cols - 1) - 0.5) * 24;
        pos[i++] = 0;
        pos[i++] = (r / (rows - 1)) * -16 + 4;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uFade: { value: 1 },
      uPR: { value: pr },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const mouse = new THREE.Vector2();
    const onMove = (e: PointerEvent) => {
      mouse.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    let scroll = 0;
    const loop = () => {
      const target = window.scrollY / window.innerHeight;
      scroll += (target - scroll) * 0.06;
      uniforms.uTime.value = clock.getElapsedTime() * (reduce ? 0.15 : 1);
      uniforms.uScroll.value = Math.min(scroll, 1.2);
      uniforms.uFade.value = 1 - Math.min(scroll, 1) * 0.72;
      uniforms.uMouse.value.lerp(mouse, 0.05);
      camera.position.x = Math.sin(scroll * 0.9) * 1.6 + uniforms.uMouse.value.x * 0.6;
      camera.position.y = 2.1 + scroll * 0.35 - uniforms.uMouse.value.y * 0.3;
      camera.lookAt(0, -0.4, -2);
      points.rotation.y = scroll * 0.12;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <>
      <div className="field" ref={ref} aria-hidden />
      <div className="vignette" aria-hidden />
    </>
  );
}
