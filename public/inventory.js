export class Inventory {
 constructor(initial={}){this.items={food:0,water:0,medkit:0,fuel:0,...initial};}
 add(name,amount=1){this.items[name]=(this.items[name]||0)+amount;return this.items[name]}
 consume(name,amount=1){if((this.items[name]||0)<amount)return false;this.items[name]-=amount;return true}
 serialize(){return {...this.items}}
 restore(data={}){this.items={...this.items,...data};return this.items}
}
export function createInventoryState(initial={}){const model=new Inventory(initial);return new Proxy(model.items,{get:(target,key)=>key==='serialize'?()=>model.serialize():key==='restore'?data=>model.restore(data):target[key],set:(target,key,value)=>{target[key]=value;return true}})}
