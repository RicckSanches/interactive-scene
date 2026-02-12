export type ObjectState = 'active' | 'inactive';

export interface SceneObject{
  id: string;
  position: [number, number, number]; // x, y, z
  state: ObjectState;
}
