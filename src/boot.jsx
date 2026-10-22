import React from 'react'; import ReactDOM from 'react-dom/client'; import App from './App.jsx'; import './index.css'; import { MotionConfig } from 'framer-motion'
import { isNative, nativeInit } from './native'
// the PWA service worker only runs on the web; the native app bundles its files
if (!isNative) import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true })); else nativeInit()
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><MotionConfig reducedMotion="user"><App/></MotionConfig></React.StrictMode>)
