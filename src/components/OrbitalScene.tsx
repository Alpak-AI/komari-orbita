"use client";

import { useEffect, useRef } from "react";
import type { WebGLRenderer } from "three";

export default function OrbitalScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = true;
    let release: (() => void) | undefined;

    if (!motion.matches) {
      void import("three").then((three) => {
        if (!active || motion.matches) return;
        let renderer: WebGLRenderer;
        try {
          renderer = new three.WebGLRenderer({ alpha: true, antialias: true });
        } catch {
          return;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        const scene = new three.Scene();
        const camera = new three.PerspectiveCamera(36, 1, 0.1, 40);
        camera.position.z = 8;

        const system = new three.Group();
        system.rotation.z = -0.33;
        scene.add(system);
        const globe = new three.Group();
        system.add(globe);

        const vertices: number[] = [];
        const pointCount = 1500;
        for (let i = 0; i < pointCount; i++) {
          const y = 1 - (2 * (i + 0.5)) / pointCount;
          const radius = Math.sqrt(1 - y * y);
          const angle = i * Math.PI * (3 - Math.sqrt(5));
          vertices.push(1.28 * radius * Math.cos(angle), 1.28 * y, 1.28 * radius * Math.sin(angle));
        }

        const dots = new three.BufferGeometry();
        dots.setAttribute("position", new three.Float32BufferAttribute(vertices, 3));
        const particles = new three.PointsMaterial({ size: 0.026, transparent: true, opacity: 0.8 });
        globe.add(new three.Points(dots, particles));

        const mesh = new three.IcosahedronGeometry(1.26, 3);
        const edges = new three.WireframeGeometry(mesh);
        mesh.dispose();
        const grid = new three.LineBasicMaterial({ transparent: true, opacity: 0.16 });
        globe.add(new three.LineSegments(edges, grid));

        const orbit = new three.BufferGeometry().setFromPoints(
          new three.EllipseCurve(0, 0, 1, 1, 0, Math.PI * 2, false, 0)
            .getPoints(128)
            .slice(0, -1),
        );
        const ringMaterial = new three.LineBasicMaterial({ transparent: true, opacity: 0.38 });
        for (const [radius, tilt] of [[1.62, 1.05], [1.95, 1.28], [2.27, 1.48]]) {
          const ring = new three.LineLoop(orbit, ringMaterial);
          ring.scale.setScalar(radius);
          ring.rotation.x = tilt;
          system.add(ring);
        }

        host.append(renderer.domElement);
        let visible = false;
        let frame = 0;
        let previousTime = 0;

        const draw = () => renderer.render(scene, camera);
        const root = document.documentElement;
        const updatePalette = () => {
          const color = root.classList.contains("dark") ? 0x83f651 : 0x216422;
          particles.color.setHex(color);
          grid.color.copy(particles.color);
          ringMaterial.color.copy(particles.color);
          if (visible) draw();
        };
        updatePalette();
        const palette = new MutationObserver(updatePalette);
        palette.observe(root, { attributes: true, attributeFilter: ["class"] });

        const tick = (time: number) => {
          if (previousTime) globe.rotation.y += Math.min(time - previousTime, 50) * 0.00028;
          previousTime = time;
          draw();
          frame = requestAnimationFrame(tick);
        };

        const update = () => {
          cancelAnimationFrame(frame);
          previousTime = 0;
          if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
          else if (visible && !document.hidden) draw();
        };

        const resize = new ResizeObserver(() => {
          const { clientWidth: width, clientHeight: height } = host;
          if (!width || !height) return;
          camera.aspect = width / height;
          camera.position.z = Math.max(8, 7 / camera.aspect);
          camera.updateProjectionMatrix();
          renderer.setSize(width, height, false);
          if (visible) draw();
        });
        resize.observe(host);

        const intersection = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          update();
        });
        intersection.observe(host);
        motion.addEventListener("change", update);
        document.addEventListener("visibilitychange", update);

        release = () => {
          cancelAnimationFrame(frame);
          resize.disconnect();
          intersection.disconnect();
          palette.disconnect();
          motion.removeEventListener("change", update);
          document.removeEventListener("visibilitychange", update);
          dots.dispose();
          edges.dispose();
          orbit.dispose();
          particles.dispose();
          grid.dispose();
          ringMaterial.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      }).catch(() => {
        // The CSS illustration remains available if the graphics module fails to load.
      });
    }

    return () => {
      active = false;
      release?.();
    };
  }, []);

  return <div className="orbita-scene" ref={ref} aria-hidden="true" />;
}
