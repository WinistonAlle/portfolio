/* Separado de sistema.ts porque o layout é de servidor e lá tem hook. */

/* Android tem 'Linux' no UA e cai certo; iPadOS se apresenta como Macintosh. */
export const SISTEMA_INICIAL = `try{var s=new URLSearchParams(location.search).get('so');if(/^(apple|windows)$/.test(s))sessionStorage.setItem('so',s);else s=sessionStorage.getItem('so')}catch(e){}document.documentElement.dataset.so=/^(apple|windows)$/.test(s)?s:/Mac|iPhone|iPad|iPod/.test(navigator.userAgent)?'apple':'windows'`;
