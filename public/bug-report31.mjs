export function makeReporter({limit=50, now=()=>new Date().toISOString()}={}) {
 const entries=[];
 return {record(kind, detail){const message=String(detail??'Unknown error').replace(/https?:\/\/\S+/gi,'[url]').replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[email]').slice(0,500); entries.push({kind:String(kind).slice(0,40),message,time:now()}); if(entries.length>limit)entries.shift();},snapshot(){return {checkpoint:32,entries:entries.map(e=>({...e}))};},clear(){entries.length=0;}};
}
