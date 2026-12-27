export const THEME_STORAGE_KEY = "guitar-tabs-theme";

// Runs in <head> before the first paint: the stored choice, else the system setting.
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t);try{localStorage.setItem("${THEME_STORAGE_KEY}",t)}catch(e){}})()`;
