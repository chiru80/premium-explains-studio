/**
 * Reusable Transport / Infrastructure Corridor Segment (for Railway / Logistics topics).
 */
export function createCorridorSegment(THREE, mats, length = 12) {
  const group = new THREE.Group();
  const bed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, length), mats.matteConcrete);
  bed.receiveShadow = true;
  group.add(bed);
  for (const rx of [-0.7, 0.7]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, length), mats.chrome);
    rail.position.set(rx, 0.16, 0);
    group.add(rail);
  }
  return group;
}
