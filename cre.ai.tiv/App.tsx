import React from 'react';
import { AppProvider } from './context/AppContext';
import MainLayout from './components/MainLayout';

const CrucibleFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="h-full w-full p-2 bg-black">
        <div className="crucible-frame h-full w-full rounded-lg overflow-hidden relative">
            {/* Optional: Add some subtle decorative elements for the bezel effect */}
            <div className="absolute top-2 left-2 w-1 h-1 bg-slate-700 rounded-full"></div>
            <div className="absolute top-2 right-2 w-1 h-1 bg-slate-700 rounded-full"></div>
            <div className="absolute bottom-2 left-2 w-1 h-1 bg-slate-700 rounded-full"></div>
            <div className="absolute bottom-2 right-2 w-1 h-1 bg-slate-700 rounded-full"></div>
            {children}
        </div>
    </div>
);


const App: React.FC = () => {
  return (
    <AppProvider>
        <CrucibleFrame>
            <MainLayout />
        </CrucibleFrame>
    </AppProvider>
  );
};

export default App;