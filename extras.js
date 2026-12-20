function reagir(i,e){
  if(!exigerCompte()) return;
  posts[i].reactions = posts[i].reactions || {};
  posts[i].reactions[e] = (posts[i].reactions[e]||0)+1;
  afficher();
}
const afficherBase = afficher;
afficher = function(f){
  afficherBase(f);
  document.querySelectorAll('#fil .carte').forEach((c,i)=>{
    const p = posts[i]; if(!p) return;
    const r = p.reactions || {};
    const d = document.createElement('div');
    d.className = 'actions';
    d.innerHTML = ['😍','😂','😮','😢'].map(e=>
      `<button onclick="reagir(${i},'${e}')">${e} ${r[e]||0}</button>`).join('');
    c.appendChild(d);
  });
};
afficher();
