import { useEffect, useRef, useState } from 'react';
import { SceneCore } from '../../scene/three/SceneCore';
import { useSceneStore } from '../../core/store/useSceneStore';
import * as THREE from 'three';

export const SceneController = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { objects, setActive, initializeObjects, randomizePositions } = useSceneStore();
  const sceneRef = useRef<SceneCore | null>(null);
  const [isRealTime, setIsRealTime] = useState(false);
  const [isPointerDown, setIsPointerDown] = useState(false);

  // Инициализация
  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = new SceneCore(canvasRef.current);
    sceneRef.current = scene;
    initializeObjects();
    
    return () => {
      scene.cleanup();
    };
  }, []);

  // Обновление объектов
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    
    objects.forEach(obj => {
      if (!scene.objects.has(obj.id)) {
        scene.addObject(obj);
      } else {
        scene.updateObject(obj);
      }
    });
    
    scene.render();
  }, [objects]);

  // Real-time таймер
  useEffect(() => {
    if (!isRealTime) return;
    
    const interval = setInterval(() => {
      randomizePositions();
    }, 2000);
    
    return () => clearInterval(interval);
  }, [isRealTime, randomizePositions]);

  // Обработка начала касания/клика
  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    setIsPointerDown(true);
    event.currentTarget.setPointerCapture(event.pointerId); // Важно для touch
    
    const scene = sceneRef.current;
    if (!scene) return;

    const rect = canvasRef.current!.getBoundingClientRect();
    const mouse = new THREE.Vector2();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, scene.camera);

    const sceneObjects = Array.from(scene.objects.values());
    const intersects = raycaster.intersectObjects(sceneObjects, true);
    
    if (intersects.length > 0) {
      const clickedId = intersects[0].object.userData.id;
      setActive(clickedId);
      
      // Визуальный feedback для touch (опционально)
      event.currentTarget.style.opacity = '0.9';
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    setIsPointerDown(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
    event.currentTarget.style.opacity = '1';
  };

  return (
    <div>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => setIsPointerDown(false)} // Если палец ушёл за пределы
        width={800}
        height={600}
        style={{ 
          border: '1px solid #ccc', 
          display: 'block',
          touchAction: 'none', // Отключаем браузерную обработку тача (зум, скролл)
          userSelect: 'none',  // Запрещаем выделение текста
          WebkitTapHighlightColor: 'transparent', // Убираем синее подстветчивание на iOS
          cursor: isPointerDown ? 'grabbing' : 'grab',
          transition: 'opacity 0.1s'
        }}
      />
      <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
        <button 
          onClick={() => setIsRealTime(!isRealTime)}
          style={{ padding: '8px 15px' }}
        >
          {isRealTime ? 'Остановить' : 'Запустить'} real-time
        </button>
        <button 
          onClick={initializeObjects}
          style={{ padding: '8px 15px' }}
        >
          Сбросить сцену
        </button>
      </div>
    </div>
  );
};
