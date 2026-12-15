// Shared by the store (client) and the /v2 layout (server).

/** The localStorage key for what the /v2 page remembers. */
export const STORE_KEY = "dw-v2";

/** Before first paint: hide the family's data at once if it was forgotten. */
export const FORGOTTEN_SCRIPT = `(function(){try{var v=JSON.parse(localStorage.getItem("${STORE_KEY}")||"{}");if(v&&v.forgotten===true)document.documentElement.setAttribute("data-v2-forgotten","")}catch(e){}})()`;
