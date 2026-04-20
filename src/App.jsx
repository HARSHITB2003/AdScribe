import { useReducer } from 'react';
import UploadScreen from './components/UploadScreen';
import DiagnoseScreen from './components/DiagnoseScreen';
import ReportScreen from './components/ReportScreen';
import { sampleAccountSummary } from './lib/sample';

const initialState = {
  phase: 'upload',
  summary: null,
  useSample: false,
  report: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'start':
      return {
        ...state,
        phase: 'diagnosing',
        summary: action.useSample ? sampleAccountSummary : action.summary,
        useSample: Boolean(action.useSample),
      };
    case 'report_ready':
      return { ...state, phase: 'report', report: action.report };
    case 'restart':
      return initialState;
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-paper)' }}>
      <TopBar />
      {state.phase === 'upload' && (
        <UploadScreen onStart={({ summary, useSample }) => dispatch({ type: 'start', summary, useSample })} />
      )}
      {state.phase === 'diagnosing' && (
        <DiagnoseScreen
          summary={state.summary}
          useSample={state.useSample}
          onComplete={(report) => dispatch({ type: 'report_ready', report })}
        />
      )}
      {state.phase === 'report' && (
        <ReportScreen
          summary={state.summary}
          report={state.report}
          onRestart={() => dispatch({ type: 'restart' })}
        />
      )}
    </div>
  );
}

function TopBar() {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        padding: '20px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      <div className="serif text-ink" style={{ fontSize: 18, fontWeight: 500 }}>
        adscribe.
      </div>
      <div className="mono text-pencil" style={{ fontSize: 11, letterSpacing: 0.4, textTransform: 'uppercase' }}>
        google ads intelligence
      </div>
    </div>
  );
}
