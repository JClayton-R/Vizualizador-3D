import * as THREE from 'three';
  import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
  const container = document.getElementById('scene');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b1020');

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(5, 4, 7);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.5, 0);

  const ambient = new THREE.HemisphereLight(0xb9d5ff, 0x25304a, 1.1);
  scene.add(ambient);

  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(4, 6, 4);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  scene.add(light);

  const grid = new THREE.GridHelper(20, 20, 0x526b91, 0x263753);
  scene.add(grid);
  const axes = new THREE.AxesHelper(3);
  scene.add(axes);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ opacity: 0.18 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.015;
  floor.receiveShadow = true;
  scene.add(floor);

  const geometryFactories = {
    box: () => new THREE.BoxGeometry(2, 2, 2),
    sphere: () => new THREE.SphereGeometry(1.25, 48, 32),
    cylinder: () => new THREE.CylinderGeometry(1, 1, 2.2, 48),
    cone: () => new THREE.ConeGeometry(1.25, 2.4, 48),
    torus: () => new THREE.TorusGeometry(1, 0.38, 24, 80),
    pyramid: () => new THREE.ConeGeometry(1.35, 2.2, 4)
  };
  const shapeNames = {
    box: 'Cubo', sphere: 'Esfera', cylinder: 'Cilindro',
    cone: 'Cone', torus: 'Torus', pyramid: 'Pirâmide'
  };

  let object = null;
  let paused = false;
  let autoRotate = false;

  function createObject(type) {
    if (object) {
      scene.remove(object);
      object.geometry.dispose();
      object.material.dispose();
    }
    const geometry = geometryFactories[type]();
    const material = new THREE.MeshStandardMaterial({
      color: document.getElementById('color').value,
      roughness: 0.38,
      metalness: 0.12,
      wireframe: document.getElementById('material').value === 'wireframe'
    });
    object = new THREE.Mesh(geometry, material);
    object.castShadow = true;
    object.receiveShadow = true;
    object.position.y = type === 'torus' ? 1.3 : 1.2;
    scene.add(object);
    document.getElementById('objectName').textContent = shapeNames[type];
    resetTransform(false);
  }

  function value(id) { return Number(document.getElementById(id).value); }
  function setText(id, text) { document.getElementById(id).textContent = text; }

  function updateTransform() {
    if (!object) return;
    object.position.set(value('tx'), value('ty') + 1.2, value('tz'));
    object.rotation.set(
      THREE.MathUtils.degToRad(value('rx')),
      THREE.MathUtils.degToRad(value('ry')),
      THREE.MathUtils.degToRad(value('rz'))
    );
    const s = value('scale');
    object.scale.set(s, s, s);
    ['tx','ty','tz'].forEach(id => setText(id+'v', value(id).toFixed(1)));
    ['rx','ry','rz'].forEach(id => setText(id+'v', value(id)+'°'));
    setText('scalev', s.toFixed(1));
  }

  function resetTransform(update=true) {
    ['tx','ty','tz','rx','ry','rz'].forEach(id => {
      document.getElementById(id).value = 0;
    });
    document.getElementById('scale').value = 1;
    if (update) updateTransform();
    else updateTransform();
  }

  function updateLight() {
    light.intensity = value('light');
    light.position.set(value('lx'), value('ly'), value('lz'));
    setText('lightv', value('light').toFixed(1));
    ['lx','ly','lz'].forEach(id => setText(id+'v', value(id)));
  }

  ['tx','ty','tz','rx','ry','rz','scale'].forEach(id =>
    document.getElementById(id).addEventListener('input', updateTransform)
  );
  ['light','lx','ly','lz'].forEach(id =>
    document.getElementById(id).addEventListener('input', updateLight)
  );

  document.getElementById('shape').addEventListener('change', e => createObject(e.target.value));
  document.getElementById('color').addEventListener('input', e => {
    if (object) object.material.color.set(e.target.value);
  });
  document.getElementById('material').addEventListener('change', e => {
    if (object) object.material.wireframe = e.target.value === 'wireframe';
  });
  document.getElementById('grid').addEventListener('change', e => grid.visible = e.target.checked);
  document.getElementById('axes').addEventListener('change', e => axes.visible = e.target.checked);
  document.getElementById('autoRotate').addEventListener('change', e => autoRotate = e.target.checked);
  document.getElementById('resetTransform').addEventListener('click', () => resetTransform());

  function setCamera(position) {
    camera.position.copy(position);
    controls.target.set(0, 0.5, 0);
    controls.update();
  }
  document.getElementById('front').addEventListener('click', () => setCamera(new THREE.Vector3(0, 2, 10)));
  document.getElementById('top').addEventListener('click', () => setCamera(new THREE.Vector3(0, 12, 0.01)));
  document.getElementById('iso').addEventListener('click', () => setCamera(new THREE.Vector3(5, 4, 7)));

  document.getElementById('pause').addEventListener('click', e => {
    paused = !paused;
    e.currentTarget.textContent = paused ? 'Continuar' : 'Ⅱ Pausar';
  });

  function resetAll() {
    document.getElementById('shape').value = 'box';
    document.getElementById('color').value = '#4d9cff';
    document.getElementById('material').value = 'solid';
    document.getElementById('grid').checked = true;
    document.getElementById('axes').checked = true;
    document.getElementById('autoRotate').checked = false;
    grid.visible = axes.visible = true;
    autoRotate = false;
    document.getElementById('light').value = 2;
    document.getElementById('lx').value = 4;
    document.getElementById('ly').value = 6;
    document.getElementById('lz').value = 4;
    updateLight();
    createObject('box');
    setCamera(new THREE.Vector3(5,4,7));
    paused = false;
    document.getElementById('pause').textContent = 'Ⅱ Pausar';
  }
  document.getElementById('resetAll').addEventListener('click', resetAll);

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();
  createObject('box');
  updateLight();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    if (!paused && autoRotate && object) object.rotation.y += delta * 0.7;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();