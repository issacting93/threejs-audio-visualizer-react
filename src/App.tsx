import AudioVisualizerDemo from './components/AudioVisualizerDemo';
import ErrorBoundary from './components/ErrorBoundary';
import { AudioVisualizerProvider } from './contexts/AudioVisualizerContext';
import './App.css';

function App() {
  return (
    <ErrorBoundary>
      <div className="App">
        <AudioVisualizerProvider>
          <AudioVisualizerDemo />
        </AudioVisualizerProvider>
      </div>
    </ErrorBoundary>
  );
}

export default App;
