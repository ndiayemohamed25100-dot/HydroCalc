export function validateNumber(value, fieldName = 'Valeur') {
    if (value === undefined || value === null || value === '') {
        return { valid: false, message: `${fieldName} : champ requis` };
    }
    const num = Number(value);
    if (isNaN(num)) {
        return { valid: false, message: `${fieldName} : doit être un nombre valide` };
    }
    return { valid: true, message: '' };
}

export function validatePositive(value, fieldName = 'Valeur') {
    const num = Number(value);
    if (isNaN(num) || value === '' || value === null) {
        return { valid: false, message: `${fieldName} : doit être un nombre valide` };
    }
    if (num <= 0) {
        return { valid: false, message: `${fieldName} : doit être strictement positif ( > 0 )` };
    }
    return { valid: true, message: '' };
}

export function validateRange(value, min, max, fieldName = 'Valeur') {
    const num = Number(value);
    if (isNaN(num) || value === '' || value === null) {
        return { valid: false, message: `${fieldName} : doit être un nombre valide` };
    }
    if (num < min || num > max) {
        return { valid: false, message: `${fieldName} : doit être compris entre ${min} et ${max}` };
    }
    return { valid: true, message: '' };
}

export function validateDarcyInputs({ Q, D, L, epsilon_mm, nu }) {
    const errors = [];

    if (isNaN(Q) || Q <= 0)
        errors.push('Débit Q invalide (doit être > 0 m³/s)');

    if (isNaN(D) || D <= 0)
        errors.push('Diamètre D invalide (doit être > 0 m)');

    if (isNaN(L) || L <= 0)
        errors.push('Longueur L invalide (doit être > 0 m)');

    if (isNaN(epsilon_mm) || epsilon_mm <= 0)
        errors.push('Rugosité ε invalide (doit être > 0 mm)');

    if (isNaN(nu) || nu <= 0)
        errors.push('Viscosité ν invalide (doit être > 0 m²/s)');

    return { valid: errors.length === 0, errors };
}

export function validateManningInputs({ Q, D, L, Ks, S0 }) {
    const errors = [];
    const q = validatePositive(Q, 'Débit Q');
    if (!q.valid) errors.push(q.message);
    const d = validatePositive(D, 'Diamètre D');
    if (!d.valid) errors.push(d.message);
    const l = validatePositive(L, 'Longueur L');
    if (!l.valid) errors.push(l.message);
    const ks = validateRange(Ks, 0.001, 120, 'Coefficient Ks');
    if (!ks.valid) errors.push(ks.message);
    const s0 = validateRange(S0, 0.0001, 0.1, 'Pente S₀');
    if (!s0.valid) errors.push(s0.message);
    return { valid: errors.length === 0, errors };
}

export function validateBernoulliInputs({ p1, v1, z1, p2, v2, z2, rho }) {
    const errors = [];
    const p1v = validateNumber(p1, 'Pression P₁');
    if (!p1v.valid) errors.push(p1v.message);
    else if (p1 < 0) errors.push('Pression P₁ doit être ≥ 0');
    const v1v = validateNumber(v1, 'Vitesse V₁');
    if (!v1v.valid) errors.push(v1v.message);
    else if (v1 < 0) errors.push('Vitesse V₁ doit être ≥ 0');
    const z1v = validateNumber(z1, 'Altitude Z₁');
    if (!z1v.valid) errors.push(z1v.message);
    const p2v = validateNumber(p2, 'Pression P₂');
    if (!p2v.valid) errors.push(p2v.message);
    else if (p2 < 0) errors.push('Pression P₂ doit être ≥ 0');
    const v2v = validateNumber(v2, 'Vitesse V₂');
    if (!v2v.valid) errors.push(v2v.message);
    else if (v2 < 0) errors.push('Vitesse V₂ doit être ≥ 0');
    const z2v = validateNumber(z2, 'Altitude Z₂');
    if (!z2v.valid) errors.push(z2v.message);
    const rhov = validatePositive(rho, 'Masse volumique ρ');
    if (!rhov.valid) errors.push(rhov.message);
    return { valid: errors.length === 0, errors };
}