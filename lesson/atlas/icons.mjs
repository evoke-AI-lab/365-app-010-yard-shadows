const paths={
 walk:'M14 4a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 0 1 3.4 0M5 12l2-4 4-1 3 4 4 1M11 7l-2 7 5 3 1 5M9 14l-2 5-4 2',
 rail:'M5 14V6Q5 3 9 3H15Q19 3 19 6V14Q19 17 16 17H8Q5 17 5 14ZM5 11h14M12 4v7M8 14h.1M16 14h.1M9 17l-4 5M15 17l4 5M7 20h10',
 bus:'M4.5 6Q4.5 3 8 3H16Q19.5 3 19.5 6V18H4.5ZM8 18v3H6v-3M18 18v3h-2v-3M5 12h14M5 6h14M7.5 15h1M15.5 15h1M2 8v3M22 8v3',
 car:'M4 10l2-5h12l2 5 2 3v5H2v-5zM4 10h16M4 18v3h3v-3M17 18v3h3v-3M5.5 14h2M16.5 14h2',
 ferry:'M4 18l-2-6 10-3 10 3-2 6M5 11V5h14v6M10 5V2h4v3M12 9v8M2 21q3-3 5 0 3-3 5 0 3-3 5 0 3-3 5 0',
 light:'M6 16V7Q6 4 9 4H15Q18 4 18 7V16Q18 18 15 18H9Q6 18 6 16M7 11H17M12 4V1L16 1M9 14H9.2M15 14H15.2M9 18L5 22M15 18L19 22M8 20H16',
 tram:'M5 15V6q0-2 3-2h8q3 0 3 2v9q0 3-3 3h-8q-3 0-3-3M6 11h12M9 15h.1M15 15h.1M9 18l-3 4M15 18l3 4M9 1h6M12 1v3',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
 home:'M2 11l10-8 10 8M5 10v11h5v-7h4v7h5V10',
 school:'M3 21V9l9-6 9 6v12M1 21h22M10 21v-6h4v6M6 12h1M17 12h1M10.5 9a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 compare:'M3 3v18h18M7 16v-5M12 16V6M17 16V9',
 tune:'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h11m4 0h3M15 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M10 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0M18 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
 swap:'M6 21V3l-4 4m4-4 4 4M18 3v18l-4-4m4 4 4-4',
 time:'M12 3A9 9 0 1 0 12.01 3M12 7v5l4 2',
 cost:'M3 6l14-3v4M21 8H3v12h18zM21 12h-6v4h6',
 pin:'M12 22S4 15 4 10a8 8 0 0 1 16 0c0 5-8 12-8 12zM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 info:'M12 2A10 10 0 1 0 12.01 2M12 11v5M12 7h.01',
 guess:'M4 10a8 8 0 1 1 13 6l-1 2H8l-1-2q-3-2-3-6M9 22h6M12 17v-5M9 10l3 3 3-3',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 shrink:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
 locate:'M3 12h4m10 0h4M12 3v4m0 10v4M19 12a7 7 0 1 0-14 0 7 7 0 1 0 14 0M13 12a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
 traffic:'M6 22l2-20M18 22 16 2M12 5V2M12 12V9M12 21v-5',
 detail:'M8 5l7 7-7 7',
 dots:'M4 12h.01M12 12h.01M20 12h.01',
 library:'M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15',
 close:'M6 6l12 12M6 18 18 6',ok:'M4 12l5 5 11-11'
}
export const hue={light:'#926100',bus:'#1766b6',car:'#7349b4',rail:'#007c61',walk:'#aa4c13',tram:'#91511e',ferry:'#006c94'}
export const ico=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.pin}"/></svg>`
export const modes={light:['輕鐵','Light Rail'],walk:['步行','Walk'],bus:['巴士／小巴','Bus / minibus'],rail:['港鐵','MTR'],car:['私家車','Car'],tram:['電車','Tram'],ferry:['渡輪','Ferry']}
