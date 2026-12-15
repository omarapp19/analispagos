// Dibujo generado del producto mientras no hay fotografía real (idéntico a la tienda web Valkar).
// Sigue la etiqueta del manual de marca: cuerpo grafito, dato principal en hueso,
// banda naranja y franja diagonal al pie. Cuando el producto tiene foto real en `images`
// o `image`, ProductImage muestra la fotografía y deja este dibujo como respaldo.
import React, { useId, useState } from 'react';
import { imageUrl } from '../../services/storeApi';

const C = {
    n: '#F26B1D',
    g: '#15171A',
    g2: '#1F2226',
    g3: '#2A2E33',
    h: '#F4F1EA',
    a: '#8A9099',
    s: '#FFB81C',
};

/** Dato principal de la etiqueta: viscosidad, grupo, grado, mezcla, medida o referencia. */
export function mainSpec(p) {
    const s = p?.specs || {};
    return s.viscosidad || s.grupo || s.grado || s.mezcla || s.medida || p?.reference || null;
}

function Stripe({ x, y, w, h, id }) {
    return (
        <>
            <defs>
                <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="5" height="10" fill={C.n} />
                    <rect x="5" width="5" height="10" fill={C.g} />
                </pattern>
            </defs>
            <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
        </>
    );
}

function Label({ x, y, w, h, kind, big, band, id, bandColor = C.n }) {
    const fs = Math.min(w / Math.max(String(big).length * 0.5, 2.6), h * 0.34);
    return (
        <g>
            <rect x={x} y={y} width={w} height={h} fill={C.g} />
            <path d={`M${x + w * 0.08} ${y + h * 0.1}h${w * 0.07}l${w * 0.035} ${h * 0.05}l${w * 0.035} -${h * 0.05}h${w * 0.07}l-${w * 0.105} ${h * 0.09}z`} fill={C.n} />
            <text x={x + w * 0.08} y={y + h * 0.33} fill={C.a} fontFamily="Barlow, Manrope, sans-serif" fontWeight="600" fontSize={h * 0.055} letterSpacing={h * 0.007}>{kind}</text>
            <text x={x + w * 0.07} y={y + h * 0.33 + fs * 0.98} fill={C.h} fontFamily="'Barlow Condensed', Barlow, Manrope, sans-serif" fontWeight="800" fontSize={fs} letterSpacing={-fs * 0.02}>{big}</text>
            {band && (
                <>
                    <rect x={x} y={y + h * 0.74} width={w} height={h * 0.16} fill={bandColor} />
                    <text x={x + w * 0.08} y={y + h * 0.845} fill={C.g} fontFamily="'Barlow Condensed', Barlow, Manrope, sans-serif" fontWeight="800" fontSize={h * 0.08}>{band}</text>
                </>
            )}
            <Stripe x={x} y={y + h * 0.9} w={w} h={h * 0.1} id={id} />
        </g>
    );
}

function Bottle({ p, id }) {
    const s = p.specs || {};
    const big = mainSpec(p) || '';
    const gallon = /4 L|3,78/.test(s.capacidad || '');
    if (gallon) {
        return (
            <g>
                <path d="M70 70h40v-18h28v18h22l22 24v196H48V92z" fill={C.g2} />
                <rect x="114" y="40" width="20" height="14" fill={C.n} />
                <path d="M160 70h22l-22 24z" fill={C.g3} />
                <Label x={62} y={120} w={136} h={150} kind={(p.categoryName || '').toUpperCase()} big={big} band={s.capacidad ? 'CAPACIDAD ' + s.capacidad.toUpperCase() : ''} id={id} />
            </g>
        );
    }
    return (
        <g>
            <rect x="104" y="30" width="32" height="18" fill={C.n} />
            <path d="M98 48h44v18l22 22v202H76V88l22-22z" fill={C.g2} />
            <Label x={84} y={108} w={72} h={170} kind={(s.tipo || '').toUpperCase()} big={big} band={s.capacidad ? s.capacidad.toUpperCase() : ''} id={id} />
        </g>
    );
}

function Filter({ p, id }) {
    return (
        <g>
            <rect x="70" y="72" width="100" height="196" fill={C.g2} />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={78 + i * 10.5} y="80" width="5" height="180" fill={C.g3} />)}
            <rect x="64" y="60" width="112" height="16" fill={C.a} />
            <rect x="96" y="44" width="48" height="16" fill={C.a} opacity="0.7" />
            <Label x={70} y={140} w={100} h={110} kind="FILTRO" big={p.reference || p.code || ''} band={(p.specs?.tipo || '').toUpperCase()} id={id} />
        </g>
    );
}

function Plug({ p, id }) {
    return (
        <g>
            <rect x="108" y="30" width="24" height="26" fill={C.a} />
            <path d="M100 56h40v86h-40z" fill={C.h} stroke={C.a} strokeWidth="3" />
            {[0, 1, 2, 3].map((i) => <rect key={i} x="100" y={70 + i * 16} width="40" height="5" fill="#EAE4D6" />)}
            <path d="M92 142h56l-6 26H98z" fill={C.g3} />
            <rect x="106" y="168" width="28" height="50" fill={C.a} />
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="102" y={172 + i * 9} width="36" height="3" fill={C.g3} />)}
            <path d="M118 218h4v18h-10v-6h6z" fill={C.g3} />
            <Label x={150} y={150} w={76} h={120} kind="BUJÍA" big={(p.specs?.tipo || '').toUpperCase()} band={p.reference || ''} id={id} />
        </g>
    );
}

function Battery({ p, id }) {
    const s = p.specs || {};
    return (
        <g>
            <rect x="36" y="96" width="168" height="160" fill={C.g2} />
            <rect x="36" y="86" width="168" height="16" fill={C.g3} />
            <rect x="58" y="70" width="26" height="16" fill={C.n} />
            <rect x="156" y="70" width="26" height="16" fill={C.a} />
            <Label x={52} y={114} w={136} h={130} kind="BATERÍA" big={s.grupo || ''} band={s.capacidad ? s.capacidad.toUpperCase() : ''} id={id} bandColor={C.s} />
        </g>
    );
}

function Brake({ p, id }) {
    const disc = /disco/i.test(p.name || '');
    return (
        <g>
            {disc ? (
                <>
                    <circle cx="120" cy="140" r="96" fill={C.a} />
                    <circle cx="120" cy="140" r="84" fill="#9EA4AC" />
                    <circle cx="120" cy="140" r="36" fill={C.g3} />
                    {[0, 1, 2, 3, 4].map((i) => {
                        const a = (i / 5) * Math.PI * 2;
                        return <circle key={i} cx={120 + Math.cos(a) * 20} cy={140 + Math.sin(a) * 20} r="5" fill={C.a} />;
                    })}
                </>
            ) : (
                <>
                    <path d="M40 92q80-46 160 0v46q-80-34-160 0z" fill={C.g3} />
                    <path d="M48 100q72-38 144 0v30q-72-28-144 0z" fill={C.g2} />
                    <path d="M40 152q80-46 160 0v46q-80-34-160 0z" fill={C.g3} />
                    <path d="M48 160q72-38 144 0v30q-72-28-144 0z" fill={C.g2} />
                </>
            )}
            <Label x={disc ? 120 : 52} y={disc ? 190 : 206} w={disc ? 104 : 136} h={disc ? 84 : 76} kind={(p.specs?.tipo || 'FRENOS').toUpperCase()} big={p.reference || p.specs?.grado || ''} id={id} />
        </g>
    );
}

function Generic({ p, id }) {
    return (
        <g>
            <rect x="56" y="70" width="128" height="190" fill={C.g2} />
            <Label x={64} y={96} w={112} h={150} kind={(p.categoryName || '').toUpperCase()} big={mainSpec(p) || ''} band={(p.specs?.capacidad || p.specs?.medida || '').toUpperCase()} id={id} />
        </g>
    );
}

function Belt({ p, id }) {
    return (
        <g>
            <ellipse cx="120" cy="120" rx="92" ry="62" fill="none" stroke={C.g2} strokeWidth="16" />
            <ellipse cx="120" cy="120" rx="92" ry="62" fill="none" stroke={C.g3} strokeWidth="4" strokeDasharray="6 6" />
            <Label x={60} y={186} w={120} h={84} kind="CORREA" big={p.reference || p.specs?.medida || ''} id={id} />
        </g>
    );
}

export default function ProductVisual({ product, category, className = '' }) {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const id = `st-${uid}`;
    const p = category
        ? {
            ...product,
            categoryName: product?.categoryName ?? category.name ?? '',
            categoryIcon: product?.categoryIcon ?? category.icon ?? '',
        }
        : (product || {});
    const icon = p.categoryIcon;
    const Comp = {
        aceite: Bottle,
        engranaje: Bottle,
        refrigerante: Bottle,
        filtro: Filter,
        bujia: Plug,
        bateria: Battery,
        frenos: Brake,
        correa: Belt,
    }[icon] || Generic;
    const C2 = icon === 'frenos' && /líquido/i.test(p.name || '')
        ? Bottle
        : icon === 'bujia' && /bobina/i.test(p.name || '')
            ? Generic
            : Comp;

    return (
        <svg viewBox="0 0 240 300" className={className} role="img" aria-label={p.name || 'Producto'}>
            <C2 p={p} id={id} />
        </svg>
    );
}

export function ProductImage({
    product,
    category,
    imgClassName = 'w-full h-full object-cover',
    visualWrapClassName = 'p-2',
    visualClassName = '',
    loading = 'lazy',
}) {
    const [failedSrc, setFailedSrc] = useState(null);
    const src = product?.images?.length ? imageUrl(product.images[0]) : (product?.image || '');

    if (src && failedSrc !== src) {
        return (
            <img
                src={src}
                alt={product?.name || ''}
                loading={loading}
                decoding="async"
                onError={() => setFailedSrc(src)}
                className={imgClassName}
            />
        );
    }

    return (
        <div className={`w-full h-full bg-white flex items-center justify-center ${visualWrapClassName}`}>
            <ProductVisual product={product} category={category} className={`h-full w-full ${visualClassName}`} />
        </div>
    );
}
