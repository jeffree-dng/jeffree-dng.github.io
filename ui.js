/* Common outline icons, with visible or accessible text on each control. */
window.KomaIcon = (() => {
 const paths = {
  elements:'M7 2 2 10h10ZM21 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 14h7v7H3ZM17 13l5 4-5 5-5-5Z',
  home:'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  align:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM9 3v18M15 3v18M3 9h18M3 15h18',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  portrait:'M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM8.8 9a3.2 3.2 0 1 1 6.4 0 3.2 3.2 0 1 1-6.4 0ZM6.5 20c0-7.5 11-7.5 11 0',
  collage:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM10 3v18m0-10h11',
  photos:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 3.5 3.5L16 11l5 5M8 8h.02M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  text:'M4 7V4h16v3m-8-3v16m-4 0h8',
  style:'M12 3a9 9 0 1 0 0 18c3 0-.7-5 3-5h2a4 4 0 0 0 4-4 9 9 0 0 0-9-9ZM7.4 12.7a.7.7 0 1 0-1.4 0 .7.7 0 1 0 1.4 0ZM9.6 8.5a.7.7 0 1 0-1.4 0 .7.7 0 1 0 1.4 0ZM14.5 7.5a.7.7 0 1 0-1.4 0 .7.7 0 1 0 1.4 0ZM18 11a.7.7 0 1 0-1.4 0 .7.7 0 1 0 1.4 0Z',
  size:'M3 8V4q0-1 1-1h4m8 0h4q1 0 1 1v4m0 8v4q0 1-1 1h-4m-8 0H4q-1 0-1-1v-4M8 7h8v10H8z',
  layers:'m2 8 10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  undo:'M4 11h10a6 6 0 0 1 6 6v2M9 6l-5 5 5 5',
  redo:'M20 11H10a6 6 0 0 0-6 6v2M15 6l5 5-5 5',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  shrink:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  edit:'M5 14 16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L10 19l-7 2ZM14 5l5 5',
  plus:'M5 12h14M12 5v14',
  close:'M6 6l12 12M6 18 18 6',
  tune:'M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M6 4h4v4H6zM13 10h4v4h-4zM8 16h4v4H8z',
  lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
  unlock:'M7 10V7a5 5 0 0 1 10 0M5 10h14v11H5zM12 14v3',
  eye:'M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  off:'M3 3l18 18M6 7s-2 1.5-4 5c3 5 8 9 15 6M10 5c6-1 10 3 12 7l-2 3M10 10a3 3 0 0 0 4 4',
  check:'M4 12l5 5L20 6'
 };
 return name => {
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  for(const [key,value] of Object.entries({'class':'icon',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':'1.8','aria-hidden':'true'}))svg.setAttribute(key,value);
  p.setAttribute('d',paths[name]);svg.append(p);return svg
 }
})();

