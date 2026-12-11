"use client";

import { useEffect, useRef } from "react";
import type { WebGLRenderer } from "three";

const vertexShader = `
  uniform float time;
  uniform float aspect;
  uniform float pixelRatio;
  varying float intensity;

  void main() {
    vec2 point = position.xy;
    float phase = point.x * 5.0 - point.y * 3.0 - time * 0.58;
    float swell = sin(phase + sin(point.y * 2.0 + time * 0.17));
    float ripple = sin(point.x * 10.0 + point.y * 6.0 - time * 0.35);
    vec2 projected = vec2(
      point.x + 0.12 * point.y + 0.024 * ripple / aspect,
      point.y + 0.10 * swell + 0.028 * ripple + 0.14 * point.x
    );
    float edge = 1.0 - smoothstep(0.65, 1.40, length(projected * vec2(0.75, 0.9)));
    intensity = (0.22 + 0.53 * pow(0.5 + 0.5 * swell, 3.0)) * edge;
    gl_Position = vec4(projected, 0.0, 1.0);
    gl_PointSize = pixelRatio * (1.65 + 1.85 * pow(0.5 + 0.5 * ripple, 4.0));
  }
`;

const fragmentShader = `
  uniform vec3 tint;
  uniform float opacityGain;
  varying float intensity;

  void main() {
    float radius = length(gl_PointCoord - vec2(0.5));
    float alpha = (1.0 - smoothstep(0.16, 0.5, radius)) * min(1.0, intensity * opacityGain);
    gl_FragColor = vec4(tint, alpha);
  }
`;

export default function FlowParticles() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    let active = true;
    let dispose: (() => void) | undefined;

    void import("three").then((three) => {
      if (!active || motion.matches) return;

      let renderer: WebGLRenderer;
      try {
        renderer = new three.WebGLRenderer({ alpha: true, powerPreference: "low-power" });
      } catch {
        return;
      }

      const rows = 42;
      const columns = window.innerWidth < 700 ? 42 : 80;
      const points = new Float32Array(rows * columns * 3);
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const index = (row * columns + column) * 3;
          points[index] = (column + 0.35 * (row % 2)) * 2.4 / (columns - 1) - 1.2;
          points[index + 1] = row * 2.4 / (rows - 1) - 1.2;
        }
      }

      const geometry = new three.BufferGeometry();
      geometry.setAttribute("position", new three.BufferAttribute(points, 3));
      const uniforms = {
        time: { value: 0 },
        aspect: { value: 1 },
        pixelRatio: { value: Math.min(window.devicePixelRatio, 1.5) },
        tint: { value: new three.Vector3() },
        opacityGain: { value: 1 },
      };
      const material = new three.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
      });
      const field = new three.Points(geometry, material);
      field.frustumCulled = false;
      const scene = new three.Scene();
      scene.add(field);
      const camera = new three.Camera();

      host.append(renderer.domElement);
      renderer.setPixelRatio(uniforms.pixelRatio.value);

      let contextLost = false;
      let sized = false;
      const draw = () => {
        if (contextLost || motion.matches || document.hidden || !sized) return;
        renderer.render(scene, camera);
        if (host.dataset.webgl !== "ready") host.dataset.webgl = "ready";
      };
      const root = document.documentElement;
      const updateTint = () => {
        if (root.classList.contains("dark")) {
          uniforms.tint.value.set(0.29, 0.97, 0.24);
          uniforms.opacityGain.value = 1;
        } else {
          uniforms.tint.value.set(0.04, 0.46, 0.12);
          uniforms.opacityGain.value = 1.5;
        }
        draw();
      };
      const palette = new MutationObserver(updateTint);
      palette.observe(root, { attributes: true, attributeFilter: ["class"] });

      const resize = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = host;
        sized = width > 0 && height > 0;
        if (!sized) return;
        uniforms.aspect.value = width / height;
        renderer.setSize(width, height, false);
        draw();
      });
      resize.observe(host);
      updateTint();

      let frame = 0;
      let previous = 0;
      const tick = (time: number) => {
        if (previous) uniforms.time.value += Math.min(time - previous, 50) / 1000;
        previous = time;
        draw();
        frame = requestAnimationFrame(tick);
      };
      const updateMotion = () => {
        cancelAnimationFrame(frame);
        previous = 0;
        if (motion.matches) delete host.dataset.webgl;
        if (!contextLost && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
      };
      const handleContextLoss = (event: Event) => {
        event.preventDefault();
        contextLost = true;
        delete host.dataset.webgl;
        updateMotion();
      };
      const handleContextRestore = () => {
        contextLost = false;
        updateMotion();
      };
      renderer.domElement.addEventListener("webglcontextlost", handleContextLoss);
      renderer.domElement.addEventListener("webglcontextrestored", handleContextRestore);
      motion.addEventListener("change", updateMotion);
      document.addEventListener("visibilitychange", updateMotion);
      updateMotion();

      dispose = () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        palette.disconnect();
        motion.removeEventListener("change", updateMotion);
        document.removeEventListener("visibilitychange", updateMotion);
        renderer.domElement.removeEventListener("webglcontextlost", handleContextLoss);
        renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestore);
        delete host.dataset.webgl;
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => { /* The CSS particle layer remains visible. */ });

    return () => {
      active = false;
      dispose?.();
    };
  }, []);

  return <div className="orbita-particles" ref={ref} aria-hidden="true" />;
}
