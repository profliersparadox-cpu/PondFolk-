import React from 'react';
import { GameStateProvider } from './context/GameStateContext';
import { PondEvidenceProvider } from './components/pondos/PondEvidenceContext';
import { PondStoryProvider } from './components/pondos/PondStoryContext';
import { PondMailAchProvider } from './components/pondos/PondMailAchContext';
import { PondOSDesktop } from './components/pondos/PondOSDesktop';
import { BirthdayCinematic } from './components/BirthdayCinematic';
import { GameToastShelf } from './components/GameToastShelf';
import { ObjectReceivedModal } from './components/ObjectShowcase';

export default function App() {
  return (
    <GameStateProvider>
      <PondEvidenceProvider>
        <PondStoryProvider>
          <PondMailAchProvider>
            <main className="relative w-screen h-screen overflow-hidden bg-[#2C2119]">
              <PondOSDesktop />
              <BirthdayCinematic />
              <ObjectReceivedModal />
              <GameToastShelf />
            </main>
          </PondMailAchProvider>
        </PondStoryProvider>
      </PondEvidenceProvider>
    </GameStateProvider>
  );
}
