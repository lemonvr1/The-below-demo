export const DEFAULT_SETTINGS=Object.freeze({scareIntensity:'Low',turn:'Smooth',sensitivity:1,seated:false,quality:'Medium',adaptivePerformance:true,shadows:true,weatherEffects:true,masterVolume:.8,musicVolume:.55});
export function readSettings(){try{return {...DEFAULT_SETTINGS,...JSON.parse(localStorage.getItem('below-settings')||'{}')}}catch{return {...DEFAULT_SETTINGS}}}
export function writeSettings(settings){localStorage.setItem('below-settings',JSON.stringify({...DEFAULT_SETTINGS,...settings}));return readSettings()}
