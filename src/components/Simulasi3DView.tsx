import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

type Mode3D = 'translasi' | 'refleksi' | 'rotasi' | 'dilatasi';
type Plane3D = 'yz' | 'xz' | 'xy';
type Axis3D = 'x' | 'y' | 'z';

interface Simulasi3DViewProps {
  onNext: () => void;
}

// Titik awal objek referensi di ruang 3D (kuadran positif agar mudah diamati)
const BASE_POS = new THREE.Vector3(2, 0.8, 1.5);
// Titik lokal puncak P pada model komposit relatif terhadap pivot
const APEX_LOCAL = new THREE.Vector3(0.4, 1.4, 0.2);

function buildCompositeGeoCraft(isGhost: boolean): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = isGhost
    ? new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        transparent: true,
        opacity: 0.25,
        roughness: 0.6,
        depthWrite: false,
      })
    : new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        roughness: 0.35,
        metalness: 0.15,
      });

  const roofMat = isGhost
    ? new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.22,
        roughness: 0.5,
        depthWrite: false,
      })
    : new THREE.MeshStandardMaterial({
        color: 0x059669,
        roughness: 0.42,
        metalness: 0.2,
      });

  const trimMat = isGhost
    ? new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.25,
        roughness: 0.3,
        depthWrite: false,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.2,
        metalness: 0.75,
      });

  const markerMat = isGhost
    ? new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        transparent: true,
        opacity: 0.5,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.25,
        metalness: 0.4,
      });

  // 1. Base plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.1), trimMat);
  plinth.position.set(0, 0.11, 0);
  group.add(plinth);

  // 2. Primary hull (asymmetric)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.75, 0.85), bodyMat);
  hull.position.set(0, 0.59, 0);
  group.add(hull);

  // 3. Asymmetric pitched roof / wing prism
  const roofGeo = new THREE.ConeGeometry(0.75, 0.65, 4);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(0.1, 1.25, 0);
  roof.rotation.y = Math.PI / 4;
  group.add(roof);

  // 4. Side asymmetric fin (membuat pencerminan & rotasi terlihat jelas!)
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.45), roofMat);
  fin.position.set(-0.56, 0.65, 0.18);
  group.add(fin);

  // 5. Front directional nose cone (menunjukkan arah hadap +X)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 16), trimMat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(0.75, 0.58, 0);
  group.add(nose);

  // 6. Side window frame
  const windowBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.9), trimMat);
  windowBox.position.set(0.18, 0.62, 0);
  group.add(windowBox);

  // 7. Beacon sphere at Apex P (untuk melacak koordinat titik P -> P')
  const apexSphere = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), markerMat);
  apexSphere.position.copy(APEX_LOCAL);
  group.add(apexSphere);

  if (!isGhost) {
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  return group;
}

function createGridFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export const Simulasi3DView: React.FC<Simulasi3DViewProps> = ({ onNext }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const [mode, setMode] = useState<Mode3D>('translasi');
  const [tx, setTx] = useState(-3);
  const [ty, setTy] = useState(1.2);
  const [tz, setTz] = useState(-2);

  const [mirrorPlane, setMirrorPlane] = useState<Plane3D>('yz');
  const [rotAxis, setRotAxis] = useState<Axis3D>('y');
  const [rotDeg, setRotDeg] = useState(90);
  const [scaleK, setScaleK] = useState(1.5);

  const cameraPresetRef = useRef<'iso' | 'front' | 'top' | null>(null);

  // Target transform state stored in ref for zero-recreation render loop
  const targetStateRef = useRef({
    mode: 'translasi' as Mode3D,
    tx: -3,
    ty: 1.2,
    tz: -2,
    mirrorPlane: 'yz' as Plane3D,
    rotAxis: 'y' as Axis3D,
    rotDeg: 90,
    scaleK: 1.5,
  });

  useEffect(() => {
    targetStateRef.current = {
      mode,
      tx,
      ty,
      tz,
      mirrorPlane,
      rotAxis,
      rotDeg,
      scaleK,
    };
  }, [mode, tx, ty, tz, mirrorPlane, rotAxis, rotDeg, scaleK]);

  // Hitung koordinat P asli dan P' bayangan secara eksak untuk HUD
  const { pOrig, pTrans, formulaNote } = useMemo(() => {
    const orig = BASE_POS.clone().add(APEX_LOCAL);
    const transformed = orig.clone();
    let note = '';

    if (mode === 'translasi') {
      transformed.set(orig.x + tx, orig.y + ty, orig.z + tz);
      note = `(x + ${tx}, y + ${ty}, z + ${tz})`;
    } else if (mode === 'refleksi') {
      if (mirrorPlane === 'yz') {
        transformed.set(-orig.x, orig.y, orig.z);
        note = 'Cermin Bidang YZ (x = 0): (x, y, z) → (-x, y, z)';
      } else if (mirrorPlane === 'xz') {
        transformed.set(orig.x, -orig.y, orig.z);
        note = 'Cermin Bidang XZ (y = 0): (x, y, z) → (x, -y, z)';
      } else {
        transformed.set(orig.x, orig.y, -orig.z);
        note = 'Cermin Bidang XY (z = 0): (x, y, z) → (x, y, -z)';
      }
    } else if (mode === 'rotasi') {
      const rad = THREE.MathUtils.degToRad(rotDeg);
      const axisVec =
        rotAxis === 'x'
          ? new THREE.Vector3(1, 0, 0)
          : rotAxis === 'y'
          ? new THREE.Vector3(0, 1, 0)
          : new THREE.Vector3(0, 0, 1);
      transformed.copy(orig).applyAxisAngle(axisVec, rad);
      note = `Rotasi sumbu-${rotAxis.toUpperCase()} sebesar ${rotDeg}°`;
    } else {
      transformed.multiplyScalar(scaleK);
      note = `Dilatasi pusat O(0,0,0), k = ${scaleK}: (k·x, k·y, k·z)`;
    }

    return {
      pOrig: orig,
      pTrans: transformed,
      formulaNote: note,
    };
  }, [mode, tx, ty, tz, mirrorPlane, rotAxis, rotDeg, scaleK]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 560;

    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);
    scene.fog = new THREE.Fog(0xf1f5f9, 18, 42);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(7.5, 6.0, 9.0);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4;
    controls.maxDistance = 24;
    controls.target.set(0, 1.0, 0);

    controls.addEventListener('start', () => {
      cameraPresetRef.current = null;
    });

    // 3-Point Studio Lighting + Warm/Cool Contrast
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0xcbd5e1, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    keyLight.position.set(7, 12, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rimLight.position.set(-7, 5, -7);
    scene.add(rimLight);

    // Lantai Grid Kartesius 3D
    const floorTex = createGridFloorTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.85,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);

    // Garis Sumbu X (Merah), Y (Hijau), Z (Biru)
    const createAxisLine = (dir: THREE.Vector3, colorHex: number) => {
      const pts = [dir.clone().multiplyScalar(-7), dir.clone().multiplyScalar(7)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: colorHex });
      return new THREE.Line(geo, mat);
    };
    scene.add(createAxisLine(new THREE.Vector3(1, 0, 0), 0xdc2626));
    scene.add(createAxisLine(new THREE.Vector3(0, 1, 0), 0x16a34a));
    scene.add(createAxisLine(new THREE.Vector3(0, 0, 1), 0x2563eb));

    // Origin Marker O(0,0,0)
    const originMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    scene.add(originMarker);

    // Mirror Plane Helper (muncul saat mode refleksi)
    const mirrorPlaneMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 9),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    mirrorPlaneMesh.visible = false;
    scene.add(mirrorPlaneMesh);

    // Objek Asli (Ghost Reference di BASE_POS)
    const ghostModel = buildCompositeGeoCraft(true);
    ghostModel.position.copy(BASE_POS);
    scene.add(ghostModel);

    // Pivot container untuk Rotasi/Refleksi/Dilatasi terhadap O(0,0,0)
    const originPivot = new THREE.Group();
    scene.add(originPivot);

    const activeModel = buildCompositeGeoCraft(false);
    activeModel.position.copy(BASE_POS);
    originPivot.add(activeModel);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // State interpolasi mulus
    const curTranslate = new THREE.Vector3(-3, 1.2, -2);
    const curScale = new THREE.Vector3(1, 1, 1);
    const curRot = new THREE.Vector3(0, 0, 0);
    const clock = new THREE.Clock();
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const delta = Math.min(clock.getDelta(), 0.1);
      const st = targetStateRef.current;

      // Hitung target transformasi pada originPivot & activeModel
      let tgtPos = new THREE.Vector3(0, 0, 0);
      let tgtScale = new THREE.Vector3(1, 1, 1);
      let tgtRot = new THREE.Vector3(0, 0, 0);

      mirrorPlaneMesh.visible = st.mode === 'refleksi';

      if (st.mode === 'translasi') {
        tgtPos.set(st.tx, st.ty, st.tz);
      } else if (st.mode === 'refleksi') {
        if (st.mirrorPlane === 'yz') {
          tgtScale.set(-1, 1, 1);
          mirrorPlaneMesh.rotation.set(0, Math.PI / 2, 0);
          mirrorPlaneMesh.position.set(0, 1.5, 0);
        } else if (st.mirrorPlane === 'xz') {
          tgtScale.set(1, -1, 1);
          mirrorPlaneMesh.rotation.set(Math.PI / 2, 0, 0);
          mirrorPlaneMesh.position.set(0, 0, 0);
        } else {
          tgtScale.set(1, 1, -1);
          mirrorPlaneMesh.rotation.set(0, 0, 0);
          mirrorPlaneMesh.position.set(0, 1.5, 0);
        }
      } else if (st.mode === 'rotasi') {
        const rad = THREE.MathUtils.degToRad(st.rotDeg);
        if (st.rotAxis === 'x') tgtRot.set(rad, 0, 0);
        else if (st.rotAxis === 'y') tgtRot.set(0, rad, 0);
        else tgtRot.set(0, 0, rad);
      } else if (st.mode === 'dilatasi') {
        tgtScale.set(st.scaleK, st.scaleK, st.scaleK);
      }

      const dampLambda = 8;
      curTranslate.x = THREE.MathUtils.damp(curTranslate.x, tgtPos.x, dampLambda, delta);
      curTranslate.y = THREE.MathUtils.damp(curTranslate.y, tgtPos.y, dampLambda, delta);
      curTranslate.z = THREE.MathUtils.damp(curTranslate.z, tgtPos.z, dampLambda, delta);

      curScale.x = THREE.MathUtils.damp(curScale.x, tgtScale.x, dampLambda, delta);
      curScale.y = THREE.MathUtils.damp(curScale.y, tgtScale.y, dampLambda, delta);
      curScale.z = THREE.MathUtils.damp(curScale.z, tgtScale.z, dampLambda, delta);

      curRot.x = THREE.MathUtils.damp(curRot.x, tgtRot.x, dampLambda, delta);
      curRot.y = THREE.MathUtils.damp(curRot.y, tgtRot.y, dampLambda, delta);
      curRot.z = THREE.MathUtils.damp(curRot.z, tgtRot.z, dampLambda, delta);

      originPivot.position.copy(curTranslate);
      originPivot.scale.copy(curScale);
      originPivot.rotation.set(curRot.x, curRot.y, curRot.z);

      // Handle scripted camera presets smoothly
      if (cameraPresetRef.current) {
        const targetCam =
          cameraPresetRef.current === 'iso'
            ? new THREE.Vector3(7.5, 6.0, 9.0)
            : cameraPresetRef.current === 'front'
            ? new THREE.Vector3(0, 2.5, 11.5)
            : new THREE.Vector3(0.01, 12.5, 0.01);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCam.x, 7, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCam.y, 7, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCam.z, 7, delta);
        controls.target.set(0, 1.0, 0);
        if (camera.position.distanceTo(targetCam) < 0.05) {
          cameraPresetRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      floorTex.dispose();
      renderer.dispose();
    };
  }, []);

  const handleResetParams = () => {
    setTx(0);
    setTy(0);
    setTz(0);
    setRotDeg(0);
    setScaleK(1);
    cameraPresetRef.current = 'iso';
  };

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] min-h-[580px] bg-slate-100 overflow-hidden">
      {/* Isolated WebGL Mount Container */}
      {!webglError ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-8 text-center bg-slate-100">
          <div className="max-w-md bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
            <h2 className="text-lg font-bold text-slate-900">Simulasi 3D Memerlukan WebGL</h2>
            <p className="text-sm text-slate-600">
              Peramban Anda saat ini menonaktifkan akselerasi WebGL. Anda tetap dapat menggunakan Simulator Grafik 2D di menu Materi.
            </p>
          </div>
        </div>
      )}

      {/* HUD Kiri Atas: Informasi Koordinat & Formula */}
      <div className="absolute top-4 left-4 z-10 pointer-events-auto max-w-sm bg-white/95 border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium text-blue-700">Laboratorium Ruang 3D</p>
            <h1 className="text-base font-bold text-slate-900">Simulasi Transformasi 3D</h1>
          </div>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <span>Ke Kuis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-xs text-slate-600">
          Sumbu: <span className="text-red-600 font-semibold">X (Merah)</span> ·{' '}
          <span className="text-emerald-600 font-semibold">Y (Hijau)</span> ·{' '}
          <span className="text-blue-600 font-semibold">Z (Biru)</span>. Seret layar untuk memutar kamera.
        </p>

        <div className="pt-2 border-t border-slate-100 font-mono text-xs tabular-nums space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-500">Titik Puncak Asli (Biru):</span>
            <span className="font-semibold text-blue-700">
              ({pOrig.x.toFixed(1)}, {pOrig.y.toFixed(1)}, {pOrig.z.toFixed(1)})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Bayangan P&apos; (Utuh):</span>
            <span className="font-semibold text-emerald-700">
              ({pTrans.x.toFixed(1)}, {pTrans.y.toFixed(1)}, {pTrans.z.toFixed(1)})
            </span>
          </div>
          <div className="text-[11px] text-amber-700 pt-0.5">{formulaNote}</div>
        </div>
      </div>

      {/* Bottom Collapsible Control Dock */}
      <div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(860px,94vw)] flex flex-col items-center pointer-events-none"
      >
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 shadow-sm cursor-pointer"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{dockOpen ? 'Sembunyikan Kontrol' : 'Tampilkan Kontrol 3D'}</span>
        </button>

        {dockOpen && (
          <div className="pointer-events-auto w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            {/* Baris Atas: Tab Mode & Kamera */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl">
                {(
                  [
                    { id: 'translasi', label: 'Translasi' },
                    { id: 'refleksi', label: 'Refleksi' },
                    { id: 'rotasi', label: 'Rotasi' },
                    { id: 'dilatasi', label: 'Dilatasi' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      mode === item.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {(['iso', 'front', 'top'] as const).map((cam) => (
                  <button
                    key={cam}
                    type="button"
                    onClick={() => {
                      cameraPresetRef.current = cam;
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
                  >
                    {cam === 'iso' ? 'Isometrik' : cam === 'front' ? 'Depan' : 'Atas'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleResetParams}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Baris Bawah: Parameter Mode Aktif */}
            {mode === 'translasi' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Geser Sumbu X</span>
                    <span className="font-mono tabular-nums text-blue-700">{tx}</span>
                  </label>
                  <input
                    type="range"
                    min={-5}
                    max={3}
                    step={0.5}
                    value={tx}
                    onChange={(e) => setTx(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Geser Sumbu Y</span>
                    <span className="font-mono tabular-nums text-blue-700">{ty}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    step={0.5}
                    value={ty}
                    onChange={(e) => setTy(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Geser Sumbu Z</span>
                    <span className="font-mono tabular-nums text-blue-700">{tz}</span>
                  </label>
                  <input
                    type="range"
                    min={-5}
                    max={3}
                    step={0.5}
                    value={tz}
                    onChange={(e) => setTz(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </div>
              </div>
            )}

            {mode === 'refleksi' && (
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'yz', label: 'Bidang YZ (x = 0)' },
                    { id: 'xy', label: 'Bidang XY (z = 0)' },
                    { id: 'xz', label: 'Bidang XZ (y = 0)' },
                  ] as const
                ).map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => setMirrorPlane(pl.id)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      mirrorPlane === pl.id
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {pl.label}
                  </button>
                ))}
              </div>
            )}

            {mode === 'rotasi' && (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-700 whitespace-nowrap">Sumbu Putar:</span>
                  {(['x', 'y', 'z'] as const).map((ax) => (
                    <button
                      key={ax}
                      type="button"
                      onClick={() => setRotAxis(ax)}
                      className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold uppercase cursor-pointer ${
                        rotAxis === ax
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {ax}
                    </button>
                  ))}
                </div>
                <div className="sm:col-span-7">
                  <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Sudut Rotasi</span>
                    <span className="font-mono tabular-nums text-blue-700">{rotDeg}°</span>
                  </label>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={15}
                    value={rotDeg}
                    onChange={(e) => setRotDeg(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </div>
              </div>
            )}

            {mode === 'dilatasi' && (
              <div>
                <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>Faktor Skala (k) Pusat O(0,0,0)</span>
                  <span className="font-mono tabular-nums text-blue-700">{scaleK}x</span>
                </label>
                <input
                  type="range"
                  min={-1.5}
                  max={2.0}
                  step={0.25}
                  value={scaleK}
                  onChange={(e) => setScaleK(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
