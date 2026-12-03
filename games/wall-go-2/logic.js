export const N=7;
export const edge=(a,b)=>a<b?`${a}-${b}`:`${b}-${a}`;
export function neighbors(a){const r=Math.floor(a/N),c=a%N;return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&y<N&&x>=0&&x<N).map(([y,x])=>y*N+x)}
export function fresh(starter=0){return {pieces:[[8,40],[12,36]],walls:[],turn:starter,phase:'place',placements:[starter,1-starter,1-starter,starter],moves:0,done:false};}
export function regions(g){let seen=new Set(),out=[];for(let i=0;i<49;i++){if(seen.has(i))continue;let cells=[i];seen.add(i);for(let j=0;j<cells.length;j++)for(const n of neighbors(cells[j]))if(!seen.has(n)&&!g.walls.includes(edge(cells[j],n))){seen.add(n);cells.push(n)}const owners=[0,1].filter(p=>g.pieces[p].some(x=>cells.includes(x)));out.push({cells,owners});}return out}
export function score(g){const s=[0,0],largest=[0,0];for(const region of regions(g)){if(region.owners.length===1){const p=region.owners[0];s[p]+=region.cells.length;largest[p]=Math.max(largest[p],region.cells.length)}else if(region.owners.length===2){const pieces=g.pieces.flat().filter(x=>region.cells.includes(x));const immobile=pieces.every(x=>!neighbors(x).some(n=>!g.walls.includes(edge(x,n))&&!g.pieces.flat().includes(n)));if(immobile)for(const p of [0,1])s[p]+=g.pieces[p].filter(x=>region.cells.includes(x)).length;}}return {s,largest}}
export function reachable(g,from){
 const owner=g.pieces.findIndex(p=>p.includes(from));
 if(owner<0)return [];
 const square=g.pieces[owner].indexOf(from)>=2;
 const occupied=g.pieces.flat(),dest=new Set();
 for(const first of neighbors(from)){
  if(occupied.includes(first)||g.walls.includes(edge(from,first)))continue;
  dest.add(first);
  for(const second of neighbors(first)){
   if(second===from||occupied.includes(second)||g.walls.includes(edge(first,second)))continue;
   const d1=first-from,d2=second-first;
   if(square?d1===d2:Math.abs(d1)!==Math.abs(d2))dest.add(second);
  }
 }
 return [...dest];
}
export function legalWalls(g,x){return neighbors(x).filter(n=>!g.walls.includes(edge(x,n))).map(n=>edge(x,n))}
export function canPlay(g,p){return g.pieces[p].some(x=>reachable(g,x).some(y=>legalWalls(g,y).length))}
export function action(g,a){if(!g||g.done||!a)return false;const p=g.turn,occupied=g.pieces.flat();if(g.phase==='place'){if(a.type!=='place'||!Number.isInteger(a.cell)||a.cell<0||a.cell>=49||occupied.includes(a.cell))return false;g.pieces[p].push(a.cell);g.placements.shift();if(g.placements.length)g.turn=g.placements[0];else{g.phase='move';g.turn=g.starter;}return true}
if(g.phase==='move'){if(a.type!=='move'||!g.pieces[p].includes(a.from)||!reachable(g,a.from).includes(a.to)||!legalWalls(g,a.to).length)return false;g.pieces[p][g.pieces[p].indexOf(a.from)]=a.to;g.selected=a.to;g.phase='wall';return true}
if(g.phase==='wall'){if(a.type!=='wall'||!legalWalls(g,g.selected).includes(a.edge))return false;g.walls.push(a.edge);g.moves++;delete g.selected;g.phase='move';const mixed=regions(g).some(r=>r.owners.length===2);if(!mixed){g.done=true;return true}g.turn=1-p;if(!canPlay(g,g.turn))g.turn=p;if(!canPlay(g,g.turn))g.done=true;return true}return false}
export function create(starter){const g=fresh(starter);g.starter=starter;return g}
// A territory estimate combines secured areas with the distance to contested cells.
function evaluate(g,player){
 const distances=[0,1].map(p=>{const dist=Array(49).fill(Infinity),queue=[];for(const x of g.pieces[p]){dist[x]=0;queue.push(x)}for(let i=0;i<queue.length;i++){const x=queue[i];for(const n of neighbors(x))if(!g.walls.includes(edge(x,n))&&dist[n]>dist[x]+1){dist[n]=dist[x]+1;queue.push(n)}}return dist});
 let value=0;for(let i=0;i<49;i++){const a=distances[player][i],b=distances[1-player][i];if(a<b)value+=Number.isFinite(b)?1:3;else if(b<a)value-=Number.isFinite(a)?1:3;}
 const {s}=score(g);return value+(s[player]-s[1-player])*2;
}
function candidates(g){
 if(g.phase==='place')return Array.from({length:49},(_,cell)=>cell).filter(cell=>!g.pieces.flat().includes(cell)).map(cell=>({type:'place',cell}));
 if(g.phase==='wall')return legalWalls(g,g.selected).map(edge=>({type:'wall',edge}));
 const moves=[];for(const from of g.pieces[g.turn])for(const to of reachable(g,from))if(legalWalls(g,to).length)moves.push({type:'move',from,to});return moves;
}
export function ai(g,difficulty='medio'){
 const choices=candidates(g);if(!choices.length)return null;
 if(difficulty==='basico')return choices[Math.floor(Math.random()*choices.length)];
 const player=g.turn;
 const ranked=choices.map(choice=>{
  const next=structuredClone(g);if(!action(next,choice))return {choice,value:-Infinity};
  // Judge a move together with its best mandatory wall.
  let value;if(choice.type==='move'){
   value=-Infinity;for(const wall of candidates(next)){const after=structuredClone(next);action(after,wall);value=Math.max(value,evaluate(after,player))}
  }else value=evaluate(next,player);
  return {choice,value};
 }).sort((a,b)=>b.value-a.value);
 if(difficulty==='medio'){const pool=ranked.slice(0,Math.min(4,ranked.length));return pool[Math.floor(Math.random()*pool.length)].choice}
 return ranked[0].choice;
}
