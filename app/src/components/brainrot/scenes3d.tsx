"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import { name, NAMES, F, sfx } from "./core";

type P = { p: MotionValue<number>; active: boolean };
type Init = (r: THREE.WebGLRenderer, size: { w: number; h: number }) => { scene: THREE.Scene; camera: THREE.PerspectiveCamera | THREE.OrthographicCamera; tick: (t: number, dt: number) => void; dispose?: () => void };

// Rendu three.js plein cadre, actif seulement quand la scène est visible.
function useThree(active: boolean, init: Init) {
  const ref = useRef<HTMLCanvasElement>(null);
  const initRef = useRef(init);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !active) return;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    const size = { w: canvas.clientWidth, h: canvas.clientHeight };
    r.setSize(size.w, size.h, false);
    const { scene, camera, tick, dispose } = initRef.current(r, size);
    const resize = () => {
      size.w = canvas.clientWidth;
      size.h = canvas.clientHeight;
      r.setSize(size.w, size.h, false);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.aspect = size.w / size.h;
        camera.updateProjectionMatrix();
      }
    };
    resize();
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      tick(now / 1000, dt);
      r.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      dispose?.();
      r.dispose();
    };
  }, [active]);
  return ref;
}

function textSprite(txt: string, color: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const x = c.getContext("2d")!;
  x.font = `800 110px ${F()}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = color;
  x.shadowColor = color;
  x.shadowBlur = 24;
  x.fillText(txt, 256, 84);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(3.2, 1, 1);
  return s;
}

const full = "absolute inset-0 h-full w-full";

/* 4 · Nœud torique qui respire, prénoms en orbite */
export function TorusKnot({ p, active }: P) {
  const ref = useThree(active, (r) => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#07000f");
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 11;
    const geo = new THREE.TorusKnotGeometry(2.2, 0.55, 320, 32, 2, 3);
    const base = geo.attributes.position.array.slice() as Float32Array;
    const mat = new THREE.MeshNormalMaterial({ wireframe: false, flatShading: true });
    const knot = new THREE.Mesh(geo, mat);
    const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true, transparent: true, opacity: 0.12 }));
    scene.add(knot, wire);
    const colors = ["#ff3dcb", "#36f0ff", "#ffe14d"];
    const sprites = Array.from({ length: 9 }, (_, i) => {
      const s = textSprite(name(i), colors[i % 3]);
      scene.add(s);
      return s;
    });
    void r;
    return {
      scene,
      camera,
      tick: (t) => {
        const k = p.get();
        const pos = geo.attributes.position.array as Float32Array;
        for (let i = 0; i < pos.length; i += 3) {
          const w = Math.sin(base[i] * 1.5 + t * 3) * Math.cos(base[i + 1] * 1.5 + t * 2) * (0.08 + k * 0.22);
          pos[i] = base[i] * (1 + w);
          pos[i + 1] = base[i + 1] * (1 + w);
          pos[i + 2] = base[i + 2] * (1 + w);
        }
        geo.attributes.position.needsUpdate = true;
        geo.computeVertexNormals();
        knot.rotation.set(t * 0.3 + k * 4, t * 0.4, k * 2);
        wire.rotation.copy(knot.rotation);
        sprites.forEach((s, i) => {
          const a = t * 0.8 + (i / sprites.length) * Math.PI * 2;
          s.position.set(Math.cos(a) * 4.6, Math.sin(a * 1.3) * 2.2, Math.sin(a) * 4.6);
        });
        camera.position.z = 11 - k * 2;
      },
      dispose: () => {
        geo.dispose();
        mat.dispose();
      },
    };
  });
  return <canvas ref={ref} className={full} />;
}

/* 11 · Tunnel néon : on fonce dedans */
export function Tunnel({ p, active }: P) {
  const ref = useThree(active, () => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#000");
    scene.fog = new THREE.Fog("#000", 2, 22);
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
    const pts = Array.from({ length: 40 }, (_, i) => new THREE.Vector3(Math.sin(i * 0.5) * 6, Math.cos(i * 0.37) * 4, -i * 6));
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 600, 2.4, 18, true),
      new THREE.MeshBasicMaterial({ color: "#ff2bd6", wireframe: true, side: THREE.BackSide, transparent: true, opacity: 0.8 })
    );
    scene.add(tube);
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 80; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.04, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(i / 80, 1, 0.6) }));
      const u = i / 80;
      ring.position.copy(curve.getPointAt(u));
      ring.lookAt(curve.getPointAt((u + 0.001) % 1));
      scene.add(ring);
      rings.push(ring);
    }
    const sprites = Array.from({ length: 24 }, (_, i) => {
      const s = textSprite(name(i), ["#36f0ff", "#ffe14d", "#ff3dcb"][i % 3]);
      s.position.copy(curve.getPointAt(i / 24)).add(new THREE.Vector3(0, 1.2, 0));
      scene.add(s);
      return s;
    });
    let u = 0;
    let lastRing = 0;
    return {
      scene,
      camera,
      tick: (t, dt) => {
        u = (u + dt * (0.02 + p.get() * 0.12)) % 1;
        const pos = curve.getPointAt(u);
        camera.position.copy(pos);
        camera.lookAt(curve.getPointAt((u + 0.01) % 1));
        camera.rotateZ(t * 0.3);
        sprites.forEach((s) => s.lookAt(camera.position));
        const idx = Math.floor(u * 80);
        if (idx !== lastRing) {
          lastRing = idx;
          if (idx % 4 === 0) sfx.laser(0.5);
        }
        (tube.material as THREE.MeshBasicMaterial).color.setHSL((t * 0.1) % 1, 1, 0.55);
      },
    };
  });
  return <canvas ref={ref} className={full} />;
}

/* 13 · Shader kaléidoscope plein écran */
export function Kaleido({ p, active }: P) {
  const ref = useThree(active, (r) => {
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = { t: { value: 0 }, k: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position, 1.0); }",
      fragmentShader: `
        precision highp float;
        varying vec2 v; uniform float t; uniform float k; uniform vec2 res;
        vec3 pal(float x){ return 0.5 + 0.5*cos(6.2831*(x + vec3(0.0,0.33,0.67))); }
        void main(){
          vec2 uv = (v - 0.5) * vec2(res.x/res.y, 1.0) * (2.0 + k*3.0);
          float a = atan(uv.y, uv.x), r = length(uv);
          float seg = 6.2831 / (6.0 + floor(k*10.0));
          a = mod(a, seg); a = abs(a - seg*0.5);
          uv = r * vec2(cos(a), sin(a));
          vec3 col = vec3(0.0);
          for (float i = 0.0; i < 4.0; i++) {
            uv = fract(uv * 1.5) - 0.5;
            float d = length(uv) * exp(-r);
            vec3 c = pal(r + i*0.4 + t*0.4);
            d = sin(d*8.0 + t) / 8.0; d = abs(d); d = pow(0.012 / d, 1.2);
            col += c * d;
          }
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    return {
      scene,
      camera,
      tick: (t) => {
        uniforms.t.value = t;
        uniforms.k.value = p.get();
        uniforms.res.value.set(r.domElement.clientWidth, r.domElement.clientHeight);
      },
    };
  });
  return (
    <>
      <canvas ref={ref} className={full} />
      <div className="pointer-events-none absolute inset-0 grid place-items-center mix-blend-difference">
        <div className="text-center font-serif text-[clamp(48px,12vw,190px)] leading-[0.85] text-white">
          {NAMES.map((n) => (
            <div key={n}>{n}</div>
          ))}
        </div>
      </div>
    </>
  );
}
