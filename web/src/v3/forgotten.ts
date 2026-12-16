// Shared by the store (client) and the /v3 layout (server).

/** The localStorage key for what the /v3 page remembers. */
export const STORE_KEY = "dw-v3";

/** Before first paint: hide the family's data at once if it was forgotten. */
export const FORGOTTEN_SCRIPT = `(function(){try{var v=JSON.parse(localStorage.getItem("${STORE_KEY}")||"{}");if(v&&v.forgotten===true)document.documentElement.setAttribute("data-v3-forgotten","")}catch(e){}})()`;
