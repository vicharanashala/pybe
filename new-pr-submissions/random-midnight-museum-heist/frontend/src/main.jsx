import React from 'react';
import { createRoot } from 'react-dom/client';
import AuthoredStory from '../../../../client/src/learning/AuthoredStory.jsx';
import App from './App.jsx';
import './styles/theme.css';
import themeCss from './styles/theme.css?inline';

const museumShadowTheme = `
:host {
  display: block;
  color: #ece7df;
  background: #080809;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}
`;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthoredStory
      styles={[themeCss]}
      theme={museumShadowTheme}
      completionHeading="MISSION ACCOMPLISHED!"
    >
      <App />
    </AuthoredStory>
  </React.StrictMode>
);
