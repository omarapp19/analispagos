import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import MobileBottomNav from './MobileBottomNav';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { Receipt, ChevronRight, Package } from 'lucide-react';
import AIAssistantBubble from '../components/AIAssistantBubble';
import { useExchangeRates } from '../hooks/useExchangeRates';
import { getRole } from '../auth/session';

const routeMeta = {
    '/': ['', 'Resumen'],
    '/analytics': ['Análisis', 'Estadísticas'],
    '/calendar': ['Finanzas', 'Calendario de pagos'],
    '/investments': ['Finanzas', 'Inversiones'],
    '/pos': ['', 'Punto de venta'],
    '/ventas/clientes': ['Ventas', 'Clientes'],
    '/inventory': ['Inventario', 'Productos'],
    '/inventory/kardex': ['Inventario', 'Kardex'],
    '/inventory/conteo': ['Inventario', 'Conteo físico'],
    '/inventory/reposicion': ['Inventario', 'Reposición y rotación'],
    '/ventas/caja': ['Ventas', 'Cierre de caja'],
    '/reportes': ['Gestión', 'Reportes'],
    '/inventory/adjustments': ['Inventario', 'Ajustes de stock'],
    '/compras/nueva': ['Compras', 'Registrar compra'],
    '/compras/facturas': ['Compras', 'Facturas y gastos'],
    '/compras/proveedores': ['Compras', 'Proveedores'],
    '/finanzas/cuentas-por-cobrar': ['Ventas', 'Cuentas por cobrar'],
    '/finanzas/cuentas-por-pagar': ['Finanzas', 'Cuentas por pagar'],
    '/tienda/pedidos': ['Tienda web', 'Pedidos web'],
    '/tienda/mayoristas': ['Tienda web', 'Mayoristas'],
    '/tienda/reglas': ['Tienda web', 'Reglas de precio'],
    '/tienda/categorias': ['Tienda web', 'Categorías web'],
    '/tienda/vehiculos': ['Tienda web', 'Vehículos'],
    '/settings': ['Sistema', 'Configuración'],
};

const fmtRate = (n) => new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const MainLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const mainRef = useRef(null);
    const userRole = getRole();
    const isCajero = userRole === 'cajero';
    const location = useLocation();
    const rates = useExchangeRates();
    const [section, page] = routeMeta[location.pathname.replace(/\/$/, '') || '/'] || ['', 'Valkar'];

    useEffect(() => {
        setSidebarOpen(false);
        mainRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    }, [location.pathname]);

    if (isCajero) {
        return (
            <div className="h-[100dvh] w-full bg-background overflow-hidden">
                <main className="h-full overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        );
    }

    return (
        <div className="flex h-[100dvh] w-full bg-background overflow-hidden">
            {/* Sidebar lateral para escritorio (md+) */}
            <div className="hidden md:block">
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            </div>

            <div className="flex-1 flex flex-col h-[100dvh] min-w-0">
                {/* Top App Bar: compacta estilo aplicación nativa en móvil, completa en escritorio */}
                <header
                    className="h-[52px] md:h-16 flex-shrink-0 flex items-center justify-between gap-2.5 px-3.5 md:px-8 bg-background/90 backdrop-blur-md border-b border-line/85 z-30 select-none"
                    style={{ paddingTop: 'env(safe-area-inset-top)' }}
                >
                    <div className="flex items-center gap-2.5 min-w-0">
                        {/* Emblema compacto de App en móvil (reemplaza al viejo botón hamburguesa) */}
                        <div className="md:hidden w-7 h-7 rounded-[9px] flex items-center justify-center flex-shrink-0 bg-[linear-gradient(135deg,#F26B1D,#FFB81C)] text-white shadow-[0_4px_12px_-4px_rgba(242,107,29,0.75)]">
                            <Package size={14} strokeWidth={2.5} />
                        </div>

                        <nav aria-label="Ubicación" className="flex items-center gap-1.5 min-w-0">
                            {section && <span className="text-secondary font-semibold text-[14px] hidden sm:inline">{section}</span>}
                            {section && <ChevronRight size={14} className="text-gray-400 hidden sm:inline flex-shrink-0" />}
                            <div className="flex flex-col sm:flex-row sm:items-center min-w-0">
                                {section && section !== page && (
                                    <span className="sm:hidden text-[9.5px] font-extrabold uppercase tracking-wider text-secondary/75 leading-none mb-0.5 truncate">
                                        {section}
                                    </span>
                                )}
                                <span className="font-extrabold text-[15px] md:text-[14px] md:font-bold text-navy truncate leading-tight">
                                    {page}
                                </span>
                            </div>
                        </nav>
                    </div>

                    <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
                        {rates?.bcv > 0 && (
                            <div
                                className="flex items-center h-8 md:h-9 rounded-xl bg-white border border-line pl-2.5 sm:pl-3 pr-2.5 sm:pr-1 gap-1.5 sm:gap-2 text-[12px] md:text-[13px] shadow-2xs"
                                title={`Paralelo: Bs ${fmtRate(rates.binance || 0)}`}
                            >
                                <span className="font-bold text-secondary text-[11px] md:text-[13px]">BCV</span>
                                <span className="font-extrabold md:font-bold text-navy tabular-nums">Bs {fmtRate(rates.bcv)}</span>
                                <span className="hidden sm:flex h-7 px-2 rounded-lg bg-gray-100 text-[12px] font-semibold text-secondary items-center tabular-nums">
                                    € {fmtRate(rates.euro || 0)}
                                </span>
                            </div>
                        )}
                        {/* En móvil 'Vender' está siempre accesible en el centro de la barra inferior */}
                        {location.pathname !== '/pos' && (
                            <Link to="/pos" className="hidden md:inline-flex btn btn-primary h-9 px-4">
                                <Receipt size={16} />
                                <span>Vender</span>
                            </Link>
                        )}
                    </div>
                </header>

                <main ref={mainRef} className="flex-1 overflow-y-auto overscroll-y-contain">
                    <div className="mx-auto w-full max-w-[1480px] px-3 pt-3 pb-[calc(76px+env(safe-area-inset-bottom))] sm:px-4 sm:pt-5 md:px-8 md:py-7">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Barra de navegación inferior fija en móvil (< md) */}
            <MobileBottomNav mainRef={mainRef} />

            {userRole === 'administrador' && location.pathname !== '/pos' && <AIAssistantBubble />}
        </div>
    );
};

export default MainLayout;
