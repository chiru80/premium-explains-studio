/**
 * Detailed 3D Modern Bank Branch & Vault Hall (Remitter & Beneficiary Banks)
 */
import { createLedgerTerminal } from '../banking/ledger-terminal.js';

export function createBankBranch(THREE, mats, {
  bankName = 'REMITTER BANK',
  accentHex = '#3B82F6',
  initialBalance = 12500,
} = {}) {
  const group = new THREE.Group();

  // Polished veined marble floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mats.polishedMarble);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Stone architectural walls & coffered ceiling
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6.5), mats.bankWallStone);
  backWall.position.set(0, 3.25, -4.5);
  backWall.receiveShadow = true;
  group.add(backWall);

  for (const sx of [-5.5, 5.5]) {
    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.5), mats.bankWallStone);
    sideWall.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    sideWall.position.set(sx, 3.25, 0);
    group.add(sideWall);
  }

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mats.bankWallStone);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 5.6;
  group.add(ceiling);

  // Architectural columns + vertical accent lights
  const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });
  for (const px of [-3.4, 3.4]) {
    for (const pz of [-3.2, 0.4]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 5.6, 0.62), mats.polishedMarble);
      col.position.set(px, 2.8, pz);
      col.castShadow = true;
      group.add(col);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.8, 0.06), accentMat);
      strip.position.set(px + (px < 0 ? 0.32 : -0.32), 2.7, pz + 0.28);
      group.add(strip);
    }
  }

  // Overhead ceiling light panels
  for (const lz of [-2.4, 0.2]) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 0.45),
      new THREE.MeshBasicMaterial({ color: 0xf1f5f9 })
    );
    panel.rotation.x = Math.PI / 2;
    panel.position.set(0, 5.55, lz);
    group.add(panel);
  }

  // Vault Security Door in rear center
  const vaultFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.3), mats.anodizedMetal);
  vaultFrame.position.set(0, 1.6, -4.35);
  group.add(vaultFrame);
  const vaultWheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 12, 32), mats.brushedBrass);
  vaultWheel.position.set(0, 1.65, -4.16);
  group.add(vaultWheel);

  // Foreground Glass Security Counter + Core Ledger Terminal
  const glassBarrier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.05), mats.architecturalGlass);
  glassBarrier.position.set(0, 1.32, 0.65);
  group.add(glassBarrier);

  const terminal = createLedgerTerminal(THREE, mats, {
    bankName,
    accentHex,
    initialBalance,
  });
  terminal.group.position.set(0, 0, -0.35);
  group.add(terminal.group);

  // Practical interior light
  const bankLight = new THREE.PointLight(0xe0f2fe, 14, 12, 1.5);
  bankLight.position.set(0, 4.2, 0.2);
  group.add(bankLight);

  return { group, terminal, vaultWheel };
}
