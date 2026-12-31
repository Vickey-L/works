const symbols={
 box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5v4"/>',
 shield:'<path d="M12 2c-3 2-6.5 3.2-9 3.5v5.2c0 5.1 4 9.3 9 11.3 5-2 9-6.2 9-11.3V5.5C18.5 5.2 15 4 12 2Z"/><path d="m8.5 12 2.4 2.4 4.8-5"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 plane:'<path fill="currentColor" stroke="none" d="M3 15v-2l3.2-1.2L4 4h2l6 7 6.5-.2c3.8.1 4.1 3.2 0 3.4L12 14l-6 6H4l2.2-5z"/>',
 headset:'<path d="M3 14v-3a9 9 0 0 1 18 0v5c0 4-4 5-8 5M4 11h3v7H5q-2 0-2-2v-3q0-2 1-2Zm16 0h-3v7h2q2 0 2-2v-3q0-2-1-2Z"/>',
 send:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
 switch:'<path d="M3 7h17l-4-4m5 14H4l4 4"/>',
 reset:'<path d="M4 5v6h6M4 11a8 8 0 1 1 2 7"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 check:'<path d="m5 12 4.5 4.5L19 7"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>',
 sparkle:'<path d="M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm9-2q.5 4 4 4-3.5.5-4 4-.5-3.5-4-4 3.5 0 4-4Z" fill="currentColor" stroke-width="1"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 file:'<path d="M5 2h10l4 4v16H5zM9 11h6m-6 5h5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 play:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="m10 8 6 4-6 4z"/>'
};
function ic(key,w=18){return `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${symbols[key]}</svg>`}

const logo=`<svg width="26" height="28" viewBox="0 0 32 34" aria-hidden="true"><path fill="#161618" d="M14.3.98a3.6 3.6 0 0 1 3.4 0L30 7.83A2.9 2.9 0 0 1 31.5 10.4v13.1a3.2 3.2 0 0 1-1.6 2.8l-12.4 6.8a3.25 3.25 0 0 1-3 0L2 26.3a3.2 3.2 0 0 1-1.5-2.8V10.4A2.9 2.9 0 0 1 2 7.8Z"/><path d="m2 9 14 7.8 14-7.9M16 17v14M9 5.1 23 13v6.2" stroke="white" stroke-width="1.9" stroke-linejoin="round"/></svg>`;
const camera=`<div role="img" aria-label="银黑色 Hikari 35 便携相机与浅蓝包装" class="camera"></div>`;
const star=`<svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true"><defs><linearGradient id="glint" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#18b3ff"/><stop offset=".5" stop-color="#0071e3"/><stop offset="1" stop-color="#8164fa"/></linearGradient></defs><path fill="url(#glint)" d="M14.4 4.5C16.6 14 19 16.4 28.4 18.6 19 20.8 16.6 23.2 14.4 33 12.3 23.2 9.9 20.8.4 18.6 9.9 16.4 12.3 14 14.4 4.5ZM27.1 0Q28.2 5.8 34 7 28.2 8.2 27.1 14 26 8.2 20.1 7 26 5.8 27.1 0Z"/></svg>`;
