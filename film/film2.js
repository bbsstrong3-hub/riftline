/* PART 2 boot: FSET 'T' = temple (dusk, night), 'B' = underground base */
window.FILMINIT=async(w,h)=>{document.querySelectorAll('body > *').forEach(e=>{if(e.tagName!=='SCRIPT'&&e.id!=='c')e.style.display='none';});acc=acc||normalize(defData());acc.settings.quality='high';F.SET=window.FSET||'B';F.init(w,h);
  if(F.SET==='B'){await F.buildBase();F.baseFog();}else if(F.SET==='C')await F.buildCity();else await F.buildSet();await F.initFx();
  await needAssets(['ch_kr2','ch_mecop','ch_nova','ch_specter','ch_bastion','ch_medic'].concat(F.moreCh||[],gunKeys(['lance','wraith','viper','wasp'])));await F.initMachines();if(F.stage)await F.stage();if(F.fonts)await F.fonts();};
