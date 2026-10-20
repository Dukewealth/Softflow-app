import React from 'react'; import ReactDOM from 'react-dom/client'; import App from './App.jsx'; import './index.css'; import { MotionConfig } from 'framer-motion'
import { registerSW } from 'virtual:pwa-register'; registerSW({ immediate: true })
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><MotionConfig reducedMotion="user"><App/></MotionConfig></React.StrictMode>)
