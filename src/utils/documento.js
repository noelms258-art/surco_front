export function validarDNI(valor) {
    const id = valor.trim().toUpperCase();
    if (/^(?:[0-9]{8}|[XYZKLM][0-9]{7})[A-Z]$/.test(id)) {
        const numero = id.slice(0, 8).replace(/[XYZKLM]/, c => String('XYZ'.indexOf(c) < 0 ? 0 : 'XYZ'.indexOf(c)));
        return 'TRWAGMYFPDXBNJZSQVHLCKE'[Number(numero) % 23] === id[8];
    }
    if (!/^[ABCDEFGHJNPQRSUVW][0-9]{7}[0-9A-J]$/.test(id)) return false;
    const suma = [...id.slice(1, 8)].reduce((total, c, i) => {
        const n = Number(c) * (i % 2 ? 1 : 2);
        return total + Math.floor(n / 10) + n % 10;
    }, 0);
    const control = (10 - suma % 10) % 10;
    return (!'PQRSW'.includes(id[0]) && id[8] === String(control))
        || (!'ABEH'.includes(id[0]) && id[8] === 'JABCDEFGHI'[control]);
}
