import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Intercept all fetch requests globally to inject Gemini API Key and Model headers
const originalFetch = window.fetch;
window.fetch = async function (input, init) {
  const url = typeof input === "string" 
    ? input 
    : input instanceof URL 
      ? input.toString() 
      : (input as Request).url;
      
  if (url.startsWith("/api/")) {
    const apiKey = localStorage.getItem("gemini_api_key") || "";
    const modelName = localStorage.getItem("gemini_model") || "gemini-3.5-flash";

    init = init || {};
    init.headers = init.headers || {};

    if (init.headers instanceof Headers) {
      if (apiKey) init.headers.set("x-api-key", apiKey);
      init.headers.set("x-model-name", modelName);
    } else if (Array.isArray(init.headers)) {
      if (apiKey) init.headers.push(["x-api-key", apiKey]);
      init.headers.push(["x-model-name", modelName]);
    } else {
      if (apiKey) (init.headers as Record<string, string>)["x-api-key"] = apiKey;
      (init.headers as Record<string, string>)["x-model-name"] = modelName;
    }
  }
  return originalFetch(input, init);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
