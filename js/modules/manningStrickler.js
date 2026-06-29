// js/modules/manningStrickler.js
import { GRAVITY } from '../utils/constants.js';

const TOL = 1e-6;
const MAX_ITER = 100;

function circularGeometry(D, h) {
    if (h < 0) h = 0;
    if (h > D) h = D;
    const theta = 2 * Math.acos(1 - 2 * h / D);
    const area = (D * D / 8) * (theta - Math.sin(theta));
    const perimeter = (D / 2) * theta;
    const rh = area / perimeter;
    return { area, perimeter, hydraulicRadius: rh };
}

function flowRate(D, h, Ks, S0) {
    const geo = circularGeometry(D, h);
    return Ks * geo.area * Math.pow(geo.hydraulicRadius, 2/3) * Math.sqrt(S0);
}

function findNormalDepth(Q, D, Ks, S0) {
    let h_low = 0, h_high = D;
    const Q_max = flowRate(D, D, Ks, S0);
    if (Q > Q_max) throw new Error(`Débit trop grand (max ${Q_max.toFixed(4)} m³/s)`);
    let iter = 0, h_mid;
    while ((h_high - h_low) > TOL && iter < MAX_ITER) {
        h_mid = (h_low + h_high) / 2;
        const Q_mid = flowRate(D, h_mid, Ks, S0);
        if (Q_mid < Q) h_low = h_mid;
        else h_high = h_mid;
        iter++;
    }
    if (iter >= MAX_ITER) throw new Error('Dichotomie non convergée');
    return (h_low + h_high) / 2;
}

export function calculateManningStrickler({ Q, D, L, Ks, S0 }) {
    if (Q <= 0) throw new Error('Q doit être positif');
    if (D <= 0) throw new Error('D doit être positif');
    if (L <= 0) throw new Error('L doit être positif');
    if (Ks <= 0) throw new Error('Ks doit être positif');
    if (S0 <= 0) throw new Error('S0 doit être positif');

    const normalDepth = findNormalDepth(Q, D, Ks, S0);
    const geo = circularGeometry(D, normalDepth);
    const velocity = Q / geo.area;
    const headLoss = S0 * L;

    return { normalDepth_m: normalDepth, area_m2: geo.area, velocity_ms: velocity, headLoss_m: headLoss };
}