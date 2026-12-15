import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Boxes, Receipt, ShoppingCart, LayoutGrid,
    Users, Landmark, BarChart3, Store, Settings, LogOut,
    Calendar, TrendingUp, ClipboardList, RefreshCw, SlidersHorizontal,
    PackagePlus, Truck, Tag, Car, Percent, Award, FileSpreadsheet, X
} from 'lucide-react';
import { subscribeToTable } from '../supabase';
import { getRole, getDisplayName } from '../auth/session';
import { countPending } from '../services/webOrdersApi';
import { logout } from './Sidebar';

const roleLabel = {
    administrador: 'Administrador',
    supervisor: 'Supervisor',
    cajero: 'Cajero',
};

const isPrimaryTabRoute = (pathname) => {
    const clean = pathname.replace(/\/$/, '') || '/';
    if (clean === '/') return 'home';
    if (clean === '/inventory') return 'inventory';
    if (clean === '/pos') return 'pos';
    if (clean === '/compras/facturas') return 'compras';
    return 'more';
};

export default function MobileBottomNav({ mainRef }) {
    const location = useLocation();
    const navigate = useNavigate();
    const userRole = getRole();
    const userDisplayName = getDisplayName('Usuario');
    const isAdmin = userRole === 'administrador';
    const isManager = isAdmin || userRole === 'supervisor';

    const [moreOpen, setMoreOpen] = useState(false);
    const [pending, setPending] = useState({ orders: 0, wholesale: 0 });
    const [confirmOut, setConfirmOut] = useState(false);
    const confirmTimer = useRef(null);

    // Touch drag-to-dismiss state for bottom sheet
    const sheetRef = useRef(null);
    const dragState = useRef({ active: false, startY: 0, startTime: 0, currentY: 0 });

    useEffect(() => {
        setMoreOpen(false);
        setConfirmOut(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!moreOpen) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') setMoreOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [moreOpen]);

    useEffect(() => {
        if (!isManager) return undefined;
        let alive = true;
        let timer;
        const refresh = () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                countPending()
                    .then((p) => { if (alive) setPending(p); })
                    .catch(() => {});
            }, 300);
        };
        refresh();
        const u1 = subscribeToTable('web_orders', refresh);
        const u2 = subscribeToTable('web_customers', refresh);
        return () => {
            alive = false;
            clearTimeout(timer);
            clearTimeout(confirmTimer.current);
            u1();
            u2();
        };
    }, [isManager]);

    const handleLogout = () => {
        if (confirmOut) return logout();
        setConfirmOut(true);
        clearTimeout(confirmTimer.current);
        confirmTimer.current = setTimeout(() => setConfirmOut(false), 3500);
    };

    const handleTabClick = (targetPath) => {
        setMoreOpen(false);
        const cleanCurrent = location.pathname.replace(/\/$/, '') || '/';
        if (cleanCurrent === targetPath) {
            mainRef?.current?.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Drag-to-dismiss handlers on sheet header
    const onPointerDown = (e) => {
        if (dragState.current.active) return;
        dragState.current = {
            active: true,
            startY: e.clientY,
            startTime: Date.now(),
            currentY: 0,
            pointerId: e.pointerId,
        };
        e.currentTarget.setPointerCapture?.(e.pointerId);
        if (sheetRef.current) {
            sheetRef.current.style.transition = 'none';
        }
    };

    const onPointerMove = (e) => {
        if (!dragState.current.active) return;
        const dy = e.clientY - dragState.current.startY;
        // Apply upward friction if dragged above 0
        const offset = dy < 0 ? dy * 0.18 : dy;
        dragState.current.currentY = offset;
        if (sheetRef.current) {
            sheetRef.current.style.transform = `translateY(${Math.max(-18, offset)}px)`;
        }
    };

    const onPointerUp = () => {
        if (!dragState.current.active) return;
        const { currentY, startTime } = dragState.current;
        const elapsed = Math.max(1, Date.now() - startTime);
        const velocity = currentY / elapsed;
        dragState.current.active = false;

        if (sheetRef.current) {
            sheetRef.current.style.transition = '';
            sheetRef.current.style.transform = '';
        }

        if (currentY > 85 || velocity > 0.35) {
            setMoreOpen(false);
        }
    };

    const totalPending = (pending.orders || 0) + (pending.wholesale || 0);
    const activeTab = isPrimaryTabRoute(location.pathname);
    const isMoreRouteActive = activeTab === 'more';
    const initials = userDisplayName.split(' ').map((w) => w[0]).join('').substring(0, 2).toUpperCase() || 'US';

    const sections = [
        isManager && {
            title: 'Tienda Web',
            items: [
                { to: '/tienda/pedidos', label: 'Pedidos web', icon: Store, badge: pending.orders, tone: 'text-orange-600 bg-orange-50' },
                { to: '/tienda/mayoristas', label: 'Mayoristas', icon: Award, badge: pending.wholesale, tone: 'text-amber-600 bg-amber-50' },
                { to: '/tienda/reglas', label: 'Reglas precio', icon: Percent, tone: 'text-emerald-600 bg-emerald-50' },
                { to: '/tienda/categorias', label: 'Categorías', icon: Tag, tone: 'text-slate-700 bg-slate-100' },
                { to: '/tienda/vehiculos', label: 'Vehículos', icon: Car, tone: 'text-slate-700 bg-slate-100' },
            ],
        },
        {
            title: 'Ventas y Caja',
            items: [
                { to: '/ventas/caja', label: 'Cierre de caja', icon: Landmark, tone: 'text-emerald-700 bg-emerald-50' },
                isManager && { to: '/ventas/clientes', label: 'Clientes', icon: Users, tone: 'text-slate-700 bg-slate-100' },
                isManager && { to: '/finanzas/cuentas-por-cobrar', label: 'Por cobrar', icon: Receipt, tone: 'text-amber-700 bg-amber-50' },
            ].filter(Boolean),
        },
        isManager && {
            title: 'Inventario y Almacén',
            items: [
                { to: '/inventory', label: 'Productos', icon: Boxes, tone: 'text-orange-600 bg-orange-50' },
                { to: '/inventory/kardex', label: 'Kardex', icon: ClipboardList, tone: 'text-slate-700 bg-slate-100' },
                { to: '/inventory/reposicion', label: 'Reposición', icon: RefreshCw, tone: 'text-slate-700 bg-slate-100' },
                isAdmin && { to: '/inventory/adjustments', label: 'Ajustes stock', icon: SlidersHorizontal, tone: 'text-slate-700 bg-slate-100' },
                isAdmin && { to: '/inventory/conteo', label: 'Conteo físico', icon: FileSpreadsheet, tone: 'text-slate-700 bg-slate-100' },
            ].filter(Boolean),
        },
        isManager && {
            title: 'Compras y Finanzas',
            items: [
                { to: '/compras/nueva', label: 'Nueva compra', icon: PackagePlus, tone: 'text-orange-600 bg-orange-50' },
                { to: '/compras/facturas', label: 'Facturas/Gastos', icon: ShoppingCart, tone: 'text-slate-700 bg-slate-100' },
                { to: '/compras/proveedores', label: 'Proveedores', icon: Truck, tone: 'text-slate-700 bg-slate-100' },
                { to: '/finanzas/cuentas-por-pagar', label: 'Por pagar', icon: Landmark, tone: 'text-red-600 bg-red-50' },
                { to: '/calendar', label: 'Calendario', icon: Calendar, tone: 'text-slate-700 bg-slate-100' },
                { to: '/investments', label: 'Inversiones', icon: TrendingUp, tone: 'text-emerald-700 bg-emerald-50' },
            ],
        },
        isManager && {
            title: 'Análisis y Sistema',
            items: [
                { to: '/analytics', label: 'Estadísticas', icon: BarChart3, tone: 'text-slate-700 bg-slate-100' },
                { to: '/reportes', label: 'Reportes', icon: FileSpreadsheet, tone: 'text-slate-700 bg-slate-100' },
                isAdmin && { to: '/settings', label: 'Configuración', icon: Settings, tone: 'text-slate-700 bg-slate-100' },
            ].filter(Boolean),
        },
    ].filter(Boolean);

    return (
        <>
            {/* Backdrop de la hoja "Más" */}
            <div
                onClick={() => setMoreOpen(false)}
                aria-hidden="true"
                className={`md:hidden fixed inset-0 z-40 bg-navy/45 backdrop-blur-[2px] transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    moreOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
            />

            {/* Hoja inferior estilo App ("Más" / Launcher de módulos) */}
            <div
                ref={sheetRef}
                role="dialog"
                aria-modal="true"
                aria-label="Menú de módulos"
                className={`md:hidden fixed inset-x-0 bottom-0 z-50 bg-[#F8F6F1] rounded-t-[26px] shadow-[0_-16px_48px_-12px_rgba(21,23,26,0.32)] border-t border-white/80 flex flex-col max-h-[86dvh] transition-transform duration-280 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    moreOpen ? 'translate-y-0' : 'translate-y-full pointer-events-none'
                }`}
                style={{ paddingBottom: 'calc(68px + env(safe-area-inset-bottom))' }}
            >
                {/* Handle arrastrable */}
                <div
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    className="pt-2.5 pb-2 px-4 flex flex-col items-center cursor-grab active:cursor-grabbing touch-none select-none shrink-0"
                >
                    <div className="w-10 h-1.5 rounded-full bg-gray-300/90 mb-2" />
                    <div className="w-full flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-navy text-white flex items-center justify-center text-xs font-extrabold shrink-0 shadow-xs">
                                {initials}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-extrabold text-navy leading-tight truncate">{userDisplayName}</p>
                                <p className="text-[11px] font-semibold text-secondary leading-tight">{roleLabel[userRole] || userRole}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                            {isAdmin && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMoreOpen(false);
                                        navigate('/settings');
                                    }}
                                    className="w-8 h-8 rounded-full bg-white border border-line text-secondary hover:text-navy flex items-center justify-center active:scale-95 transition-transform"
                                    aria-label="Configuración"
                                >
                                    <Settings size={15} />
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setMoreOpen(false)}
                                className="w-8 h-8 rounded-full bg-white border border-line text-secondary hover:text-navy flex items-center justify-center active:scale-95 transition-transform"
                                aria-label="Cerrar menú"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Cuadrícula de módulos estilo App */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-1 space-y-4">
                    {sections.map((sec) => (
                        <div key={sec.title}>
                            <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-secondary/75 px-1 mb-2">
                                {sec.title}
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                                {sec.items.map((item) => {
                                    const Icon = item.icon;
                                    const cleanPath = location.pathname.replace(/\/$/, '') || '/';
                                    const isActive = cleanPath === item.to;
                                    return (
                                        <button
                                            key={item.to}
                                            type="button"
                                            onClick={() => {
                                                setMoreOpen(false);
                                                navigate(item.to);
                                            }}
                                            className={`relative flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl border text-center transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 select-none ${
                                                isActive
                                                    ? 'bg-primary text-white border-primary shadow-[0_6px_16px_-6px_rgba(242,107,29,0.65)]'
                                                    : 'bg-white text-navy border-gray-200/70 shadow-2xs'
                                            }`}
                                        >
                                            {item.badge > 0 && (
                                                <span className={`absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center tabular-nums ${
                                                    isActive ? 'bg-white text-primary' : 'bg-primary text-white'
                                                }`}>
                                                    {item.badge > 99 ? '99+' : item.badge}
                                                </span>
                                            )}
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                                isActive ? 'bg-white/20 text-white' : item.tone
                                            }`}>
                                                <Icon size={18} strokeWidth={2.1} />
                                            </div>
                                            <span className={`text-[11px] font-bold leading-tight line-clamp-1 ${
                                                isActive ? 'text-white' : 'text-navy'
                                            }`}>
                                                {item.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}

                    {/* Cerrar sesión */}
                    <div className="pt-1">
                        <button
                            type="button"
                            onClick={handleLogout}
                            className={`w-full h-11 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-transform duration-150 active:scale-98 border ${
                                confirmOut
                                    ? 'bg-danger text-white border-danger shadow-sm'
                                    : 'bg-white text-danger border-red-100'
                            }`}
                        >
                            <LogOut size={15} />
                            <span>{confirmOut ? 'Toca de nuevo para cerrar sesión' : 'Cerrar sesión'}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Barra de navegación inferior fija estilo App nativa */}
            <nav
                aria-label="Navegación móvil"
                className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-xl border-t border-gray-200/85 shadow-[0_-4px_20px_-6px_rgba(21,23,26,0.1)] select-none print:hidden"
                style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            >
                <div className="grid grid-cols-5 h-[60px] max-w-md mx-auto px-1">
                    {/* 1. Inicio */}
                    {isManager && (
                        <BottomTab
                            to="/"
                            end
                            icon={LayoutDashboard}
                            label="Inicio"
                            active={!moreOpen && activeTab === 'home'}
                            onClick={() => handleTabClick('/')}
                        />
                    )}

                    {/* 2. Inventario */}
                    {isManager && (
                        <BottomTab
                            to="/inventory"
                            end
                            icon={Boxes}
                            label="Inventario"
                            active={!moreOpen && activeTab === 'inventory'}
                            onClick={() => handleTabClick('/inventory')}
                        />
                    )}

                    {/* 3. Vender (POS - Acción central destacada estilo App) */}
                    <NavLink
                        to="/pos"
                        onClick={() => handleTabClick('/pos')}
                        className="group relative flex flex-col items-center justify-center gap-0.5 tap-highlight-none transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-92"
                    >
                        {({ isActive }) => {
                            const lit = !moreOpen && isActive;
                            return (
                                <>
                                    <div className={`w-10 h-8 rounded-2xl flex items-center justify-center transition-colors duration-150 ${
                                        lit
                                            ? 'bg-primary text-white shadow-[0_6px_14px_-4px_rgba(242,107,29,0.65)]'
                                            : 'bg-navy text-white'
                                    }`}>
                                        <Receipt size={17} strokeWidth={2.3} />
                                    </div>
                                    <span className={`text-[10px] leading-tight tracking-tight ${
                                        lit ? 'font-extrabold text-primary' : 'font-bold text-navy'
                                    }`}>
                                        Vender
                                    </span>
                                </>
                            );
                        }}
                    </NavLink>

                    {/* 4. Compras */}
                    {isManager && (
                        <BottomTab
                            to="/compras/facturas"
                            end
                            icon={ShoppingCart}
                            label="Compras"
                            active={!moreOpen && activeTab === 'compras'}
                            onClick={() => handleTabClick('/compras/facturas')}
                        />
                    )}

                    {/* 5. Más (abre el launcher inferior de módulos) */}
                    <button
                        type="button"
                        onClick={() => setMoreOpen((v) => !v)}
                        aria-expanded={moreOpen}
                        className="relative flex flex-col items-center justify-center gap-0.5 tap-highlight-none transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-92 cursor-pointer"
                    >
                        {(moreOpen || isMoreRouteActive) && (
                            <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-[2.5px] rounded-b-full bg-primary" />
                        )}
                        <div className={`relative w-10 h-7 rounded-xl flex items-center justify-center transition-colors duration-150 ${
                            moreOpen || isMoreRouteActive ? 'bg-primary/12 text-primary' : 'text-secondary'
                        }`}>
                            <LayoutGrid size={19} strokeWidth={moreOpen || isMoreRouteActive ? 2.3 : 1.9} />
                            {totalPending > 0 && (
                                <span className="absolute -top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-primary text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums">
                                    {totalPending > 9 ? '9+' : totalPending}
                                </span>
                            )}
                        </div>
                        <span className={`text-[10px] leading-tight tracking-tight ${
                            moreOpen || isMoreRouteActive ? 'font-extrabold text-primary' : 'font-semibold text-secondary'
                        }`}>
                            Más
                        </span>
                    </button>
                </div>
            </nav>
        </>
    );
}

function BottomTab({ to, end, icon: Icon, label, active, onClick }) {
    return (
        <NavLink
            to={to}
            end={end}
            onClick={onClick}
            className="relative flex flex-col items-center justify-center gap-0.5 tap-highlight-none transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-92"
        >
            {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-[2.5px] rounded-b-full bg-primary" />
            )}
            <div className={`w-10 h-7 rounded-xl flex items-center justify-center transition-colors duration-150 ${
                active ? 'bg-primary/12 text-primary' : 'text-secondary'
            }`}>
                <Icon size={19} strokeWidth={active ? 2.3 : 1.9} />
            </div>
            <span className={`text-[10px] leading-tight tracking-tight ${
                active ? 'font-extrabold text-primary' : 'font-semibold text-secondary'
            }`}>
                {label}
            </span>
        </NavLink>
    );
}
