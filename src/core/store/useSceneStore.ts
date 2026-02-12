import { create } from 'zustand';
import type { SceneObject } from '../models/types';

interface SceneStore {
  objects: SceneObject[];
  activeId: string | null;
  setActive: (id: string) => void;
  initializeObjects: () => void;
  randomizePositions: () => void;  // <- с "s" на конце
  resetObjects: () => void;
}

export const useSceneStore = create<SceneStore>((set) => ({
  objects: [],
  activeId: null,
  setActive: (id) => set((state) => ({
    activeId: state.activeId === id ? null : id,
    objects: state.objects.map(obj => ({
      ...obj,
      state: obj.id === id && obj.state === 'inactive' ? 'active' : 'inactive'
    }))
  })),
  initializeObjects: () => set({
    objects: Array.from({ length: 7 }, (_, i) => ({
      id: `obj-${i}`,
      position: [i * 3 - 9, 0, 0],
      state: 'inactive'
    }))
  }),
  randomizePositions: () => set((state) => ({  // <- с "s"
    objects: state.objects.map(obj => 
      Math.random() > 0.7 ? { 
        ...obj, 
        position: [
          Math.random() * 12 - 6, 
          Math.random() * 6 - 3, 
          0
        ] 
      } : obj
    )
  })),
  resetObjects: () => set((state) => ({
    objects: state.objects.map((obj, i) => ({
      ...obj,
      position: [i * 3 - 9, 0, 0],
      state: 'inactive'
    })),
    activeId: null
  }))
}));
