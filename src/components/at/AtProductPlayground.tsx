import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MotionTitle, Reveal, useAtReducedMotion } from '@/components/at/AtMotion';
import { atMarketingContent } from '@/data/at-marketing-content';

const copy = atMarketingContent.playground;
const finishes = [
  { name: 'Raspberry', token: '--color-at-acid', className: 'bg-at-acid' },
  { name: 'Porcelain', token: '--color-at-product-light', className: 'bg-at-product-light' },
  { name: 'Onyx', token: '--color-at-product-dark', className: 'bg-at-product-dark' },
];

function ProductScene({ finish, mode, reset, reduced }: { finish: number; mode: number; reset: number; reduced: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const controls = useRef({ finish, mode, reset });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => { controls.current = { finish, mode, reset }; }, [finish, mode, reset]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let cleanup = () => {};
    async function start() {
      const THREE = await import('three');
      const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
      if (disposed || !element) return;
      const styles = getComputedStyle(element);
      const sampler = document.createElement('canvas');
      sampler.width = sampler.height = 1;
      const sample = sampler.getContext('2d');
      const color = (token: string) => {
        if (!sample) return new THREE.Color();
        sample.clearRect(0, 0, 1, 1);
        sample.fillStyle = styles.getPropertyValue(token).trim();
        sample.fillRect(0, 0, 1, 1);
        const pixel = sample.getImageData(0, 0, 1, 1).data;
        return new THREE.Color().setRGB(pixel[0] / 255, pixel[1] / 255, pixel[2] / 255, THREE.SRGBColorSpace);
      };
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setClearAlpha(0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      element.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
      camera.position.set(0, 1.4, 9.4);
      camera.lookAt(0, .3, 0);
      scene.add(new THREE.HemisphereLight(color('--color-at-product-light'), color('--color-at-product-metal'), 3));
      const key = new THREE.DirectionalLight(color('--color-at-product-light'), 5);
      key.position.set(4, 6, 5); key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      scene.add(key);
      const rim = new THREE.DirectionalLight(color('--color-at-acid'), 3);
      rim.position.set(-4, 2, -3); scene.add(rim);
      const product = new THREE.Group();
      scene.add(product);
      const bodyMaterial = new THREE.MeshPhysicalMaterial({ color: color(finishes[0].token), metalness: .15, roughness: .2, clearcoat: 1, clearcoatRoughness: .12 });
      const body = new THREE.Mesh(new RoundedBoxGeometry(1.8, 2.45, .95, 5, .16), bodyMaterial);
      body.castShadow = true; product.add(body);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .25, 48), new THREE.MeshStandardMaterial({ color: color('--color-at-product-metal'), metalness: .9, roughness: .2 }));
      neck.position.y = 1.3; product.add(neck);
      const cap = new THREE.Mesh(new RoundedBoxGeometry(.88, .64, .82, 4, .08), new THREE.MeshStandardMaterial({ color: color('--color-at-product-dark'), metalness: .35, roughness: .23 }));
      cap.position.y = 1.7; cap.castShadow = true; product.add(cap);
      const artwork = document.createElement('canvas');
      artwork.width = 512; artwork.height = 512;
      const ctx = artwork.getContext('2d');
      if (ctx) {
        ctx.fillStyle = styles.getPropertyValue('--color-at-product-light').trim(); ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = styles.getPropertyValue('--color-at-product-dark').trim();
        ctx.textAlign = 'center'; ctx.font = '74px Georgia'; ctx.fillText(copy.productName, 256, 222);
        ctx.font = '18px monospace'; ctx.fillText(copy.productSubtitle, 256, 295);
        ctx.font = '15px monospace'; ctx.fillText('CONCEPT / 01', 256, 400);
      }
      const texture = new THREE.CanvasTexture(artwork); texture.colorSpace = THREE.SRGBColorSpace;
      const label = new THREE.Mesh(new THREE.PlaneGeometry(1.23, 1.25), new THREE.MeshStandardMaterial({ map: texture, roughness: .8 }));
      label.position.set(0, -.05, .481); product.add(label);
      const back = label.clone(); back.rotation.y = Math.PI; back.position.z = -.481; product.add(back);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: color('--color-at-product-dark'), opacity: .17 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -1.8; floor.receiveShadow = true; scene.add(floor);
      let visible = true, dragging = false, lastX = 0, lastY = 0;
      let targetY = -.3, targetX = -.08, selected = -1, resetCount = reset;
      const down = (event: PointerEvent) => { dragging = true; lastX = event.clientX; lastY = event.clientY; element.setPointerCapture(event.pointerId); };
      const move = (event: PointerEvent) => {
        if (!dragging) return;
        targetY += (event.clientX - lastX) * .012;
        targetX = Math.max(-.5, Math.min(.5, targetX + (event.clientY - lastY) * .006));
        lastX = event.clientX; lastY = event.clientY;
      };
      const up = () => { dragging = false; };
      element.addEventListener('pointerdown', down); element.addEventListener('pointermove', move);
      element.addEventListener('pointerup', up); element.addEventListener('pointercancel', up);
      const resize = new ResizeObserver(() => {
        const { width, height } = element.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height); camera.aspect = width / height;
        camera.position.z = camera.aspect < .8 ? 11 : 9.4; camera.updateProjectionMatrix();
      });
      resize.observe(element);
      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); observer.observe(element);
      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        if (!visible) return;
        const current = controls.current;
        if (selected !== current.finish) { bodyMaterial.color.copy(color(finishes[current.finish].token)); selected = current.finish; }
        if (resetCount !== current.reset) { targetX = -.08; targetY = -.3; resetCount = current.reset; }
        const time = clock.getElapsedTime();
        product.rotation.y += (targetY - product.rotation.y) * .08;
        product.rotation.x += (targetX - product.rotation.x) * .08;
        product.rotation.z = reduced ? 0 : Math.sin(time * .5) * .025;
        product.position.y = reduced || dragging ? 0 : Math.sin(time * 1.2) * .09;
        const targetScale = current.mode === 1 ? 1.08 : current.mode === 2 ? .92 : 1;
        product.scale.setScalar(THREE.MathUtils.lerp(product.scale.x, targetScale, .06));
        renderer.render(scene, camera);
      });
      cleanup = () => {
        renderer.setAnimationLoop(null); resize.disconnect(); observer.disconnect();
        element.removeEventListener('pointerdown', down); element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerup', up); element.removeEventListener('pointercancel', up);
        scene.traverse(object => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); const materials = Array.isArray(object.material) ? object.material : [object.material]; materials.forEach(material => material.dispose()); } });
        texture.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
      setReady(true);
    }
    start().catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; cleanup(); };
  }, [reduced]);
  return <div ref={host} role="img" aria-label={`Interactive ${finishes[finish].name} FORM perfume bottle`} className="absolute inset-0">{!ready && <p className="at-label absolute inset-0 flex items-center justify-center">{failed ? 'Product preview unavailable' : 'Preparing the product'}</p>}</div>;
}

export function AtProductPlayground() {
  const reduced = useAtReducedMotion();
  const [mode, setMode] = useState(0);
  const [finish, setFinish] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [reset, setReset] = useState(0);
  const example = copy.examples[mode];
  return <section id="marketing-playground" className="at-scroll-section px-6 py-20 md:px-12 md:py-28">
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6"><MotionTitle lines={copy.heading} className="at-section-title" /><p className="at-label max-w-48 text-at-muted">{copy.disclaimer}</p></div>
    <div role="tablist" aria-label="Marketing concepts" className="mb-8 flex flex-wrap border-b border-at-line">
      {copy.examples.map((item, index) => <Button key={item.name} role="tab" id={`concept-tab-${index}`} aria-controls="concept-panel" aria-selected={mode === index} onClick={() => setMode(index)} variant="ghost" className={`h-auto gap-3 rounded-none border-b-2 px-3 py-4 md:px-6 ${mode === index ? 'border-at-acid text-at-acid' : 'border-transparent text-at-muted'}`}><span className="at-label">0{index + 1}</span>{item.name}</Button>)}
    </div>
    <div className={`grid gap-8 ${expanded ? '' : 'lg:grid-cols-[1.5fr_1fr] lg:gap-12'}`}>
      <motion.div layout={!reduced} data-mode={mode} className={`at-product-stage relative overflow-hidden transition-colors duration-700 ${expanded ? 'h-[640px] md:h-[740px]' : 'h-[480px] md:h-[540px]'}`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="at-product-outline">{copy.productName}.</span></div>
        <ProductScene finish={finish} mode={mode} reset={reset} reduced={reduced} />
        <span className="at-label pointer-events-none absolute left-5 top-5">FORM / Concept product</span>
        <div className="absolute right-4 top-4 flex gap-2"><Button variant="ghost" size="icon" aria-label="Reset product rotation" title="Reset rotation" onClick={() => setReset(value => value + 1)} className="bg-at-surface/80"><RotateCcw /></Button><Button variant="ghost" size="icon" aria-label={expanded ? 'Minimize product' : 'Expand product'} title={expanded ? 'Minimize product' : 'Expand product'} aria-expanded={expanded} onClick={() => setExpanded(value => !value)} className="bg-at-surface/80">{expanded ? <Minimize2 /> : <Maximize2 />}</Button></div>
        <div role="group" aria-label="Product finish" className="absolute bottom-5 left-5 flex gap-3">{finishes.map((item, index) => <Button key={item.name} variant="ghost" size="icon" aria-label={`${item.name} finish`} title={item.name} aria-pressed={finish === index} onClick={() => setFinish(index)} className={`rounded-full border ${finish === index ? 'border-at-paper' : 'border-at-line'}`}><span className={`size-6 rounded-full ${item.className}`} /></Button>)}</div>
        <span className="at-label pointer-events-none absolute bottom-6 right-5 text-at-muted">{finishes[finish].name} / 50 ML</span>
      </motion.div>
      <div role="tabpanel" id="concept-panel" aria-labelledby={`concept-tab-${mode}`} className="flex min-h-72 flex-col justify-center" aria-live="polite">
        <AnimatePresence mode="wait"><motion.div key={mode} initial={{ opacity: 0, y: reduced ? 0 : 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -12 }} transition={{ duration: reduced ? 0 : .3 }}>
          <p className="at-label mb-5 text-at-acid">Concept / 0{mode + 1}</p><h3 className="max-w-md text-4xl leading-tight md:text-5xl">{example.headline}</h3>
          <p className="mt-6 max-w-md text-base leading-relaxed text-at-muted">{example.description}</p>
          <ul className="mt-8 border-t border-at-line">{example.outputs.map(output => <li key={output} className="flex items-center gap-3 border-b border-at-line py-3"><ArrowUpRight className="size-4 text-at-acid" /><span>{output}</span></li>)}</ul>
        </motion.div></AnimatePresence>
      </div>
    </div>
    <Reveal><p className="at-label mt-5 text-at-muted">Illustrative directions, not a confirmed service catalogue.</p></Reveal>
  </section>;
}