import React from 'react';

export const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[100] bg-[#000000] flex items-center justify-center">
      <img
        src="/universal-band-logo.jpg"
        alt="Universal Band"
        className="w-48 h-48 object-contain select-none"
      />
    </div>
  );
};
