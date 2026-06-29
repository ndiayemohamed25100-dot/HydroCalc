// js/modules/pumps.js
import { GRAVITY } from '../utils/constants.js';

export function calculatePumpPower({ Q, H, rho = 1000, rendement = 0.75 }) {
    if (Q <= 0) throw new Error('Q > 0');
    if (H <= 0) throw new Error('H > 0');
    if (rho <= 0) throw new Error('rho > 0');
    if (rendement <= 0 || rendement > 1) throw new Error('Rendement 0-1');

    const ph = rho * GRAVITY * Q * H;
    const pa = ph / rendement;

    return {
        puissanceHydraulique_W: ph,
        puissanceHydraulique_kW: ph / 1000,
        puissanceAbsorbee_W: pa,
        puissanceAbsorbee_kW: pa / 1000,
        rendement_pourcent: rendement * 100
    };
}

export function calculateNPSH({ pressionAbsolue, pressionVapeur, rho = 1000, altitude = 0 }) {
    if (pressionAbsolue <= 0) throw new Error('Pression absolue positive');
    if (pressionVapeur < 0) throw new Error('Pression vapeur >=0');
    if (rho <= 0) throw new Error('rho > 0');

    const npsh = (pressionAbsolue - pressionVapeur) / (rho * GRAVITY) + altitude;
    return { npsh_m: npsh, npsh_ft: npsh * 3.28084 };
}

export function calculateHMT({ hauteurGeometrique, pertesCharge = 0, pressionRefoulement = 0, pressionAspiration = 0, rho = 1000 }) {
    if (hauteurGeometrique < 0) throw new Error('Hauteur géométrique >=0');
    if (pertesCharge < 0) throw new Error('Pertes >=0');
    if (rho <= 0) throw new Error('rho > 0');

    const hRef = pressionRefoulement / (rho * GRAVITY);
    const hAsp = pressionAspiration / (rho * GRAVITY);
    const hmt = hauteurGeometrique + pertesCharge + hRef - hAsp;
    if (hmt <= 0) throw new Error('HMT négative');

    return {
        hauteurManometrique_m: hmt,
        hauteurGeometrique_m: hauteurGeometrique,
        pertesCharge_m: pertesCharge,
        pressionRefoulement_m: hRef,
        pressionAspiration_m: hAsp
    };
}