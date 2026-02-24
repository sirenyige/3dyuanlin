import * as THREE from 'three';

// 假山模型生成器 - 3种不同风格
export function createRockery(variant: number): THREE.Group {
  const group = new THREE.Group();

  switch (variant) {
    case 0:
      return createLayeredRockery(group);
    case 1:
      return createSolitaryPeak(group);
    case 2:
      return createCaveRockery(group);
    default:
      return createLayeredRockery(group);
  }
}

// 层叠假山 - 多层次的石块堆叠
function createLayeredRockery(group: THREE.Group): THREE.Group {
  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x808080,
    roughness: 0.9,
    metalness: 0.1,
  });

  // 底层 - 大石块
  const baseGeometry = new THREE.DodecahedronGeometry(1.5, 0);
  const base = new THREE.Mesh(baseGeometry, stoneMaterial);
  base.position.y = 0.7;
  base.scale.set(1, 0.8, 1);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 中层
  const midGeometry = new THREE.DodecahedronGeometry(1, 0);
  const mid = new THREE.Mesh(midGeometry, stoneMaterial);
  mid.position.set(0.3, 1.8, 0.2);
  mid.rotation.set(0.3, 0.5, 0.2);
  mid.castShadow = true;
  mid.receiveShadow = true;
  group.add(mid);

  // 上层
  const topGeometry = new THREE.DodecahedronGeometry(0.6, 0);
  const top = new THREE.Mesh(topGeometry, stoneMaterial);
  top.position.set(-0.2, 2.6, -0.1);
  top.rotation.set(0.2, 0.8, -0.3);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  // 装饰小石块
  for (let i = 0; i < 5; i++) {
    const smallGeometry = new THREE.DodecahedronGeometry(0.2 + Math.random() * 0.2, 0);
    const small = new THREE.Mesh(smallGeometry, stoneMaterial);
    small.position.set(
      (Math.random() - 0.5) * 2.5,
      0.2,
      (Math.random() - 0.5) * 2.5
    );
    small.castShadow = true;
    small.receiveShadow = true;
    group.add(small);
  }

  return group;
}

// 孤峰假山 - 高耸独立的主峰
function createSolitaryPeak(group: THREE.Group): THREE.Group {
  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x696969,
    roughness: 0.85,
    metalness: 0.15,
  });

  // 主峰 - 细长高耸
  const mainGeometry = new THREE.ConeGeometry(0.8, 4, 8);
  const main = new THREE.Mesh(mainGeometry, stoneMaterial);
  main.position.y = 2;
  main.scale.set(1, 1, 0.8);
  main.castShadow = true;
  main.receiveShadow = true;
  group.add(main);

  // 副峰
  const subGeometry = new THREE.ConeGeometry(0.5, 2.5, 6);
  const sub = new THREE.Mesh(subGeometry, stoneMaterial);
  sub.position.set(1.2, 1.25, 0.5);
  sub.rotation.z = -0.2;
  sub.castShadow = true;
  sub.receiveShadow = true;
  group.add(sub);

  // 底部基座
  const baseGeometry = new THREE.CylinderGeometry(1.5, 2, 0.5, 8);
  const base = new THREE.Mesh(baseGeometry, stoneMaterial);
  base.position.y = 0.25;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  return group;
}

// 溶洞假山 - 有洞穴效果
function createCaveRockery(group: THREE.Group): THREE.Group {
  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x778899,
    roughness: 0.9,
    metalness: 0.05,
  });

  // 主体 - 不规则形状
  const mainGeometry = new THREE.DodecahedronGeometry(1.5, 1);
  const main = new THREE.Mesh(mainGeometry, stoneMaterial);
  main.position.y = 1.2;
  main.scale.set(1.2, 1, 1);
  main.castShadow = true;
  main.receiveShadow = true;
  group.add(main);

  // 洞穴开口 - 使用半透明材质
  const caveMaterial = new THREE.MeshStandardMaterial({
    color: 0x2f2f2f,
    roughness: 1,
    metalness: 0,
  });
  const caveGeometry = new THREE.SphereGeometry(0.6, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const cave = new THREE.Mesh(caveGeometry, caveMaterial);
  cave.position.set(0, 0.8, 1.2);
  cave.rotation.x = Math.PI;
  cave.scale.set(1, 0.8, 0.5);
  group.add(cave);

  // 周围的小石块
  const positions = [
    [-1.5, 0.3, 0.5],
    [1.3, 0.4, -0.8],
    [-0.8, 0.2, -1.2],
    [1, 0.25, 1],
  ];
  positions.forEach((pos) => {
    const smallGeometry = new THREE.DodecahedronGeometry(0.4, 0);
    const small = new THREE.Mesh(smallGeometry, stoneMaterial);
    small.position.set(pos[0], pos[1], pos[2]);
    small.rotation.set(Math.random(), Math.random(), Math.random());
    small.castShadow = true;
    small.receiveShadow = true;
    group.add(small);
  });

  return group;
}
