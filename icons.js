const dark="#161937",blue="#3479f2",sun="#ffba12",red="#ff4731",green="#41cf5b",white="#fff",gray="#9399ae";
const art={
house:[[dark,"M7 0h2v1h1v1h1v1h1v1h1v1h1v1h1v1h1v2h-2v7H2V9H0V7h1V6h1V5h1V4h1V3h1V2h1V1h1z"],[white,"M4 7h8v7h-2v-4H6v4H4z"],[red,"M7 2h2v1h1v1h1v1h1v1h1v1h1v1H2V7h1V6h1V5h1V4h1V3h1z"]],
exit:[[dark,"M1 1h9v4H8V3H3v10h5v-2h2v4H1zM10 3h2v2h2v2h2v2h-2v2h-2v2h-2v-3H5V6h5z"],[red,"M6 7h5V5h1v1h1v1h1v2h-1v1h-1v1h-1V9H6z"]],
settings:[[dark,"M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2z"],[gray,"M5 3h6v2h2v6h-2v2H5v-2H3V5h2z"],[dark,"M6 5h4v1h1v4h-1v1H6v-1H5V6h1z"],[white,"M7 7h2v2H7z"]],
map:[[dark,"M0 3h2V2h2V1h3v1h3v1h2V2h2V1h2v12h-2v1h-2v1H9v-1H6v-1H4v1H2v1H0z"],[white,"M1 4h2V3h2v9H3v1H1zM11 4h2V3h2v9h-2v1h-2z"],["#ffdf87","M5 2h2v1h3v10H7v-1H5z"],[green,"M1 4h3v2H2v2H1zM7 10h3v3H7zM11 8h2V6h2v6h-2v1h-2z"],[red,"M5 6h2v1h1V6h2v1H9v2h1v1H8V9H7v1H5V9h1V7H5z"]],
book:[[dark,"M0 2h6v1h4V2h6v11h-6v1H6v-1H0z"],[blue,"M1 4h6v8H1zM9 4h6v8H9z"],[white,"M2 3h4v1h1v7H5v-1H2zM14 3h-4v1H9v7h2v-1h3z"],[gray,"M3 5h3v1H3zM3 7h3v1H3zM10 5h3v1h-3zM10 7h3v1h-3z"]],
terminal:[[dark,"M0 1h16v14H0z"],[white,"M1 2h14v2H1zM2 6h2v1h1v1h1v2H5v1H4v1H2v-1h1v-1h1V8H3V7H2z"],["#68f292","M7 11h6v1H7z"]],
mini:[["black","M2 12h11v3H2z"]],max:[["black","M1 1h14v14H1z"],["#c8c8c8","M3 5h10v8H3z"]],
x:[["black","M1 2h3v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h3v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-3v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H1v-2h1v-1h1v-1h1V9h1V7H4V6H3V5H2V4H1z"]],
flag:[[dark,"M2 0h3v1h5v1h5v8h-5V9H5v5h2v2H0v-2h2z"],[red,"M4 2h5v1h5v6h-3V8H8V7H4z"],["#ab1e25","M9 4h2v4H9z"],[white,"M3 1h1v13H3zM5 2h4v1H5z"]],
coin:[["#672e08","M5 0h6v1h2v2h1v2h1v6h-1v2h-1v2h-2v1H5v-1H3v-2H2v-2H1V5h1V3h1V1h2z"],["#ff9200","M5 1h6v1h2v3h1v6h-1v2h-2v2H5v-1H4v-2H3V4h1V2h1z"],["#ffea28","M5 1h5v1h2v2h1v7h-1v2h-2v1H5v-1H4v-2H3V4h1V2h1z"],["#db7707","M6 3h4v1h1v8H6V11H5V5h1z"],["#ffbf0f","M7 4h3v7H7z"],[white,"M5 1h5v1H5zM4 2h1v2H4zM3 4h1v3H3zM7 4h1v6H7z"]],
speaker:[[dark,"M0 5h3V4h1V3h1V2h1V1h2v14H6v-1H5v-1H4v-1H3v-1H0z"],[sun,"M1 6h3V5h1V4h1V3h1v10H6v-1H5v-1H4v-1H1z"],[white,"M1 6h3v1H1zM5 5h1v6H5z"]],
full:[[dark,"M1 1h6v2H3v4H1zM9 1h6v6h-2V3H9zM1 9h2v4h4v2H1zM13 9h2v6H9v-2h4z"]],
trash:[[dark,"M6 1h4v2h4v2H2V3h4zM3 6h10v8h-1v1H4v-1H3z"],[gray,"M4 6h8v8H4z"],[white,"M4 6h1v7H4zM6 7h1v6H6zM9 7h1v6H9zM3 3h9v1H3z"]],
undo:[[dark,"M1 6h1V5h1V4h1V3h1V2h1v3h6v1h2v2h1v4h-1v2H8v-2h4V9H6v3H5v-1H4v-1H3V9H2V8H1z"],[blue,"M2 7h1V6h1V5h1v1h7v1h1v1h1v4h-1V9h-1V8H5v1H4V8H3V7z"]],
move:[[dark,"M7 0h2v1h1v1h1v1h1v1h1v1h1v1h1v2h-4v7H5V8H1V6h1V5h1V4h1V3h1V2h1V1h1z"],[blue,"M7 2h2v1h1v1h1v1h1v1h1v1H9v7H6V7H3V6h1V5h1V4h1V3h1z"],["#98e7ff","M7 2h1v2H7v1H6v1H5V5h1V4h1zM6 7h1v6H6z"]],
right:[[dark,"M9 0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H9V9H6v1H5v5H1V8h1V6h1V5h2V4h4z"],["#9463ef","M10 3h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1V8H5v1H4v5H2V8h1V6h2V5h5z"],["#eadbff","M5 5h5v1H5zM3 6h2v1H3zM2 8h1v6H2z"]],
jump:[[dark,"M0 9h1V7h1V5h1V4h1V3h2V2h4v1h2v1h1v1h1v2h2v6h-6v-2h1V9h-1V7H9V6H7v1H6v1H5v2H4v2H0zM1 14h5v2H1zM10 14h6v2h-6z"],[sun,"M1 9h1V7h1V5h2V4h1V3h4v1h2v1h1v2h1v1h1v4h-3v-1h1V9h-1V7h-1V6h-1V5H6v1H5v1H4v2H3v2H1z"]],
play:[["#0a2d1d","M3 1h2v1h2v1h2v1h2v1h2v1h2v4h-2v1h-2v1H9v1H7v1H5v1H3z"],["#176638","M5 4h2v1h2v1h2v1h2v2h-2v1H9v1H7v1H5z"]],
stop:[[dark,"M2 2h12v12H2z"]],
reset:[[dark,"M2 1h1v2h2V2h2V1h4v1h2v2h2v2h1v5h-1v2h-2v2H6v-1H4v-2H3v-2h3v1h1v1h4v-1h1V6h-1V5H7v1h1v1h1v1H2z"],[blue,"M3 4h2V3h2V2h4v1h2v2h1v1h1v5h-1v2h-2v1H6v-1H5v-2h1v1h1v1h4v-1h2V6h-1V4H7v1H6v1h1v1H3z"]],
rotate:[[dark,"M0 7h1V5h2V4h2V3h7v1h2v1h1v1h1v4h-1v1h-2v1h-3V9h2V8h1V7h-1V6H5v1H3v2h1V8h1V7h1v6H0v-1h1v-1h1v-1H1V9H0z"],[blue,"M1 7h1V6h1V5h2V4h7v1h2v1h1v4h-2v1h-2v-1h2V9h1V6h-2V5H5v1H3v1H2v2h1v1h2v2H2v-1h1v-1H2V9H1z"]],
cube:[[dark,"M7 0h2v1h2v1h2v1h2v10h-2v1h-2v1H9v1H7v-1H5v-1H3v-1H1V3h2V2h2V1h2z"],[white,"M7 1h2v1h2v1h2v1h-2v1H9v1H7V5H5V4H3V3h2V2h2z"],["#72c3ff","M2 5h2v1h2v1h1v7H6v-1H4v-1H2z"],[blue,"M14 5h-2v1h-2v1H9v7h1v-1h2v-1h2z"]],
bulb:[[dark,"M6 0h4v1h2v1h1v2h1v4h-1v1h-1v1h-1v4h-1v2H6v-2H5v-4H4V9H3V8H2V4h1V2h1V1h2z"],[sun,"M6 1h4v1h2v2h1v4h-2v1h-1v2H6V9H5V8H4V7H3V4h1V3h1V2h1z"],["#ffef36","M6 2h4v1h1v4h-1v1H6V7H4V4h1V3h1z"],[white,"M6 2h3v1H6v2H5V3h1zM6 12h4v1H6zM7 14h2v1H7z"]]
};
art.sound=[...art.speaker,[dark,"M10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z"]];
art.mute=[...art.speaker,[red,"M9 5h2v1h1v1h1V6h1V5h2v2h-1v1h-1v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1H9v-2h1V9h1V8h-1V7H9z"]];
export function icon(name){
 return '<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">'+art[name].map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('')+'</svg>'
}
export function fillIcons(){document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))}
