// Aspetta che una condizione della pagina sia vera (vero/falso, mai un errore). Mentre la pagina si ricarica le variabili dell'app non ci sono ancora
// («S is not defined»): waitForFunction si arrenderebbe subito, qui si riprova fino al tempo massimo (E75).
export const attesa=base=>async(p,f,a,ms=base)=>{const t=Date.now();for(;;){try{await p.waitForFunction(f,a,{timeout:Math.max(1,ms-(Date.now()-t))});return true}
  catch(e){if(!/is not defined/.test(e.message)||Date.now()-t>=ms)return false;await new Promise(r=>setTimeout(r,100))}}};
