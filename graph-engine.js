/* Aql Thani v38.2 — explainable local knowledge graph. */
(function(g){'use strict';
 function build(items,similarity,options={}){
  const limit=Math.max(2,Math.min(60,Number(options.limit)||36));
  const list=(items||[]).filter(x=>x&&!x.deletedAt).slice().sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0)).slice(0,limit);
  const ids=new Set(list.map(x=>String(x.id))),nodes=list.map((item,index)=>({id:String(item.id),item,index,degree:0})),byId=new Map(nodes.map(n=>[n.id,n])),edges=[],seen=new Set();
  const add=(a,b,score,kind)=>{if(!a||!b||a.id===b.id)return;const key=[a.id,b.id].sort().join('\u0000');if(seen.has(key))return;seen.add(key);edges.push({source:a.id,target:b.id,score:Math.max(0,Math.min(1,Number(score)||0)),kind});a.degree++;b.degree++};
  for(const node of nodes)for(const id of node.item.relatedIds||[]){if(String(id)<=node.id||!ids.has(String(id)))continue;add(node,byId.get(String(id)),1,'saved')}
  const candidates=[];
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j];if(seen.has([a.id,b.id].sort().join('\u0000')))continue;const score=Number(similarity(a.item,b.item))||0;if(score>=.12)candidates.push({a,b,score})}
  candidates.sort((a,b)=>b.score-a.score);const maxEdges=Math.max(12,Math.min(90,Number(options.maxEdges)||72));
  for(const p of candidates){if(edges.length>=maxEdges)break;if(p.a.degree>=4||p.b.degree>=4)continue;add(p.a,p.b,p.score,'suggested')}
  const width=800,height=520,cx=width/2,cy=height/2,rx=nodes.length<=1?0:300,ry=nodes.length<=1?0:190;
  nodes.forEach((n,i)=>{const angle=(Math.PI*2*i/Math.max(1,nodes.length))-Math.PI/2;n.x=cx+Math.cos(angle)*rx;n.y=cy+Math.sin(angle)*ry});
  return{nodes,edges,stats:{items:nodes.length,links:edges.length,saved:edges.filter(e=>e.kind==='saved').length,suggested:edges.filter(e=>e.kind==='suggested').length,isolated:nodes.filter(n=>!n.degree).length},width,height};
 }
 g.AqlGraphEngine=Object.freeze({build});
})(window);
