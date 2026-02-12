import { SceneController } from './ui/components/SceneController';

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Интерактивная сцена (Тестовое)</h1>
      <SceneController />
      <p style={{ marginTop: '10px', fontSize: '14px' }}>
        Кликай по объектам. Консоль для отладки.
      </p>
    </div>
  );
}

export default App;
