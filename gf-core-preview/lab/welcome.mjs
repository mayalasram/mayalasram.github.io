export const routes=Object.freeze(['welcome','identity','studio','worlds','culture','trace','passport','lab']);
export function routeFor(value){return routes.includes(value)?value:'welcome'}
export function mountWelcome({root,panels,onRoute}){
 let current='welcome';
 function go(value){current=routeFor(value);for(const panel of panels)panel.hidden=panel.dataset.route!==current;for(const b of root.querySelectorAll('[data-go]'))b.setAttribute('aria-current',b.dataset.go===current?'page':'false');onRoute?.(current);const heading=panels.find(p=>p.dataset.route===current)?.querySelector('h2');heading?.focus();}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});go('welcome');return {go,get current(){return current}};
}
