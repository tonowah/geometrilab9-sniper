import React, { useMemo, useState } from 'react';

interface Point2D {
  x: number;
  y: number;
  label: string;
}

interface Interactive2DCanvasProps {
  mode: 'translasi' | 'refleksi' | 'rotasi' | 'dilatasi' | 'komposisi';
}

type MirrorType = 'x-axis' | 'y-axis' | 'y=x' | 'y=-x' | 'origin' | 'x=h' | 'y=k';

const BASE_TRIANGLE: Point2D[] = [
  { x: 1, y: 1, label: 'A' },
  { x: 4, y: 1, label: 'B' },
  { x: 2, y: 4, label: 'C' },
];

export const Interactive2DCanvas: React.FC<Interactive2DCanvasProps> = ({ mode }) => {
  // Parameter Translasi
  const [tx, setTx] = useState(2);
  const [ty, setTy] = useState(-3);

  // Parameter Refleksi
  const [mirrorType, setMirrorType] = useState<MirrorType>('y-axis');
  const [mirrorVal, setMirrorVal] = useState(2);

  // Parameter Rotasi
  const [rotAngle, setRotAngle] = useState<90 | -90 | 180>(90);

  // Parameter Dilatasi
  const [scaleK, setScaleK] = useState(1.5);

  // Parameter Komposisi (Translasi lalu Refleksi Sumbu-X)
  const [compTx, setCompTx] = useState(1);
  const [compTy, setCompTy] = useState(2);

  const transformedPoints = useMemo(() => {
    return BASE_TRIANGLE.map((pt) => {
      let nx = pt.x;
      let ny = pt.y;

      if (mode === 'translasi') {
        nx = pt.x + tx;
        ny = pt.y + ty;
      } else if (mode === 'refleksi') {
        if (mirrorType === 'x-axis') {
          nx = pt.x;
          ny = -pt.y;
        } else if (mirrorType === 'y-axis') {
          nx = -pt.x;
          ny = pt.y;
        } else if (mirrorType === 'origin') {
          nx = -pt.x;
          ny = -pt.y;
        } else if (mirrorType === 'y=x') {
          nx = pt.y;
          ny = pt.x;
        } else if (mirrorType === 'y=-x') {
          nx = -pt.y;
          ny = -pt.x;
        } else if (mirrorType === 'x=h') {
          nx = 2 * mirrorVal - pt.x;
          ny = pt.y;
        } else if (mirrorType === 'y=k') {
          nx = pt.x;
          ny = 2 * mirrorVal - pt.y;
        }
      } else if (mode === 'rotasi') {
        if (rotAngle === 90) {
          nx = -pt.y;
          ny = pt.x;
        } else if (rotAngle === -90) {
          nx = pt.y;
          ny = -pt.x;
        } else {
          nx = -pt.x;
          ny = -pt.y;
        }
      } else if (mode === 'dilatasi') {
        nx = Number((pt.x * scaleK).toFixed(2));
        ny = Number((pt.y * scaleK).toFixed(2));
      } else if (mode === 'komposisi') {
        // Tahap 1: Translasi T(compTx, compTy), Tahap 2: Refleksi sumbu-X
        nx = pt.x + compTx;
        ny = -(pt.y + compTy);
      }

      return { x: nx, y: ny, label: `${pt.label}'` };
    });
  }, [mode, tx, ty, mirrorType, mirrorVal, rotAngle, scaleK, compTx, compTy]);

  // SVG coordinate helper: domain [-8, 8] -> [0, 360]
  const size = 360;
  const minCoord = -8;
  const maxCoord = 8;
  const toSvgX = (x: number) => ((x - minCoord) / (maxCoord - minCoord)) * size;
  const toSvgY = (y: number) => size - ((y - minCoord) / (maxCoord - minCoord)) * size;

  const basePoly = BASE_TRIANGLE.map((p) => `${toSvgX(p.x)},${toSvgY(p.y)}`).join(' ');
  const transPoly = transformedPoints.map((p) => `${toSvgX(p.x)},${toSvgY(p.y)}`).join(' ');

  const gridTicks = Array.from({ length: 17 }, (_, i) => i - 8);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">Simulator Grafik Kartesius 2D</h3>
          <p className="text-xs text-slate-500">
            Biru: Bangun Asli (△ABC) · Hijau: Bayangan (△A&apos;B&apos;C&apos;)
          </p>
        </div>
      </div>

      {/* SVG Kartesius */}
      <div className="flex justify-center">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[360px] aspect-square bg-slate-50 rounded-xl border border-slate-200"
          role="img"
          aria-label="Grafik Kartesius Transformasi Geometri 2D"
        >
          {/* Grid lines */}
          {gridTicks.map((t) => (
            <React.Fragment key={t}>
              <line
                x1={toSvgX(t)}
                y1={0}
                x2={toSvgX(t)}
                y2={size}
                stroke={t === 0 ? '#334155' : '#e2e8f0'}
                strokeWidth={t === 0 ? 1.5 : 1}
              />
              <line
                x1={0}
                y1={toSvgY(t)}
                x2={size}
                y2={toSvgY(t)}
                stroke={t === 0 ? '#334155' : '#e2e8f0'}
                strokeWidth={t === 0 ? 1.5 : 1}
              />
              {t !== 0 && t % 2 === 0 && (
                <>
                  <text
                    x={toSvgX(t)}
                    y={toSvgY(0) + 11}
                    textAnchor="middle"
                    fontSize="8"
                    fill="#64748b"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {t}
                  </text>
                  <text
                    x={toSvgX(0) - 9}
                    y={toSvgY(t) + 3}
                    textAnchor="end"
                    fontSize="8"
                    fill="#64748b"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {t}
                  </text>
                </>
              )}
            </React.Fragment>
          ))}

          {/* Garis Cermin untuk Refleksi */}
          {mode === 'refleksi' && (
            <>
              {mirrorType === 'y=x' && (
                <line
                  x1={toSvgX(-8)}
                  y1={toSvgY(-8)}
                  x2={toSvgX(8)}
                  y2={toSvgY(8)}
                  stroke="#d97706"
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                />
              )}
              {mirrorType === 'y=-x' && (
                <line
                  x1={toSvgX(-8)}
                  y1={toSvgY(8)}
                  x2={toSvgX(8)}
                  y2={toSvgY(-8)}
                  stroke="#d97706"
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                />
              )}
              {mirrorType === 'x=h' && (
                <line
                  x1={toSvgX(mirrorVal)}
                  y1={0}
                  x2={toSvgX(mirrorVal)}
                  y2={size}
                  stroke="#d97706"
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                />
              )}
              {mirrorType === 'y=k' && (
                <line
                  x1={0}
                  y1={toSvgY(mirrorVal)}
                  x2={size}
                  y2={toSvgY(mirrorVal)}
                  stroke="#d97706"
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                />
              )}
            </>
          )}

          {/* Garis Proyeksi Dilatasi */}
          {mode === 'dilatasi' &&
            transformedPoints.map((pt, idx) => (
              <line
                key={`ray-${idx}`}
                x1={toSvgX(0)}
                y1={toSvgY(0)}
                x2={toSvgX(pt.x)}
                y2={toSvgY(pt.y)}
                stroke="#d97706"
                strokeWidth={1}
                strokeDasharray="3 3"
                opacity={0.7}
              />
            ))}

          {/* Vektor Translasi */}
          {mode === 'translasi' &&
            BASE_TRIANGLE.map((pt, idx) => (
              <line
                key={`vec-${idx}`}
                x1={toSvgX(pt.x)}
                y1={toSvgY(pt.y)}
                x2={toSvgX(transformedPoints[idx].x)}
                y2={toSvgY(transformedPoints[idx].y)}
                stroke="#d97706"
                strokeWidth={1.25}
                strokeDasharray="4 3"
              />
            ))}

          {/* Bangun Asli */}
          <polygon
            points={basePoly}
            fill="rgba(37, 99, 235, 0.16)"
            stroke="#1d4ed8"
            strokeWidth={2}
          />
          {BASE_TRIANGLE.map((p) => (
            <g key={p.label}>
              <circle cx={toSvgX(p.x)} cy={toSvgY(p.y)} r={3.5} fill="#1d4ed8" />
              <text
                x={toSvgX(p.x) + 5}
                y={toSvgY(p.y) - 5}
                fontSize="10"
                fontWeight="600"
                fill="#1e3a8a"
              >
                {p.label}
              </text>
            </g>
          ))}

          {/* Bangun Bayangan */}
          <polygon
            points={transPoly}
            fill="rgba(5, 150, 105, 0.18)"
            stroke="#059669"
            strokeWidth={2}
          />
          {transformedPoints.map((p) => (
            <g key={p.label}>
              <circle cx={toSvgX(p.x)} cy={toSvgY(p.y)} r={3.5} fill="#059669" />
              <text
                x={toSvgX(p.x) + 5}
                y={toSvgY(p.y) - 5}
                fontSize="10"
                fontWeight="600"
                fill="#065f46"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Kontrol Parameter */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        {mode === 'translasi' && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Geser X (a)</span>
                <span className="font-mono tabular-nums text-blue-700">{tx}</span>
              </label>
              <input
                type="range"
                min={-6}
                max={4}
                step={1}
                value={tx}
                onChange={(e) => setTx(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
            <div>
              <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Geser Y (b)</span>
                <span className="font-mono tabular-nums text-blue-700">{ty}</span>
              </label>
              <input
                type="range"
                min={-6}
                max={4}
                step={1}
                value={ty}
                onChange={(e) => setTy(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
          </div>
        )}

        {mode === 'refleksi' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Pilih Garis / Titik Cermin
              </label>
              <select
                value={mirrorType}
                onChange={(e) => setMirrorType(e.target.value as MirrorType)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-white"
              >
                <option value="x-axis">Sumbu-X (y = 0)</option>
                <option value="y-axis">Sumbu-Y (x = 0)</option>
                <option value="origin">Titik Asal O(0, 0)</option>
                <option value="y=x">Garis y = x</option>
                <option value="y=-x">Garis y = -x</option>
                <option value="x=h">Garis x = h</option>
                <option value="y=k">Garis y = k</option>
              </select>
            </div>
            {(mirrorType === 'x=h' || mirrorType === 'y=k') && (
              <div>
                <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>Nilai {mirrorType === 'x=h' ? 'h' : 'k'}</span>
                  <span className="font-mono tabular-nums text-amber-700">{mirrorVal}</span>
                </label>
                <input
                  type="range"
                  min={-3}
                  max={5}
                  step={1}
                  value={mirrorVal}
                  onChange={(e) => setMirrorVal(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            )}
          </div>
        )}

        {mode === 'rotasi' && (
          <div>
            <p className="text-xs font-medium text-slate-700 mb-2">Sudut Rotasi (Pusat O(0,0))</p>
            <div className="grid grid-cols-3 gap-2">
              {([90, -90, 180] as const).map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setRotAngle(deg)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    rotAngle === deg
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {deg > 0 ? `+${deg}°` : `${deg}°`}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'dilatasi' && (
          <div>
            <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Faktor Skala (k) Pusat O(0,0)</span>
              <span className="font-mono tabular-nums text-blue-700">{scaleK}</span>
            </label>
            <input
              type="range"
              min={-1.5}
              max={2}
              step={0.5}
              value={scaleK}
              onChange={(e) => setScaleK(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>
        )}

        {mode === 'komposisi' && (
          <div className="space-y-2">
            <p className="text-xs text-slate-600">
              Urutan: Translasi T({compTx}, {compTy}) dilanjutkan Refleksi Sumbu-X
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>T_x</span>
                  <span className="font-mono tabular-nums text-blue-700">{compTx}</span>
                </label>
                <input
                  type="range"
                  min={-4}
                  max={3}
                  step={1}
                  value={compTx}
                  onChange={(e) => setCompTx(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>
              <div>
                <label className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span>T_y</span>
                  <span className="font-mono tabular-nums text-blue-700">{compTy}</span>
                </label>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={1}
                  value={compTy}
                  onChange={(e) => setCompTy(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabel Pembacaan Koordinat Live */}
      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 grid grid-cols-3 gap-2 text-center font-mono text-xs tabular-nums">
        {BASE_TRIANGLE.map((pt, i) => (
          <div key={pt.label} className="space-y-0.5">
            <div className="text-blue-700 font-semibold">
              {pt.label}({pt.x}, {pt.y})
            </div>
            <div className="text-slate-400">↓</div>
            <div className="text-emerald-700 font-semibold">
              {transformedPoints[i].label}({transformedPoints[i].x}, {transformedPoints[i].y})
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
