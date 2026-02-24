import * as THREE from 'three';

// 树木模型生成器 - 3种不同树种
export function createTree(variant: number): THREE.Group {
  const group = new THREE.Group();

  switch (variant) {
    case 0:
      return createPineTree(group);
    case 1:
      return createWillowTree(group);
    case 2:
      return createPhoenixTree(group);
    default:
      return createPineTree(group);
  }
}

// 古松 - 苍劲有力，针叶形态
function createPineTree(group: THREE.Group): THREE.Group {
  // 树干材质
  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a3728,
    roughness: 0.95,
    metalness: 0,
  });

  // 针叶材质
  const needleMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a4a1a,
    roughness: 0.8,
    metalness: 0,
  });

  // 主干 - 粗壮弯曲
  const trunkGeometry = new THREE.CylinderGeometry(0.15, 0.25, 2.5, 8);
  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
  trunk.position.y = 1.25;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // 分支 - 水平伸展
  const branchPositions = [
    { y: 1.8, angle: 0, length: 0.8 },
    { y: 2.0, angle: Math.PI / 2, length: 0.7 },
    { y: 1.9, angle: Math.PI, length: 0.75 },
    { y: 2.1, angle: -Math.PI / 2, length: 0.6 },
  ];

  branchPositions.forEach((branch) => {
    const branchGeometry = new THREE.CylinderGeometry(0.05, 0.1, branch.length, 6);
    const branchMesh = new THREE.Mesh(branchGeometry, trunkMaterial);
    branchMesh.position.y = branch.y;
    branchMesh.rotation.z = Math.PI / 2;
    branchMesh.rotation.y = branch.angle;
    branchMesh.position.x = Math.cos(branch.angle) * branch.length / 2;
    branchMesh.position.z = Math.sin(branch.angle) * branch.length / 2;
    branchMesh.castShadow = true;
    group.add(branchMesh);
  });

  // 树冠 - 多层锥形模拟针叶
  const crownLevels = [
    { y: 2.2, size: 1.2, scaleY: 0.6 },
    { y: 2.6, size: 0.9, scaleY: 0.7 },
    { y: 3.0, size: 0.6, scaleY: 0.8 },
    { y: 3.3, size: 0.4, scaleY: 0.9 },
  ];

  crownLevels.forEach((level) => {
    const crownGeometry = new THREE.ConeGeometry(level.size, 1.2, 8);
    const crown = new THREE.Mesh(crownGeometry, needleMaterial);
    crown.position.y = level.y;
    crown.scale.y = level.scaleY;
    crown.castShadow = true;
    crown.receiveShadow = true;
    group.add(crown);
  });

  return group;
}

// 垂柳 - 柔美下垂
function createWillowTree(group: THREE.Group): THREE.Group {
  // 树干材质
  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x5a4a3a,
    roughness: 0.9,
    metalness: 0,
  });

  // 柳叶材质
  const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x6b8e23,
    roughness: 0.7,
    metalness: 0,
    transparent: true,
    opacity: 0.9,
  });

  // 主干
  const trunkGeometry = new THREE.CylinderGeometry(0.12, 0.2, 2.8, 8);
  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
  trunk.position.y = 1.4;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // 主要枝条
  const mainBranches = [
    { angle: 0, height: 2.5 },
    { angle: Math.PI / 3, height: 2.6 },
    { angle: (Math.PI * 2) / 3, height: 2.4 },
    { angle: Math.PI, height: 2.5 },
    { angle: (-Math.PI * 2) / 3, height: 2.3 },
    { angle: -Math.PI / 3, height: 2.4 },
  ];

  mainBranches.forEach((branch) => {
    // 枝条
    const branchGeometry = new THREE.CylinderGeometry(0.02, 0.06, 1.5, 4);
    const branchMesh = new THREE.Mesh(branchGeometry, trunkMaterial);
    branchMesh.position.y = branch.height;
    branchMesh.rotation.z = Math.PI / 3;
    branchMesh.rotation.y = branch.angle;
    branchMesh.position.x = Math.cos(branch.angle) * 0.4;
    branchMesh.position.z = Math.sin(branch.angle) * 0.4;
    branchMesh.castShadow = true;
    group.add(branchMesh);

    // 下垂的柳条
    for (let i = 0; i < 8; i++) {
      const leafGeometry = new THREE.CylinderGeometry(0.005, 0.01, 0.8 + Math.random() * 0.5, 4);
      const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
      const leafAngle = branch.angle + (Math.random() - 0.5) * 0.5;
      const leafDist = 0.3 + i * 0.1;
      leaf.position.set(
        Math.cos(leafAngle) * leafDist,
        branch.height - 0.5 - i * 0.1,
        Math.sin(leafAngle) * leafDist
      );
      leaf.rotation.z = (Math.random() - 0.5) * 0.3;
      leaf.rotation.x = (Math.random() - 0.5) * 0.3;
      group.add(leaf);
    }
  });

  // 顶部树冠
  const crownGeometry = new THREE.SphereGeometry(0.8, 16, 12);
  const crown = new THREE.Mesh(crownGeometry, leafMaterial);
  crown.position.y = 2.6;
  crown.scale.y = 0.5;
  crown.castShadow = true;
  group.add(crown);

  return group;
}

// 梧桐 - 宽阔大叶，高大挺拔
function createPhoenixTree(group: THREE.Group): THREE.Group {
  // 树干材质
  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b7355,
    roughness: 0.85,
    metalness: 0,
  });

  // 叶片材质
  const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x228b22,
    roughness: 0.6,
    metalness: 0,
  });

  // 主干 - 挺直
  const trunkGeometry = new THREE.CylinderGeometry(0.18, 0.22, 3.2, 8);
  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
  trunk.position.y = 1.6;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // 分支点
  const branchHeight = 2.8;
  const branchPositions = [
    { angle: 0, up: 0.3 },
    { angle: Math.PI / 2, up: 0.25 },
    { angle: Math.PI, up: 0.35 },
    { angle: -Math.PI / 2, up: 0.2 },
  ];

  branchPositions.forEach((branch) => {
    const branchGeometry = new THREE.CylinderGeometry(0.04, 0.08, 1.2, 6);
    const branchMesh = new THREE.Mesh(branchGeometry, trunkMaterial);
    branchMesh.position.y = branchHeight;
    branchMesh.rotation.z = Math.PI / 2.5;
    branchMesh.rotation.y = branch.angle;
    branchMesh.position.x = Math.cos(branch.angle) * 0.5;
    branchMesh.position.z = Math.sin(branch.angle) * 0.5;
    branchMesh.castShadow = true;
    group.add(branchMesh);
  });

  // 宽阔的树冠 - 多层扁球
  const crownLevels = [
    { y: 3.2, size: 1.8, scaleY: 0.4 },
    { y: 3.5, size: 1.4, scaleY: 0.5 },
    { y: 3.0, size: 1.6, scaleY: 0.35 },
  ];

  crownLevels.forEach((level) => {
    const crownGeometry = new THREE.SphereGeometry(level.size, 16, 12);
    const crown = new THREE.Mesh(crownGeometry, leafMaterial);
    crown.position.y = level.y;
    crown.scale.y = level.scaleY;
    crown.castShadow = true;
    crown.receiveShadow = true;
    group.add(crown);
  });

  return group;
}
