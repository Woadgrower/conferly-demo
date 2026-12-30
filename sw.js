(function delegateWorker(){
  const url=file=>new URL(file,self.registration.scope).href;
  const name='delegate:'+self.registration.scope;
  const files=['index.html','app.webmanifest','192.png','512.png'].map(url);
  async function load(key){
    const response=await fetch(key,{cache:'no-store',credentials:'omit',redirect:'error'});
    if(!response.ok||key===files[0]&&!(await response.clone().text()).startsWith('<!doctype html><!--delegate-app-->'))throw Error('Release unavailable');
    await (await caches.open(name)).put(key,response.clone());
    return response;
  }
  self.oninstall=e=>e.waitUntil(Promise.all(files.map(load)).then(()=>self.skipWaiting()));
  self.onactivate=e=>e.waitUntil(self.clients.claim());
  self.onfetch=e=>{
    const address=e.request.url.split('#')[0];
    const key=address===url('./')?files[0]:address;
    if(e.request.method==='GET'&&files.includes(key))e.respondWith(load(key).catch(async()=>await (await caches.open(name)).match(key)||Response.error()));
  };
})()