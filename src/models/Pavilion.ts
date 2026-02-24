import * as THREE from 'three';

// 亭子模型生成器 - 3种不同风格
export function createPavilion(variant: number): THREE.Group {
  const group = new THREE.Group();

  switch (variant) {
    case 0:
      return createHexagonalPavilion(group);
    case 1:
      return createSquarePavilion(group);
    case 2:
      return createCorridor(group);
    default:
      return createHexagonalPavilion(group);
  }
}

// 六角亭 - 传统中式六角亭子
function createHexagonalPavilion(group: THREE.Group): THREE.Group {
  // 柱子材质
  const pillarMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b0000,
    roughness: 0.6,
    metalness: 0.1,
  });

  // 屋顶材质
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x2f4f4f,
    roughness: 0.7,
    metalness: 0.05,
  });

  // 基座材质
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0xdcdcdc,
    roughness: 0.8,
    metalness: 0,
  });

  // 基座
  const baseGeometry = new THREE.CylinderGeometry(2, 2.2, 0.3, 6);
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.position.y = 0.15;
  base.receiveShadow = true;
  group.add(base);

  // 六根柱子
  const pillarRadius = 1.6;
  const pillarHeight = 2.5;
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const pillarGeometry = new THREE.CylinderGeometry(0.08, 0.08, pillarHeight, 8);
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    pillar.position.x = Math.cos(angle) * pillarRadius;
    pillar.position.z = Math.sin(angle) * pillarRadius;
    pillar.position.y = pillarHeight / 2 + 0.3;
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);
  }

  // 围栏
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const nextAngle = ((i + 1) / 6) * Math.PI * 2;
    const x1 = Math.cos(angle) * pillarRadius;
    const z1 = Math.sin(angle) * pillarRadius;
    const x2 = Math.cos(nextAngle) * pillarRadius;
    const z2 = Math.sin(nextAngle) * pillarRadius;

    // 栏杆
    const railGeometry = new THREE.BoxGeometry(0.1, 0.8, 1.7);
    const rail = new THREE.Mesh(railGeometry, pillarMaterial);
    rail.position.x = (x1 + x2) / 2;
    rail.position.z = (z1 + z2) / 2;
    rail.position.y = 1.0;
    rail.rotation.y = -angle - Math.PI / 6;
    rail.castShadow = true;
    group.add(rail);
  }

  // 屋顶基座
  const roofBaseGeometry = new THREE.CylinderGeometry(1.8, 1.8, 0.2, 6);
  const roofBase = new THREE.Mesh(roofBaseGeometry, pillarMaterial);
  roofBase.position.y = pillarHeight + 0.4;
  roofBase.castShadow = true;
  group.add(roofBase);

  // 屋顶 - 两层
  const roofLowerGeometry = new THREE.ConeGeometry(2.2, 1, 6);
  const roofLower = new THREE.Mesh(roofLowerGeometry, roofMaterial);
  roofLower.position.y = pillarHeight + 0.9;
  roofLower.castShadow = true;
  group.add(roofLower);

  const roofUpperGeometry = new THREE.ConeGeometry(1.4, 0.8, 6);
  const roofUpper = new THREE.Mesh(roofUpperGeometry, roofMaterial);
  roofUpper.position.y = pillarHeight + 1.5;
  roofUpper.castShadow = true;
  group.add(roofUpper);

  // 宝顶
  const topGeometry = new THREE.SphereGeometry(0.2, 16, 8);
  const top = new THREE.Mesh(topGeometry, new THREE.MeshStandardMaterial({
    color: 0xffd700,
    roughness: 0.3,
    metalness: 0.8,
  }));
  top.position.y = pillarHeight + 2.0;
  top.castShadow = true;
  group.add(top);

  return group;
}

// 四方亭 - 简洁的方形亭子
function createSquarePavilion(group: THREE.Group): THREE.Group {
  // 柱子材质
  const pillarMaterial = new THREE.MeshStandardMaterial({
    color: 0x800000,
    roughness: 0.6,
    metalness: 0.1,
  });

  // 屋顶材质
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x483d8b,
    roughness: 0.7,
    metalness: 0.05,
  });

  // 基座材质
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0xc0c0c0,
    roughness: 0.8,
    metalness: 0,
  });

  // 基座
  const baseGeometry = new THREE.BoxGeometry(3.2, 0.3, 3.2);
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.position.y = 0.15;
  base.receiveShadow = true;
  group.add(base);

  // 四根柱子
  const pillarOffset = 1.2;
  const pillarHeight = 2.2;
  const positions = [
    [-pillarOffset, pillarOffset],
    [pillarOffset, pillarOffset],
    [pillarOffset, -pillarOffset],
    [-pillarOffset, -pillarOffset],
  ];

  positions.forEach((pos) => {
    const pillarGeometry = new THREE.CylinderGeometry(0.1, 0.1, pillarHeight, 8);
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    pillar.position.set(pos[0], pillarHeight / 2 + 0.3, pos[1]);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);
  });

  // 横梁
  const beamGeometry = new THREE.BoxGeometry(2.8, 0.15, 0.15);
  const beamPositions = [
    { x: 0, z: -pillarOffset, rot: 0 },
    { x: 0, z: pillarOffset, rot: 0 },
    { x: -pillarOffset, z: 0, rot: Math.PI / 2 },
    { x: pillarOffset, z: 0, rot: Math.PI / 2 },
  ];

  beamPositions.forEach((beam) => {
    const beamMesh = new THREE.Mesh(beamGeometry, pillarMaterial);
    beamMesh.position.set(beam.x, pillarHeight + 0.3, beam.z);
    beamMesh.rotation.y = beam.rot;
    beamMesh.castShadow = true;
    group.add(beamMesh);
  });

  // 屋顶 - 四角攒尖
  const roofGeometry = new THREE.ConeGeometry(2.4, 1.5, 4);
  const roof = new THREE.Mesh(roofGeometry, roofMaterial);
  roof.position.y = pillarHeight + 1.0;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  // 屋脊装饰
  const ridgeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    roughness: 0.3,
    metalness: 0.6,
  });

  const ridgePositions = [
    { x: 1.5, z: 0 },
    { x: -1.5, z: 0 },
    { x: 0, z: 1.5 },
    { x: 0, z: -1.5 },
  ];

  ridgePositions.forEach((pos) => {
    const ridgeGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8);
    const ridge = new THREE.Mesh(ridgeGeometry, ridgeMaterial);
    ridge.position.set(pos.x, pillarHeight + 1.2, pos.z);
    ridge.rotation.z = pos.x !== 0 ? Math.PI / 2 : 0;
    ridge.rotation.x = pos.z !== 0 ? Math.PI / 2 : 0;
    ridge.castShadow = true;
    group.add(ridge);
  });

  // 宝顶
  const topGeometry = new THREE.SphereGeometry(0.25, 16, 8);
  const top = new THREE.Mesh(topGeometry, ridgeMaterial);
  top.position.y = pillarHeight + 1.8;
  top.castShadow = true;
  group.add(top);

  return group;
}

// 长廊 - 延伸的走廊结构
function createCorridor(group: THREE.Group): THREE.Group {
  // 柱子材质
  const pillarMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b0000,
    roughness: 0.6,
    metalness: 0.1,
  });

  // 屋顶材质
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x2f4f4f,
    roughness: 0.7,
    metalness: 0.05,
  });

  // 地面材质
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0xd3d3d3,
    roughness: 0.8,
    metalness: 0,
  });

  // 地面
  const floorGeometry = new THREE.BoxGeometry(4, 0.1, 0.8);
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.position.y = 0.05;
  floor.receiveShadow = true;
  group.add(floor);

  // 柱子 - 两侧排列
  const pillarHeight = 2.8;
  const pillarPositions = [-1.8, -0.6, 0.6, 1.8];

  pillarPositions.forEach((x) => {
    // 左侧柱子
    const leftPillarGeometry = new THREE.CylinderGeometry(0.06, 0.06, pillarHeight, 8);
    const leftPillar = new THREE.Mesh(leftPillarGeometry, pillarMaterial);
    leftPillar.position.set(x, pillarHeight / 2 + 0.1, 0.3);
    leftPillar.castShadow = true;
    group.add(leftPillar);

    // 右侧柱子
    const rightPillar = new THREE.Mesh(leftPillarGeometry, pillarMaterial);
    rightPillar.position.set(x, pillarHeight / 2 + 0.1, -0.3);
    rightPillar.castShadow = true;
    group.add(rightPillar);

    // 连接梁
    if (x < 1.8) {
      const beamGeometry = new THREE.BoxGeometry(1.3, 0.08, 0.06);
      const beam = new THREE.Mesh(beamGeometry, pillarMaterial);
      beam.position.set(x + 0.6, pillarHeight - 0.2, 0.3);
      beam.castShadow = true;
      group.add(beam);

      const beam2 = new THREE.Mesh(beamGeometry, pillarMaterial);
      beam2.position.set(x + 0.6, pillarHeight - 0.2, -0.3);
      beam2.castShadow = true;
      group.add(beam2);
    }
  });

  // 屋顶
  const roofGeometry = new THREE.CylinderGeometry(0.5, 0.5, 4, 3, 1, false, 0, Math.PI);
  const roof = new THREE.Mesh(roofGeometry, roofMaterial);
  roof.position.y = pillarHeight + 0.3;
  roof.rotation.z = Math.PI / 2;
  roof.scale.set(1, 0.6, 1);
  roof.castShadow = true;
  group.add(roof);

  // 屋顶边缘
  const edgeGeometry = new THREE.BoxGeometry(4.2, 0.1, 0.9);
  const edge = new THREE.Mesh(edgeGeometry, roofMaterial);
  edge.position.y = pillarHeight + 0.1;
  edge.castShadow = true;
  group.add(edge);

  // 栏杆
  const railHeight = 0.9;
  const railPositions = [-1.8, -0.6, 0.6, 1.8];
  railPositions.forEach((x) => {
    if (x < 1.8) {
      const railGeometry = new THREE.BoxGeometry(1.2, 0.05, 0.04);
      const railTop = new THREE.Mesh(railGeometry, pillarMaterial);
      railTop.position.set(x + 0.6, railHeight, 0.35);
      group.add(railTop);

      const railBottom = new THREE.Mesh(railGeometry, pillarMaterial);
      railBottom.position.set(x + 0.6, railHeight - 0.4, 0.35);
      group.add(railBottom);

      // 栏杆柱子
      for (let i = 0; i < 4; i++) {
        const postGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6);
        const post = new THREE.Mesh(postGeometry, pillarMaterial);
        post.position.set(x + i * 0.4, railHeight - 0.2, 0.35);
        group.add(post);
      }

      // 另一侧栏杆
      const railTop2 = new THREE.Mesh(railGeometry, pillarMaterial);
      railTop2.position.set(x + 0.6, railHeight, -0.35);
      group.add(railTop2);

      const railBottom2 = new THREE.Mesh(railGeometry, pillarMaterial);
      railBottom2.position.set(x + 0.6, railHeight - 0.4, -0.35);
      group.add(railBottom2);

      for (let i = 0; i < 4; i++) {
        const postGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6);
        const post = new THREE.Mesh(postGeometry, pillarMaterial);
        post.position.set(x + i * 0.4, railHeight - 0.2, -0.35);
        group.add(post);
      }
    }
  });

  return group;
}
