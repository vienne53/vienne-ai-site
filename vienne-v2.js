/* Vienne.AI 2.0 interaction layer — progressive enhancement, no legacy handlers replaced. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const orbit = document.querySelector('#about .orbit-container');
  if (orbit) {
    orbit.setAttribute('aria-label', 'Interactive metallic 3D profile composition');
    if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
      orbit.addEventListener('pointermove', (event) => {
        const rect = orbit.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        orbit.style.setProperty('--tilt-x', (y * -9).toFixed(2) + 'deg');
        orbit.style.setProperty('--tilt-y', (x * 11).toFixed(2) + 'deg');
        orbit.style.transform = `perspective(1100px) rotateX(${y * -5}deg) rotateY(${x * 7}deg)`;
      });
      orbit.addEventListener('pointerleave', () => { orbit.style.transform = ''; });
    }
    const caption = document.createElement('span');
    caption.className = 'v2-orb-caption';
    caption.textContent = 'ENGINEERED INTELLIGENCE / 01';
    orbit.appendChild(caption);
  }

  const revealTargets = document.querySelectorAll('#learning .note-card, #projects .grid > div, #resume .glass, #contact .max-w-7xl > *');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach((node, index) => {
      node.classList.add('v2-reveal');
      node.style.transitionDelay = Math.min(index % 5, 4) * 70 + 'ms';
      observer.observe(node);
    });
  }

  // Add an explicit, keyboard-accessible skip link without changing existing navigation.
  if (!document.querySelector('.v2-skip-link')) {
    const skip = document.createElement('a');
    skip.className = 'v2-skip-link';
    skip.href = '#projects';
    skip.textContent = 'Skip to selected work';
    Object.assign(skip.style, { position:'fixed', left:'12px', top:'-60px', zIndex:'1000', padding:'10px 14px', background:'#183153', color:'#fff', borderRadius:'8px' });
    skip.addEventListener('focus', () => { skip.style.top = '12px'; });
    skip.addEventListener('blur', () => { skip.style.top = '-60px'; });
    document.body.prepend(skip);
  }

  // WebGL enhancement is optional: the CSS metallic composition remains the fallback.
  if (orbit && !reduceMotion && window.matchMedia('(min-width: 900px)').matches) {
    import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((THREE) => {
      if (!orbit.isConnected) return;
      const canvas = document.createElement('canvas');
      canvas.className = 'v2-orb-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      orbit.prepend(canvas);
      const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      renderer.setSize(orbit.clientWidth, orbit.clientHeight, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, orbit.clientWidth / orbit.clientHeight, .1, 100);
      camera.position.z = 5.2;
      const geometry = new THREE.IcosahedronGeometry(1.05, 5);
      const material = new THREE.MeshPhysicalMaterial({ color:'#b9c6d4', metalness:.88, roughness:.22, clearcoat:1, clearcoatRoughness:.12 });
      const sphere = new THREE.Mesh(geometry, material);
      scene.add(sphere);
      const key = new THREE.DirectionalLight('#ffffff', 3.2); key.position.set(-3,4,5); scene.add(key);
      const fill = new THREE.PointLight('#8ba7c6', 26, 20); fill.position.set(3,-1,3); scene.add(fill);
      const rim = new THREE.PointLight('#ffffff', 18, 16); rim.position.set(-4,-2,-2); scene.add(rim);
      let frame = 0, pointerX = 0, pointerY = 0, active = true;
      const onMove = (e) => { const r=orbit.getBoundingClientRect(); pointerX=((e.clientX-r.left)/r.width-.5)*.28; pointerY=((e.clientY-r.top)/r.height-.5)*.22; };
      orbit.addEventListener('pointermove',onMove);
      const resize = () => { const w=orbit.clientWidth,h=orbit.clientHeight; if(!w||!h)return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); };
      const ro = new ResizeObserver(resize); ro.observe(orbit);
      const draw = () => {
        if(!active)return;
        sphere.rotation.y += .0018; sphere.rotation.x += .0007;
        sphere.rotation.y += (pointerX-sphere.rotation.y)*.012;
        sphere.rotation.x += (pointerY-sphere.rotation.x)*.012;
        renderer.render(scene,camera); frame=requestAnimationFrame(draw);
      };
      const visibility = new IntersectionObserver(([entry]) => { active=entry.isIntersecting; if(active) draw(); else cancelAnimationFrame(frame); });
      visibility.observe(orbit); draw();
      window.addEventListener('pagehide',()=>{ active=false; cancelAnimationFrame(frame); ro.disconnect(); visibility.disconnect(); renderer.dispose(); geometry.dispose(); material.dispose(); });
    }).catch(() => { /* CSS-based 3D fallback is intentional. */ });
  }
})();
