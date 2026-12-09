import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useLoader } from '../context/LoaderContext';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  CreditCard,
  Calendar,
  AlertCircle,
  Check,
  X,
  Trash2,
  MapPin,
  Trash,
  Bell,
  Edit,
  Download,
  Search,
  Eye,
  RefreshCw,
  Plus,
  ArrowUpDown,
  Send,
  History,
  AlertTriangle,
  FileText,
  Sliders,
  Save,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Upload,
} from 'lucide-react';

// --- COMPONENTE SEARCHABLE DROPDOWN (ACTUALIZADO CON MULTILÍNEA, MINIATURA Y BOTÓN DE LIMPIAR) ---
function SearchableDropdown({
  options,
  value,
  onChange,
  placeholder,
  labelKey = 'label',
  valueKey = 'value',
  imageKey = 'image_url',
  onClear, // Nueva prop para manejar la limpieza
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = options.filter((opt) => {
    const text = String(opt[labelKey] || '').toLowerCase();
    const searchTerms = search.toLowerCase().trim().split(/\s+/);
    return searchTerms.every((term) => text.includes(term));
  });

  const selectedOption = options.find(
    (o) => String(o[valueKey]) === String(value)
  );

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      <div
        style={{
          width: '100%',
          padding: '8px 12px',
          fontSize: '14px',
          border: '1px solid #D1D5DB',
          borderRadius: '6px',
          backgroundColor: '#FFFFFF',
          boxSizing: 'border-box',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          minHeight: '42px',
          gap: '8px',
        }}
      >
        {/* Contenedor principal con soporte de multilínea (whiteSpace: normal) */}
        <div
          onClick={() => setIsOpen(!isOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flex: 1,
            cursor: 'pointer',
            overflow: 'hidden',
          }}
        >
          {selectedOption && selectedOption[imageKey] ? (
            <img
              src={selectedOption[imageKey]}
              alt="Miniatura"
              style={{
                width: '28px',
                height: '28px',
                objectFit: 'cover',
                borderRadius: '4px',
                flexShrink: 0,
              }}
            />
          ) : null}
          <span
            style={{
              whiteSpace: 'normal', // Permite salto de línea en 2 o 3 líneas
              wordBreak: 'break-word',
              lineHeight: '1.2',
              display: '-webkit-box',
              WebkitLineClamp: 3, // Muestra hasta 3 líneas completas antes de truncar
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {selectedOption ? selectedOption[labelKey] : placeholder}
          </span>
        </div>

        {/* Botones de acción derecha: Limpiar y Flecha */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexShrink: 0,
          }}
        >
          {value && onClear && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              title="Limpiar selección"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#9ca3af',
                padding: '2px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X size={16} />
            </button>
          )}
          <span
            onClick={() => setIsOpen(!isOpen)}
            style={{ fontSize: '12px', color: '#6b7280', cursor: 'pointer' }}
          >
            ▼
          </span>
        </div>
      </div>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 999,
            backgroundColor: '#fff',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            marginTop: '4px',
            maxHeight: '260px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ padding: '8px', borderBottom: '1px solid #e5e7eb' }}>
            <input
              type="text"
              placeholder="🔍 Filtrar en tiempo real..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              autoFocus
              style={{
                width: '100%',
                padding: '8px 10px',
                fontSize: '14px',
                border: '1px solid #9ca3af',
                borderRadius: '4px',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {filtered.length === 0 ? (
              <div
                style={{
                  padding: '12px',
                  fontSize: '13px',
                  color: '#9ca3af',
                  textAlign: 'center',
                }}
              >
                No hay resultados
              </div>
            ) : (
              filtered.map((opt) => (
                <div
                  key={opt[valueKey]}
                  onClick={() => {
                    onChange(opt[valueKey]);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = '#f3f4f6')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      String(value) === String(opt[valueKey])
                        ? '#eff6ff'
                        : 'transparent')
                  }
                  style={{
                    padding: '8px 12px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    backgroundColor:
                      String(value) === String(opt[valueKey])
                        ? '#eff6ff'
                        : 'transparent',
                  }}
                >
                  {opt[imageKey] ? (
                    <img
                      src={opt[imageKey]}
                      alt=""
                      style={{
                        width: '32px',
                        height: '32px',
                        objectFit: 'cover',
                        borderRadius: '4px',
                        flexShrink: 0,
                        border: '1px solid #e5e7eb',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        backgroundColor: '#e5e7eb',
                        borderRadius: '4px',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  {/* Multilínea también en las opciones del listado desplegable */}
                  <span
                    style={{
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                      lineHeight: '1.3',
                    }}
                  >
                    {opt[labelKey]}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminModule() {
  const [activeTab, setActiveTab] = useState('crear_ne');
  const [loading, setLoading] = useState(false);
  const { showLoader, hideLoader } = useLoader() || {
    showLoader: () => {},
    hideLoader: () => {},
  };
  const cleanupRunningRef = useRef(false);

  useEffect(() => {
    if (loading) {
      showLoader('Cargando...');
    } else {
      hideLoader();
    }
  }, [loading]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [pendingNotes, setPendingNotes] = useState([]);
  const [cobranzaNotes, setCobranzaNotes] = useState([]);
  const [paymentNotifications, setPaymentNotifications] = useState([]);
  const [pendingCounts, setPendingCounts] = useState({
    vales: 0,
    ne: 0,
    abonos: 0,
    embalaje: 0,
  });
  const [packingRevisionsList, setPackingRevisionsList] = useState([]);
  const [isPackingRevListOpen, setIsPackingRevListOpen] = useState(false);
  const [notePackingRevisions, setNotePackingRevisions] = useState([]);
  const [stagedPackingRevisions, setStagedPackingRevisions] = useState([]);
  const [stagedInventoryOverrides, setStagedInventoryOverrides] = useState({});
  const [zeroItemsConfirmNote, setZeroItemsConfirmNote] = useState(null);
  const [deleteCobranzaConfirmNote, setDeleteCobranzaConfirmNote] =
    useState(null);
  const [isPendingNotifOpen, setIsPendingNotifOpen] = useState(false);
  const pendingNotifRef = useRef(null);
  const [vales, setVales] = useState([]);
  const [penalties, setPenalties] = useState([]);
  const [liquidaciones, setLiquidaciones] = useState([]);
  const [closedOrdersList, setClosedOrdersList] = useState([]);
  // NUEVO ESTADO PARA NOTAS LIQUIDADAS (PENDIENTES DE SUPERIORES)
  const [liquidatedNotesList, setLiquidatedNotesList] = useState([]);
  const [pendingBeneficiariesMap, setPendingBeneficiariesMap] = useState({});

  const [allOrdersList, setAllOrdersList] = useState([]);
  const [approvedValesList, setApprovedValesList] = useState([]);
  const [approvedPenaltiesList, setApprovedPenaltiesList] = useState([]);
  const [hierarchyConfigsMap, setHierarchyConfigsMap] = useState({});
  const [hierarchyAssignmentsList, setHierarchyAssignmentsList] = useState([]);
  const [userAssignedSubordinatesMap, setUserAssignedSubordinatesMap] =
    useState({});
  const [sellersList, setSellersList] = useState([]);
  const [allClientsList, setAllClientsList] = useState([]);
  const [allProductsList, setAllProductsList] = useState([]);
  const [quincenaSubView, setQuincenaSubView] = useState('liquidar');
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [historySearch, setHistorySearch] = useState('');
  const [valesSubTab, setValesSubTab] = useState('vales_lista');
  const [cobranzaSortField, setCobranzaSortField] =
    useState('transaction_number');
  const [quincenaSortField, setQuincenaSortField] = useState('full_name');
  const [quincenaSortAsc, setQuincenaSortAsc] = useState(true);
  const [cobranzaSortAsc, setCobranzaSortAsc] = useState(false);
  const [isAgingOpen, setIsAgingOpen] = useState(false);
  const [neTargetUserId, setNeTargetUserId] = useState(() => {
    return localStorage.getItem('admin_ne_target_user_id') || '';
  });
  const [neClientId, setNeClientId] = useState(() => {
    return localStorage.getItem('admin_ne_client_id') || '';
  });
  const [neCategoria, setNeCategoria] = useState(() => {
    return localStorage.getItem('admin_ne_categoria') || 'bombillos';
  });
  // Por defecto en '0' si no hay nada en caché, tal como solicitaste
  const [neTipoPago, setNeTipoPago] = useState(() => {
    return localStorage.getItem('admin_ne_tipo_pago') || '0';
  });
  const [neSearchProduct, setNeSearchProduct] = useState('');
  const [neSelectedProdId, setNeSelectedProdId] = useState('');
  const [neQuantity, setNeQuantity] = useState(1);
  const neQuantityInputRef = useRef(null);
  const [neCart, setNeCart] = useState(() => {
    const cachedCart = localStorage.getItem('admin_ne_cart_cache');
    return cachedCart ? JSON.parse(cachedCart) : [];
  });
  const [neObservacion, setNeObservacion] = useState(() => {
    return localStorage.getItem('admin_ne_observacion') || '';
  });
  // NUEVO ESTADO PARA DESCUENTO ESPECIAL EN CREAR N.E.
  const [neSpecialDiscount, setNeSpecialDiscount] = useState(() => {
    return localStorage.getItem('admin_ne_special_discount') || '0';
  });
  const [estimatedNextFolio, setEstimatedNextFolio] = useState('');
  const [manualFolioMode, setManualFolioMode] = useState(false);
  const [specificFolioNum, setSpecificFolioNum] = useState('');
  const [sequenceResetTargetNum, setSequenceResetTargetNum] = useState('');
  const [assignTargetUserId, setAssignTargetUserId] = useState('');
  const [assignAmountUsd, setAssignAmountUsd] = useState('');
  const [assignReason, setAssignReason] = useState('');
  const [assignLinkedOrderId, setAssignLinkedOrderId] = useState('');
  const [settlementModalData, setSettlementModalData] = useState(null);
  const [settlementOwnPctOverrides, setSettlementOwnPctOverrides] = useState(
    {}
  );
  const [settlementHierPctOverrides, setSettlementHierPctOverrides] = useState(
    {}
  );
  const [editingSettlementPct, setEditingSettlementPct] = useState(null);
  const [sueldoFijoCurrency, setSueldoFijoCurrency] = useState('USD');
  const [penaltyChargeMethod, setPenaltyChargeMethod] = useState('53.38');
  const [historyInvoiceModalData, setHistoryInvoiceModalData] = useState(null);
  const [cobranzaSearch, setCobranzaSearch] = useState('');
  const [abonoModalNote, setAbonoModalNote] = useState(null);
  const [rejectModalNote, setRejectModalNote] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [modalGpsNote, setModalGpsNote] = useState(null);
  const [valeVistaNote, setValeVistaNote] = useState(null);
  const [valeVistaItems, setValeVistaItems] = useState([]);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editNoteClientName, setEditNoteClientName] = useState('');
  const [editNoteCategory, setEditNoteCategory] = useState('bombillos');
  const [editNotePaymentDiscount, setEditNotePaymentDiscount] =
    useState('53.38');
  const [editNoteObservation, setEditNoteObservation] = useState('');
  const [editNoteItems, setEditNoteItems] = useState([]);
  const [editNoteOriginalQuantities, setEditNoteOriginalQuantities] = useState(
    {}
  );
  const [editNoteSpecialDiscount, setEditNoteSpecialDiscount] = useState('0'); // <--- NUEVO
  const [editNoteClientId, setEditNoteClientId] = useState('');
  const [editNoteTargetUserId, setEditNoteTargetUserId] = useState('');
  const [editNoteFecha, setEditNoteFecha] = useState('');
  const [editNoteProductsList, setEditNoteProductsList] = useState([]);
  const [editNoteSelectedProdId, setEditNoteSelectedProdId] = useState('');
  const [editNoteQuantity, setEditNoteQuantity] = useState(1);
  const [editNoteSearchProd, setEditNoteSearchProd] = useState('');
  const [isCobranzaNEModal, setIsCobranzaNEModal] = useState(false);
  const getLocalTodayDate = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const [neFecha, setNeFecha] = useState(() => getLocalTodayDate());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const VENEZUELAN_BANKS = [
    '0102 Venezuela',
    '0104 Venezolano de Crédito',
    '0105 Mercantil',
    '0108 Provincial',
    '0114 Bancaribe',
    '0115 Exterior',
    '0128 Caroní',
    '0134 Banesco',
    '0137 Sofitasa',
    '0138 Plaza',
    '0146 Bangente',
    '0151 BFC Fondo Común',
    '0156 100% Banco',
    '0157 DelSur',
    '0163 Tesoro',
    '0166 Agrícola de Venezuela',
    '0168 Bancrecer',
    '0169 Mi Banco',
    '0171 Activo',
    '0172 Bancamiga',
    '0173 Internacional de Desarrollo',
    '0174 Banplus',
    '0175 Digital de los Trabajadores',
    '0177 Banfanb',
    '0178 N58 Banco Digital',
    '0191 BNC Nacional de Crédito',
  ];

  const [manualAbonoForm, setManualAbonoForm] = useState({
    payment_date: '',
    amount_usd: '',
    exchange_rate: '',
    amount_bs: '',
    origin_bank: '',
    destination_bank: '',
    payment_method: '',
    reference_number: '',
  });
  const [manualAbonoFile, setManualAbonoFile] = useState(null);
  const [isSubmittingAbono, setIsSubmittingAbono] = useState(false);
  const isSubmittingAbonoRef = useRef(false);
  const [abonoFecha, setAbonoFecha] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [abonoMonto, setAbonoMonto] = useState('');
  const [abonoMetodo, setAbonoMetodo] = useState('Pago Móvil');
  const [abonoReferencia, setAbonoReferencia] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedCycle, setSelectedCycle] = useState('1');
  const [bcvRateUsd, setBcvRateUsd] = useState(849.56);
  const [bcvLastUpdated, setBcvLastUpdated] = useState('Sin sincronizar');
  const [bcvLoading, setBcvLoading] = useState(false);
  // --- A. CONFIGURACIÓN DINÁMICA DE DESCUENTOS ---
  const [globalDiscount53, setGlobalDiscount53] = useState(53.38);
  const [globalDiscount23, setGlobalDiscount23] = useState(23.08);
  const [globalDiscount10, setGlobalDiscount10] = useState(10);
  const [globalDiscount0, setGlobalDiscount0] = useState(0);
  const [globalTerms, setGlobalTerms] = useState(
    'LOS PAGOS O ABONOS DEBEN SER NOTIFICADOS AL 04140512684 / 04243759568. PREGUNTAR LOS DATOS DEL PAGO MÓVIL, BINANCE O ZELLE A LOS NÚMEROS ANTES MENCIONADOS. SOLO SE PROCESARÁN PAGOS A LAS CUENTAS SUMINISTRADAS POR LOS NÚMEROS OFICIALES.'
  );
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [configLoading, setConfigLoading] = useState(false);
  const [cobranzaInternalTab, setCobranzaInternalTab] = useState('control_ne');
  const [paymentsHistoricalList, setPaymentsHistoricalList] = useState([]);
  const [paymentsHistorySearch, setPaymentsHistorySearch] = useState('');
  const [viewNotifModalData, setViewNotifModalData] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [editAbonoModalData, setEditAbonoModalData] = useState(null);
  const [editAbonoAmount, setEditAbonoAmount] = useState('');
  const [imagePreviewModal, setImagePreviewModal] = useState(null);
  const [bulkDeleteModal, setBulkDeleteModal] = useState({
    open: false,
    mode: 'all',
    startDate: '',
    endDate: '',
  });
  const [notifReviewNotes, setNotifReviewNotes] = useState([]);
  const [notifEditMode, setNotifEditMode] = useState(false);
  const [notifClientCredit, setNotifClientCredit] = useState(0);
  const [notifRefundEnabled, setNotifRefundEnabled] = useState(false);
  const [notifRefundAmount, setNotifRefundAmount] = useState('');
  const [manualAbonoClientNotes, setManualAbonoClientNotes] = useState([]);
  const [manualAbonoSelections, setManualAbonoSelections] = useState({});
  const [manualAbonoClientCredit, setManualAbonoClientCredit] = useState(0);
  const [manualRefundEnabled, setManualRefundEnabled] = useState(false);
  const [manualRefundAmount, setManualRefundAmount] = useState('');
  const [manualAbonoHighAmountModal, setManualAbonoHighAmountModal] =
    useState(false);
  const [historyDetailModal, setHistoryDetailModal] = useState(null);
  const [historyDeleteModal, setHistoryDeleteModal] = useState({
    open: false,
    mode: 'single',
    item: null,
    records: [],
    existingOrdersCount: 0,
  });
  useEffect(() => {
    localStorage.setItem('admin_ne_cart_cache', JSON.stringify(neCart));
  }, [neCart]);

  // --- PERSISTENCIA EN CACHÉ DE TODOS LOS CAMPOS DE CREAR N.E. ---
  useEffect(() => {
    localStorage.setItem('admin_ne_target_user_id', neTargetUserId);
  }, [neTargetUserId]);

  useEffect(() => {
    localStorage.setItem('admin_ne_client_id', neClientId);
  }, [neClientId]);

  useEffect(() => {
    localStorage.setItem('admin_ne_categoria', neCategoria);
  }, [neCategoria]);

  useEffect(() => {
    localStorage.setItem('admin_ne_tipo_pago', neTipoPago);
  }, [neTipoPago]);

  useEffect(() => {
    localStorage.setItem('admin_ne_fecha', neFecha);
  }, [neFecha]);

  useEffect(() => {
    localStorage.setItem('admin_ne_observacion', neObservacion);
  }, [neObservacion]);

  // NUEVO EFFECT DE CACHÉ
  useEffect(() => {
    localStorage.setItem('admin_ne_special_discount', neSpecialDiscount);
  }, [neSpecialDiscount]);

  // --- AUTO-SELECCIONAR CANTIDAD AL ELEGIR UN PRODUCTO ---
  useEffect(() => {
    if (neSelectedProdId) {
      setTimeout(() => {
        if (neQuantityInputRef.current) {
          neQuantityInputRef.current.focus();
          neQuantityInputRef.current.select(); // Selecciona el texto para escribir directo sin hacer clic
        }
      }, 50);
    }
  }, [neSelectedProdId]);

  // --- NUEVO EFECTO: Recalcular precios del carrito al cambiar el porcentaje de descuento ---
  useEffect(() => {
    if (neCart.length > 0) {
      const newPct = getDiscountPercent(neTipoPago);
      const recalculated = neCart.map((item) => {
        const newDiscPrice = Number(item.unit_price_usd) * (1 - newPct / 100);
        return {
          ...item,
          discounted_unit_price_usd: newDiscPrice,
          total_line_usd: item.quantity * newDiscPrice,
        };
      });
      setNeCart(recalculated);
    }
  }, [neTipoPago]);
  // --- EFECTO PARA PERSISTENCIA DE PESTAÑA (D) ---
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabFromUrl = urlParams.get('tab');
    const tabFromStorage = localStorage.getItem('admin_active_tab');
    if (tabFromUrl) {
      setActiveTab(tabFromUrl);
      localStorage.setItem('admin_active_tab', tabFromUrl);
    } else if (tabFromStorage) {
      setActiveTab(tabFromStorage);
    }
  }, []);
  // Restablecer el ordenamiento predeterminado (Número de mayor a menor) al entrar a Cobranza
  useEffect(() => {
    if (activeTab === 'cobranza') {
      setCobranzaSortField('transaction_number');
      setCobranzaSortAsc(false); // false = De mayor a menor
    }
  }, [activeTab]);
  useEffect(() => {
    localStorage.setItem('admin_active_tab', activeTab);
  }, [activeTab]);

  // --- EFECTO PARA CERRAR MENÚ MÓVIL AL HACER CLIC FUERA (E) ---
  useEffect(() => {
    function handleClickOutsideMenu(event) {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
      if (
        pendingNotifRef.current &&
        !pendingNotifRef.current.contains(event.target)
      ) {
        setIsPendingNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutsideMenu);
    return () =>
      document.removeEventListener('mousedown', handleClickOutsideMenu);
  }, []);

  // --- F. NOTIFICACIONES FLOTANTES (2 SEGUNDOS) ---
  const showToastSuccess = (msg) => {
    setSuccessMsg(msg);
  };

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => {
        setSuccessMsg('');
      }, 2000); // Duración exacta de 2 segundos
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  useEffect(() => {
    fetchTabData();
    fetchGlobalCreateNeAndCierreData();
    fetchEstimatedFolio();
    fetchGlobalSettings();
  }, [activeTab, selectedMonth, selectedYear, selectedCycle]);

  useEffect(() => {
    obtenerTasaBCV(false);
  }, []);

  useEffect(() => {
    if (activeTab === 'cobranza' && cobranzaInternalTab === 'historico_pagos') {
      fetchIndependentPaymentsHistory();
    }
  }, [activeTab, cobranzaInternalTab]);

  useEffect(() => {
    if (activeTab === 'quincena') {
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentDay = now.getDate();
      setSelectedMonth(currentMonth);
      setSelectedYear(now.getFullYear());
      if (currentDay <= 15) {
        setSelectedCycle('1');
      } else {
        setSelectedCycle('2');
      }
    }
  }, [activeTab]);
  // --- EFECTO: LIMPIEZA AUTOMÁTICA EN CUALQUIER PESTAÑA CUANDO TODOS LOS BENEFICIARIOS YA COBRARON ---
  useEffect(() => {
    if (liquidatedNotesList.length > 0 && sellersList.length > 0) {
      cleanupFullyLiquidatedNotes(liquidatedNotesList);
    }
  }, [liquidatedNotesList, sellersList]);

  // Cargar notas liquidadas y configuración jerárquica al abrir AdminModule para limpiar automáticamente sin entrar a Quincena
  useEffect(() => {
    let cancelled = false;
    const preloadHierarchyCleanup = async () => {
      try {
        const [
          { data: liqOrd },
          { data: profs },
          { data: hConfig },
          { data: hAssign },
        ] = await Promise.all([
          supabase
            .from('sales_orders')
            .select(
              '*, seller:seller_id(id, full_name, pct_bombillos, pct_fluidos, sueldo_fijo_usd, role), client:client_id(name)'
            )
            .eq('status', 'liquidada')
            .order('updated_at', { ascending: false }),
          supabase
            .from('profiles')
            .select('*')
            .in('role', ['vendedor', 'supervisor', 'gerente', 'administrador']),
          supabase.from('hierarchy_config').select('*'),
          supabase.from('hierarchy_assignments').select('*'),
        ]);
        if (cancelled) return;
        if (profs && profs.length > 0 && sellersList.length === 0)
          setSellersList(profs);
        if (hConfig && Object.keys(hierarchyConfigsMap).length === 0) {
          const cfgMap = {};
          hConfig.forEach((c) => {
            cfgMap[c.parent_user_id] = c;
          });
          setHierarchyConfigsMap(cfgMap);
        }
        if (hAssign && hierarchyAssignmentsList.length === 0)
          setHierarchyAssignmentsList(hAssign);
        if (liqOrd && liqOrd.length > 0) setLiquidatedNotesList(liqOrd);
      } catch (e) {
        console.warn('Aviso precarga limpieza jerárquica:', e);
      }
    };
    preloadHierarchyCleanup();
    return () => {
      cancelled = true;
    };
  }, []);
  // --- A. FETCH GLOBAL SETTINGS (DINÁMICO) ---
  const fetchGlobalSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('global_settings')
        .select('*');
      if (!error && data) {
        const settingsMap = {};
        data.forEach((item) => {
          settingsMap[item.setting_key] = item.setting_value;
        });
        if (settingsMap['ne_discount_53'])
          setGlobalDiscount53(Number(settingsMap['ne_discount_53']));
        if (settingsMap['ne_discount_23'])
          setGlobalDiscount23(Number(settingsMap['ne_discount_23']));
        if (settingsMap['ne_discount_10'])
          setGlobalDiscount10(Number(settingsMap['ne_discount_10']));
        if (settingsMap['ne_discount_0'])
          setGlobalDiscount0(Number(settingsMap['ne_discount_0']));
        if (settingsMap['ne_terms_conditions'])
          setGlobalTerms(settingsMap['ne_terms_conditions']);
      }
    } catch (err) {
      console.error('Error cargando configuración global:', err);
    }
  };

  const handleSaveGlobalSettings = async () => {
    setConfigLoading(true);
    try {
      const settingsToSave = [
        {
          setting_key: 'ne_discount_53',
          setting_value: String(globalDiscount53),
        },
        {
          setting_key: 'ne_discount_23',
          setting_value: String(globalDiscount23),
        },
        {
          setting_key: 'ne_discount_10',
          setting_value: String(globalDiscount10),
        },
        {
          setting_key: 'ne_discount_0',
          setting_value: String(globalDiscount0),
        },
        { setting_key: 'ne_terms_conditions', setting_value: globalTerms },
      ];
      for (const setting of settingsToSave) {
        const { error } = await supabase
          .from('global_settings')
          .upsert(setting, { onConflict: 'setting_key' });
        if (error) throw error;
      }
      showToastSuccess('Configuración global guardada correctamente.');
    } catch (err) {
      setErrorMsg('Error al guardar configuración: ' + err.message);
    } finally {
      setConfigLoading(false);
    }
  };

  const fetchGlobalCreateNeAndCierreData = async () => {
    try {
      const { data: sellers } = await supabase
        .from('profiles')
        .select(
          'id, full_name, email, role, pct_bombillos, pct_fluidos, sueldo_fijo_usd'
        );
      if (sellers) setSellersList(sellers);

      // FILTRO DE CLIENTES OFICIALES (is_potential = false)
      const { data: allClients } = await supabase
        .from('clients')
        .select('*, profiles:assigned_seller_id(full_name)')
        .eq('is_potential', false)
        .order('name', { ascending: true });
      if (allClients) setAllClientsList(allClients);

      const { data: prods } = await supabase
        .from('products')
        .select('*')
        .order('description', { ascending: true });
      if (prods) setAllProductsList(prods);

      const { data: ords } = await supabase
        .from('sales_orders')
        .select('*, client:client_id(name), seller:seller_id(full_name)')
        .order('transaction_number', { ascending: false });
      if (ords) setAllOrdersList(ords);
    } catch (err) {
      console.error('Error cargando data global extendida:', err);
    }
  };

  // --- E. GESTIÓN DE FOLIOS CORREGIDA ---
  const fetchEstimatedFolio = async () => {
    try {
      const { data, error } = await supabase.rpc('get_next_sales_order_folio');
      if (!error && data) {
        setEstimatedNextFolio(String(data));
      } else {
        const { data: ordData } = await supabase
          .from('sales_orders')
          .select('transaction_number');
        if (ordData && ordData.length > 0) {
          const numbers = ordData
            .map((item) => Number(item.transaction_number))
            .filter((n) => !isNaN(n));
          const maxNum = numbers.length > 0 ? Math.max(...numbers) : 1000;
          setEstimatedNextFolio(String(maxNum + 1));
        } else {
          setEstimatedNextFolio('1001');
        }
      }
    } catch {
      setEstimatedNextFolio('1001');
    }
  };

  const handleApplySequenceReset = async () => {
    const num = Number(sequenceResetTargetNum);
    if (isNaN(num) || num <= 0) {
      return alert('Ingrese un número de secuencia válido.');
    }
    if (
      !window.confirm(
        `¿Seguro que desea reconfigurar masivamente la secuencia de folios para que el próximo automático sea ${num}?`
      )
    )
      return;
    try {
      setLoading(true);
      const { error } = await supabase.rpc('set_sales_order_sequence', {
        start_num: num,
      });
      if (error) throw error;
      showToastSuccess(
        `Secuencia de folios actualizada. Siguiente automático será aprox. ${num}.`
      );
      setSequenceResetTargetNum('');
      await fetchEstimatedFolio();
    } catch (err) {
      setErrorMsg('Error al reconfigurar secuencia RPC: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper para obtener porcentaje dinámico
  const getDiscountPercent = (type) => {
    switch (String(type)) {
      case '53.38':
        return globalDiscount53;
      case '23.08':
        return globalDiscount23;
      case '10':
        return globalDiscount10;
      case '0':
        return globalDiscount0;
      default:
        return globalDiscount53;
    }
  };

  const porcentajeDescuentoNe = getDiscountPercent(neTipoPago);

  const filteredCreateNeProducts = allProductsList.filter(
    (p) =>
      (!p.category || p.category.toLowerCase() === neCategoria.toLowerCase()) &&
      (p.description?.toLowerCase().includes(neSearchProduct.toLowerCase()) ||
        p.code?.toLowerCase().includes(neSearchProduct.toLowerCase()))
  );
  // --- AHORA / NUEVAS FUNCIONES DE CONTROL ---
  const handleMoveCartItem = (index, direction) => {
    const newCart = [...neCart];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newCart.length) return;
    const temp = newCart[index];
    newCart[index] = newCart[targetIndex];
    newCart[targetIndex] = temp;
    setNeCart(newCart);
  };

  const handleUpdateCartQuantity = (product_id, newQty) => {
    const qty = Number(newQty);
    if (isNaN(qty) || qty <= 0) return;
    setNeCart(
      neCart.map((item) => {
        if (item.product_id === product_id) {
          const totalLine = qty * Number(item.discounted_unit_price_usd);
          return { ...item, quantity: qty, total_line_usd: totalLine };
        }
        return item;
      })
    );
  };

  const handleMoveEditItem = (index, direction) => {
    const newItems = [...editNoteItems];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;
    setEditNoteItems(newItems);
  };

  const handleUpdateEditItemQuantity = (product_id, newQty) => {
    const qty = Number(newQty);
    if (isNaN(qty) || qty <= 0) return;
    const prod = editNoteProductsList.find((p) => p.id === product_id);
    if (prod) {
      const origQty = Number(editNoteOriginalQuantities[product_id] || 0);
      const maxAvailable = Number(prod.stock_current || 0) + origQty;
      if (qty > maxAvailable) {
        alert(
          `Stock insuficiente para "${prod.description}".\nDisponible en inventario: ${prod.stock_current}\nMáximo permitido en esta nota: ${maxAvailable}`
        );
        return;
      }
    }
    setEditNoteItems(
      editNoteItems.map((item) => {
        if (item.product_id === product_id) {
          const totalLine = qty * Number(item.discounted_unit_price_usd);
          return { ...item, quantity: qty, total_line_usd: totalLine };
        }
        return item;
      })
    );
  };
  const handleAddToCartCreateNe = () => {
    if (!neSelectedProdId) return;
    const prod = allProductsList.find((p) => p.id === neSelectedProdId);
    if (!prod) return;

    const qty = Number(neQuantity);
    if (qty <= 0) return alert('Cantidad debe ser mayor a 0');

    // --- NUEVA VALIDACIÓN DE STOCK ---
    const currentStock = Number(prod.stock_current || 0);

    // Verificar si hay stock disponible
    if (currentStock <= 0) {
      return alert(
        `El producto "${prod.description}" no tiene stock disponible.`
      );
    }

    // Verificar si la cantidad excede el stock (considerando lo que ya está en el carrito)
    const inCart = neCart.find((item) => item.product_id === prod.id);
    const currentInCart = inCart ? inCart.quantity : 0;

    if (currentInCart + qty > currentStock) {
      return alert(
        `Stock insuficiente. Disponible: ${currentStock}, En carrito: ${currentInCart}.`
      );
    }
    // ---------------------------------

    const vuConDescuento = prod.price_usd * (1 - porcentajeDescuentoNe / 100);

    if (inCart) {
      setNeCart(
        neCart.map((item) =>
          item.product_id === prod.id
            ? {
                ...item,
                quantity: item.quantity + qty,
                total_line_usd: (item.quantity + qty) * vuConDescuento,
              }
            : item
        )
      );
    } else {
      setNeCart([
        ...neCart,
        {
          product_id: prod.id,
          code: prod.code || 'S/C',
          description: prod.description,
          quantity: qty,
          unit_price_usd: prod.price_usd,
          discounted_unit_price_usd: vuConDescuento,
          total_line_usd: qty * vuConDescuento,
        },
      ]);
    }
    setNeSelectedProdId('');
    setNeQuantity(1);
  };

  const handleRemoveFromCartCreateNe = (id) => {
    setNeCart(neCart.filter((item) => item.product_id !== id));
  };

  const totalSinDescuentoNe = neCart.reduce(
    (acc, i) => acc + i.unit_price_usd * i.quantity,
    0
  );
  const subtotalConDescuentoNe = neCart.reduce(
    (acc, i) => acc + i.total_line_usd,
    0
  );

  // CÁLCULO DEL DESCUENTO ESPECIAL Y PRECIO FINAL DEFINITIVO
  const parsedSpecialDiscountNe = Number(neSpecialDiscount) || 0;
  const precioFinalNe = Math.max(
    0,
    subtotalConDescuentoNe - parsedSpecialDiscountNe
  );
  const montoAhorradoNe = totalSinDescuentoNe - precioFinalNe;

  const handleCreateDirectNE = async (e) => {
    e.preventDefault();
    if (!neClientId) return alert('Seleccione un cliente.');
    if (!neTargetUserId)
      return alert('Seleccione el usuario a quien se asignará la N.E.');
    if (neCart.length === 0) return alert('El carrito está vacío.');
    const today = getLocalTodayDate();
    if (neFecha > today) {
      return alert('No se puede asignar una fecha futura.');
    }
    setLoading(true);
    try {
      const cartProdIds = neCart.map((i) => i.product_id).filter(Boolean);
      if (cartProdIds.length > 0) {
        const { data: liveProds, error: liveProdErr } = await supabase
          .from('products')
          .select('id, description, stock_current')
          .in('id', cartProdIds);
        if (liveProdErr) throw liveProdErr;
        const liveMap = {};
        (liveProds || []).forEach((p) => {
          liveMap[p.id] = p;
        });
        const insufficient = [];
        for (const item of neCart) {
          const liveP = liveMap[item.product_id];
          const avail = Number(liveP?.stock_current || 0);
          const req = Number(item.quantity || 0);
          if (!liveP || avail < req) {
            insufficient.push(
              `• ${
                item.description || liveP?.description || 'Producto'
              }: Disponible ${avail}, Solicitado ${req}`
            );
          }
        }
        if (insufficient.length > 0) {
          await fetchTabData();
          alert(
            `⚠️ Inventario insuficiente en base de datos:\n\n${insufficient.join(
              '\n'
            )}\n\nPor favor modifique la cantidad o elimine el/los producto(s) del carrito.`
          );
          setLoading(false);
          return;
        }
      }

      const payload = {
        client_id: neClientId,
        seller_id: neTargetUserId,
        category: neCategoria,
        payment_discount: neTipoPago,
        total_base_usd: totalSinDescuentoNe,
        discount_amount_usd: montoAhorradoNe,
        special_discount_usd: parsedSpecialDiscountNe, // <--- NUEVO CAMPO
        final_price_usd: precioFinalNe,
        total_paid_usd: 0.0,
        balance_due_usd: precioFinalNe,
        status: 'aprobada',
        payment_status: 'pendiente',
        observation: neObservacion,
        // Se agrega 'T00:00:00' para forzar la interpretación en zona horaria local
        created_at: new Date(`${neFecha}T00:00:00`).toISOString(),
      };
      if (manualFolioMode && specificFolioNum) {
        payload.transaction_number = Number(specificFolioNum);
      }
      const { data: newNota, error: orderErr } = await supabase
        .from('sales_orders')
        .insert([payload])
        .select()
        .single();
      if (orderErr) throw orderErr;

      const detalles = neCart.map((item) => ({
        order_id: newNota.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price_usd: item.unit_price_usd,
        discounted_unit_price_usd: item.discounted_unit_price_usd,
        total_line_usd: item.total_line_usd,
      }));
      const { error: itemsErr } = await supabase
        .from('order_items')
        .insert(detalles);
      if (itemsErr) throw itemsErr;
      const { error: packCreateErr } = await supabase.rpc(
        'sync_packing_order_changes',
        { p_order_id: newNota.id }
      );
      if (packCreateErr) {
        console.error('Error enviando N.E. creada a Embalaje:', packCreateErr);
      }

      for (const item of neCart) {
        const { data: prodData } = await supabase
          .from('products')
          .select('stock_current')
          .eq('id', item.product_id)
          .single();
        if (prodData) {
          const newStock = Math.max(0, prodData.stock_current - item.quantity);
          await supabase
            .from('products')
            .update({ stock_current: newStock })
            .eq('id', item.product_id);
        }
      }

      showToastSuccess(
        `Nota de entrega #${newNota.transaction_number} creada, aprobada y asignada con éxito.`
      );

      // Limpiar estados locales
      setNeCart([]);
      setNeClientId('');
      setNeTargetUserId('');
      setNeObservacion('');
      setNeSpecialDiscount('0');
      localStorage.removeItem('admin_ne_special_discount');
      setSpecificFolioNum('');
      setManualFolioMode(false);
      setNeFecha(getLocalTodayDate());
      setNeTipoPago('0'); // Restablecer el porcentaje predeterminado a '0' tras limpiar

      // Borrar toda la caché del localStorage de Crear N.E.
      localStorage.removeItem('admin_ne_cart_cache');
      localStorage.removeItem('admin_ne_target_user_id');
      localStorage.removeItem('admin_ne_client_id');
      localStorage.removeItem('admin_ne_categoria');
      localStorage.removeItem('admin_ne_tipo_pago');
      localStorage.removeItem('admin_ne_fecha');
      localStorage.removeItem('admin_ne_observacion');

      await fetchEstimatedFolio();
      fetchTabData();
      fetchGlobalCreateNeAndCierreData();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectedClientDataNe = allClientsList.find((c) => c.id === neClientId);

  const handleSortCobranza = (field) => {
    if (cobranzaSortField === field) {
      setCobranzaSortAsc(!cobranzaSortAsc);
    } else {
      setCobranzaSortField(field);
      setCobranzaSortAsc(true);
    }
  };

  const handleSortQuincena = (field) => {
    if (quincenaSortField === field) {
      setQuincenaSortAsc(!quincenaSortAsc);
    } else {
      setQuincenaSortField(field);
      setQuincenaSortAsc(true);
    }
  };

  const filteredCobranzaNotesBase = cobranzaNotes.filter((note) => {
    if (!cobranzaSearch.trim()) return true;
    const query = cobranzaSearch.toLowerCase();
    const trans = String(note.transaction_number || '').toLowerCase();
    const clientName = String(note.client?.name || '').toLowerCase();
    const sellerName = String(note.seller?.full_name || '').toLowerCase();
    return (
      trans.includes(query) ||
      clientName.includes(query) ||
      sellerName.includes(query)
    );
  });

  const sortedCobranzaNotes = [...filteredCobranzaNotesBase].sort((a, b) => {
    let valA = a[cobranzaSortField];
    let valB = b[cobranzaSortField];
    if (cobranzaSortField === 'client_name') {
      valA = a.client?.name || '';
      valB = b.client?.name || '';
    }
    if (valA < valB) return cobranzaSortAsc ? -1 : 1;
    if (valA > valB) return cobranzaSortAsc ? 1 : -1;
    return 0;
  });

  const calcDaysElapsed = (createdAt) => {
    return Math.floor(
      (new Date() - new Date(createdAt)) / (1000 * 60 * 60 * 24)
    );
  };

  const agingNotes = cobranzaNotes
    .map((note) => ({
      ...note,
      days: calcDaysElapsed(note.created_at),
    }))
    .filter((n) => n.days >= 30 && n.payment_status !== 'cerrada')
    .sort((a, b) => b.days - a.days);

  const obtenerTasaBCV = async (showToast = false) => {
    try {
      setBcvLoading(true);
      const response = await fetch(
        'https://ve.dolarapi.com/v1/dolares/oficial'
      );
      if (response.ok) {
        const data = await response.json();
        const liveRate = Number(Number(data.promedio).toFixed(2));
        if (!isNaN(liveRate) && liveRate > 0) {
          setBcvRateUsd(liveRate);
          const fechaAct =
            data.fechaActualizacion || new Date().toLocaleString();
          setBcvLastUpdated(fechaAct);
          if (showToast) {
            showToastSuccess(
              `Tasa BCV actualizada: ${liveRate.toFixed(2)} Bs/$`
            );
          }
          return;
        }
      }
      throw new Error('Fallback local');
    } catch (e) {
      console.error(e);
      if (showToast) {
        showToastSuccess(
          `Tasa BCV manual/mantenida: ${Number(bcvRateUsd).toFixed(2)} Bs/$`
        );
      }
    } finally {
      setBcvLoading(false);
    }
  };

  const fetchPaymentHistoryFromDB = async () => {
    const { data, error } = await supabase
      .from('settlement_invoices')
      .select(
        '*, user:profiles!settlement_invoices_user_id_fkey(full_name, role, pct_bombillos, pct_fluidos)'
      )
      .order('created_at', { ascending: false });
    if (!error && data) {
      const formatted = data.map((inv) => {
        const c53g = Number(inv.comm_53_gross_usd || 0);
        const c23g = Number(inv.comm_23_gross_usd || 0);
        const pctB = Number(inv.user?.pct_bombillos || 3) / 100;
        const estTotalNe = pctB > 0 ? c53g / pctB + c23g / pctB : 0;
        return {
          id: inv.invoice_code,
          dbId: inv.id,
          user: inv.user,
          cycle: inv.cycle,
          month: inv.month,
          year: inv.year,
          bcvRate: Number(Number(inv.bcv_rate).toFixed(2)),
          sueldoFijo: Number(inv.sueldo_fijo_usd),
          sueldoFijoCurrency: inv.sueldo_fijo_currency || 'USD',
          comm53Gross: c53g,
          comm23Gross: c23g,
          vales53: Number(inv.vales_deduction_53_usd),
          vales23: Number(inv.vales_deduction_23_usd),
          comm53Net: Number(inv.comm_53_net_usd),
          comm23Net: Number(inv.comm_23_net_usd),
          totalEquivalentUsd: Number(inv.total_neto_pagar_usd),
          totalNetoPagarBs: Number(inv.total_neto_pagar_bs),
          totalNeAmount: estTotalNe,
          capturedHTML: inv.captured_html || '',
          datePaid: new Date(inv.created_at).toLocaleString(),
          rawInv: inv,
        };
      });
      setPaymentHistory(formatted);
    }
  };

  const fetchIndependentPaymentsHistory = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('payments_independent_history')
        .select('*')
        .order('payment_date', { ascending: false });
      if (!error && data) {
        setPaymentsHistoricalList(data);
      } else {
        setPaymentsHistoricalList([]);
      }
    } catch (err) {
      console.error('Error fetching independent payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHistoryInvoice = async (dbId, invoiceCode) => {
    if (
      !window.confirm(
        `¿Está seguro de eliminar el registro de pago/historial ${invoiceCode}?`
      )
    )
      return;
    try {
      setLoading(true);
      const { error } = await supabase
        .from('settlement_invoices')
        .delete()
        .eq('id', dbId);
      if (error) throw error;
      showToastSuccess(`Historial ${invoiceCode} eliminado correctamente.`);
      await fetchPaymentHistoryFromDB();
    } catch (err) {
      setErrorMsg('Error al eliminar registro de historial: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteFileFromStorage = async (url) => {
    if (!url) return;
    try {
      const parts = url.split('/visits/');
      if (parts.length > 1) {
        const filePath = parts[1];
        const { error } = await supabase.storage
          .from('visits')
          .remove([filePath]);
        if (error) console.error('Error eliminando archivo de storage:', error);
      }
    } catch (err) {
      console.error('Error procesando eliminación de archivo:', err);
    }
  };

  const syncOrderItemsDiscountInDB = async (orderId, discountKey) => {
    if (!orderId) return;
    try {
      const pct = getDiscountPercent(discountKey || '53.38');
      const { data: items, error: fetchErr } = await supabase
        .from('order_items')
        .select('id, order_id, product_id, quantity, unit_price_usd')
        .eq('order_id', orderId);
      if (fetchErr || !items || items.length === 0) return;

      await Promise.all(
        items.map((it) => {
          const unitDisc = Number(it.unit_price_usd || 0) * (1 - pct / 100);
          const lineTotal = Number(it.quantity || 0) * unitDisc;
          const q = supabase
            .from('order_items')
            .update({
              discounted_unit_price_usd: unitDisc,
              total_line_usd: lineTotal,
            });
          return it.id
            ? q.eq('id', it.id)
            : q.eq('order_id', orderId).eq('product_id', it.product_id);
        })
      );
    } catch (err) {
      console.warn('Error sincronizando descuento en order_items:', err);
    }
  };

  const computeAdminNotePreview = (
    totalBaseUsd,
    discountKey,
    specialDiscountUsd,
    totalPaidUsd,
    fallbackFinalPrice = 0
  ) => {
    const pct = getDiscountPercent(discountKey);
    const base = Number(totalBaseUsd || 0);
    const special = Math.max(0, Number(specialDiscountUsd || 0));
    const newFinal =
      base > 0
        ? Math.max(0, Number((base * (1 - pct / 100) - special).toFixed(2)))
        : Math.max(0, Number(fallbackFinalPrice || 0));
    const discountAmount =
      base > 0 ? Math.max(0, Number((base - newFinal).toFixed(2))) : 0;
    const paid = Number(totalPaidUsd || 0);
    const newDebt = Math.max(0, Number((newFinal - paid).toFixed(2)));
    return { pct, base, special, newFinal, discountAmount, paid, newDebt };
  };

  const revertHistoryRecordsInDB = async (records) => {
    for (const record of records) {
      await supabase
        .from('order_payments')
        .delete()
        .eq('history_id', record.id);
      if (record.original_notif_id) {
        await supabase
          .from('order_payments')
          .delete()
          .eq('notif_id', record.original_notif_id);
      }
      const breakdown = Array.isArray(record.notes_breakdown)
        ? record.notes_breakdown
        : [];
      for (const b of breakdown) {
        if (b?.vale_id) {
          await supabase.from('vales').delete().eq('id', b.vale_id);
        } else if (Number(b?.commission_discount_usd || 0) > 0 && b?.order_id) {
          let valeDelQuery = supabase
            .from('vales')
            .delete()
            .eq('order_id', b.order_id)
            .eq('requested_amount_usd', Number(b.commission_discount_usd));
          if (b.seller_id) {
            valeDelQuery = valeDelQuery.eq('seller_id', b.seller_id);
          }
          await valeDelQuery;
        }
        if (!b?.order_id) continue;
        const { data: ord } = await supabase
          .from('sales_orders')
          .select('*')
          .eq('id', b.order_id)
          .maybeSingle();
        if (!ord) continue;
        const appliedAmt =
          Number(b.applied_amount_usd || 0) +
          Number(b.commission_discount_usd || 0);
        const revertedPaid = Math.max(
          0,
          Number((Number(ord.total_paid_usd || 0) - appliedAmt).toFixed(2))
        );
        const restoredDiscountKey =
          b.previous_payment_discount !== undefined &&
          b.previous_payment_discount !== null
            ? String(b.previous_payment_discount)
            : String(ord.payment_discount || '53.38');
        const restoredSpecial =
          b.previous_special_discount_usd !== undefined &&
          b.previous_special_discount_usd !== null
            ? Number(b.previous_special_discount_usd)
            : Number(ord.special_discount_usd || 0);
        const baseTotal = Number(ord.total_base_usd || b.total_base_usd || 0);
        const pct = getDiscountPercent(restoredDiscountKey);
        const restoredFinal =
          baseTotal > 0
            ? Math.max(
                0,
                Number(
                  (baseTotal * (1 - pct / 100) - restoredSpecial).toFixed(2)
                )
              )
            : Number(
                b.previous_final_price_usd !== undefined
                  ? b.previous_final_price_usd
                  : ord.final_price_usd || 0
              );
        const restoredDiscountAmt =
          baseTotal > 0
            ? Math.max(0, Number((baseTotal - restoredFinal).toFixed(2)))
            : Number(ord.discount_amount_usd || 0);
        const revertedBalance = Math.max(
          0,
          Number((restoredFinal - revertedPaid).toFixed(2))
        );
        const revertedStatus =
          revertedBalance <= 0.009
            ? 'cerrada'
            : revertedPaid > 0
            ? 'abonada'
            : 'pendiente';

        await supabase
          .from('sales_orders')
          .update({
            payment_discount: restoredDiscountKey,
            special_discount_usd: restoredSpecial,
            discount_amount_usd: restoredDiscountAmt,
            final_price_usd: restoredFinal,
            total_paid_usd: revertedPaid,
            balance_due_usd: revertedBalance,
            payment_status: revertedStatus,
            closed_at: revertedStatus === 'cerrada' ? ord.closed_at : null,
            updated_at: new Date(),
          })
          .eq('id', ord.id);
        await syncOrderItemsDiscountInDB(ord.id, restoredDiscountKey);
      }

      if (record.client_id && Number(record.credit_delta_usd || 0) !== 0) {
        const { data: cli } = await supabase
          .from('clients')
          .select('credit_balance_usd')
          .eq('id', record.client_id)
          .maybeSingle();
        if (cli) {
          const revertedCredit = Math.max(
            0,
            Number(
              (
                Number(cli.credit_balance_usd || 0) -
                Number(record.credit_delta_usd || 0)
              ).toFixed(2)
            )
          );
          await supabase
            .from('clients')
            .update({ credit_balance_usd: revertedCredit })
            .eq('id', record.client_id);
        }
      }
    }
  };

  const handleRequestDeleteSingleHistory = async (item) => {
    try {
      setLoading(true);
      const breakdown = Array.isArray(item.notes_breakdown)
        ? item.notes_breakdown
        : [];
      const orderIds = breakdown.map((b) => b.order_id).filter(Boolean);
      let existingCount = 0;
      if (orderIds.length > 0) {
        const { data: existingOrders } = await supabase
          .from('sales_orders')
          .select('id')
          .in('id', orderIds);
        existingCount = existingOrders ? existingOrders.length : 0;
      }
      const hasCommissionVales = breakdown.some(
        (b) =>
          Boolean(b?.vale_id) || Number(b?.commission_discount_usd || 0) > 0
      );
      if (
        existingCount > 0 ||
        Number(item.credit_delta_usd || 0) !== 0 ||
        hasCommissionVales
      ) {
        setHistoryDeleteModal({
          open: true,
          mode: 'single',
          item,
          records: [item],
          existingOrdersCount: existingCount,
        });
      } else {
        if (
          !window.confirm(
            '¿Está seguro de eliminar este registro del histórico?'
          )
        ) {
          return;
        }
        if (item.receipt_image_url) {
          await deleteFileFromStorage(item.receipt_image_url);
        }
        const { error } = await supabase
          .from('payments_independent_history')
          .delete()
          .eq('id', item.id);
        if (error) throw error;
        showToastSuccess(
          'Registro y archivo adjunto eliminados del histórico.'
        );
        await fetchIndependentPaymentsHistory();
      }
    } catch (err) {
      setErrorMsg('Error al verificar registro: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmBulkDelete = async () => {
    try {
      setLoading(true);
      let query = supabase.from('payments_independent_history').select('*');
      if (bulkDeleteModal.mode === 'range') {
        if (!bulkDeleteModal.startDate || !bulkDeleteModal.endDate) {
          alert('Seleccione fechas de inicio y fin.');
          setLoading(false);
          return;
        }
        query = query
          .gte('payment_date', bulkDeleteModal.startDate)
          .lte('payment_date', bulkDeleteModal.endDate);
      }
      const { data: recordsToDelete, error: fetchErr } = await query;
      if (fetchErr) throw fetchErr;
      if (!recordsToDelete || recordsToDelete.length === 0) {
        alert('No hay registros en el rango seleccionado para eliminar.');
        setLoading(false);
        return;
      }

      const allOrderIds = Array.from(
        new Set(
          recordsToDelete.flatMap((r) =>
            Array.isArray(r.notes_breakdown)
              ? r.notes_breakdown.map((b) => b.order_id).filter(Boolean)
              : []
          )
        )
      );
      let existingCount = 0;
      if (allOrderIds.length > 0) {
        const { data: existingOrders } = await supabase
          .from('sales_orders')
          .select('id')
          .in('id', allOrderIds);
        existingCount = existingOrders ? existingOrders.length : 0;
      }
      const hasCreditDeltas = recordsToDelete.some(
        (r) => Number(r.credit_delta_usd || 0) !== 0
      );

      const hasCommissionVales = recordsToDelete.some(
        (r) =>
          Array.isArray(r.notes_breakdown) &&
          r.notes_breakdown.some(
            (b) =>
              Boolean(b?.vale_id) || Number(b?.commission_discount_usd || 0) > 0
          )
      );
      if (existingCount > 0 || hasCreditDeltas || hasCommissionVales) {
        setHistoryDeleteModal({
          open: true,
          mode: 'bulk',
          item: null,
          records: recordsToDelete,
          existingOrdersCount: existingCount,
        });
        setLoading(false);
        return;
      }

      for (const record of recordsToDelete) {
        await deleteFileFromStorage(record.receipt_image_url);
      }
      let deleteQuery = supabase.from('payments_independent_history').delete();
      if (bulkDeleteModal.mode === 'range') {
        deleteQuery = deleteQuery
          .gte('payment_date', bulkDeleteModal.startDate)
          .lte('payment_date', bulkDeleteModal.endDate);
      } else {
        deleteQuery = deleteQuery.neq(
          'id',
          '00000000-0000-0000-0000-000000000000'
        );
      }
      const { error: deleteErr } = await deleteQuery;
      if (deleteErr) throw deleteErr;
      showToastSuccess(
        'Histórico de pagos y archivos adjuntos eliminados correctamente.'
      );
      setBulkDeleteModal({
        open: false,
        mode: 'all',
        startDate: '',
        endDate: '',
      });
      await fetchIndependentPaymentsHistory();
    } catch (err) {
      setErrorMsg('Error al vaciar histórico: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteHistoryDeleteChoice = async (shouldRevert) => {
    const { mode, item, records } = historyDeleteModal;
    try {
      setLoading(true);
      if (shouldRevert) {
        await revertHistoryRecordsInDB(records);
      }
      for (const rec of records) {
        if (rec.receipt_image_url) {
          await deleteFileFromStorage(rec.receipt_image_url);
        }
      }
      if (mode === 'single' && item) {
        const { error } = await supabase
          .from('payments_independent_history')
          .delete()
          .eq('id', item.id);
        if (error) throw error;
      } else {
        let deleteQuery = supabase
          .from('payments_independent_history')
          .delete();
        if (bulkDeleteModal.mode === 'range') {
          deleteQuery = deleteQuery
            .gte('payment_date', bulkDeleteModal.startDate)
            .lte('payment_date', bulkDeleteModal.endDate);
        } else {
          deleteQuery = deleteQuery.neq(
            'id',
            '00000000-0000-0000-0000-000000000000'
          );
        }
        const { error: deleteErr } = await deleteQuery;
        if (deleteErr) throw deleteErr;
        setBulkDeleteModal({
          open: false,
          mode: 'all',
          startDate: '',
          endDate: '',
        });
      }
      setHistoryDeleteModal({
        open: false,
        mode: 'single',
        item: null,
        records: [],
        existingOrdersCount: 0,
      });
      showToastSuccess(
        shouldRevert
          ? 'Histórico eliminado y abonos revertidos en las notas afectadas.'
          : 'Histórico eliminado sin modificar las notas.'
      );
      await fetchIndependentPaymentsHistory();
      await fetchTabData();
    } catch (err) {
      setErrorMsg('Error al eliminar del histórico: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingCounts = async () => {
    try {
      const [valesRes, neRes, abonosRes, embRes] = await Promise.all([
        supabase
          .from('vales')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pendiente'),
        supabase
          .from('sales_orders')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pendiente'),
        supabase
          .from('seller_payment_notifications')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),
        supabase
          .from('packing_revision_requests')
          .select('*')
          .eq('status', 'pendiente')
          .order('created_at', { ascending: false }),
      ]);
      const embList = embRes.data || [];
      setPackingRevisionsList(embList);
      setPendingCounts({
        vales: valesRes.count || 0,
        ne: neRes.count || 0,
        abonos: abonosRes.count || 0,
        embalaje: embList.length,
      });
    } catch (err) {
      console.error('Error cargando conteo de pendientes:', err);
    }
  };

  const syncNotesTotalsFromItems = async (notes = []) => {
    const dbUpdates = [];

    const syncedNotes = notes.map((note) => {
      const items = note.order_items || [];
      if (items.length === 0) return note;

      const pct = getDiscountPercent(note.payment_discount || '53.38');
      let totalBase = 0;
      let subtotalConDesc = 0;

      items.forEach((item) => {
        const unitPrice = Number(item.unit_price_usd || 0);
        const qty = Number(item.quantity || 0);
        const expectedUnitDisc = unitPrice * (1 - pct / 100);
        const expectedLineTotal = qty * expectedUnitDisc;
        totalBase += unitPrice * qty;
        subtotalConDesc += expectedLineTotal;

        const currentLineTotal = Number(item.total_line_usd || 0);
        if (Math.abs(expectedLineTotal - currentLineTotal) > 0.01) {
          const q = supabase
            .from('order_items')
            .update({
              discounted_unit_price_usd: expectedUnitDisc,
              total_line_usd: expectedLineTotal,
            });
          dbUpdates.push(
            item.id
              ? q.eq('id', item.id)
              : q.eq('order_id', note.id).eq('product_id', item.product_id)
          );
        }
      });

      const discountAmount = Math.max(0, totalBase - subtotalConDesc);
      const specialDisc = Number(note.special_discount_usd || 0);
      const expectedFinal = Number(
        Math.max(0, subtotalConDesc - specialDisc).toFixed(2)
      );

      const totalPaid = Number(note.total_paid_usd || 0);
      const rawBalance = expectedFinal - totalPaid;
      const expectedBalance =
        rawBalance <= 0.01 ? 0 : Number(rawBalance.toFixed(2));
      const expectedPaymentStatus =
        expectedBalance === 0
          ? 'cerrada'
          : totalPaid > 0
          ? 'abonada'
          : 'pendiente';

      const currentFinal = Number(Number(note.final_price_usd || 0).toFixed(2));
      const currentBalance = Number(
        Number(note.balance_due_usd || 0).toFixed(2)
      );

      if (
        Math.abs(expectedFinal - currentFinal) > 0.01 ||
        Math.abs(expectedBalance - currentBalance) > 0.01
      ) {
        const closedAtValue =
          expectedBalance === 0
            ? note.closed_at || new Date().toISOString()
            : null;

        dbUpdates.push(
          supabase
            .from('sales_orders')
            .update({
              total_base_usd: totalBase,
              discount_amount_usd: discountAmount,
              final_price_usd: expectedFinal,
              balance_due_usd: expectedBalance,
              payment_status: expectedPaymentStatus,
              closed_at: closedAtValue,
            })
            .eq('id', note.id)
        );

        return {
          ...note,
          total_base_usd: totalBase,
          discount_amount_usd: discountAmount,
          final_price_usd: expectedFinal,
          balance_due_usd: expectedBalance,
          payment_status: expectedPaymentStatus,
          closed_at: closedAtValue,
        };
      }

      return note;
    });

    if (dbUpdates.length > 0) {
      try {
        await Promise.all(dbUpdates);
      } catch (syncErr) {
        console.warn('Error sincronizando totales de notas:', syncErr);
      }
    }

    return syncedNotes;
  };

  const fetchTabData = async () => {
    setLoading(true);
    setErrorMsg('');
    fetchPendingCounts();
    try {
      const { data: hConfig } = await supabase
        .from('hierarchy_config')
        .select('*');
      const { data: hAssign } = await supabase
        .from('hierarchy_assignments')
        .select('*');

      const configMap = {};
      (hConfig || []).forEach((c) => {
        configMap[c.parent_user_id] = c;
      });
      setHierarchyConfigsMap(configMap);
      setHierarchyAssignmentsList(hAssign || []);

      const subMap = {};
      (hAssign || []).forEach((row) => {
        if (!subMap[row.parent_user_id]) subMap[row.parent_user_id] = [];
        subMap[row.parent_user_id].push(row.target_seller_id);
      });
      setUserAssignedSubordinatesMap(subMap);

      if (activeTab === 'aprobaciones') {
        const { data, error } = await supabase
          .from('sales_orders')
          .select(
            '*, seller:seller_id(id, full_name, email, pct_bombillos, pct_fluidos, sueldo_fijo_usd), client:client_id(name), order_items(id, product_id, quantity, unit_price_usd, discounted_unit_price_usd, total_line_usd)'
          )
          .in('status', ['pendiente', 'rechazada'])
          .order('created_at', { ascending: false });
        if (error) throw error;
        const syncedPending = await syncNotesTotalsFromItems(data || []);
        setPendingNotes(syncedPending);
      } else if (activeTab === 'cobranza') {
        const { data, error } = await supabase
          .from('sales_orders')
          .select(
            '*, seller:seller_id(id, full_name, email, pct_bombillos, pct_fluidos, sueldo_fijo_usd), client:client_id(id, name, credit_balance_usd), order_items(id, product_id, quantity, unit_price_usd, discounted_unit_price_usd, total_line_usd)'
          )
          .in('payment_status', ['pendiente', 'abonada', 'cerrada'])
          .neq('status', 'pendiente')
          .neq('status', 'rechazada')
          .order('created_at', { ascending: false });
        if (error) throw error;
        const syncedCobranza = await syncNotesTotalsFromItems(data || []);
        setCobranzaNotes(syncedCobranza);
        if (syncedCobranza.length > 0) {
          await checkAndNotifyAgingNotes(syncedCobranza);
        }
        const { data: notifs, error: notifErr } = await supabase
          .from('seller_payment_notifications')
          .select(
            '*, order:order_id(id, transaction_number, total_base_usd, payment_discount, special_discount_usd, discount_amount_usd, final_price_usd, total_paid_usd, balance_due_usd, payment_status, client_id, client:client_id(id, name, credit_balance_usd)), client:client_id(id, name, credit_balance_usd), seller:seller_id(id, full_name, email)'
          )
          .order('created_at', { ascending: false });
        if (!notifErr) {
          setPaymentNotifications(notifs || []);
        }
      } else if (activeTab === 'vales_penalizaciones') {
        // VALES INDEPENDIENTES: Sin join obligatorio a order_id
        const { data, error } = await supabase
          .from('vales')
          .select(
            '*, seller:seller_id(id, full_name, email, pct_bombillos, pct_fluidos, sueldo_fijo_usd)'
          )
          .order('created_at', { ascending: false });
        if (error) throw error;
        setVales(data || []);

        const { data: penData, error: penErr } = await supabase
          .from('penalties')
          .select(
            '*, seller:seller_id(id, full_name, email), linked_order:order_id(id, transaction_number, final_price_usd, balance_due_usd)'
          )
          .order('created_at', { ascending: false });
        if (penErr) {
          const { data: plainPen, error: plainErr } = await supabase
            .from('penalties')
            .select('*')
            .order('created_at', { ascending: false });
          if (!plainErr) setPenalties(plainPen || []);
        } else {
          setPenalties(penData || []);
        }

        const { data: ords } = await supabase
          .from('sales_orders')
          .select('*, client:client_id(name)')
          .order('transaction_number', { ascending: false });
        if (ords) setAllOrdersList(ords);
      } else if (activeTab === 'quincena') {
        const [
          { data: profs, error: profErr },
          { data: existingInvoices },
          { data: closedOrd, error: closedErr },
          { data: liqOrd, error: liqErr },
          { data: appVales, error: valErr },
          { data: appPen, error: penAppErr },
          { data: ords },
        ] = await Promise.all([
          supabase
            .from('profiles')
            .select('*')
            .in('role', ['vendedor', 'supervisor', 'gerente', 'administrador']),
          supabase
            .from('settlement_invoices')
            .select('user_id')
            .eq('month', selectedMonth)
            .eq('year', selectedYear)
            .eq('cycle', selectedCycle),
          supabase
            .from('sales_orders')
            .select(
              '*, seller:seller_id(id, full_name, pct_bombillos, pct_fluidos, sueldo_fijo_usd, role), client:client_id(name)'
            )
            .eq('payment_status', 'cerrada')
            .eq('status', 'aprobada')
            .order('updated_at', { ascending: false }),
          supabase
            .from('sales_orders')
            .select(
              '*, seller:seller_id(id, full_name, pct_bombillos, pct_fluidos, sueldo_fijo_usd, role), client:client_id(name)'
            )
            .eq('status', 'liquidada')
            .order('updated_at', { ascending: false }),
          supabase
            .from('vales')
            .select('*, seller:seller_id(id, full_name)')
            .eq('status', 'aprobada'),
          supabase
            .from('penalties')
            .select(
              '*, seller:seller_id(id, full_name), linked_order:order_id(id, transaction_number, final_price_usd, balance_due_usd)'
            )
            .in('status', ['aprobada', 'approved', 'pendiente']),
          supabase
            .from('sales_orders')
            .select('id, transaction_number, final_price_usd, balance_due_usd'),
          fetchPaymentHistoryFromDB(),
        ]);
        if (profErr) throw profErr;

        const invoicedUserIds = new Set(
          (existingInvoices || []).map((i) => i.user_id)
        );
        const eligibleProfiles = (profs || []).filter(
          (p) => !invoicedUserIds.has(p.id)
        );
        setLiquidaciones(eligibleProfiles);
        if (!closedErr) setClosedOrdersList(closedOrd || []);
        if (!liqErr) setLiquidatedNotesList(liqOrd || []);
        if (!valErr) setApprovedValesList(appVales || []);

        if (!penAppErr) {
          setApprovedPenaltiesList(appPen || []);
        } else {
          const { data: plainPen } = await supabase
            .from('penalties')
            .select('*')
            .in('status', ['aprobada', 'approved', 'pendiente']);
          setApprovedPenaltiesList(plainPen || []);
        }
        if (ords) setAllOrdersList(ords);
      }
    } catch (err) {
      console.error('Error en Supabase:', err);
      setErrorMsg('No se pudieron recuperar los datos del servidor.');
    } finally {
      setLoading(false);
    }
  };

  const checkAndNotifyAgingNotes = async (notesList) => {
    try {
      const today = new Date();
      for (const note of notesList) {
        if (note.payment_status === 'cerrada') continue;
        const createdAt = new Date(note.created_at);
        const diffTime = Math.abs(today - createdAt);
        const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        let milestoneHit = null;
        let updateField = null;
        if (days >= 60 && !note.notified_60) {
          milestoneHit = '60';
          updateField = 'notified_60';
        } else if (days >= 45 && days < 60 && !note.notified_45) {
          milestoneHit = '45';
          updateField = 'notified_45';
        } else if (days >= 30 && days < 45 && !note.notified_30) {
          milestoneHit = '30';
          updateField = 'notified_30';
        }
        if (milestoneHit && updateField) {
          const { data: adminProfile } = await supabase
            .from('profiles')
            .select('email')
            .eq('role', 'administrador')
            .single();
          const vendedorEmail = note.seller?.email;
          const vendedorNombre = note.seller?.full_name || 'Vendedor';
          const clienteNombre = note.client?.name || 'Cliente';
          const nroTransaccion = note.transaction_number;
          const saldoPendiente = Number(note.balance_due_usd || 0).toFixed(2);

          await supabase.functions.invoke('send-notification', {
            body: {
              type: 'note_aging',
              payload: {
                vendedorEmail,
                adminEmail: adminProfile?.email,
                vendedorNombre,
                clienteNombre,
                nroTransaccion,
                diasAntiguedad: days,
                hito: milestoneHit,
                saldoPendiente,
              },
            },
          });

          await supabase
            .from('sales_orders')
            .update({ [updateField]: true })
            .eq('id', note.id);
        }
      }
    } catch (err) {
      console.error('Error procesando alertas de antigüedad:', err);
    }
  };

  const getClosedNotesForUserAndCycle = (userId) => {
    const activeNotes = closedOrdersList.filter((order) => {
      const orderSellerId = order.seller_id || order.seller?.id;
      return String(orderSellerId) === String(userId);
    });

    return activeNotes;
  };

  // VALES INDEPENDIENTES: Filtrado solo por usuario, sin dependencia de order_id
  const getApprovedValesForUserAndCycle = (userId) => {
    return approvedValesList.filter((v) => {
      const valeSellerId = v.seller_id || v.seller?.id;
      return String(valeSellerId) === String(userId);
    });
  };

  const getApprovedPenaltiesForUserAndCycle = (userId) => {
    return approvedPenaltiesList.filter((p) => {
      const sellerId = p.seller_id || p.seller?.id;
      return String(sellerId) === String(userId);
    });
  };

  const calcOrderCommissionUSD = (order, sellerUser) => {
    if (!order) return 0;
    if (order.commission_zero_override || order.commission_override_zero)
      return 0;
    const finalPrice = Number(order.final_price_usd || 0);
    const cat = (order.category || 'bombillos').toLowerCase();
    const pctBombillos = Number(
      sellerUser?.pct_bombillos ?? order.seller?.pct_bombillos ?? 3
    );
    const pctFluidos = Number(
      sellerUser?.pct_fluidos ?? order.seller?.pct_fluidos ?? 2
    );
    const pct = cat === 'fluidos' ? pctFluidos : pctBombillos;
    return finalPrice * (pct / 100);
  };

  const evaluateHierarchyCommissionForOrder = (order, parentUserId) => {
    const paymentDiscount = String(order?.payment_discount || '53.38');
    if (!order)
      return {
        pctUsed: 0,
        commissionUsd: 0,
        ruleApplied: 'N/A',
        paymentDiscount,
      };
    if (order.commission_zero_override || order.commission_override_zero) {
      return {
        pctUsed: 0,
        commissionUsd: 0,
        ruleApplied: 'Comisión anulada (0%)',
        paymentDiscount,
      };
    }
    const targetSellerId = order.seller_id || order.seller?.id;
    const cat = (order.category || 'bombillos').toLowerCase();
    const finalPrice = Number(order.final_price_usd || 0);

    const specificAssign = hierarchyAssignmentsList.find(
      (a) =>
        String(a.parent_user_id) === String(parentUserId) &&
        String(a.target_seller_id) === String(targetSellerId) &&
        !a.is_exception
    );

    if (specificAssign) {
      const pctUsed =
        cat === 'fluidos'
          ? Number(specificAssign.pct_fluidos || 0)
          : Number(specificAssign.pct_bombillos || 0);
      return {
        pctUsed,
        commissionUsd: finalPrice * (pctUsed / 100),
        ruleApplied: 'Específico por vendedor',
        paymentDiscount,
      };
    }

    const config = hierarchyConfigsMap[parentUserId];
    if (config && config.is_global) {
      const exceptionAssign = hierarchyAssignmentsList.find(
        (a) =>
          String(a.parent_user_id) === String(parentUserId) &&
          String(a.target_seller_id) === String(targetSellerId) &&
          a.is_exception
      );
      if (exceptionAssign) {
        return {
          pctUsed: 0,
          commissionUsd: 0,
          ruleApplied: 'Excepción Global (0%)',
          paymentDiscount,
        };
      }
      const pctUsed =
        cat === 'fluidos'
          ? Number(config.pct_fluidos_global || 0)
          : Number(config.pct_bombillos_global || 0);
      return {
        pctUsed,
        commissionUsd: finalPrice * (pctUsed / 100),
        ruleApplied: 'Global',
        paymentDiscount,
      };
    }

    return {
      pctUsed: 0,
      commissionUsd: 0,
      ruleApplied: 'Sin regla jerárquica',
      paymentDiscount,
    };
  };

  // --- E. AJUSTE EN CALCULAR COMISIONES JERÁRQUICAS (CÁLCULO HÍBRIDO) ---
  const calculateHierarchyCommissionsForUser = (
    parentUser,
    hierPctOverrides = {}
  ) => {
    const config = hierarchyConfigsMap[parentUser.id];
    const excIds = hierarchyAssignmentsList
      .filter(
        (a) =>
          String(a.parent_user_id) === String(parentUser.id) && a.is_exception
      )
      .map((a) => String(a.target_seller_id));

    const specificAssigns = hierarchyAssignmentsList.filter(
      (a) =>
        String(a.parent_user_id) === String(parentUser.id) && !a.is_exception
    );

    const activeList = sellersList.length > 0 ? sellersList : liquidaciones;
    const eligibleSellers = activeList.filter(
      (s) =>
        String(s.id) !== String(parentUser.id) &&
        s.role?.toLowerCase() !== 'stock' &&
        s.role !== 'pendiente'
    );

    let targetSellerIds = [];
    if (config && config.is_global) {
      targetSellerIds = eligibleSellers
        .filter((s) => !excIds.includes(String(s.id)))
        .map((s) => String(s.id));
    } else {
      targetSellerIds = specificAssigns.map((a) => String(a.target_seller_id));
    }

    // 1. Órdenes Activas (Sales Orders con status 'aprobada' y payment_status 'cerrada')
    const activeSubordinateOrders = closedOrdersList.filter((o) => {
      const orderSellerId = o.seller_id || o.seller?.id;
      return targetSellerIds.includes(String(orderSellerId));
    });

    // 2. Órdenes Respaldadas (Hierarchy Settlement Backups)
    const liquidatedSubordinateOrders = liquidatedNotesList.filter((o) => {
      const orderSellerId = o.seller_id || o.seller?.id;
      return targetSellerIds.includes(String(orderSellerId));
    });

    // Combinamos ambas listas para el cálculo
    const allSubordinateOrders = [
      ...activeSubordinateOrders,
      ...liquidatedSubordinateOrders,
    ];

    let hierarchyCommissionUsd53 = 0;
    let hierarchyCommissionUsd23 = 0;
    let hierarchyCommissionUsd10 = 0;
    let hierarchyCommissionUsd0 = 0;
    let hierarchyCommissionUsd = 0;

    const evaluatedOrders = allSubordinateOrders.map((o) => {
      const baseEval = evaluateHierarchyCommissionForOrder(o, parentUser.id);
      const hasOverride = Object.prototype.hasOwnProperty.call(
        hierPctOverrides || {},
        o.id
      );
      const overridePct = hasOverride
        ? Math.max(0, Number(hierPctOverrides[o.id]) || 0)
        : baseEval.pctUsed;
      const finalCommUsd = hasOverride
        ? Number(o.final_price_usd || 0) * (overridePct / 100)
        : baseEval.commissionUsd;
      const evalRes = {
        ...baseEval,
        defaultPctUsed: baseEval.pctUsed,
        pctUsed: overridePct,
        commissionUsd: finalCommUsd,
        isManualOverride: hasOverride && overridePct !== baseEval.pctUsed,
      };
      const pd = String(evalRes.paymentDiscount);
      if (pd === '53.38') hierarchyCommissionUsd53 += evalRes.commissionUsd;
      else if (pd === '23.08')
        hierarchyCommissionUsd23 += evalRes.commissionUsd;
      else if (pd === '10') hierarchyCommissionUsd10 += evalRes.commissionUsd;
      else if (pd === '0') hierarchyCommissionUsd0 += evalRes.commissionUsd;
      hierarchyCommissionUsd += evalRes.commissionUsd;
      return {
        order: o,
        ...evalRes,
      };
    });

    const isGlobal = Boolean(config?.is_global);
    const hasExceptions = Boolean(config?.has_exceptions);
    let assignedLabelText = `${targetSellerIds.length} Vendedores`;
    if (isGlobal) {
      assignedLabelText =
        hasExceptions && excIds.length > 0
          ? `Todos - ${excIds.length}`
          : 'Todos';
    }

    return {
      subordinateOrdersCount: allSubordinateOrders.length,
      evaluatedOrders,
      hierarchyCommissionUsd,
      hierarchyCommissionUsd53,
      hierarchyCommissionUsd23,
      hierarchyCommissionUsd10,
      hierarchyCommissionUsd0,
      assignedLabelText,
      isGlobal,
      hasExceptions,
    };
  };

  // --- D. LÓGICA DE LIQUIDACIÓN CORREGIDA (SUELDO SEPARADO) ---
  const calculateUserSettlementDetails = (
    user,
    userNotes,
    userVales,
    userPenalties = [],
    sfCurr = sueldoFijoCurrency,
    rateVal = bcvRateUsd,
    penChargeMethod = penaltyChargeMethod,
    ownPctOverrides = {},
    hierPctOverrides = {}
  ) => {
    let comm53GrossUsd = 0;
    let comm23GrossUsd = 0;
    let comm10GrossUsd = 0;
    let comm0GrossUsd = 0;

    // Inicializar deducciones por modalidad
    let valesDeduction53Usd = 0;
    let valesDeduction23Usd = 0;
    let valesDeduction10Usd = 0;
    let valesDeduction0Usd = 0;

    // Sumar comisiones propias por nota (respetando ajustes temporales de % en la factura)
    userNotes.forEach((n) => {
      const mode = String(n.payment_discount || '53.38');
      const hasOverride = Object.prototype.hasOwnProperty.call(
        ownPctOverrides || {},
        n.id
      );
      const commission = hasOverride
        ? Number(n.final_price_usd || 0) *
          (Math.max(0, Number(ownPctOverrides[n.id]) || 0) / 100)
        : calcOrderCommissionUSD(n, user);
      if (mode === '53.38') comm53GrossUsd += commission;
      else if (mode === '23.08') comm23GrossUsd += commission;
      else if (mode === '10') comm10GrossUsd += commission;
      else if (mode === '0') comm0GrossUsd += commission;
    });

    const resolveOrderMode = (orderId, inlineOrder) => {
      if (inlineOrder?.payment_discount)
        return String(inlineOrder.payment_discount);
      if (!orderId) return '53.38';
      const found =
        userNotes.find((o) => String(o.id) === String(orderId)) ||
        allOrdersList.find((o) => String(o.id) === String(orderId)) ||
        cobranzaNotes.find((o) => String(o.id) === String(orderId));
      return String(found?.payment_discount || '53.38');
    };

    // Distribuir vales según la modalidad de la N.E. asociada o al 53.38% para vales normales
    userVales.forEach((v) => {
      const mode = resolveOrderMode(v.order_id, v.order);
      const valAmt = Number(v.requested_amount_usd || 0);
      if (mode === '53.38') valesDeduction53Usd += valAmt;
      else if (mode === '23.08') valesDeduction23Usd += valAmt;
      else if (mode === '10') valesDeduction10Usd += valAmt;
      else if (mode === '0') valesDeduction0Usd += valAmt;
    });

    const totalPenaltiesUsd = userPenalties.reduce(
      (acc, p) => acc + Number(p.amount || 0),
      0
    );

    const hierarchyData = calculateHierarchyCommissionsForUser(
      user,
      hierPctOverrides
    );

    // Asignar cada penalización a la modalidad de su N.E. asociada o al 53.38% por defecto
    let penDeduction53 = 0;
    let penDeduction23 = 0;
    let penDeduction10 = 0;
    let penDeduction0 = 0;
    userPenalties.forEach((p) => {
      const mode = resolveOrderMode(p.order_id, p.linked_order);
      const pAmt = Number(p.amount || 0);
      if (mode === '53.38') penDeduction53 += pAmt;
      else if (mode === '23.08') penDeduction23 += pAmt;
      else if (mode === '10') penDeduction10 += pAmt;
      else if (mode === '0') penDeduction0 += pAmt;
    });

    // Obtener comisiones jerárquicas desglosadas
    const hierarchyUsd53 = hierarchyData.hierarchyCommissionUsd53 || 0;
    const hierarchyUsd23 = hierarchyData.hierarchyCommissionUsd23 || 0;
    const hierarchyUsd10 = hierarchyData.hierarchyCommissionUsd10 || 0;
    const hierarchyUsd0 = hierarchyData.hierarchyCommissionUsd0 || 0;
    const hierarchyUsd = hierarchyData.hierarchyCommissionUsd || 0;

    // CÁLCULO NETO POR BLOQUE (PERMITE SALDO EN MENOS SI LAS DEDUCCIONES SUPERAN LA COMISIÓN)
    const comm53NetUsd = Number(
      (
        comm53GrossUsd +
        hierarchyUsd53 -
        valesDeduction53Usd -
        penDeduction53
      ).toFixed(2)
    );
    const comm23NetUsd = Number(
      (
        comm23GrossUsd +
        hierarchyUsd23 -
        valesDeduction23Usd -
        penDeduction23
      ).toFixed(2)
    );
    const comm10NetUsd = Number(
      (
        comm10GrossUsd +
        hierarchyUsd10 -
        valesDeduction10Usd -
        penDeduction10
      ).toFixed(2)
    );
    const comm0NetUsd = Number(
      (
        comm0GrossUsd +
        hierarchyUsd0 -
        valesDeduction0Usd -
        penDeduction0
      ).toFixed(2)
    );

    // SUELDO FIJO (MITAD DEL CICLO)
    const rawSueldoFijo = Number(user.sueldo_fijo_usd || 0) / 2;
    const currentRate = Number(Number(rateVal || 1).toFixed(2));

    // Saldos en menos de bloques en Bs se restan del Total a Pagar ($) y no se multiplican por la tasa (0 Bs)
    const comm23WithSueldoBs =
      comm23NetUsd + (sfCurr === 'BS' ? rawSueldoFijo : 0);
    const positiveBsTotalUsd =
      Math.max(0, comm23WithSueldoBs) +
      Math.max(0, comm10NetUsd) +
      Math.max(0, comm0NetUsd);
    const negativeDeficitUsd =
      Math.min(0, comm23WithSueldoBs) +
      Math.min(0, comm10NetUsd) +
      Math.min(0, comm0NetUsd);

    // TOTAL A PAGAR USD: Bloque 53.38% + Sueldo (si es USD) + déficits negativos de otros bloques
    const totalEquivalentUsd = Number(
      (
        (sfCurr === 'USD' ? rawSueldoFijo : 0) +
        comm53NetUsd +
        negativeDeficitUsd
      ).toFixed(2)
    );

    // TOTAL A PAGAR BS: Solo saldos positivos en bloques Bs multiplicados por la tasa (si es negativo -> 0 Bs)
    const totalNetoPagarBs =
      positiveBsTotalUsd > 0 ? positiveBsTotalUsd * currentRate : 0;

    return {
      user,
      notes: userNotes,
      vales: userVales,
      penalties: userPenalties,
      totalPenaltiesUsd,
      sueldoFijoOriginal: rawSueldoFijo, // Este es el valor correcto ($50)
      sueldoFijoCurrency: sfCurr,
      penaltyChargeMethod: penChargeMethod,
      penDeduction53,
      penDeduction23,
      penDeduction10,
      penDeduction0,
      sueldoFijoEquivalentUsd: rawSueldoFijo,
      comm53GrossUsd,
      comm23GrossUsd,
      comm10GrossUsd,
      comm0GrossUsd,
      valesDeduction53Usd,
      valesDeduction23Usd,
      valesDeduction10Usd,
      valesDeduction0Usd,
      comm53NetUsd, // Neto SIN sueldo
      comm23NetUsd, // Neto SIN sueldo
      comm10NetUsd, // Neto SIN sueldo
      comm0NetUsd, // Neto SIN sueldo
      hierarchyUsd,
      hierarchyUsd53,
      hierarchyUsd23,
      hierarchyUsd10,
      hierarchyUsd0,
      totalEquivalentUsd,
      totalNetoPagarBs,
      hierarchyData,
    };
  };

  const handleOpenSettlementModal = (user) => {
    setSettlementOwnPctOverrides({});
    setSettlementHierPctOverrides({});
    setEditingSettlementPct(null);
    const userNotes = getClosedNotesForUserAndCycle(user.id);
    const userVales = getApprovedValesForUserAndCycle(user.id);
    const userPenalties = getApprovedPenaltiesForUserAndCycle(user.id);

    const details = calculateUserSettlementDetails(
      user,
      userNotes,
      userVales,
      userPenalties,
      sueldoFijoCurrency,
      bcvRateUsd,
      penaltyChargeMethod,
      {},
      {}
    );

    setSettlementModalData(details);
  };

  const handleChangeSettlementNotePct = (type, orderId, rawValue) => {
    if (!settlementModalData) return;
    const parsed = rawValue === '' ? 0 : Math.max(0, Number(rawValue) || 0);
    let nextOwn = settlementOwnPctOverrides;
    let nextHier = settlementHierPctOverrides;

    if (type === 'own') {
      nextOwn = { ...settlementOwnPctOverrides, [orderId]: parsed };
      setSettlementOwnPctOverrides(nextOwn);
    } else {
      nextHier = { ...settlementHierPctOverrides, [orderId]: parsed };
      setSettlementHierPctOverrides(nextHier);
    }

    const updatedDetails = calculateUserSettlementDetails(
      settlementModalData.user,
      settlementModalData.notes,
      settlementModalData.vales,
      settlementModalData.penalties,
      sueldoFijoCurrency,
      bcvRateUsd,
      penaltyChargeMethod,
      nextOwn,
      nextHier
    );
    setSettlementModalData(updatedDetails);
  };

  // --- D. FUNCIÓN AUXILIAR: IDENTIFICAR BENEFICIARIOS PENDIENTES (POR NOTA ESPECÍFICA EN hierarchy_settlement_backups) ---
  const getPendingHierarchicalBeneficiaries = async (orderId) => {
    if (!sellersList || sellersList.length === 0) {
      return ['Cargando jerarquía'];
    }

    const { data: order } = await supabase
      .from('sales_orders')
      .select('*, seller:seller_id(id)')
      .eq('id', orderId)
      .single();

    if (!order) return ['Orden no encontrada'];

    const sellerId = order.seller_id || order.seller?.id;
    const pendingNames = [];

    const potentialParents = sellersList.filter((s) =>
      ['supervisor', 'gerente', 'administrador'].includes(
        String(s.role || '').toLowerCase()
      )
    );

    if (potentialParents.length === 0) {
      return ['Sin superiores cargados'];
    }

    // Consultar respaldos en hierarchy_settlement_backups Y facturas en settlement_invoices para ESTA nota específica
    const [{ data: settledBackups, error: bkErr }, { data: allInvoices }] =
      await Promise.all([
        supabase
          .from('hierarchy_settlement_backups')
          .select('parent_user_id')
          .eq('subordinate_order_id', orderId),
        supabase
          .from('settlement_invoices')
          .select('user_id, captured_html')
          .in(
            'user_id',
            potentialParents.map((p) => p.id)
          ),
      ]);
    if (bkErr) {
      return ['Error consultando respaldos'];
    }
    const settledParentIds = new Set(
      (settledBackups || []).map((b) => String(b.parent_user_id))
    );
    const txRegex = order.transaction_number
      ? new RegExp(`#\\s*${String(order.transaction_number).trim()}(?!\\d)`)
      : null;

    for (const parent of potentialParents) {
      if (String(parent.id) === String(sellerId)) continue;

      const evalRes = evaluateHierarchyCommissionForOrder(order, parent.id);
      const isBeneficiary = Number(evalRes?.pctUsed || 0) > 0;
      if (!isBeneficiary) continue;

      const paidInBackups = settledParentIds.has(String(parent.id));
      const paidInInvoiceHtml =
        txRegex &&
        (allInvoices || []).some(
          (inv) =>
            String(inv.user_id) === String(parent.id) &&
            txRegex.test(String(inv.captured_html || ''))
        );

      if (!paidInBackups && !paidInInvoiceHtml) {
        pendingNames.push(parent.full_name);
      }
    }

    return pendingNames;
  };
  const deletePackingRecordsForOrderIds = async (orderIds = []) => {
    const cleanIds = Array.from(new Set((orderIds || []).filter(Boolean)));
    if (cleanIds.length === 0) return;
    try {
      const { data: packOrders } = await supabase
        .from('packing_orders')
        .select('id, packing_photos, dispatch_photos')
        .in('order_id', cleanIds);

      const packIds = (packOrders || []).map((p) => p.id);
      const photoPaths = [];
      for (const po of packOrders || []) {
        const urls = [
          ...(Array.isArray(po.packing_photos) ? po.packing_photos : []),
          ...(Array.isArray(po.dispatch_photos) ? po.dispatch_photos : []),
        ];
        for (const url of urls) {
          const marker = '/packing-photos/';
          const idx = String(url || '').indexOf(marker);
          if (idx !== -1) {
            photoPaths.push(
              decodeURIComponent(
                String(url)
                  .slice(idx + marker.length)
                  .split('?')[0]
              )
            );
          }
        }
      }
      if (photoPaths.length > 0) {
        await supabase.storage.from('packing-photos').remove(photoPaths);
      }

      await Promise.all([
        supabase
          .from('packing_revision_requests')
          .delete()
          .in('order_id', cleanIds),
        supabase.from('packing_history').delete().in('order_id', cleanIds),
        supabase
          .from('packing_order_snapshots')
          .delete()
          .in('order_id', cleanIds),
        supabase.from('packing_order_items').delete().in('order_id', cleanIds),
      ]);

      if (packIds.length > 0) {
        await Promise.all([
          supabase
            .from('packing_order_items')
            .delete()
            .in('packing_order_id', packIds),
          supabase
            .from('packing_order_snapshots')
            .delete()
            .in('packing_order_id', packIds),
        ]);
      }

      await supabase.from('packing_orders').delete().in('order_id', cleanIds);
    } catch (packDelErr) {
      console.warn('Aviso eliminando registros de embalaje:', packDelErr);
    }
  };

  // --- FUNCIÓN DE LIMPIEZA AUTOMÁTICA EN LOTE (BATCH: SIN BUCLES N+1) ---
  const cleanupFullyLiquidatedNotes = async (notesToCheck = []) => {
    if (cleanupRunningRef.current) return;
    cleanupRunningRef.current = true;
    try {
      const onlyLiquidated = (notesToCheck || []).filter(
        (n) => n.status === 'liquidada'
      );
      if (onlyLiquidated.length === 0) return;
      if (!sellersList || sellersList.length === 0) return;
      if (
        Object.keys(hierarchyConfigsMap).length === 0 &&
        hierarchyAssignmentsList.length === 0
      )
        return;

      const potentialParents = sellersList.filter((s) =>
        ['supervisor', 'gerente', 'administrador'].includes(
          String(s.role || '').toLowerCase()
        )
      );
      if (potentialParents.length === 0) return;

      const allNoteIds = onlyLiquidated.map((n) => n.id);
      const parentIds = potentialParents.map((p) => p.id);

      const [{ data: allBackups, error: bkErr }, { data: parentInvoices }] =
        await Promise.all([
          supabase
            .from('hierarchy_settlement_backups')
            .select('parent_user_id, subordinate_order_id')
            .in('subordinate_order_id', allNoteIds),
          supabase
            .from('settlement_invoices')
            .select('user_id, captured_html')
            .in('user_id', parentIds),
        ]);
      if (bkErr) return;

      const settledMap = new Map();
      (allBackups || []).forEach((b) => {
        const k = String(b.subordinate_order_id);
        if (!settledMap.has(k)) settledMap.set(k, new Set());
        settledMap.get(k).add(String(b.parent_user_id));
      });

      const invoicesByParent = new Map();
      (parentInvoices || []).forEach((inv) => {
        const k = String(inv.user_id);
        if (!invoicesByParent.has(k)) invoicesByParent.set(k, []);
        invoicesByParent.get(k).push(String(inv.captured_html || ''));
      });

      const idsToDelete = [];
      const nextPendingMap = {};

      for (const note of onlyLiquidated) {
        const sellerId = note.seller_id || note.seller?.id;
        const settledParents = settledMap.get(String(note.id)) || new Set();
        const txNum = note.transaction_number
          ? String(note.transaction_number).trim()
          : '';
        const txRegex = txNum ? new RegExp(`#\\s*${txNum}(?!\\d)`) : null;
        const missingNames = [];

        for (const parent of potentialParents) {
          if (String(parent.id) === String(sellerId)) continue;
          const evalRes = evaluateHierarchyCommissionForOrder(note, parent.id);
          if (Number(evalRes?.pctUsed || 0) <= 0) continue;

          const paidInBackups = settledParents.has(String(parent.id));
          const parentHtmlList = invoicesByParent.get(String(parent.id)) || [];
          const paidInInvoiceHtml =
            Boolean(txRegex) &&
            parentHtmlList.some((html) => txRegex.test(html));

          if (!paidInBackups && !paidInInvoiceHtml) {
            missingNames.push(parent.full_name);
          }
        }

        nextPendingMap[note.id] = missingNames;
        if (missingNames.length === 0) {
          idsToDelete.push(note.id);
        }
      }
      setPendingBeneficiariesMap(nextPendingMap);

      if (idsToDelete.length === 0) return;

      await deletePackingRecordsForOrderIds(idsToDelete);
      await Promise.all([
        supabase.from('order_items').delete().in('order_id', idsToDelete),
        supabase.from('order_payments').delete().in('order_id', idsToDelete),
        supabase
          .from('seller_payment_notifications')
          .delete()
          .in('order_id', idsToDelete),
        supabase.from('vales').delete().in('order_id', idsToDelete),
        supabase.from('penalties').delete().in('order_id', idsToDelete),
        supabase
          .from('hierarchy_settlement_backups')
          .delete()
          .in('subordinate_order_id', idsToDelete),
      ]);
      await supabase.from('sales_orders').delete().in('id', idsToDelete);

      setLiquidatedNotesList((prev) =>
        prev.filter((n) => !idsToDelete.includes(n.id))
      );
      showToastSuccess(
        `${idsToDelete.length} nota(s) liquidada(s) completamente eliminada(s) automáticamente.`
      );
    } catch (err) {
      console.error('Error en limpieza automática:', err);
    } finally {
      cleanupRunningRef.current = false;
    }
  };
  // --- B. EL DETONANTE CENTRAL: handlePayAndLiquidate MODIFICADO ---
  const handlePayAndLiquidate = async () => {
    if (!settlementModalData) return;

    const confirmMsg = `ALERTA CRÍTICA: Se deducirán $${settlementModalData.totalPenaltiesUsd.toFixed(
      2
    )} por penalizaciones, se generarán respaldos jerárquicos y se procesará la factura. ¿Continuar?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setLoading(true);
      const invCode = 'LIQ-' + Date.now().toString().slice(-6);
      const { data: authData } = await supabase.auth.getUser();

      // 1. Capturar HTML de la factura (Limpio de elementos interactivos)
      const modalDOMEl = document.getElementById(
        'settlement-invoice-modal-content'
      );
      let capturedHTMLContent = '';
      if (modalDOMEl) {
        const clonedNode = modalDOMEl.cloneNode(true);
        clonedNode.querySelectorAll('div').forEach((d) => {
          if (
            d.textContent &&
            d.textContent.includes(
              'Método para reflejar / cobrar penalizaciones'
            )
          ) {
            d.remove();
          }
        });
        clonedNode.querySelectorAll('select').forEach((sel) => {
          const selectedText =
            sel.options[sel.selectedIndex]?.text ||
            (sel.value === 'BS' ? 'Bolívares (B.s)' : 'USD ($)');
          const span = document.createElement('span');
          span.style.fontWeight = 'bold';
          span.style.fontSize = '12px';
          span.style.color = '#166534';
          span.textContent = selectedText;
          sel.parentNode.replaceChild(span, sel);
        });
        clonedNode
          .querySelectorAll('input[data-settlement-pct="true"]')
          .forEach((inp) => {
            const span = document.createElement('span');
            span.style.fontWeight = 'bold';
            span.textContent = `${inp.value || 0}%`;
            inp.parentNode.replaceChild(span, inp);
          });
        const interactiveEls = clonedNode.querySelectorAll('button, input');
        interactiveEls.forEach((el) => el.remove());
        capturedHTMLContent = clonedNode.innerHTML;
      }

      // 2. Procesar Penalizaciones como Abonos
      for (const pen of settlementModalData.penalties) {
        const penAmt = Number(pen.amount || 0);
        if (pen.order_id && penAmt > 0) {
          await supabase.from('order_payments').insert([
            {
              order_id: pen.order_id,
              payment_date: new Date().toISOString().split('T')[0],
              amount_usd: penAmt,
              payment_method: 'Deducción Penalización (Liquidación Ciclo)',
              reference_number: `LIQ-PEN-${Date.now().toString().slice(-5)}`,
              created_by: authData?.user?.id,
            },
          ]);
        }
        await supabase
          .from('penalties')
          .update({ status: 'cobrada' })
          .eq('id', pen.id);
      }

      // 3. Generación del Respaldo Jerárquico (Snapshot Contable)
      const hierarchyBackups =
        settlementModalData.hierarchyData.evaluatedOrders.map((eo) => ({
          parent_user_id: settlementModalData.user.id,
          subordinate_order_id: eo.order.id,
          commission_amount: eo.commissionUsd,
          payment_discount: eo.paymentDiscount,
          settled_at: new Date().toISOString(),
          cycle: selectedCycle,
          month: selectedMonth,
          year: selectedYear,
          order_final_price: eo.order.final_price_usd,
          order_transaction_number: eo.order.transaction_number,
          order_seller_id: eo.order.seller_id || eo.order.seller?.id,
        }));

      if (hierarchyBackups.length > 0) {
        const { error: backupErr } = await supabase
          .from('hierarchy_settlement_backups')
          .insert(hierarchyBackups);
        if (backupErr)
          console.warn('Error guardando backups jerárquicos:', backupErr);
      }

      // 4. Insertar Factura Histórica
      const { data: insertedInv, error: invErr } = await supabase
        .from('settlement_invoices')
        .insert([
          {
            invoice_code: invCode,
            user_id: settlementModalData.user.id,
            month: selectedMonth,
            year: selectedYear,
            cycle: selectedCycle,
            bcv_rate: Number(bcvRateUsd).toFixed(2),
            sueldo_fijo_usd: settlementModalData.sueldoFijoOriginal,
            sueldo_fijo_currency: settlementModalData.sueldoFijoCurrency,
            comm_53_gross_usd: settlementModalData.comm53GrossUsd,
            comm_23_gross_usd: settlementModalData.comm23GrossUsd,
            vales_deduction_53_usd: settlementModalData.valesDeduction53Usd,
            vales_deduction_23_usd: settlementModalData.valesDeduction23Usd,
            comm_53_net_usd: settlementModalData.comm53NetUsd,
            comm_23_net_usd: settlementModalData.comm23NetUsd,
            total_neto_pagar_usd: settlementModalData.totalEquivalentUsd,
            total_neto_pagar_bs: settlementModalData.totalNetoPagarBs,
            captured_html: capturedHTMLContent,
            status: 'pagada',
            created_by: authData?.user?.id,
          },
        ])
        .select()
        .single();
      if (invErr) throw invErr;

      // 5. Limpieza y Depuración (Borrado Condicional Automático en Cascada)
      const noteIdsToProcess = settlementModalData.notes.map((n) => n.id);

      if (noteIdsToProcess.length > 0) {
        for (const noteId of noteIdsToProcess) {
          const pendingBeneficiaries =
            await getPendingHierarchicalBeneficiaries(noteId);

          if (pendingBeneficiaries.length === 0) {
            await deletePackingRecordsForOrderIds([noteId]);
            await supabase.from('order_items').delete().eq('order_id', noteId);
            await supabase
              .from('order_payments')
              .delete()
              .eq('order_id', noteId);
            await supabase
              .from('seller_payment_notifications')
              .delete()
              .eq('order_id', noteId);
            await supabase.from('vales').delete().eq('order_id', noteId);
            await supabase.from('penalties').delete().eq('order_id', noteId);
            await supabase
              .from('hierarchy_settlement_backups')
              .delete()
              .eq('subordinate_order_id', noteId);
            await supabase.from('sales_orders').delete().eq('id', noteId);
          } else {
            await supabase
              .from('sales_orders')
              .update({ status: 'liquidada', updated_at: new Date() })
              .eq('id', noteId);
          }
        }
      }

      // 6. Limpieza de Vales y Penalizaciones del usuario actual
      const valeIdsToDelete = settlementModalData.vales.map((v) => v.id);
      if (valeIdsToDelete.length > 0) {
        await supabase.from('vales').delete().in('id', valeIdsToDelete);
      }

      const penIdsToDelete = settlementModalData.penalties.map((p) => p.id);
      if (penIdsToDelete.length > 0) {
        await supabase.from('penalties').delete().in('id', penIdsToDelete);
      }

      // 7. Notificación al usuario
      try {
        await supabase.functions.invoke('send-notification', {
          body: {
            type: 'settlement_processed',
            payload: {
              userEmail: settlementModalData.user.email,
              userName: settlementModalData.user.full_name,
              fechaInicio: `${selectedMonth}/${selectedYear}`,
              fechaFin: `${selectedMonth}/${selectedYear}`,
              montoDivisas: settlementModalData.totalEquivalentUsd.toFixed(2),
              montoBs: settlementModalData.totalNetoPagarBs.toFixed(2),
            },
          },
        });
      } catch (e) {
        console.warn('Error enviando notif de liquidación:', e);
      }

      showToastSuccess(
        `Factura ${invCode} generada, respaldos creados y notas procesadas automáticamente.`
      );
      setSettlementModalData(null);
      setSettlementOwnPctOverrides({});
      setSettlementHierPctOverrides({});
      setEditingSettlementPct(null);

      await fetchTabData();
      setQuincenaSubView('liquidar');
    } catch (err) {
      console.error('Error en liquidación:', err);
      setErrorMsg('Error al guardar y liquidar: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintCapturedInvoicePDF = async (histItem) => {
    try {
      setLoading(true);
      if (!window.html2pdf) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src =
            'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      const container = document.createElement('div');
      container.innerHTML = `
<div style="font-family: Arial, sans-serif; color: #111; padding: 25px; background: #fff; width: 720px; box-sizing: border-box; margin: 0 auto;">
${histItem.capturedHTML || '<p>Factura sin HTML capturado.</p>'}
</div>
`;
      const opciones = {
        margin: 0,
        filename: `factura-liquidacion-${histItem.id}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };
      await window.html2pdf().from(container).set(opciones).save();
    } catch (err) {
      alert('Error al generar PDF de factura histórica: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCapturedHistoryInvoiceModal = (histItem) => {
    setHistoryInvoiceModalData(histItem);
  };

  const handleOpenValeVistaNE = async (order) => {
    if (!order) return;
    try {
      setLoading(true);
      const { data: items, error } = await supabase
        .from('order_items')
        .select('*, products(code, description)')
        .eq('order_id', order.id);
      if (error) throw error;
      setValeVistaItems(items || []);
      setValeVistaNote(order);
    } catch (err) {
      setErrorMsg('No se pudieron cargar los ítems de la nota de entrega.');
    } finally {
      setLoading(false);
    }
  };
  const handleDownloadPDF = async (nota) => {
    try {
      setLoading(true);

      const discountPct = getDiscountPercent(
        String(nota.payment_discount || '53.38')
      );

      const { data: items, error } = await supabase
        .from('order_items')
        .select('*, products(code, description)')
        .eq('order_id', nota.id);
      if (error) throw error;

      let clientAddress = 'Sin dirección';
      const clientId = nota.client_id || nota.clients_id;
      if (clientId) {
        const { data: clientData } = await supabase
          .from('clients')
          .select('address_detail')
          .eq('id', clientId)
          .single();
        if (clientData && clientData.address_detail) {
          clientAddress = clientData.address_detail;
        }
      } else if (nota.client?.address_detail) {
        clientAddress = nota.client.address_detail;
      } else if (nota.clients?.address_detail) {
        clientAddress = nota.clients.address_detail;
      }

      if (!window.html2pdf) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src =
            'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }

      const clientName = nota.client?.name || nota.clients?.name || 'Cliente';
      const transNo = nota.transaction_number || nota.id.substring(0, 8);
      const fecha = new Date(nota.created_at).toLocaleString();
      const vendedorName = nota.seller?.full_name || 'Vendedor';

      let subTotal = 0;
      (items || []).forEach((item) => {
        subTotal +=
          item.total_line_usd || item.quantity * item.discounted_unit_price_usd;
      });

      let rowsHtml = '';
      (items || []).forEach((item) => {
        const totalLine =
          item.total_line_usd || item.quantity * item.discounted_unit_price_usd;
        rowsHtml += `
          <tr>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; font-family: monospace; font-weight: bold; font-size: 13px;">${
              item.products?.code || 'S/C'
            }</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; font-weight: bold; font-size: 13px;">${
              item.products?.description || 'Producto'
            }</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; text-align: center; font-size: 13px;">${
              item.quantity
            }</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; text-align: right; font-size: 13px;">$${Number(
              item.unit_price_usd || 0
            ).toFixed(2)}</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; text-align: right; color: #B45309; font-size: 13px;">$${Number(
              item.discounted_unit_price_usd || 0
            ).toFixed(2)}</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; text-align: right; font-weight: bold; font-size: 13px;">$${Number(
              totalLine
            ).toFixed(2)}</td>
          </tr>`;
      });

      const container = document.createElement('div');
      container.innerHTML = `
        <div style="font-family: Arial, sans-serif; color: #111; padding: 0; background: #fff; width: 100%; box-sizing: border-box; margin: 0 auto;">
          
          <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #111; padding-bottom: 10px; margin-bottom: 15px;">
            <div>
              <h2 style="margin: 0; font-size: 20px; text-transform: uppercase;">FENIX AUTO PART C.A</h2>
              <p style="margin: 3px 0; font-size: 13px;"><strong>RIF:</strong> J-50261925-2</p>
              <p style="margin: 6px 0 0 0; font-size: 13px;"><strong>Cliente:</strong> ${clientName}</p>
              <p style="margin: 3px 0 0 0; font-size: 13px;"><strong>Dirección:</strong> ${clientAddress}</p>
            </div>
            <div style="text-align: right; font-size: 13px;">
              <p style="margin: 3px 0;"><strong>N° Transacción:</strong> #${transNo}</p>
              <p style="margin: 3px 0;"><strong>Fecha/Hora:</strong> ${fecha}</p>
              <p style="margin: 3px 0;"><strong>Vendedor:</strong> ${vendedorName}</p>
              <p style="margin: 3px 0;"><strong>Categoría:</strong> ${
                nota.category || 'General'
              }</p>
            </div>
          </div>
  
          <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 15px;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 7px 9px; border-bottom: 2px solid #ddd; text-align: left;">Código</th>
                <th style="padding: 7px 9px; border-bottom: 2px solid #ddd; text-align: left;">Descripción</th>
                <th style="padding: 7px 9px; border-bottom: 2px solid #ddd; text-align: center;">Cantidad</th>
                <th style="padding: 7px 9px; border-bottom: 2px solid #ddd; text-align: right;">V. Unitario</th>
                <th style="padding: 7px 9px; border-bottom: 2px solid #ddd; text-align: right;">V. U. con Desc.</th>
                <th style="padding: 7px 9px; border-bottom: 2px solid #ddd; text-align: right;">Total Línea</th>
              </tr>
            </thead>
            <tbody>
              ${
                rowsHtml ||
                '<tr><td colspan="6" style="padding: 10px; text-align: center; color: #888;">Sin artículos...</td></tr>'
              }
            </tbody>
          </table>
  
          <div style="width: 270px; background: #f9fafb; padding: 10px; border: 1px solid #e5e7eb; border-radius: 6px; margin-left: auto; font-size: 13px; margin-bottom: 15px; page-break-inside: avoid;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Total Base:</span>
              <strong>$${Number(nota.total_base_usd || subTotal).toFixed(
                2
              )}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: #D97706;">
              <span>Descuento Aplicado (${discountPct}%):</span>
              <strong>-$${Number(nota.discount_amount_usd || 0).toFixed(
                2
              )}</strong>
            </div>
            ${
              Number(nota.special_discount_usd || 0) > 0
                ? `<div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: #B45309;">
                    <span>Descuento Especial:</span>
                    <strong>-$${Number(nota.special_discount_usd).toFixed(
                      2
                    )}</strong>
                  </div>`
                : ''
            }
            <div style="display: flex; justify-content: space-between; border-top: 1px solid #ccc; padding-top: 4px; font-weight: bold; font-size: 15px; color: #DC2626;">
              <span>Precio Final:</span>
              <span>$${Number(nota.final_price_usd || subTotal).toFixed(
                2
              )}</span>
            </div>                                
          </div>
  
          ${
            nota.observation
              ? `
            <div style="font-size: 15px; color: #333; background: #fffbeb; border: 1px solid #fde68a; padding: 8px; border-radius: 4px; margin-bottom: 10px; text-align: justify; page-break-inside: avoid;">
              <strong>Observación:</strong> ${nota.observation}
            </div>
          `
              : ''
          }
  
          <div style="font-size: 17px; color: #555; background: #f3f4f6; padding: 8px; border-radius: 4px; line-height: 1.4; text-align: justify; page-break-inside: avoid;">
            <strong>Términos y condiciones:</strong> ${globalTerms}
          </div>
  
        </div>
      `;

      const opciones = {
        margin: [18, 10, 15, 10], // Margen en mm: [Arriba, Izquierda, Abajo, Derecha] (idéntico a @page)
        filename: `nota-entrega-${transNo}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'letter', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'] },
      };

      await window
        .html2pdf()
        .from(container)
        .set(opciones)
        .toPdf()
        .get('pdf')
        .then((pdf) => {
          const totalPages = pdf.internal.getNumberOfPages();

          for (let i = 1; i <= totalPages; i++) {
            pdf.setPage(i);

            // Si tiene 2 o más páginas, agregar el encabezado en la página 2 en adelante
            if (i > 1) {
              pdf.setFont('helvetica', 'bold');
              pdf.setFontSize(8.5);
              pdf.setTextColor(51, 51, 51);

              // Header Izquierda (@top-left)
              pdf.text(
                `N° Transacción: #${transNo} | Cliente: ${clientName}`,
                10,
                11
              );

              // Header Derecha (@top-right)
              pdf.text(
                `Vendedor: ${vendedorName}`,
                pdf.internal.pageSize.getWidth() - 10,
                11,
                { align: 'right' }
              );
            }

            // Pie de página con contador de páginas en TODAS las páginas (@bottom-right)
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(9);
            pdf.setTextColor(102, 102, 102);
            pdf.text(
              `Página ${i} de ${totalPages}`,
              pdf.internal.pageSize.getWidth() - 10,
              pdf.internal.pageSize.getHeight() - 6,
              { align: 'right' }
            );
          }
        })
        .save();
    } catch (err) {
      alert('Error al generar PDF: ' + err.message);
    } finally {
      setLoading(false);
    }
  };
  const handlePrintNE = async (nota) => {
    try {
      setLoading(true);

      const discountPct = getDiscountPercent(
        String(nota.payment_discount || '53.38')
      );
      const { data: items, error } = await supabase
        .from('order_items')
        .select('*, products(code, description)')
        .eq('order_id', nota.id);
      if (error) throw error;

      let clientAddress = 'Sin dirección';
      const clientId = nota.client_id || nota.clients_id;
      if (clientId) {
        const { data: clientData } = await supabase
          .from('clients')
          .select('address_detail')
          .eq('id', clientId)
          .single();
        if (clientData && clientData.address_detail) {
          clientAddress = clientData.address_detail;
        }
      } else if (nota.client?.address_detail) {
        clientAddress = nota.client.address_detail;
      } else if (nota.clients?.address_detail) {
        clientAddress = nota.clients.address_detail;
      }

      const clientName = nota.client?.name || nota.clients?.name || 'Cliente';
      const transNo = nota.transaction_number || nota.id.substring(0, 8);
      const fecha = new Date(nota.created_at).toLocaleString();
      const vendedorName = nota.seller?.full_name || 'Vendedor';

      let subTotal = 0;
      (items || []).forEach((item) => {
        subTotal +=
          item.total_line_usd || item.quantity * item.discounted_unit_price_usd;
      });

      let rowsHtml = '';
      (items || []).forEach((item) => {
        const totalLine =
          item.total_line_usd || item.quantity * item.discounted_unit_price_usd;
        rowsHtml += `
          <tr>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; font-family: monospace; font-weight: bold; font-size: 13px;">${
              item.products?.code || 'S/C'
            }</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; font-weight: bold; font-size: 13px;">${
              item.products?.description || 'Producto'
            }</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; text-align: center; font-size: 13px;">${
              item.quantity
            }</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; text-align: right; font-size: 13px;">$${Number(
              item.unit_price_usd || 0
            ).toFixed(2)}</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; text-align: right; color: #B45309; font-size: 13px;">$${Number(
              item.discounted_unit_price_usd || 0
            ).toFixed(2)}</td>
            <td style="padding: 7px 9px; border-bottom: 1px solid #ddd; text-align: right; font-weight: bold; font-size: 13px;">$${Number(
              totalLine
            ).toFixed(2)}</td>
          </tr>`;
      });

      let printFrame = document.getElementById('ne-print-frame');
      if (!printFrame) {
        printFrame = document.createElement('iframe');
        printFrame.id = 'ne-print-frame';
        printFrame.style.position = 'absolute';
        printFrame.style.width = '0';
        printFrame.style.height = '0';
        printFrame.style.border = 'none';
        printFrame.style.visibility = 'hidden';
        document.body.appendChild(printFrame);
      }

      const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>N.E. #${transNo}</title>
          <style>
            @page { 
              margin: 18mm 10mm 15mm 10mm; 
              size: letter portrait; 
              @top-left {
                content: "N° Transacción: #${transNo} | Cliente: ${clientName}";
                font-family: Arial, sans-serif;
                font-size: 11px;
                font-weight: bold;
                color: #333;
              }
              @top-right {
                content: "Vendedor: ${vendedorName}";
                font-family: Arial, sans-serif;
                font-size: 11px;
                font-weight: bold;
                color: #333;
              }
              @bottom-right {
                content: "Página " counter(page) " de " counter(pages);
                font-family: Arial, sans-serif;
                font-size: 12px;
                color: #666;
              }
            }

            @page:first {
              @top-left { content: normal; }
              @top-right { content: normal; }
            }

            * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: Arial, sans-serif; color: #111; padding: 0; margin: 0; background: #fff; }
            
            .first-header {
              display: flex; 
              justify-content: space-between; 
              border-bottom: 2px solid #111; 
              padding-bottom: 10px; 
              margin-bottom: 15px;
            }

            table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 15px; }
            th { padding: 7px 9px; border-bottom: 2px solid #ddd; background-color: #f3f4f6; }
            td { padding: 7px 9px; border-bottom: 1px solid #ddd; }
            
            .summary-box { 
              width: 270px; 
              background: #f9fafb !important; 
              padding: 10px; 
              border: 1px solid #e5e7eb; 
              border-radius: 6px; 
              float: right; 
              font-size: 13px; 
              margin-bottom: 15px;
              page-break-inside: avoid;
            }
            
            .obs-box {
              clear: both;
              font-size: 15px; 
              color: #333; 
              background: #fffbeb !important; 
              border: 1px solid #fde68a; 
              padding: 8px; 
              border-radius: 4px; 
              margin-bottom: 10px; 
              text-align: justify;
              page-break-inside: avoid;
            }
            
            .terms-box { 
              clear: both;
              font-size: 17px; 
              color: #555; 
              background: #f3f4f6 !important; 
              padding: 8px; 
              border-radius: 4px; 
              line-height: 1.4; 
              text-align: justify; 
              page-break-inside: avoid;
            }
          </style>
        </head>
        <body>
          <div style="width: 700px; margin: 0 auto;">
            
            <div class="first-header">
              <div>
                <h2 style="margin: 0; font-size: 20px; text-transform: uppercase;">FENIX AUTO PART C.A</h2>
                <p style="margin: 3px 0; font-size: 13px;"><strong>RIF:</strong> J-50261925-2</p>
                <p style="margin: 6px 0 0 0; font-size: 13px;"><strong>Cliente:</strong> ${clientName}</p>
                <p style="margin: 3px 0 0 0; font-size: 13px;"><strong>Dirección:</strong> ${clientAddress}</p>
              </div>
              <div style="text-align: right; font-size: 13px;">
                <p style="margin: 3px 0;"><strong>N° Transacción:</strong> #${transNo}</p>
                <p style="margin: 3px 0;"><strong>Fecha/Hora:</strong> ${fecha}</p>
                <p style="margin: 3px 0;"><strong>Vendedor:</strong> ${vendedorName}</p>
                <p style="margin: 3px 0;"><strong>Categoría:</strong> ${
                  nota.category || 'General'
                }</p>
              </div>
            </div>
            
            <table>
              <thead>
                <tr>
                  <th style="text-align: left;">Código</th>
                  <th style="text-align: left;">Descripción</th>
                  <th style="text-align: center;">Cantidad</th>
                  <th style="text-align: right;">V. Unitario</th>
                  <th style="text-align: right;">V. U. con Descuento</th>
                  <th style="text-align: right;">Total Línea</th>
                </tr>
              </thead>
              <tbody>${
                rowsHtml ||
                '<tr><td colspan="6" style="padding: 10px; text-align: center; color: #888;">Sin artículos...</td></tr>'
              }</tbody>
            </table>

            <div class="summary-box">
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span>Total Base:</span>
                <strong>$${Number(nota.total_base_usd || subTotal).toFixed(
                  2
                )}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: #D97706;">
                <span>Descuento Aplicado (${discountPct}%):</span>
                <strong>-$${Number(nota.discount_amount_usd || 0).toFixed(
                  2
                )}</strong>
              </div>
              ${
                Number(nota.special_discount_usd || 0) > 0
                  ? `<div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: #B45309;">
                      <span>Descuento Especial:</span>
                      <strong>-$${Number(nota.special_discount_usd).toFixed(
                        2
                      )}</strong>
                    </div>`
                  : ''
              }
              <div style="display: flex; justify-content: space-between; border-top: 1px solid #ccc; padding-top: 4px; font-weight: bold; font-size: 15px; color: #DC2626;">
                <span>Precio Final:</span>
                <span>$${Number(nota.final_price_usd || subTotal).toFixed(
                  2
                )}</span>
              </div>                                
            </div>
  
            ${
              nota.observation
                ? `<div class="obs-box"><strong>Observación:</strong> ${nota.observation}</div>`
                : ''
            }
            
            <div class="terms-box">
              <strong>Términos y condiciones:</strong> ${globalTerms}
            </div>

          </div>
        </body>
        </html>
      `;

      const doc = printFrame.contentWindow.document;
      doc.open();
      doc.write(printContent);
      doc.close();

      setTimeout(() => {
        printFrame.contentWindow.focus();
        printFrame.contentWindow.print();
        setLoading(false);
      }, 500);
    } catch (err) {
      alert('Error al preparar la impresión: ' + err.message);
      setLoading(false);
    }
  };
  const handleClearNoteGPS = async (note) => {
    if (
      !window.confirm(
        `¿Desea eliminar los datos GPS de la nota #${note.transaction_number}?`
      )
    )
      return;
    try {
      setLoading(true);
      const { error } = await supabase
        .from('sales_orders')
        .update({
          latitude: null,
          longitude: null,
          gps_captured_at: null,
          updated_at: new Date(),
        })
        .eq('id', note.id);
      if (error) throw error;
      showToastSuccess(
        `GPS eliminado para la nota #${note.transaction_number}.`
      );
      setModalGpsNote(null);
      fetchTabData();
    } catch (err) {
      setErrorMsg(err.message || 'Error al eliminar el GPS.');
    } finally {
      setLoading(false);
    }
  };

  // --- F. MODIFICACIÓN EN HANDLEDELETENOTECOMPLETE (ELIMINACIÓN MANUAL EN CASCADA) ---
  const executeDeleteNoteComplete = async (note, restoreInventory = true) => {
    try {
      setLoading(true);

      // 1. Revertir Inventario solo si restoreInventory es true
      if (restoreInventory) {
        const { data: items, error: itemsErr } = await supabase
          .from('order_items')
          .select('product_id, quantity')
          .eq('order_id', note.id);
        if (!itemsErr && items) {
          for (const item of items) {
            const { data: prodData } = await supabase
              .from('products')
              .select('stock_current')
              .eq('id', item.product_id)
              .single();
            if (prodData) {
              const restoredStock =
                Number(prodData.stock_current || 0) +
                Number(item.quantity || 0);
              await supabase
                .from('products')
                .update({ stock_current: restoredStock })
                .eq('id', item.product_id);
            }
          }
        }
      }

      // 2. Barrido en Cascada de Dependencias (incluyendo Embalaje, Envío e Historial)
      await deletePackingRecordsForOrderIds([note.id]);
      await supabase.from('order_items').delete().eq('order_id', note.id);
      await supabase.from('order_payments').delete().eq('order_id', note.id);
      await supabase
        .from('seller_payment_notifications')
        .delete()
        .eq('order_id', note.id);
      await supabase.from('vales').delete().eq('order_id', note.id);
      await supabase.from('penalties').delete().eq('order_id', note.id);

      // 3. Eliminar Respaldos Jerárquicos asociados
      await supabase
        .from('hierarchy_settlement_backups')
        .delete()
        .eq('subordinate_order_id', note.id);

      // 4. Eliminar la Orden
      const { error } = await supabase
        .from('sales_orders')
        .delete()
        .eq('id', note.id);
      if (error) throw error;

      showToastSuccess(
        restoreInventory
          ? `Nota #${note.transaction_number}, sus respaldos y dependencias fueron eliminados (inventario restituido).`
          : `Nota #${note.transaction_number}, sus respaldos y dependencias fueron eliminados (sin restituir inventario).`
      );
      setEditingNoteId(null);
      fetchTabData();
      fetchGlobalCreateNeAndCierreData();
    } catch (err) {
      setErrorMsg(
        err.message || 'Error al eliminar la nota de entrega completa.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNoteComplete = async (note) => {
    const confirmText = `ATENCIÓN: ¿Está seguro de ELIMINAR COMPLETAMENTE la Nota de Entrega #${note.transaction_number}? Esto revertirá inventario y borrará respaldos jerárquicos.`;
    if (!window.confirm(confirmText)) return;
    await executeDeleteNoteComplete(note, true);
  };

  const handleConfirmDeleteCobranzaNote = async (restoreInventory) => {
    if (!deleteCobranzaConfirmNote) return;
    const note = deleteCobranzaConfirmNote;
    setDeleteCobranzaConfirmNote(null);
    await executeDeleteNoteComplete(note, restoreInventory);
  };

  const getHistoryRefundAmount = (item) => {
    if (!Array.isArray(item?.notes_breakdown)) return 0;
    const found = item.notes_breakdown.find((b) => b?.is_refund_summary);
    return found ? Number(found.refund_amount_usd || 0) : 0;
  };

  const getNotifTotalsSummary = (notif, notesList, clientCredit) => {
    const saldoAnterior = Number(
      Number(
        notif?.previous_client_credit_usd !== undefined &&
          notif?.previous_client_credit_usd !== null
          ? notif.previous_client_credit_usd
          : clientCredit || 0
      ).toFixed(2)
    );
    const abonoActual = Number(Number(notif?.amount_usd || 0).toFixed(2));
    const totalDisponible = Number((saldoAnterior + abonoActual).toFixed(2));
    const totalAsignado = Number(
      notesList
        .filter((item) => item.selected !== false)
        .reduce(
          (acc, item) => acc + Number(parseFloat(item.applied_amount_usd) || 0),
          0
        )
        .toFixed(2)
    );
    const saldoSobrante = Math.max(
      0,
      Number((totalDisponible - totalAsignado).toFixed(2))
    );
    const rawRefund = notifRefundEnabled
      ? Math.max(0, Number(parseFloat(notifRefundAmount) || 0))
      : 0;
    const montoDevuelto = Number(Math.min(saldoSobrante, rawRefund).toFixed(2));
    const saldoRestanteCliente = Math.max(
      0,
      Number((saldoSobrante - montoDevuelto).toFixed(2))
    );
    return {
      saldoAnterior,
      abonoActual,
      totalDisponible,
      totalAsignado,
      saldoSobrante,
      montoDevuelto,
      saldoRestanteCliente,
    };
  };

  const handleUpdateNotifReviewNote = (orderId, field, value) => {
    setNotifReviewNotes((prev) => {
      const idx = prev.findIndex((n) => n.order_id === orderId);
      if (idx === -1) return prev;
      const target = { ...prev[idx] };
      const { totalDisponible } = getNotifTotalsSummary(
        viewNotifModalData,
        prev,
        notifClientCredit
      );
      let otherAssigned = 0;
      prev.forEach((n) => {
        if (n.order_id !== orderId && n.selected !== false) {
          otherAssigned += Number(parseFloat(n.applied_amount_usd) || 0);
        }
      });
      const maxPool = Math.max(
        0,
        Number((totalDisponible - otherAssigned).toFixed(2))
      );

      if (field === 'selected') {
        target.selected = Boolean(value);
        if (!target.selected) {
          target.pay_full_debt = false;
          target.applied_amount_usd = '';
          const updated = [...prev];
          updated[idx] = target;
          return updated;
        }
      } else if (field === 'applied_payment_discount') {
        target.applied_payment_discount = value;
      } else if (field === 'applied_special_discount_usd') {
        target.applied_special_discount_usd = value;
      } else if (field === 'pay_full_debt') {
        target.selected = true;
        target.pay_full_debt = value;
      } else if (field === 'applied_amount_usd') {
        target.selected = true;
        target.applied_amount_usd = value;
      } else if (field === 'use_commission_discount') {
        target.selected = true;
        target.use_commission_discount = Boolean(value);
      } else if (field === 'commission_discount_usd') {
        target.selected = true;
        target.use_commission_discount = true;
        target.commission_discount_usd = value;
      }

      const preview = computeAdminNotePreview(
        target.total_base_usd,
        target.applied_payment_discount,
        target.applied_special_discount_usd,
        target.previous_total_paid_usd,
        target.previous_final_price_usd
      );

      if (field === 'pay_full_debt') {
        if (value) {
          const capped = Math.min(preview.newDebt, maxPool);
          target.applied_amount_usd = capped.toFixed(2);
          target.pay_full_debt = capped >= preview.newDebt - 0.009;
        } else {
          target.applied_amount_usd = '';
        }
      } else if (field === 'applied_amount_usd') {
        if (value === '') {
          target.pay_full_debt = false;
        } else {
          const numVal = parseFloat(value);
          if (!isNaN(numVal) && numVal >= 0) {
            const maxAllowed = Math.min(preview.newDebt, maxPool);
            const finalVal =
              numVal > maxAllowed ? maxAllowed.toFixed(2) : value;
            target.applied_amount_usd = finalVal;
            target.pay_full_debt =
              (parseFloat(finalVal) || 0) >= preview.newDebt - 0.009 &&
              preview.newDebt > 0;
          }
        }
      } else if (field === 'use_commission_discount') {
        if (value) {
          const appliedCash = Number(
            parseFloat(target.applied_amount_usd) || 0
          );
          const missing = Math.max(
            0,
            Number((preview.newDebt - appliedCash).toFixed(2))
          );
          target.commission_discount_usd =
            missing > 0 ? missing.toFixed(2) : '0.00';
        } else {
          target.commission_discount_usd = '';
        }
      } else if (field === 'commission_discount_usd') {
        if (value !== '') {
          const numVal = parseFloat(value);
          if (!isNaN(numVal) && numVal >= 0) {
            const appliedCash = Number(
              parseFloat(target.applied_amount_usd) || 0
            );
            const maxMissing = Math.max(
              0,
              Number((preview.newDebt - appliedCash).toFixed(2))
            );
            target.commission_discount_usd =
              numVal > maxMissing ? maxMissing.toFixed(2) : value;
          }
        }
      } else {
        // Recalcular si cambió descuento o descuento especial
        if (target.pay_full_debt) {
          const capped = Math.min(preview.newDebt, maxPool);
          target.applied_amount_usd = capped.toFixed(2);
        } else if (target.applied_amount_usd !== '') {
          const numVal = parseFloat(target.applied_amount_usd) || 0;
          const maxAllowed = Math.min(preview.newDebt, maxPool);
          if (numVal > maxAllowed) {
            target.applied_amount_usd = maxAllowed.toFixed(2);
          }
        }
        if (target.use_commission_discount) {
          const appliedCash = Number(
            parseFloat(target.applied_amount_usd) || 0
          );
          const missing = Math.max(
            0,
            Number((preview.newDebt - appliedCash).toFixed(2))
          );
          target.commission_discount_usd =
            missing > 0 ? missing.toFixed(2) : '0.00';
        }
      }

      if (
        target.use_commission_discount &&
        field !== 'commission_discount_usd' &&
        field !== 'use_commission_discount'
      ) {
        const appliedCash = Number(parseFloat(target.applied_amount_usd) || 0);
        const missing = Math.max(
          0,
          Number((preview.newDebt - appliedCash).toFixed(2))
        );
        target.commission_discount_usd =
          missing > 0 ? missing.toFixed(2) : '0.00';
      }

      const updated = [...prev];
      updated[idx] = target;
      return updated;
    });
  };

  const handleApprovePaymentNotification = async (notif) => {
    try {
      const metodo = String(notif.payment_method || '').trim();
      const isEfectivo = metodo === 'Efectivo $';
      const isZelle = metodo === 'Zelle';
      const isBsMethod =
        metodo === 'Pago Móvil' || metodo === 'Transferencia Bs';
      const montoNum = Number(parseFloat(notif.amount_usd) || 0);
      const refNum = String(notif.reference_number || '').trim();

      if (!notif.payment_date) {
        return alert('La fecha del pago es obligatoria.');
      }
      if (!metodo) {
        return alert('Debe seleccionar un método de recepción.');
      }
      if (isBsMethod) {
        const tasaNum = Number(parseFloat(notif.exchange_rate) || 0);
        const bsNum = Number(parseFloat(notif.amount_bs) || 0);
        if (isNaN(tasaNum) || tasaNum <= 0) {
          return alert('Debe ingresar una tasa válida mayor a 0.');
        }
        if (isNaN(bsNum) || bsNum <= 0) {
          return alert('Debe ingresar el monto en Bs mayor a 0.');
        }
        if (!notif.origin_bank || !notif.destination_bank) {
          return alert('Debe seleccionar Cuenta Origen y Cuenta Destino.');
        }
      }
      if (isNaN(montoNum) || montoNum <= 0) {
        return alert('El monto en dólares ($) debe ser mayor a 0.');
      }
      if (!isEfectivo) {
        if (isZelle) {
          if (!/^[a-zA-Z0-9]{4}$/.test(refNum)) {
            return alert(
              'Para Zelle debe ingresar exactamente los últimos 4 caracteres alfanuméricos de confirmación.'
            );
          }
        } else if (!/^\d{4}$/.test(refNum)) {
          return alert(
            'Debe ingresar exactamente los últimos 4 dígitos numéricos de la referencia.'
          );
        }
      }

      setLoading(true);
      const bsNumForDup = Number(parseFloat(notif.amount_bs) || 0);
      const duplicate = isEfectivo
        ? null
        : paymentsHistoricalList.find((p) => {
            const refMatches =
              refNum !== '' &&
              String(p.reference_number || '')
                .trim()
                .toLowerCase() === refNum.toLowerCase();
            if (!refMatches) return false;
            if (isBsMethod) {
              return (
                bsNumForDup > 0 &&
                Math.abs(Number(p.amount_bs || 0) - bsNumForDup) < 0.01
              );
            }
            return Math.abs(Number(p.amount_usd || 0) - montoNum) < 0.01;
          });
      if (!isEfectivo && (duplicate || duplicateWarning)) {
        const dupDateText = duplicate
          ? new Date(duplicate.payment_date).toLocaleDateString()
          : duplicateWarning?.date;
        const dupAmountLabel = isBsMethod
          ? `${bsNumForDup.toFixed(2)} Bs`
          : `$${montoNum.toFixed(2)}`;
        const confirmDup = window.confirm(
          `⚠️ PAGO DUPLICADO DETECTADO Ya existe un pago con Monto: ${dupAmountLabel} y Referencia: "${refNum}" registrado el ${dupDateText}. ¿Desea continuar aprobando este pago duplicado de todas formas?`
        );
        if (!confirmDup) {
          setLoading(false);
          return;
        }
      }

      const {
        saldoAnterior,
        totalDisponible,
        totalAsignado,
        saldoSobrante,
        montoDevuelto,
        saldoRestanteCliente,
      } = getNotifTotalsSummary(notif, notifReviewNotes, notifClientCredit);

      if (totalAsignado > totalDisponible + 0.01) {
        alert(
          'El total asignado a las notas supera el saldo disponible (saldo anterior + abono actual).'
        );
        setLoading(false);
        return;
      }

      if (saldoRestanteCliente > 0.009 || montoDevuelto > 0.009) {
        const msgConfirm =
          montoDevuelto > 0.009 && saldoRestanteCliente > 0.009
            ? `Se registrará una devolución al cliente de $${montoDevuelto.toFixed(
                2
              )} y quedará un saldo a favor de $${saldoRestanteCliente.toFixed(
                2
              )}. ¿Desea continuar?`
            : montoDevuelto > 0.009
            ? `Se registrará una devolución al cliente de $${montoDevuelto.toFixed(
                2
              )} (no quedará saldo a favor en el cliente). ¿Desea continuar?`
            : `Quedará un saldo sin asignar de $${saldoRestanteCliente.toFixed(
                2
              )} que se guardará como saldo a favor pendiente del cliente. ¿Desea continuar y guardar el abono con este saldo restante?`;
        const confirmCredit = window.confirm(msgConfirm);
        if (!confirmCredit) {
          setLoading(false);
          return;
        }
      }

      const finalBreakdown = [];
      for (const item of notifReviewNotes) {
        if (item.selected === false) continue;
        const applied = Number(
          (parseFloat(item.applied_amount_usd) || 0).toFixed(2)
        );
        const commDisc = item.use_commission_discount
          ? Number((parseFloat(item.commission_discount_usd) || 0).toFixed(2))
          : 0;
        if (applied + commDisc <= 0) continue;
        const preview = computeAdminNotePreview(
          item.total_base_usd,
          item.applied_payment_discount,
          item.applied_special_discount_usd,
          item.previous_total_paid_usd,
          item.previous_final_price_usd
        );
        if (applied + commDisc > preview.newDebt + 0.01) {
          alert(
            `La suma de abono + descuento de comisión para la N.E. #${
              item.transaction_number
            } ($${(applied + commDisc).toFixed(
              2
            )}) supera su deuda actual ($${preview.newDebt.toFixed(2)}).`
          );
          setLoading(false);
          return;
        }
        const newTotalPaid = Number(
          (preview.paid + applied + commDisc).toFixed(2)
        );
        const newBalance = Math.max(
          0,
          Number((preview.newFinal - newTotalPaid).toFixed(2))
        );
        const newStatus = newBalance <= 0.009 ? 'cerrada' : 'abonada';
        finalBreakdown.push({
          order_id: item.order_id,
          seller_id: item.seller_id || notif.seller_id || null,
          transaction_number: item.transaction_number,
          total_base_usd: preview.base,
          previous_payment_discount: String(
            item.previous_payment_discount || '53.38'
          ),
          applied_payment_discount: String(
            item.applied_payment_discount || '53.38'
          ),
          previous_special_discount_usd: Number(
            item.previous_special_discount_usd || 0
          ),
          applied_special_discount_usd: preview.special,
          previous_discount_amount_usd: Number(
            item.previous_discount_amount_usd || 0
          ),
          applied_discount_amount_usd: preview.discountAmount,
          previous_final_price_usd: Number(item.previous_final_price_usd || 0),
          new_final_price_usd: preview.newFinal,
          previous_total_paid_usd: preview.paid,
          applied_amount_usd: applied,
          commission_discount_usd: commDisc,
          vale_id: null,
          new_total_paid_usd: newTotalPaid,
          previous_balance_due_usd: Number(item.previous_balance_due_usd || 0),
          new_balance_due_usd: newBalance,
          previous_payment_status: item.previous_payment_status || 'pendiente',
          new_payment_status: newStatus,
          closed_by_this_payment: newStatus === 'cerrada',
        });
      }

      if (finalBreakdown.length === 0) {
        alert(
          'Debe haber al menos una nota con monto mayor a $0.00 para aprobar.'
        );
        setLoading(false);
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      const clientId = notif.client_id || notif.order?.client_id || null;
      const clientName =
        notif.client?.name ||
        notif.client_name ||
        notif.order?.client?.name ||
        'N/A';
      const foliosSummary = finalBreakdown
        .map((b) => b.transaction_number || 'S/N')
        .join(', ');
      const creditDelta = Number(
        (saldoRestanteCliente - saldoAnterior).toFixed(2)
      );
      const notifHistBreakdown =
        montoDevuelto > 0.009
          ? [
              ...finalBreakdown,
              {
                is_refund_summary: true,
                refund_amount_usd: montoDevuelto,
                surplus_total_usd: saldoSobrante,
                stored_credit_usd: saldoRestanteCliente,
              },
            ]
          : finalBreakdown;
      const notifUserNoteWithRefund =
        montoDevuelto > 0.009
          ? [
              String(notif.user_note || '').trim(),
              `Devolución al cliente: $${montoDevuelto.toFixed(2)}`,
            ]
              .filter(Boolean)
              .join(' | ')
          : notif.user_note || '';

      const { data: insertedHist, error: histErr } = await supabase
        .from('payments_independent_history')
        .insert([
          {
            client_id: clientId,
            client_name: clientName,
            seller_id: notif.seller_id || null,
            seller_name: notif.seller?.full_name || 'Vendedor',
            user_note: notifUserNoteWithRefund,
            payment_date: notif.payment_date || getLocalTodayDate(),
            amount_usd: montoNum,
            exchange_rate:
              notif.exchange_rate !== undefined && notif.exchange_rate !== null
                ? Number(notif.exchange_rate)
                : null,
            amount_bs:
              notif.amount_bs !== undefined && notif.amount_bs !== null
                ? Number(notif.amount_bs)
                : null,
            origin_bank: notif.origin_bank || null,
            destination_bank: notif.destination_bank || null,
            previous_client_credit_usd: saldoAnterior,
            total_assigned_usd: totalAsignado,
            new_client_credit_usd: saldoRestanteCliente,
            credit_delta_usd: creditDelta,
            payment_method: notif.payment_method || 'Pago Móvil',
            reference_number: refNum,
            transaction_folio: foliosSummary || 'N/A',
            receipt_image_url: notif.receipt_image_url || null,
            original_notif_id: notif.id,
            notes_breakdown: notifHistBreakdown,
            approved_by: userData?.user?.id,
            approved_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();
      if (histErr) throw histErr;

      for (const b of finalBreakdown) {
        if (b.applied_amount_usd > 0) {
          const { error: payErr } = await supabase
            .from('order_payments')
            .insert([
              {
                order_id: b.order_id,
                history_id: insertedHist?.id || null,
                notif_id: notif.id,
                payment_date: notif.payment_date || getLocalTodayDate(),
                amount_usd: b.applied_amount_usd,
                exchange_rate:
                  notif.exchange_rate !== undefined &&
                  notif.exchange_rate !== null
                    ? Number(notif.exchange_rate)
                    : null,
                amount_bs:
                  notif.amount_bs !== undefined && notif.amount_bs !== null
                    ? Number(notif.amount_bs)
                    : null,
                origin_bank: notif.origin_bank || null,
                destination_bank: notif.destination_bank || null,
                payment_method: notif.payment_method || 'Pago Móvil',
                reference_number: refNum || 'Aprobado de Notif.',
                created_by: userData?.user?.id,
              },
            ]);
          if (payErr) throw payErr;
        }
        if (b.commission_discount_usd > 0) {
          const { error: commPayErr } = await supabase
            .from('order_payments')
            .insert([
              {
                order_id: b.order_id,
                history_id: insertedHist?.id || null,
                notif_id: notif.id,
                payment_date:
                  notif.payment_date || new Date().toISOString().split('T')[0],
                amount_usd: b.commission_discount_usd,
                payment_method: 'Descuento Comisión Vendedor',
                reference_number: `DESC-NE-${b.transaction_number}`,
                created_by: userData?.user?.id,
              },
            ]);
          if (commPayErr) throw commPayErr;
          if (b.seller_id) {
            const { data: createdVale, error: valeErr } = await supabase
              .from('vales')
              .insert([
                {
                  seller_id: b.seller_id,
                  requested_amount_usd: b.commission_discount_usd,
                  estimated_commission_usd: 0,
                  status: 'aprobada',
                  order_id: b.order_id,
                },
              ])
              .select()
              .single();
            if (valeErr) throw valeErr;
            if (createdVale?.id) b.vale_id = createdVale.id;
          }
        }

        const { error: orderUpdateErr } = await supabase
          .from('sales_orders')
          .update({
            payment_discount: b.applied_payment_discount,
            special_discount_usd: b.applied_special_discount_usd,
            discount_amount_usd: b.applied_discount_amount_usd,
            final_price_usd: b.new_final_price_usd,
            total_paid_usd: b.new_total_paid_usd,
            balance_due_usd: b.new_balance_due_usd,
            payment_status: b.new_payment_status,
            closed_at: b.closed_by_this_payment ? new Date() : null,
            updated_at: new Date(),
          })
          .eq('id', b.order_id);
        if (orderUpdateErr) throw orderUpdateErr;
        await syncOrderItemsDiscountInDB(
          b.order_id,
          b.applied_payment_discount
        );
      }

      if (clientId) {
        await supabase
          .from('clients')
          .update({ credit_balance_usd: saldoRestanteCliente })
          .eq('id', clientId);
      }

      if (insertedHist?.id && finalBreakdown.some((b) => b.vale_id)) {
        const updatedHistBreakdown =
          montoDevuelto > 0.009
            ? [
                ...finalBreakdown,
                {
                  is_refund_summary: true,
                  refund_amount_usd: montoDevuelto,
                  surplus_total_usd: saldoSobrante,
                  stored_credit_usd: saldoRestanteCliente,
                },
              ]
            : finalBreakdown;
        await supabase
          .from('payments_independent_history')
          .update({ notes_breakdown: updatedHistBreakdown })
          .eq('id', insertedHist.id);
      }

      const { error: notifUpdateErr } = await supabase
        .from('seller_payment_notifications')
        .update({
          status: 'approved',
          payment_date: notif.payment_date,
          payment_method: metodo,
          amount_usd: montoNum,
          exchange_rate: isBsMethod
            ? Number(parseFloat(notif.exchange_rate) || 0)
            : null,
          amount_bs: isBsMethod
            ? Number(parseFloat(notif.amount_bs) || 0)
            : null,
          origin_bank: isBsMethod ? notif.origin_bank || null : null,
          destination_bank: isBsMethod ? notif.destination_bank || null : null,
          reference_number: refNum,
          user_note: notif.user_note || '',
          total_assigned_usd: totalAsignado,
          remaining_credit_to_store_usd: saldoRestanteCliente,
          notes_breakdown: finalBreakdown,
          approved_by: userData?.user?.id,
          approved_at: new Date().toISOString(),
        })
        .eq('id', notif.id);
      if (notifUpdateErr) throw notifUpdateErr;

      try {
        const vendedorEmail = notif.seller?.email;
        const vendedorNombre = notif.seller?.full_name;
        if (vendedorEmail && vendedorNombre) {
          await supabase.functions.invoke('send-notification', {
            body: {
              type: 'abono_approved',
              payload: {
                nroTransaccion: foliosSummary || 'N/A',
                vendedorEmail: vendedorEmail,
                vendedorNombre: vendedorNombre,
                clienteNombre: clientName,
                montoAbonado: montoNum.toFixed(2),
                notasDetalle: finalBreakdown,
              },
            },
          });
        }
      } catch (notifErr) {
        console.warn(
          'Error enviando correo de abono aprobado (no bloqueante):',
          notifErr
        );
      }

      showToastSuccess(
        `Abono de $${montoNum.toFixed(2)} aprobado (${
          finalBreakdown.length
        } N.E.) y archivado en histórico.`
      );
      setViewNotifModalData(null);
      setNotifReviewNotes([]);
      setDuplicateWarning(null);
      fetchTabData();
      if (cobranzaInternalTab === 'historico_pagos') {
        fetchIndependentPaymentsHistory();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error al aprobar notificación de abono.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePaymentNotification = async (notifId) => {
    if (
      !window.confirm(
        '¿Está seguro de eliminar esta notificación de abono pendiente?'
      )
    )
      return;
    try {
      setLoading(true);
      const { error } = await supabase
        .from('seller_payment_notifications')
        .delete()
        .eq('id', notifId);
      if (error) throw error;
      showToastSuccess('Notificación eliminada correctamente.');
      setViewNotifModalData(null);
      setNotifReviewNotes([]);
      setDuplicateWarning(null);
      fetchTabData();
    } catch (err) {
      setErrorMsg('Error al eliminar notificación: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenViewNotifModal = async (notif) => {
    setLoading(true);
    setViewNotifModalData(notif);
    setNotifEditMode(false);
    setDuplicateWarning(null);
    setNotifRefundEnabled(false);
    setNotifRefundAmount('');
    try {
      const montoNum = Number(notif.amount_usd) || 0;
      const bsNum = Number(notif.amount_bs) || 0;
      const metodo = String(notif.payment_method || '').trim();
      const isEfectivo = metodo === 'Efectivo $';
      const isBsMethod =
        metodo === 'Pago Móvil' || metodo === 'Transferencia Bs';
      const refNum = String(notif.reference_number || '').trim();
      if (!isEfectivo && refNum) {
        let dupQuery = supabase
          .from('payments_independent_history')
          .select(
            'payment_date, amount_usd, amount_bs, reference_number, receipt_image_url, client_name, transaction_folio'
          )
          .eq('reference_number', refNum);
        if (isBsMethod && bsNum > 0) {
          dupQuery = dupQuery.eq('amount_bs', bsNum);
        } else if (!isBsMethod) {
          dupQuery = dupQuery.eq('amount_usd', montoNum);
        }
        if (!isBsMethod || bsNum > 0) {
          const { data, error } = await dupQuery.limit(1);
          if (!error && data && data.length > 0) {
            const dup = data[0];
            setDuplicateWarning({
              date: new Date(dup.payment_date).toLocaleDateString(),
              amount: isBsMethod ? dup.amount_bs : dup.amount_usd,
              isBs: isBsMethod,
              ref: dup.reference_number,
              receipt_image_url: dup.receipt_image_url || null,
              client_name: dup.client_name || '',
              transaction_folio: dup.transaction_folio || '',
            });
          }
        }
      }

      const clientId = notif.client_id || notif.order?.client_id || null;
      let liveClientCredit = Number(
        notif.client?.credit_balance_usd ||
          notif.order?.client?.credit_balance_usd ||
          0
      );
      if (clientId) {
        const { data: cliData } = await supabase
          .from('clients')
          .select('credit_balance_usd')
          .eq('id', clientId)
          .maybeSingle();
        if (cliData) {
          liveClientCredit = Number(cliData.credit_balance_usd || 0);
        }
      }
      setNotifClientCredit(liveClientCredit);

      const rawItems =
        Array.isArray(notif.notes_breakdown) && notif.notes_breakdown.length > 0
          ? notif.notes_breakdown
          : notif.order_id
          ? [
              {
                order_id: notif.order_id,
                transaction_number: notif.order?.transaction_number,
                applied_amount_usd: montoNum,
                proposed_payment_discount:
                  notif.order?.payment_discount || '53.38',
                pay_full_debt: false,
              },
            ]
          : [];

      const orderIds = rawItems.map((i) => i.order_id).filter(Boolean);
      let ordersMap = {};
      if (orderIds.length > 0) {
        const { data: liveOrders } = await supabase
          .from('sales_orders')
          .select('*')
          .in('id', orderIds);
        (liveOrders || []).forEach((o) => {
          ordersMap[o.id] = o;
        });
      }

      // Cargar todas las notas abiertas del cliente para permitir "Editar Solicitud"
      let allClientOpenOrders = [];
      if (clientId) {
        const { data: openCliOrders } = await supabase
          .from('sales_orders')
          .select('*')
          .eq('client_id', clientId)
          .neq('payment_status', 'cerrada')
          .neq('status', 'rechazada')
          .gt('balance_due_usd', 0.009)
          .order('created_at', { ascending: false });
        allClientOpenOrders = openCliOrders || [];
      }

      const rawMap = {};
      rawItems.forEach((item) => {
        if (item.order_id) rawMap[item.order_id] = item;
      });

      const preparedNotes = rawItems
        .filter((item) => {
          const liveOrd = ordersMap[item.order_id] || notif.order || {};
          return (
            liveOrd.payment_status !== 'cerrada' &&
            Number(liveOrd.balance_due_usd || 0) > 0.009
          );
        })
        .map((item) => {
          const liveOrd = ordersMap[item.order_id] || notif.order || {};
          const prevDiscountKey = String(
            liveOrd.payment_discount ||
              item.original_payment_discount ||
              '53.38'
          );
          const proposedDiscountKey = String(
            item.proposed_payment_discount || prevDiscountKey
          );
          const prevSpecial = Number(
            liveOrd.special_discount_usd !== undefined
              ? liveOrd.special_discount_usd
              : item.previous_special_discount_usd || 0
          );
          return {
            selected: true,
            order_id: item.order_id,
            seller_id: liveOrd.seller_id || notif.seller_id || null,
            transaction_number:
              liveOrd.transaction_number || item.transaction_number || 'S/N',
            total_base_usd: Number(
              liveOrd.total_base_usd || item.total_base_usd || 0
            ),
            previous_payment_discount: prevDiscountKey,
            applied_payment_discount: proposedDiscountKey,
            previous_special_discount_usd: prevSpecial,
            applied_special_discount_usd: String(prevSpecial),
            previous_discount_amount_usd: Number(
              liveOrd.discount_amount_usd || 0
            ),
            previous_final_price_usd: Number(
              liveOrd.final_price_usd || item.previous_final_price_usd || 0
            ),
            previous_total_paid_usd: Number(
              liveOrd.total_paid_usd || item.previous_total_paid_usd || 0
            ),
            previous_balance_due_usd: Number(
              liveOrd.balance_due_usd || item.previous_balance_due_usd || 0
            ),
            previous_payment_status: liveOrd.payment_status || 'pendiente',
            applied_amount_usd: String(
              Number(item.applied_amount_usd || 0).toFixed(2)
            ),
            pay_full_debt: Boolean(item.pay_full_debt),
            use_commission_discount: Boolean(
              item.use_commission_discount &&
                Number(item.commission_discount_usd || 0) > 0
            ),
            commission_discount_usd:
              Number(item.commission_discount_usd || 0) > 0
                ? Number(item.commission_discount_usd).toFixed(2)
                : '',
          };
        });

      allClientOpenOrders.forEach((ord) => {
        if (!rawMap[ord.id]) {
          const discKey = String(ord.payment_discount || '53.38');
          const spec = Number(ord.special_discount_usd || 0);
          preparedNotes.push({
            selected: false,
            order_id: ord.id,
            seller_id: ord.seller_id || notif.seller_id || null,
            transaction_number: ord.transaction_number || 'S/N',
            total_base_usd: Number(ord.total_base_usd || 0),
            previous_payment_discount: discKey,
            applied_payment_discount: discKey,
            previous_special_discount_usd: spec,
            applied_special_discount_usd: String(spec),
            previous_discount_amount_usd: Number(ord.discount_amount_usd || 0),
            previous_final_price_usd: Number(ord.final_price_usd || 0),
            previous_total_paid_usd: Number(ord.total_paid_usd || 0),
            previous_balance_due_usd: Number(ord.balance_due_usd || 0),
            previous_payment_status: ord.payment_status || 'pendiente',
            applied_amount_usd: '',
            pay_full_debt: false,
            use_commission_discount: false,
            commission_discount_usd: '',
          });
        }
      });

      setNotifReviewNotes(preparedNotes);
    } catch (err) {
      console.error('Error cargando detalle de notificación:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditAbonoModal = (note) => {
    setEditAbonoModalData(note);
    setEditAbonoAmount(String(note.total_paid_usd || 0));
  };

  const handleSaveEditedAbono = async () => {
    if (!editAbonoModalData) return;
    const newAmount = parseFloat(editAbonoAmount);
    if (isNaN(newAmount) || newAmount < 0) {
      return alert('Ingrese un monto válido mayor o igual a 0.');
    }
    try {
      setLoading(true);
      const finalPrice = Number(editAbonoModalData.final_price_usd || 0);
      const newBalance = Math.max(0, finalPrice - newAmount);
      const newStatus = newBalance === 0 ? 'cerrada' : 'abonada';
      const { error } = await supabase
        .from('sales_orders')
        .update({
          total_paid_usd: newAmount,
          balance_due_usd: newBalance,
          payment_status: newStatus,
          closed_at: newBalance === 0 ? new Date() : null,
          updated_at: new Date(),
        })
        .eq('id', editAbonoModalData.id);
      if (error) throw error;
      showToastSuccess(`Abono actualizado a $${newAmount.toFixed(2)}`);
      setEditAbonoModalData(null);
      fetchTabData();
    } catch (err) {
      setErrorMsg('Error al actualizar abono: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenManualAbonoModal = async (note) => {
    if (
      note.payment_status === 'cerrada' ||
      Number(note.balance_due_usd || 0) <= 0.009
    ) {
      return alert('Esta nota ya está cerrada y no puede recibir abonos.');
    }
    setAbonoModalNote(note);
    setManualAbonoForm({
      payment_date: '',
      amount_usd: '',
      exchange_rate: '',
      amount_bs: '',
      origin_bank: '',
      destination_bank: '',
      payment_method: '',
      reference_number: '',
    });
    setManualAbonoFile(null);
    setManualAbonoHighAmountModal(false);
    setManualRefundEnabled(false);
    setManualRefundAmount('');

    const clientOpenNotes = cobranzaNotes.filter(
      (n) =>
        n.client_id === note.client_id &&
        n.payment_status !== 'cerrada' &&
        Number(n.balance_due_usd || 0) > 0.009
    );
    const ensureList = clientOpenNotes.some((n) => n.id === note.id)
      ? clientOpenNotes
      : [note, ...clientOpenNotes];
    setManualAbonoClientNotes(ensureList);

    const initSel = {};
    ensureList.forEach((n) => {
      initSel[n.id] = {
        selected: n.id === note.id,
        applied_payment_discount: String(n.payment_discount || '53.38'),
        applied_special_discount_usd: String(
          Number(n.special_discount_usd || 0)
        ),
        pay_full_debt: false,
        applied_amount_usd: '',
        use_commission_discount: false,
        commission_discount_usd: '',
      };
    });
    setManualAbonoSelections(initSel);

    let liveCredit = Number(note.client?.credit_balance_usd || 0);
    if (note.client_id) {
      try {
        const { data: cliData } = await supabase
          .from('clients')
          .select('credit_balance_usd')
          .eq('id', note.client_id)
          .maybeSingle();
        if (cliData) liveCredit = Number(cliData.credit_balance_usd || 0);
      } catch (e) {
        console.warn('Error consultando saldo a favor del cliente:', e);
      }
    }
    setManualAbonoClientCredit(liveCredit);
  };

  const getManualAbonoSummary = () => {
    const saldoAnterior = Number(
      Number(manualAbonoClientCredit || 0).toFixed(2)
    );
    const abonoActual = Number(
      (parseFloat(manualAbonoForm.amount_usd) || 0).toFixed(2)
    );
    const totalDisponible = Number((saldoAnterior + abonoActual).toFixed(2));
    let totalAsignado = 0;
    manualAbonoClientNotes.forEach((n) => {
      const sel = manualAbonoSelections[n.id];
      if (sel?.selected) {
        totalAsignado += Number(parseFloat(sel.applied_amount_usd) || 0);
      }
    });
    totalAsignado = Number(totalAsignado.toFixed(2));
    const saldoSobrante = Math.max(
      0,
      Number((totalDisponible - totalAsignado).toFixed(2))
    );
    const rawRefund = manualRefundEnabled
      ? Math.max(0, Number(parseFloat(manualRefundAmount) || 0))
      : 0;
    const montoDevuelto = Number(Math.min(saldoSobrante, rawRefund).toFixed(2));
    const saldoRestanteCliente = Math.max(
      0,
      Number((saldoSobrante - montoDevuelto).toFixed(2))
    );
    return {
      saldoAnterior,
      abonoActual,
      totalDisponible,
      totalAsignado,
      saldoSobrante,
      montoDevuelto,
      saldoRestanteCliente,
    };
  };

  const handleUpdateManualAbonoSelection = (nota, field, value) => {
    setManualAbonoSelections((prev) => {
      const current = prev[nota.id] || {
        selected: false,
        applied_payment_discount: String(nota.payment_discount || '53.38'),
        applied_special_discount_usd: String(
          Number(nota.special_discount_usd || 0)
        ),
        pay_full_debt: false,
        applied_amount_usd: '',
      };
      const updated = { ...current, [field]: value };
      if (field === 'selected' && !value) {
        updated.pay_full_debt = false;
        updated.applied_amount_usd = '';
        return { ...prev, [nota.id]: updated };
      }

      const totalDisponible = Number(
        (
          Number(manualAbonoClientCredit || 0) +
          (parseFloat(manualAbonoForm.amount_usd) || 0)
        ).toFixed(2)
      );
      let otherAssigned = 0;
      Object.entries(prev).forEach(([id, item]) => {
        if (id !== nota.id && item?.selected) {
          otherAssigned += Number(parseFloat(item.applied_amount_usd) || 0);
        }
      });
      const maxPool = Math.max(
        0,
        Number((totalDisponible - otherAssigned).toFixed(2))
      );

      const preview = computeAdminNotePreview(
        nota.total_base_usd,
        updated.applied_payment_discount,
        updated.applied_special_discount_usd,
        nota.total_paid_usd,
        nota.final_price_usd
      );

      if (field === 'pay_full_debt') {
        updated.selected = true;
        if (value) {
          const capped = Math.min(preview.newDebt, maxPool);
          updated.applied_amount_usd = capped > 0 ? capped.toFixed(2) : '';
          updated.pay_full_debt = capped >= preview.newDebt - 0.009;
        } else {
          updated.applied_amount_usd = '';
        }
      } else if (field === 'applied_amount_usd') {
        updated.selected = true;
        if (value === '') {
          updated.pay_full_debt = false;
        } else {
          const numVal = parseFloat(value);
          if (!isNaN(numVal) && numVal >= 0) {
            const maxAllowed = Math.min(preview.newDebt, maxPool);
            const finalVal =
              numVal > maxAllowed ? maxAllowed.toFixed(2) : value;
            updated.applied_amount_usd = finalVal;
            updated.pay_full_debt =
              (parseFloat(finalVal) || 0) >= preview.newDebt - 0.009 &&
              preview.newDebt > 0;
          }
        }
      } else if (field === 'use_commission_discount') {
        updated.selected = true;
        if (value) {
          const appliedCash = Number(
            parseFloat(updated.applied_amount_usd) || 0
          );
          const missing = Math.max(
            0,
            Number((preview.newDebt - appliedCash).toFixed(2))
          );
          updated.commission_discount_usd =
            missing > 0 ? missing.toFixed(2) : '0.00';
        } else {
          updated.commission_discount_usd = '';
        }
      } else if (field === 'commission_discount_usd') {
        updated.selected = true;
        updated.use_commission_discount = true;
        if (value !== '') {
          const numVal = parseFloat(value);
          if (!isNaN(numVal) && numVal >= 0) {
            const appliedCash = Number(
              parseFloat(updated.applied_amount_usd) || 0
            );
            const maxMissing = Math.max(
              0,
              Number((preview.newDebt - appliedCash).toFixed(2))
            );
            updated.commission_discount_usd =
              numVal > maxMissing ? maxMissing.toFixed(2) : value;
          }
        }
      } else if (updated.selected) {
        if (updated.pay_full_debt) {
          const capped = Math.min(preview.newDebt, maxPool);
          updated.applied_amount_usd = capped > 0 ? capped.toFixed(2) : '';
        } else if (updated.applied_amount_usd !== '') {
          const numVal = parseFloat(updated.applied_amount_usd) || 0;
          const maxAllowed = Math.min(preview.newDebt, maxPool);
          if (numVal > maxAllowed) {
            updated.applied_amount_usd =
              maxAllowed > 0 ? maxAllowed.toFixed(2) : '';
          }
        }
        if (updated.use_commission_discount) {
          const appliedCash = Number(
            parseFloat(updated.applied_amount_usd) || 0
          );
          const missing = Math.max(
            0,
            Number((preview.newDebt - appliedCash).toFixed(2))
          );
          updated.commission_discount_usd =
            missing > 0 ? missing.toFixed(2) : '0.00';
        }
      }

      if (
        updated.use_commission_discount &&
        field !== 'commission_discount_usd' &&
        field !== 'use_commission_discount'
      ) {
        const appliedCash = Number(parseFloat(updated.applied_amount_usd) || 0);
        const missing = Math.max(
          0,
          Number((preview.newDebt - appliedCash).toFixed(2))
        );
        updated.commission_discount_usd =
          missing > 0 ? missing.toFixed(2) : '0.00';
      }

      return { ...prev, [nota.id]: updated };
    });
  };

  const executeRegisterManualAbono = async () => {
    if (!abonoModalNote) return;
    if (isSubmittingAbonoRef.current) return;
    const fileToUpload = manualAbonoFile;
    const montoNum = parseFloat(manualAbonoForm.amount_usd);
    const refNum = String(manualAbonoForm.reference_number || '').trim();

    const {
      saldoAnterior,
      totalDisponible,
      totalAsignado,
      saldoSobrante,
      montoDevuelto,
      saldoRestanteCliente,
    } = getManualAbonoSummary();

    const finalBreakdown = [];
    for (const nota of manualAbonoClientNotes) {
      const sel = manualAbonoSelections[nota.id];
      if (!sel?.selected) continue;
      const applied = Number(
        (parseFloat(sel.applied_amount_usd) || 0).toFixed(2)
      );
      const commDisc = sel.use_commission_discount
        ? Number((parseFloat(sel.commission_discount_usd) || 0).toFixed(2))
        : 0;
      if (applied + commDisc <= 0) {
        alert(
          `La N.E. #${nota.transaction_number} está marcada pero tiene monto $0.00.`
        );
        return;
      }
      const preview = computeAdminNotePreview(
        nota.total_base_usd,
        sel.applied_payment_discount,
        sel.applied_special_discount_usd,
        nota.total_paid_usd,
        nota.final_price_usd
      );
      if (applied + commDisc > preview.newDebt + 0.01) {
        alert(
          `La suma de abono + descuento de comisión para la N.E. #${
            nota.transaction_number
          } ($${(applied + commDisc).toFixed(
            2
          )}) supera su deuda ($${preview.newDebt.toFixed(2)}).`
        );
        return;
      }
      const newTotalPaid = Number(
        (preview.paid + applied + commDisc).toFixed(2)
      );
      const newBalance = Math.max(
        0,
        Number((preview.newFinal - newTotalPaid).toFixed(2))
      );
      const newStatus = newBalance <= 0.009 ? 'cerrada' : 'abonada';
      finalBreakdown.push({
        order_id: nota.id,
        seller_id: nota.seller_id || abonoModalNote.seller_id || null,
        transaction_number: nota.transaction_number,
        total_base_usd: preview.base,
        previous_payment_discount: String(nota.payment_discount || '53.38'),
        applied_payment_discount: String(
          sel.applied_payment_discount || '53.38'
        ),
        previous_special_discount_usd: Number(nota.special_discount_usd || 0),
        applied_special_discount_usd: preview.special,
        previous_discount_amount_usd: Number(nota.discount_amount_usd || 0),
        applied_discount_amount_usd: preview.discountAmount,
        previous_final_price_usd: Number(nota.final_price_usd || 0),
        new_final_price_usd: preview.newFinal,
        previous_total_paid_usd: preview.paid,
        applied_amount_usd: applied,
        commission_discount_usd: commDisc,
        vale_id: null,
        new_total_paid_usd: newTotalPaid,
        previous_balance_due_usd: Number(nota.balance_due_usd || 0),
        new_balance_due_usd: newBalance,
        previous_payment_status: nota.payment_status || 'pendiente',
        new_payment_status: newStatus,
        closed_by_this_payment: newStatus === 'cerrada',
      });
    }

    if (finalBreakdown.length === 0) {
      return alert('Debe seleccionar al menos una nota y asignar un monto.');
    }
    if (totalAsignado > totalDisponible + 0.01) {
      return alert('El total asignado supera el saldo disponible.');
    }
    if (saldoRestanteCliente > 0.009 || montoDevuelto > 0.009) {
      const msgConfirm =
        montoDevuelto > 0.009 && saldoRestanteCliente > 0.009
          ? `Se registrará una devolución al cliente de $${montoDevuelto.toFixed(
              2
            )} y quedará un saldo a favor de $${saldoRestanteCliente.toFixed(
              2
            )}. ¿Desea continuar?`
          : montoDevuelto > 0.009
          ? `Se registrará una devolución al cliente de $${montoDevuelto.toFixed(
              2
            )} (no quedará saldo a favor en el cliente). ¿Desea continuar?`
          : `Quedará un saldo sin asignar de $${saldoRestanteCliente.toFixed(
              2
            )} que se guardará como saldo a favor pendiente del cliente. ¿Desea continuar y guardar el abono con este saldo restante?`;
      const confirmCredit = window.confirm(msgConfirm);
      if (!confirmCredit) return;
    }

    isSubmittingAbonoRef.current = true;
    setIsSubmittingAbono(true);
    setLoading(true);
    try {
      const manualMetodo = String(manualAbonoForm.payment_method || '').trim();
      const manualIsEfectivo = manualMetodo === 'Efectivo $';
      const manualIsBs =
        manualMetodo === 'Pago Móvil' || manualMetodo === 'Transferencia Bs';
      const manualBsNum = Number(parseFloat(manualAbonoForm.amount_bs) || 0);

      if (!manualIsEfectivo && refNum !== '') {
        try {
          let dupQuery = supabase
            .from('payments_independent_history')
            .select('payment_date')
            .eq('reference_number', refNum);
          if (manualIsBs && manualBsNum > 0) {
            dupQuery = dupQuery.eq('amount_bs', manualBsNum);
          } else if (!manualIsBs) {
            dupQuery = dupQuery.eq('amount_usd', montoNum);
          }
          if (!manualIsBs || manualBsNum > 0) {
            const { data: duplicates, error: dupErr } = await dupQuery.limit(1);
            if (!dupErr && duplicates && duplicates.length > 0) {
              const dupDate = new Date(
                duplicates[0].payment_date
              ).toLocaleDateString();
              const amtLabel = manualIsBs
                ? `${manualBsNum.toFixed(2)} Bs`
                : `$${montoNum.toFixed(2)}`;
              const continueAnyway = window.confirm(
                `⚠️ ATENCIÓN: Este pago parece estar duplicado. Ya existe un registro con Monto: ${amtLabel} y Referencia: "${refNum}" fechado el ${dupDate}. ¿Desea continuar guardando este abono de todas formas?`
              );
              if (!continueAnyway) return;
            }
          }
        } catch (err) {
          console.error('Error verificando duplicados:', err);
        }
      }

      const { data: userData } = await supabase.auth.getUser();
      let receiptUrl = null;
      if (fileToUpload) {
        const fileExt = (
          fileToUpload.name.split('.').pop() || 'jpg'
        ).toLowerCase();
        const fileName = `${Date.now()}_${Math.random()
          .toString(36)
          .substring(7)}.${fileExt}`;
        const filePath = `abonos/${fileName}`;

        const arrayBuffer = await fileToUpload.arrayBuffer();
        if (!arrayBuffer || arrayBuffer.byteLength === 0) {
          throw new Error(
            'No se pudo leer el archivo seleccionado en el dispositivo. Intente seleccionarlo nuevamente.'
          );
        }
        const contentType =
          fileToUpload.type ||
          (fileExt === 'pdf'
            ? 'application/pdf'
            : `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`);
        const fileBlob = new Blob([arrayBuffer], { type: contentType });

        const { error: uploadErr } = await supabase.storage
          .from('visits')
          .upload(filePath, fileBlob, {
            contentType,
            upsert: false,
          });
        if (uploadErr) throw uploadErr;
        const { data: publicUrlData } = supabase.storage
          .from('visits')
          .getPublicUrl(filePath);
        receiptUrl = publicUrlData.publicUrl;
      }

      const foliosSummary = finalBreakdown
        .map((b) => b.transaction_number || 'S/N')
        .join(', ');
      const creditDelta = Number(
        (saldoRestanteCliente - saldoAnterior).toFixed(2)
      );
      const manualHistBreakdown =
        montoDevuelto > 0.009
          ? [
              ...finalBreakdown,
              {
                is_refund_summary: true,
                refund_amount_usd: montoDevuelto,
                surplus_total_usd: saldoSobrante,
                stored_credit_usd: saldoRestanteCliente,
              },
            ]
          : finalBreakdown;
      const manualUserNote =
        montoDevuelto > 0.009
          ? `Devolución al cliente: $${montoDevuelto.toFixed(2)}`
          : '';

      const { data: insertedHist, error: histErr } = await supabase
        .from('payments_independent_history')
        .insert([
          {
            client_id: abonoModalNote.client_id || null,
            client_name: abonoModalNote.client?.name || 'N/A',
            seller_id: abonoModalNote.seller_id || null,
            seller_name: abonoModalNote.seller?.full_name || 'Admin Manual',
            user_note: manualUserNote,
            payment_date: manualAbonoForm.payment_date,
            amount_usd: montoNum,
            exchange_rate:
              manualAbonoForm.payment_method === 'Pago Móvil' ||
              manualAbonoForm.payment_method === 'Transferencia Bs'
                ? Number(parseFloat(manualAbonoForm.exchange_rate) || 0)
                : null,
            amount_bs:
              manualAbonoForm.payment_method === 'Pago Móvil' ||
              manualAbonoForm.payment_method === 'Transferencia Bs'
                ? Number(parseFloat(manualAbonoForm.amount_bs) || 0)
                : null,
            origin_bank:
              manualAbonoForm.payment_method === 'Pago Móvil' ||
              manualAbonoForm.payment_method === 'Transferencia Bs'
                ? manualAbonoForm.origin_bank || null
                : null,
            destination_bank:
              manualAbonoForm.payment_method === 'Pago Móvil' ||
              manualAbonoForm.payment_method === 'Transferencia Bs'
                ? manualAbonoForm.destination_bank || null
                : null,
            previous_client_credit_usd: saldoAnterior,
            total_assigned_usd: totalAsignado,
            new_client_credit_usd: saldoRestanteCliente,
            credit_delta_usd: creditDelta,
            payment_method: manualAbonoForm.payment_method,
            reference_number: refNum,
            transaction_folio: foliosSummary || 'N/A',
            receipt_image_url: receiptUrl,
            notes_breakdown: manualHistBreakdown,
            approved_by: userData?.user?.id,
            approved_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();
      if (histErr) throw histErr;

      for (const b of finalBreakdown) {
        if (b.applied_amount_usd > 0) {
          const { error: payErr } = await supabase
            .from('order_payments')
            .insert([
              {
                order_id: b.order_id,
                history_id: insertedHist?.id || null,
                payment_date: manualAbonoForm.payment_date,
                amount_usd: b.applied_amount_usd,
                exchange_rate:
                  manualAbonoForm.payment_method === 'Pago Móvil' ||
                  manualAbonoForm.payment_method === 'Transferencia Bs'
                    ? Number(parseFloat(manualAbonoForm.exchange_rate) || 0)
                    : null,
                amount_bs:
                  manualAbonoForm.payment_method === 'Pago Móvil' ||
                  manualAbonoForm.payment_method === 'Transferencia Bs'
                    ? Number(parseFloat(manualAbonoForm.amount_bs) || 0)
                    : null,
                origin_bank:
                  manualAbonoForm.payment_method === 'Pago Móvil' ||
                  manualAbonoForm.payment_method === 'Transferencia Bs'
                    ? manualAbonoForm.origin_bank || null
                    : null,
                destination_bank:
                  manualAbonoForm.payment_method === 'Pago Móvil' ||
                  manualAbonoForm.payment_method === 'Transferencia Bs'
                    ? manualAbonoForm.destination_bank || null
                    : null,
                payment_method: manualAbonoForm.payment_method,
                reference_number: refNum,
                created_by: userData?.user?.id,
              },
            ]);
          if (payErr) throw payErr;
        }
        if (b.commission_discount_usd > 0) {
          const { error: commPayErr } = await supabase
            .from('order_payments')
            .insert([
              {
                order_id: b.order_id,
                history_id: insertedHist?.id || null,
                payment_date: manualAbonoForm.payment_date,
                amount_usd: b.commission_discount_usd,
                payment_method: 'Descuento Comisión Vendedor',
                reference_number: `DESC-NE-${b.transaction_number}`,
                created_by: userData?.user?.id,
              },
            ]);
          if (commPayErr) throw commPayErr;
          if (b.seller_id) {
            const { data: createdVale, error: valeErr } = await supabase
              .from('vales')
              .insert([
                {
                  seller_id: b.seller_id,
                  requested_amount_usd: b.commission_discount_usd,
                  estimated_commission_usd: 0,
                  status: 'aprobada',
                  order_id: b.order_id,
                },
              ])
              .select()
              .single();
            if (valeErr) throw valeErr;
            if (createdVale?.id) b.vale_id = createdVale.id;
          }
        }

        const { error: noteErr } = await supabase
          .from('sales_orders')
          .update({
            payment_discount: b.applied_payment_discount,
            special_discount_usd: b.applied_special_discount_usd,
            discount_amount_usd: b.applied_discount_amount_usd,
            final_price_usd: b.new_final_price_usd,
            total_paid_usd: b.new_total_paid_usd,
            balance_due_usd: b.new_balance_due_usd,
            payment_status: b.new_payment_status,
            closed_at: b.closed_by_this_payment ? new Date() : null,
            updated_at: new Date(),
          })
          .eq('id', b.order_id);
        if (noteErr) throw noteErr;
        await syncOrderItemsDiscountInDB(
          b.order_id,
          b.applied_payment_discount
        );
      }

      if (insertedHist?.id && finalBreakdown.some((b) => b.vale_id)) {
        const updatedHistBreakdown =
          montoDevuelto > 0.009
            ? [
                ...finalBreakdown,
                {
                  is_refund_summary: true,
                  refund_amount_usd: montoDevuelto,
                  surplus_total_usd: saldoSobrante,
                  stored_credit_usd: saldoRestanteCliente,
                },
              ]
            : finalBreakdown;
        await supabase
          .from('payments_independent_history')
          .update({ notes_breakdown: updatedHistBreakdown })
          .eq('id', insertedHist.id);
      }
      if (abonoModalNote.client_id) {
        await supabase
          .from('clients')
          .update({ credit_balance_usd: saldoRestanteCliente })
          .eq('id', abonoModalNote.client_id);
      }

      const affectedOrderIds = new Set(finalBreakdown.map((b) => b.order_id));
      const matchingNotifs = paymentNotifications.filter(
        (n) =>
          n.status === 'pending' &&
          (affectedOrderIds.has(n.order_id) ||
            (Array.isArray(n.notes_breakdown) &&
              n.notes_breakdown.some((b) => affectedOrderIds.has(b.order_id))))
      );
      for (const mn of matchingNotifs) {
        await supabase
          .from('seller_payment_notifications')
          .delete()
          .eq('id', mn.id);
      }

      showToastSuccess(
        `Abono manual registrado (${
          finalBreakdown.length
        } N.E.). Saldo a favor del cliente: $${saldoRestanteCliente.toFixed(2)}`
      );
      setAbonoModalNote(null);
      setManualAbonoForm({
        payment_date: '',
        amount_usd: '',
        exchange_rate: '',
        amount_bs: '',
        origin_bank: '',
        destination_bank: '',
        payment_method: '',
        reference_number: '',
      });
      setManualAbonoFile(null);
      setManualAbonoHighAmountModal(false);
      fetchTabData();
      if (cobranzaInternalTab === 'historico_pagos')
        fetchIndependentPaymentsHistory();
    } catch (err) {
      setErrorMsg(err.message || 'Error al registrar el abono manual.');
    } finally {
      isSubmittingAbonoRef.current = false;
      setIsSubmittingAbono(false);
      setLoading(false);
    }
  };

  const handleRegisterManualAbono = async (e) => {
    e.preventDefault();
    if (!abonoModalNote) return;
    if (isSubmittingAbonoRef.current) return;
    const fileToUpload = manualAbonoFile;
    const montoNum = parseFloat(manualAbonoForm.amount_usd);
    const metodo = String(manualAbonoForm.payment_method || '').trim();
    const isEfectivo = metodo === 'Efectivo $';
    const isZelle = metodo === 'Zelle';
    const refNum = String(manualAbonoForm.reference_number || '').trim();

    if (!manualAbonoForm.payment_date) {
      return alert('La fecha del pago es obligatoria.');
    }
    if (!metodo) {
      return alert('Debe seleccionar un método de recepción.');
    }
    if (metodo === 'Pago Móvil' || metodo === 'Transferencia Bs') {
      const tasaNum = parseFloat(manualAbonoForm.exchange_rate);
      const bsNum = parseFloat(manualAbonoForm.amount_bs);
      if (isNaN(tasaNum) || tasaNum <= 0) {
        return alert('Debe ingresar una tasa válida mayor a 0.');
      }
      if (isNaN(bsNum) || bsNum <= 0) {
        return alert('Debe ingresar el monto en Bs mayor a 0.');
      }
      if (!manualAbonoForm.origin_bank) {
        return alert('Debe seleccionar la Cuenta Origen (Banco).');
      }
      if (!manualAbonoForm.destination_bank) {
        return alert('Debe seleccionar la Cuenta Destino (Banco).');
      }
    }
    if (isNaN(montoNum) || montoNum <= 0) {
      return alert('Ingrese un monto válido en dólares.');
    }
    if (!isEfectivo) {
      if (isZelle) {
        if (!/^[a-zA-Z0-9]{4}$/.test(refNum)) {
          return alert(
            'Para Zelle debe ingresar exactamente los últimos 4 caracteres alfanuméricos del número de confirmación.'
          );
        }
      } else if (!/^\d{4}$/.test(refNum)) {
        return alert(
          'Debe ingresar exactamente los últimos 4 dígitos numéricos de la referencia.'
        );
      }
    }
    if (!fileToUpload) {
      return alert(
        isEfectivo
          ? 'Es obligatorio adjuntar una foto de los billetes.'
          : 'Es obligatorio adjuntar el comprobante de pago.'
      );
    }
    if (montoNum > 1000) {
      setManualAbonoHighAmountModal(true);
      return;
    }
    await executeRegisterManualAbono();
  };

  const handleApproveNote = async (note) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('sales_orders')
        .update({ status: 'aprobada', updated_at: new Date() })
        .eq('id', note.id);
      if (error) throw error;
      try {
        const vendedorEmail = note.seller?.email;
        const vendedorNombre = note.seller?.full_name;
        const clienteNombre = note.client?.name || 'Cliente';
        if (vendedorEmail && vendedorNombre) {
          await supabase.functions.invoke('send-notification', {
            body: {
              type: 'note_approved',
              payload: {
                nroTransaccion: note.transaction_number,
                vendedorEmail: vendedorEmail,
                vendedorNombre: vendedorNombre,
                clienteNombre: clienteNombre,
              },
            },
          });
          console.log(
            '✅ Correo de aprobación enviado al vendedor:',
            vendedorEmail
          );
        } else {
          console.warn(
            '⚠️ No se pudo enviar correo: faltan datos del vendedor',
            { vendedorEmail, vendedorNombre }
          );
        }
      } catch (notifErr) {
        console.warn(
          'Error enviando correo de aprobación (no bloqueante):',
          notifErr
        );
      }
      showToastSuccess(
        `Nota de Entrega N° ${note.transaction_number} aprobada exitosamente.`
      );
      if (editingNoteId === note.id) {
        setEditingNoteId(null);
      }
      fetchTabData();
      fetchGlobalCreateNeAndCierreData();
    } catch (err) {
      setErrorMsg(err.message || 'Error al aprobar la nota.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectModalNote) return;
    try {
      setLoading(true);
      const { error } = await supabase
        .from('sales_orders')
        .update({
          status: 'rechazada',
          rejection_reason: 'Rechazado por administración',
          updated_at: new Date(),
        })
        .eq('id', rejectModalNote.id);
      if (error) throw error;
      try {
        await supabase.functions.invoke('send-notification', {
          body: {
            type: 'note_rejected',
            payload: {
              nroTransaccion: rejectModalNote.transaction_number,
              vendedorEmail:
                rejectModalNote.seller?.email ||
                rejectModalNote.profiles?.email,
              vendedorNombre:
                rejectModalNote.seller?.full_name ||
                rejectModalNote.profiles?.full_name,
              clienteNombre:
                rejectModalNote.client?.name || rejectModalNote.clients?.name,
              observacion: 'Rechazado directamente',
            },
          },
        });
      } catch (e) {
        console.warn('Error notif rechazo:', e);
      }
      showToastSuccess(
        `Nota N° ${rejectModalNote.transaction_number} rechazada.`
      );
      if (editingNoteId === rejectModalNote.id) {
        setEditingNoteId(null);
      }
      setRejectModalNote(null);
      fetchTabData();
    } catch (err) {
      setErrorMsg(err.message || 'Error al rechazar la nota.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenRevisionNoteByOrderId = async (orderId) => {
    try {
      setLoading(true);
      const { data: noteObj, error } = await supabase
        .from('sales_orders')
        .select(
          '*, seller:seller_id(id, full_name, email), client:client_id(id, name)'
        )
        .eq('id', orderId)
        .single();
      if (error || !noteObj)
        throw error || new Error('No se encontró la nota.');
      setIsPackingRevListOpen(false);
      setIsPendingNotifOpen(false);
      const isPending =
        String(noteObj.status || '').toLowerCase() === 'pendiente';
      if (isPending) {
        handleTabChange('aprobaciones');
      } else {
        handleTabChange('cobranza');
        setCobranzaInternalTab('control_ne');
      }
      await handleOpenEditNEPanel(noteObj, !isPending);
    } catch (err) {
      setErrorMsg('No se pudo abrir la N.E. de la revisión: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const parseRevisionDeliveredQty = (rev) => {
    const match = String(rev?.notes || '').match(/\[YA_ENTREGADO:(\d+)\]/i);
    return match ? Math.max(0, Number(match[1])) : 0;
  };

  const stripDeliveredTag = (notes) =>
    String(notes || '')
      .replace(/\[YA_ENTREGADO:\d+\]\s*/gi, '')
      .trim();

  const applyPackingRevisionsBatch = async (revsToApply, note) => {
    try {
      const pendingList = (revsToApply || []).filter(
        (rev) => !stagedPackingRevisions.some((r) => r.id === rev.id)
      );
      if (pendingList.length === 0) return;

      const discPct = getDiscountPercent(
        String(editNotePaymentDiscount || note.payment_discount || '53.38')
      );
      let nextItems = [...editNoteItems];
      const nextOverrides = { ...stagedInventoryOverrides };
      const appliedIds = new Set();
      const appliedRevs = [];

      for (const rev of pendingList) {
        const alreadyDelivered = parseRevisionDeliveredQty(rev);

        if (rev.issue_type === 'sin_existencia') {
          const availableQty = Math.max(0, Number(rev.available_qty || 0));
          const finalNoteQty = alreadyDelivered + availableQty;
          if (finalNoteQty === 0) {
            nextItems = nextItems.filter(
              (it) => it.product_id !== rev.original_product_id
            );
          } else {
            nextItems = nextItems.map((it) => {
              if (it.product_id === rev.original_product_id) {
                return {
                  ...it,
                  quantity: finalNoteQty,
                  total_line_usd:
                    finalNoteQty * Number(it.discounted_unit_price_usd || 0),
                };
              }
              return it;
            });
          }
          if (rev.original_product_id) {
            nextOverrides[rev.original_product_id] = 0;
          }
          appliedIds.add(rev.id);
          appliedRevs.push(rev);
        } else if (rev.issue_type === 'sustitucion') {
          const subProd = editNoteProductsList.find(
            (p) => p.id === rev.substitute_product_id
          );
          if (!subProd) {
            alert(
              `No se encontró el producto sustituto [${rev.substitute_product_code}] en el catálogo.`
            );
            continue;
          }
          if (alreadyDelivered > 0) {
            nextItems = nextItems.map((it) => {
              if (it.product_id === rev.original_product_id) {
                return {
                  ...it,
                  quantity: alreadyDelivered,
                  total_line_usd:
                    alreadyDelivered *
                    Number(it.discounted_unit_price_usd || 0),
                };
              }
              return it;
            });
          } else {
            nextItems = nextItems.filter(
              (it) => it.product_id !== rev.original_product_id
            );
          }
          const subQty = Math.max(1, Number(rev.substitute_qty || 1));
          const vuDesc = Number(subProd.price_usd || 0) * (1 - discPct / 100);
          const existingIdx = nextItems.findIndex(
            (it) => it.product_id === subProd.id
          );
          if (existingIdx > -1) {
            const combinedQty =
              Number(nextItems[existingIdx].quantity || 0) + subQty;
            nextItems[existingIdx] = {
              ...nextItems[existingIdx],
              quantity: combinedQty,
              total_line_usd: combinedQty * vuDesc,
            };
          } else {
            nextItems.push({
              product_id: subProd.id,
              code: subProd.code || 'S/C',
              description: subProd.description || 'Producto',
              quantity: subQty,
              unit_price_usd: Number(subProd.price_usd || 0),
              discounted_unit_price_usd: vuDesc,
              total_line_usd: subQty * vuDesc,
            });
          }
          if (rev.original_product_id && Number(rev.available_qty) >= 0) {
            nextOverrides[rev.original_product_id] = Math.max(
              0,
              Number(rev.available_qty)
            );
          }
          appliedIds.add(rev.id);
          appliedRevs.push(rev);
        }
      }

      if (appliedRevs.length === 0) return;

      // Consolidar por product_id para evitar cualquier duplicado en la nota
      const dedupedMap = new Map();
      for (const it of nextItems) {
        const key = String(it.product_id);
        if (dedupedMap.has(key)) {
          const prevIt = dedupedMap.get(key);
          const mergedQty =
            Number(prevIt.quantity || 0) + Number(it.quantity || 0);
          const unitDisc = Number(
            prevIt.discounted_unit_price_usd ||
              it.discounted_unit_price_usd ||
              0
          );
          dedupedMap.set(key, {
            ...prevIt,
            quantity: mergedQty,
            total_line_usd: mergedQty * unitDisc,
          });
        } else {
          dedupedMap.set(key, it);
        }
      }
      setEditNoteItems(Array.from(dedupedMap.values()));
      setStagedInventoryOverrides(nextOverrides);
      setStagedPackingRevisions((prev) => [
        ...prev,
        ...appliedRevs.filter((ar) => !prev.some((p) => p.id === ar.id)),
      ]);
      setNotePackingRevisions((prev) =>
        prev.filter((r) => !appliedIds.has(r.id))
      );
      showToastSuccess(
        `${appliedRevs.length} cambio(s) aplicado(s) a la nota. Pulsa "Guardar Cambios N.E." para confirmar y actualizar inventario.`
      );
    } catch (err) {
      setErrorMsg('Error aplicando revisión de embalaje: ' + err.message);
    }
  };

  const handleApplyPackingRevision = async (rev, note) => {
    await applyPackingRevisionsBatch([rev], note);
  };

  const handleApplyAllPackingRevisions = async (note) => {
    await applyPackingRevisionsBatch(notePackingRevisions, note);
  };

  const handleDiscardPackingRevision = async (revId) => {
    try {
      setLoading(true);
      const { data: authData } = await supabase.auth.getUser();
      await supabase
        .from('packing_revision_requests')
        .update({
          status: 'descartada',
          resolved_by: authData?.user?.id || null,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', revId);
      setNotePackingRevisions((prev) => prev.filter((r) => r.id !== revId));
      showToastSuccess('Solicitud de revisión descartada.');
      await fetchPendingCounts();
    } catch (err) {
      setErrorMsg('Error descartando revisión: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditNEPanel = async (note, isCobranza = false) => {
    try {
      setLoading(true);
      setErrorMsg('');
      setIsCobranzaNEModal(isCobranza);
      const { data: revData } = await supabase
        .from('packing_revision_requests')
        .select('*')
        .eq('order_id', note.id)
        .eq('status', 'pendiente')
        .order('created_at', { ascending: false });
      setNotePackingRevisions(revData || []);
      setStagedPackingRevisions([]);
      setStagedInventoryOverrides({});
      const { data: prods, error: prodErr } = await supabase
        .from('products')
        .select('*')
        .order('description', { ascending: true });
      if (prodErr) throw prodErr;
      setEditNoteProductsList(prods || []);

      const { data: items, error: itemsErr } = await supabase
        .from('order_items')
        .select('*, products(code, description)')
        .eq('order_id', note.id);
      if (itemsErr) throw itemsErr;
      const notePct = getDiscountPercent(note.payment_discount || '53.38');
      const mappedItems = (items || []).map((item) => {
        const unitPrice = Number(item.unit_price_usd || 0);
        const expectedDiscUnit = unitPrice * (1 - notePct / 100);
        const expectedLineTotal = Number(item.quantity || 0) * expectedDiscUnit;
        return {
          product_id: item.product_id,
          code: item.products?.code || 'S/C',
          description: item.products?.description || 'Producto',
          quantity: item.quantity,
          unit_price_usd: unitPrice,
          discounted_unit_price_usd: expectedDiscUnit,
          total_line_usd: expectedLineTotal,
        };
      });
      setEditingNoteId(note.id);
      setEditNoteClientName(note.client?.name || 'Cliente');
      setEditNoteCategory(note.category || 'bombillos');
      setEditNotePaymentDiscount(String(note.payment_discount || '53.38'));
      setEditNoteObservation(note.observation || '');
      const origMap = {};
      mappedItems.forEach((it) => {
        origMap[it.product_id] = Number(it.quantity || 0);
      });
      setEditNoteOriginalQuantities(origMap);
      setEditNoteSpecialDiscount(String(note.special_discount_usd || '0')); // <--- NUEVO
      setEditNoteItems(mappedItems);
      setEditNoteClientId(note.client_id || '');
      setEditNoteTargetUserId(note.seller_id || '');
      setEditNoteFecha(
        note.created_at
          ? note.created_at.split('T')[0]
          : new Date().toISOString().split('T')[0]
      );
    } catch (err) {
      console.error(err);
      setErrorMsg('No se pudo cargar la nota de entrega para edición.');
    } finally {
      setLoading(false);
    }
  };

  // --- C. LÓGICA DINÁMICA DE EDICIÓN Y CREACIÓN ---
  const handleEditNoteRecalculatePrices = (newDiscountType) => {
    const newPct = getDiscountPercent(newDiscountType);
    const recalculated = editNoteItems.map((item) => {
      const newDiscPrice = item.unit_price_usd * (1 - newPct / 100);
      return {
        ...item,
        discounted_unit_price_usd: newDiscPrice,
        total_line_usd: item.quantity * newDiscPrice,
      };
    });
    setEditNoteItems(recalculated);
  };

  const handleEditNoteAddProduct = () => {
    if (!editNoteSelectedProdId) return;
    const prod = editNoteProductsList.find(
      (p) => p.id === editNoteSelectedProdId
    );
    if (!prod) return;
    const qty = Number(editNoteQuantity);
    if (qty <= 0) {
      alert('La cantidad debe ser mayor a 0');
      return;
    }
    const existingIdx = editNoteItems.findIndex(
      (i) => i.product_id === prod.id
    );
    const currentInCart =
      existingIdx > -1 ? Number(editNoteItems[existingIdx].quantity || 0) : 0;
    const origQty = Number(editNoteOriginalQuantities[prod.id] || 0);
    const maxAvailable = Number(prod.stock_current || 0) + origQty;
    if (currentInCart + qty > maxAvailable) {
      alert(
        `Stock insuficiente para "${prod.description}".\nDisponible en inventario: ${prod.stock_current}\nEn nota actual: ${currentInCart}\nMáximo permitido: ${maxAvailable}`
      );
      return;
    }
    const descPct = getDiscountPercent(editNotePaymentDiscount);
    const vuConDesc = Number(prod.price_usd) * (1 - descPct / 100);
    if (existingIdx > -1) {
      const updated = [...editNoteItems];
      const newQty = updated[existingIdx].quantity + qty;
      updated[existingIdx] = {
        ...updated[existingIdx],
        quantity: newQty,
        discounted_unit_price_usd: vuConDesc,
        total_line_usd: newQty * vuConDesc,
      };
      setEditNoteItems(updated);
    } else {
      setEditNoteItems([
        ...editNoteItems,
        {
          product_id: prod.id,
          code: prod.code || 'S/C',
          description: prod.description,
          quantity: qty,
          unit_price_usd: Number(prod.price_usd),
          discounted_unit_price_usd: vuConDesc,
          total_line_usd: qty * vuConDesc,
        },
      ]);
    }
    setEditNoteSelectedProdId('');
    setEditNoteQuantity(1);
  };

  const handleEditNoteRemoveItem = (product_id) => {
    setEditNoteItems(editNoteItems.filter((i) => i.product_id !== product_id));
  };

  const handleConfirmDeleteZeroItemsNote = async () => {
    const note = zeroItemsConfirmNote;
    if (!note) return;
    try {
      setLoading(true);
      // 1. Revertir stock de los ítems actuales en DB antes de eliminar la nota
      const { data: items, error: itemsErr } = await supabase
        .from('order_items')
        .select('product_id, quantity')
        .eq('order_id', note.id);
      if (!itemsErr && items) {
        for (const item of items) {
          const { data: prodData } = await supabase
            .from('products')
            .select('stock_current')
            .eq('id', item.product_id)
            .single();
          if (prodData) {
            const restoredStock =
              Number(prodData.stock_current || 0) + Number(item.quantity || 0);
            await supabase
              .from('products')
              .update({ stock_current: restoredStock })
              .eq('id', item.product_id);
          }
        }
      }

      // 2. Aplicar overrides de inventario solicitados desde Revisión de Embalaje (ej. poner en 0)
      for (const [pid, overrideStock] of Object.entries(
        stagedInventoryOverrides || {}
      )) {
        await supabase
          .from('products')
          .update({ stock_current: Math.max(0, Number(overrideStock)) })
          .eq('id', pid);
      }

      // 3. Eliminar solicitudes de revisión y órdenes de embalaje asociadas
      const { data: packOrders } = await supabase
        .from('packing_orders')
        .select('id')
        .eq('order_id', note.id);
      const packIds = (packOrders || []).map((p) => p.id);

      await supabase
        .from('packing_revision_requests')
        .delete()
        .eq('order_id', note.id);
      await supabase.from('packing_history').delete().eq('order_id', note.id);
      if (packIds.length > 0) {
        await supabase
          .from('packing_order_items')
          .delete()
          .in('packing_order_id', packIds);
        await supabase
          .from('packing_order_snapshots')
          .delete()
          .in('packing_order_id', packIds);
      }
      await supabase.from('packing_orders').delete().eq('order_id', note.id);

      // 4. Eliminar dependencias comerciales y la Nota de Entrega
      await supabase.from('order_items').delete().eq('order_id', note.id);
      await supabase.from('order_payments').delete().eq('order_id', note.id);
      await supabase
        .from('seller_payment_notifications')
        .delete()
        .eq('order_id', note.id);
      await supabase.from('vales').delete().eq('order_id', note.id);
      await supabase.from('penalties').delete().eq('order_id', note.id);
      await supabase
        .from('hierarchy_settlement_backups')
        .delete()
        .eq('subordinate_order_id', note.id);

      const { error } = await supabase
        .from('sales_orders')
        .delete()
        .eq('id', note.id);
      if (error) throw error;

      setZeroItemsConfirmNote(null);
      setEditingNoteId(null);
      setStagedPackingRevisions([]);
      setStagedInventoryOverrides({});
      setNotePackingRevisions([]);
      showToastSuccess(
        `Nota #${note.transaction_number} y su solicitud de embalaje eliminadas correctamente.`
      );
      await fetchPendingCounts();
      fetchTabData();
      fetchGlobalCreateNeAndCierreData();
    } catch (err) {
      setErrorMsg(err.message || 'Error al eliminar la nota sin artículos.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEditedNote = async (note) => {
    if (editNoteItems.length === 0) {
      setZeroItemsConfirmNote(note);
      return;
    }
    try {
      setLoading(true);
      const { data: oldItems, error: oldItemsErr } = await supabase
        .from('order_items')
        .select('product_id, quantity')
        .eq('order_id', note.id);
      if (oldItemsErr) throw oldItemsErr;

      // Calcular diferencias de inventario (aplica para pendiente, rechazada, aprobada, liquidada)
      const oldQtyMap = {};
      (oldItems || []).forEach((it) => {
        oldQtyMap[it.product_id] =
          (oldQtyMap[it.product_id] || 0) + Number(it.quantity || 0);
      });
      const newQtyMap = {};
      editNoteItems.forEach((it) => {
        newQtyMap[it.product_id] =
          (newQtyMap[it.product_id] || 0) + Number(it.quantity || 0);
      });
      const allProdIds = Array.from(
        new Set([...Object.keys(oldQtyMap), ...Object.keys(newQtyMap)])
      );

      const stockUpdates = [];
      for (const pid of allProdIds) {
        const oldQ = oldQtyMap[pid] || 0;
        const newQ = newQtyMap[pid] || 0;
        const delta = newQ - oldQ; // > 0 si aumenta la cantidad en la nota
        if (delta !== 0) {
          const { data: prodData, error: prodErr } = await supabase
            .from('products')
            .select('description, stock_current')
            .eq('id', pid)
            .single();
          if (prodErr) throw prodErr;
          const currentStock = Number(prodData.stock_current || 0);
          if (delta > 0 && currentStock < delta) {
            alert(
              `Stock insuficiente para "${prodData.description}".\nDisponible en inventario: ${currentStock}\nAdicional requerido: ${delta}`
            );
            setLoading(false);
            return;
          }
          stockUpdates.push({
            product_id: pid,
            newStock: Math.max(0, currentStock - delta),
          });
        }
      }
      const totalBase = editNoteItems.reduce(
        (acc, item) => acc + item.unit_price_usd * item.quantity,
        0
      );
      const subtotalConDesc = editNoteItems.reduce(
        (acc, item) => acc + item.total_line_usd,
        0
      );
      const discountAmount = Math.max(0, totalBase - subtotalConDesc);

      const parsedEditSpecial = Number(editNoteSpecialDiscount) || 0;
      const finalPrice = Math.max(0, subtotalConDesc - parsedEditSpecial);

      // --- CÁLCULO ROBUSTO CON TOLERANCIA DE CÉNTIMOS (EVITA ERRORES DE REDONDEO) ---
      const totalPaid = Number(note.total_paid_usd || 0);
      const rawBalance = finalPrice - totalPaid;
      // Si el saldo es menor a 1 céntimo (ej: 0.00 o negativo por recálculo), lo fijamos en 0
      const newBalanceDue =
        rawBalance <= 0.01 ? 0 : Number(rawBalance.toFixed(2));

      // Forzamos 'cerrada' si el saldo resultante es 0, de lo contrario evaluamos si tiene abonos
      const newPaymentStatus =
        newBalanceDue === 0
          ? 'cerrada'
          : totalPaid > 0
          ? 'abonada'
          : 'pendiente';
      // -----------------------------------------------------------------------------

      const { error: updateErr } = await supabase
        .from('sales_orders')
        .update({
          category: editNoteCategory,
          payment_discount: editNotePaymentDiscount,
          total_base_usd: totalBase,
          discount_amount_usd: discountAmount,
          special_discount_usd: parsedEditSpecial,
          final_price_usd: Number(finalPrice.toFixed(2)),
          balance_due_usd: newBalanceDue,
          payment_status: newPaymentStatus,
          closed_at: newBalanceDue === 0 ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
          observation: editNoteObservation,
          client_id: editNoteClientId,
          seller_id: editNoteTargetUserId,
          created_at: new Date(`${editNoteFecha}T00:00:00`).toISOString(),
        })
        .eq('id', note.id);
      if (updateErr) throw updateErr;

      const { error: delErr } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', note.id);
      if (delErr) throw delErr;
      if (editNoteItems.length > 0) {
        const uniqueOrderItemsMap = new Map();
        for (const item of editNoteItems) {
          const k = String(item.product_id);
          if (uniqueOrderItemsMap.has(k)) {
            const prevIt = uniqueOrderItemsMap.get(k);
            const mergedQty =
              Number(prevIt.quantity || 0) + Number(item.quantity || 0);
            const discUnit = Number(
              prevIt.discounted_unit_price_usd ||
                item.discounted_unit_price_usd ||
                0
            );
            uniqueOrderItemsMap.set(k, {
              ...prevIt,
              quantity: mergedQty,
              total_line_usd: mergedQty * discUnit,
            });
          } else {
            uniqueOrderItemsMap.set(k, {
              order_id: note.id,
              product_id: item.product_id,
              quantity: item.quantity,
              unit_price_usd: item.unit_price_usd,
              discounted_unit_price_usd: item.discounted_unit_price_usd,
              total_line_usd: item.total_line_usd,
            });
          }
        }
        const rowsToInsert = Array.from(uniqueOrderItemsMap.values());
        const { error: insErr } = await supabase
          .from('order_items')
          .insert(rowsToInsert);
        if (insErr) throw insErr;
      }

      // Sincronizar cambios con el módulo de Embalaje y Despacho si la nota está aprobada
      if (String(note.status || '').toLowerCase() === 'aprobada') {
        const { data: existingPackOrders } = await supabase
          .from('packing_orders')
          .select('id, status, is_edit_addition')
          .eq('order_id', note.id)
          .order('created_at', { ascending: false });

        const dispatchedPackOrders = (existingPackOrders || []).filter(
          (po) => po.status === 'entregado' || po.status === 'enviado'
        );
        const activeNonDispatchedOrders = (existingPackOrders || []).filter(
          (po) => po.status !== 'entregado' && po.status !== 'enviado'
        );
        const isAlreadyDispatched =
          dispatchedPackOrders.length > 0 &&
          activeNonDispatchedOrders.length === 0;
        const isAlreadyPackedInEmbalados =
          existingPackOrders &&
          existingPackOrders.length > 0 &&
          existingPackOrders.some((po) => po.status === 'embalado');
        const isActiveAnnexMode =
          dispatchedPackOrders.length > 0 &&
          activeNonDispatchedOrders.some((po) => po.is_edit_addition);

        if (
          !isAlreadyDispatched &&
          !isAlreadyPackedInEmbalados &&
          !isActiveAnnexMode
        ) {
          const { error: packSyncErr } = await supabase.rpc(
            'sync_packing_order_changes',
            { p_order_id: note.id }
          );
          if (packSyncErr) {
            console.error(
              'Error sincronizando embalaje tras edición:',
              packSyncErr
            );
          }
        }

        if (isActiveAnnexMode && stagedPackingRevisions.length === 0) {
          try {
            const annexOrders = activeNonDispatchedOrders.filter(
              (po) => po.is_edit_addition
            );
            for (const po of annexOrders) {
              const { data: curAnnexItems } = await supabase
                .from('packing_order_items')
                .select('*')
                .eq('packing_order_id', po.id);
              const curAnnexMap = new Map(
                (curAnnexItems || []).map((pi) => [String(pi.product_id), pi])
              );
              const desiredMap = new Map();
              for (const it of editNoteItems) {
                const k = String(it.product_id);
                if (desiredMap.has(k)) {
                  const prev = desiredMap.get(k);
                  desiredMap.set(k, {
                    ...prev,
                    quantity:
                      Number(prev.quantity || 0) + Number(it.quantity || 0),
                  });
                } else {
                  const prodMeta =
                    editNoteProductsList.find((x) => x.id === it.product_id) ||
                    allProductsList.find((x) => x.id === it.product_id);
                  desiredMap.set(k, {
                    product_id: it.product_id,
                    code: prodMeta?.code || it.code || 'S/C',
                    description:
                      prodMeta?.description || it.description || 'Producto',
                    image_url: prodMeta?.image_url || null,
                    quantity: Number(it.quantity || 0),
                  });
                }
              }
              for (const [pid, desired] of desiredMap.entries()) {
                const existing = curAnnexMap.get(pid);
                const oldTotal = Number(oldQtyMap[pid] || 0);
                const oldAnnexQty = existing
                  ? Number(existing.quantity_required || 0)
                  : 0;
                const deliveredQty = Math.max(0, oldTotal - oldAnnexQty);
                const neededAnnexQty = Math.max(
                  0,
                  Number(desired.quantity || 0) - deliveredQty
                );
                if (neededAnnexQty === 0) {
                  if (existing) {
                    await supabase
                      .from('packing_order_items')
                      .delete()
                      .eq('id', existing.id);
                  }
                } else if (!existing) {
                  await supabase.from('packing_order_items').insert({
                    order_id: note.id,
                    packing_order_id: po.id,
                    product_id: desired.product_id,
                    product_code: desired.code,
                    product_description: desired.description,
                    product_image_url: desired.image_url,
                    quantity_required: neededAnnexQty,
                    change_type: 'inicial',
                    checked_by_a: false,
                    checked_by_b: false,
                  });
                } else if (
                  Number(existing.quantity_required) !== neededAnnexQty
                ) {
                  await supabase
                    .from('packing_order_items')
                    .update({
                      quantity_required: neededAnnexQty,
                      change_type: 'inicial',
                      checked_by_a: false,
                      checked_by_b: false,
                    })
                    .eq('id', existing.id);
                }
              }
              for (const [pid, existing] of curAnnexMap.entries()) {
                if (!desiredMap.has(pid)) {
                  await supabase
                    .from('packing_order_items')
                    .delete()
                    .eq('id', existing.id);
                }
              }
            }
          } catch (annexSyncErr) {
            console.warn(
              'Aviso sincronizando anexo activo en embalaje:',
              annexSyncErr
            );
          }
        }

        // Sincronizar directamente packing_order_items de órdenes activas (no despachadas)
        // para garantizar que si un producto pasó a 0 y luego se restituyó, siempre aparezca en Embalaje
        if (
          !isAlreadyDispatched &&
          existingPackOrders &&
          existingPackOrders.length > 0
        ) {
          try {
            const { data: fullPackOrders } = await supabase
              .from('packing_orders')
              .select('id, status, is_edit_addition')
              .eq('order_id', note.id)
              .in('status', ['por_embalar', 'en_preparacion', 'embalado']);

            const mainPackOrders = (fullPackOrders || []).filter(
              (po) => !po.is_edit_addition
            );
            const targetOrders =
              mainPackOrders.length > 0 ? mainPackOrders : fullPackOrders || [];

            const desiredMap = new Map();
            for (const it of editNoteItems) {
              const k = String(it.product_id);
              if (desiredMap.has(k)) {
                const prev = desiredMap.get(k);
                desiredMap.set(k, {
                  ...prev,
                  quantity:
                    Number(prev.quantity || 0) + Number(it.quantity || 0),
                });
              } else {
                const prodMeta =
                  editNoteProductsList.find((x) => x.id === it.product_id) ||
                  allProductsList.find((x) => x.id === it.product_id);
                desiredMap.set(k, {
                  product_id: it.product_id,
                  code: prodMeta?.code || it.code || 'S/C',
                  description:
                    prodMeta?.description || it.description || 'Producto',
                  image_url: prodMeta?.image_url || null,
                  quantity: Number(it.quantity || 0),
                });
              }
            }

            for (const po of targetOrders) {
              if (po.is_edit_addition) continue;
              const { data: curPackItems } = await supabase
                .from('packing_order_items')
                .select('*')
                .eq('packing_order_id', po.id);
              const curMap = new Map(
                (curPackItems || []).map((pi) => [String(pi.product_id), pi])
              );

              for (const [pid, desired] of desiredMap.entries()) {
                const existing = curMap.get(pid);
                if (!existing) {
                  await supabase.from('packing_order_items').insert({
                    order_id: note.id,
                    packing_order_id: po.id,
                    product_id: desired.product_id,
                    product_code: desired.code,
                    product_description: desired.description,
                    product_image_url: desired.image_url,
                    quantity_required: desired.quantity,
                    change_type: 'inicial',
                    checked_by_a: false,
                    checked_by_b: false,
                  });
                } else if (
                  Number(existing.quantity_required) !==
                  Number(desired.quantity)
                ) {
                  await supabase
                    .from('packing_order_items')
                    .update({
                      quantity_required: desired.quantity,
                      change_type: 'inicial',
                      checked_by_a: false,
                      checked_by_b: false,
                    })
                    .eq('id', existing.id);
                }
              }

              for (const [pid, existing] of curMap.entries()) {
                if (!desiredMap.has(pid)) {
                  await supabase
                    .from('packing_order_items')
                    .delete()
                    .eq('id', existing.id);
                }
              }
            }
          } catch (directSyncErr) {
            console.warn(
              'Aviso sincronizando packing_order_items:',
              directSyncErr
            );
          }
        }

        // Registrar detalle legible de modificaciones en packing_history
        try {
          const changeLines = [];
          const newMap = {};
          for (const it of editNoteItems) {
            newMap[it.product_id] =
              (newMap[it.product_id] || 0) + Number(it.quantity || 0);
          }
          const getProdLabel = (pid) => {
            const p =
              editNoteProductsList.find((x) => x.id === pid) ||
              allProductsList.find((x) => x.id === pid);
            const it = editNoteItems.find((x) => x.product_id === pid);
            const code = p?.code || it?.code || 'S/C';
            const desc = p?.description || it?.description || 'Producto';
            return `[${code}] ${desc}`;
          };

          for (const [pid, newQty] of Object.entries(newMap)) {
            const oldQty = Number(oldQtyMap[pid] || 0);
            if (oldQty === 0) {
              changeLines.push(
                `+ Agregado: ${getProdLabel(pid)} (${newQty} und.)`
              );
            } else if (newQty > oldQty) {
              changeLines.push(
                `↑ Cantidad aumentada: ${getProdLabel(
                  pid
                )} (${oldQty} → ${newQty} und.)`
              );
            } else if (newQty < oldQty) {
              changeLines.push(
                `↓ Cantidad reducida: ${getProdLabel(
                  pid
                )} (${oldQty} → ${newQty} und.)`
              );
            }
          }
          for (const [pid, oldQty] of Object.entries(oldQtyMap || {})) {
            if (
              !Object.prototype.hasOwnProperty.call(newMap, pid) &&
              Number(oldQty) > 0
            ) {
              changeLines.push(
                `✕ Eliminado: ${getProdLabel(pid)} (antes ${oldQty} und.)`
              );
            }
          }

          // Caso especial: Nota que YA está en Historial (entregado / enviado)
          if (
            changeLines.length > 0 &&
            isAlreadyDispatched &&
            existingPackOrders &&
            existingPackOrders.length > 0
          ) {
            const additions = [];
            const removals = [];
            for (const [pid, newQty] of Object.entries(newMap)) {
              const oldQty = Number(oldQtyMap[pid] || 0);
              if (newQty > oldQty) {
                const prodMeta =
                  editNoteProductsList.find((x) => x.id === pid) ||
                  allProductsList.find((x) => x.id === pid);
                const it = editNoteItems.find(
                  (x) => String(x.product_id) === String(pid)
                );
                additions.push({
                  product_id: pid,
                  code: prodMeta?.code || it?.code || 'S/C',
                  description:
                    prodMeta?.description || it?.description || 'Producto',
                  image_url: prodMeta?.image_url || null,
                  oldQty,
                  newQty,
                  diffQty: newQty - oldQty,
                  change_type: oldQty === 0 ? 'agregado' : 'cantidad_aumentada',
                });
              } else if (newQty < oldQty) {
                removals.push({
                  label: getProdLabel(pid),
                  oldQty,
                  newQty,
                  returnedQty: oldQty - newQty,
                  isFullDelete: false,
                });
              }
            }
            for (const [pid, oldQty] of Object.entries(oldQtyMap || {})) {
              if (
                !Object.prototype.hasOwnProperty.call(newMap, pid) &&
                Number(oldQty) > 0
              ) {
                removals.push({
                  label: getProdLabel(pid),
                  oldQty: Number(oldQty),
                  newQty: 0,
                  returnedQty: Number(oldQty),
                  isFullDelete: true,
                });
              }
            }

            // 1. Devoluciones / eliminaciones post-despacho -> SOLO registro en historial (sin revisión)
            for (const rem of removals) {
              await supabase.from('packing_history').insert({
                packing_order_id: existingPackOrders[0].id,
                order_id: note.id,
                event_type: rem.isFullDelete
                  ? 'eliminado'
                  : 'reduccion_cantidad',
                details: rem.isFullDelete
                  ? `↩️ Devolución / Producto eliminado (post-despacho): ${rem.label} — Se devolvieron ${rem.returnedQty} und.`
                  : `↩️ Devolución parcial (post-despacho): ${rem.label} — De ${rem.oldQty} a ${rem.newQty} und. (se devolvieron ${rem.returnedQty} und.).`,
              });
            }

            // 2. Agregados o aumentos post-despacho -> Crear anexo en Estado de Órdenes SOLO con la diferencia
            if (additions.length > 0) {
              const { data: newAnnex, error: annexErr } = await supabase
                .from('packing_orders')
                .insert({
                  order_id: note.id,
                  transaction_number: note.transaction_number,
                  client_id: note.client_id,
                  seller_id: note.seller_id,
                  status: 'por_embalar',
                  is_edit_addition: true,
                })
                .select('id')
                .single();
              if (annexErr) throw annexErr;

              const annexItems = additions.map((ad) => ({
                order_id: note.id,
                packing_order_id: newAnnex.id,
                product_id: ad.product_id,
                product_code: ad.code,
                product_description: ad.description,
                product_image_url: ad.image_url,
                quantity_required: ad.diffQty,
                change_type: 'inicial',
                checked_by_a: false,
                checked_by_b: false,
              }));
              const { error: annexItemsErr } = await supabase
                .from('packing_order_items')
                .insert(annexItems);
              if (annexItemsErr) throw annexItemsErr;

              const addSummary = additions
                .map((ad) =>
                  ad.oldQty === 0
                    ? `+ Agregado producto nuevo [${ad.code}] ${ad.description} (${ad.diffQty} und.)`
                    : `↑ Enviado a Estado de Órdenes para embalar ${ad.diffQty} und. nuevas de [${ad.code}] ${ad.description} (el vendedor ya tiene ${ad.oldQty} und. entregadas → total ${ad.newQty} und.)`
                )
                .join(' | ');

              await supabase.from('packing_history').insert({
                packing_order_id: newAnnex.id,
                order_id: note.id,
                event_type: 'modificado_admin',
                details: `📦 ${addSummary}`,
              });
            } else {
              // Si solo hubo devoluciones/eliminaciones, registrar también evento resumen en historial
              await supabase.from('packing_history').insert({
                packing_order_id: existingPackOrders[0].id,
                order_id: note.id,
                event_type: 'modificado_admin',
                details: `Modificada desde Admin después de despacho (${existingPackOrders[0].status.toUpperCase()}): ${changeLines.join(
                  ' | '
                )}`,
              });
            }
          } else if (
            changeLines.length > 0 &&
            stagedPackingRevisions.length === 0 &&
            existingPackOrders &&
            existingPackOrders.length > 0
          ) {
            // Si hay órdenes en Estado de Órdenes (por_embalar / en_preparacion), reiniciarlas desde el inicio
            const estadoPackIds = existingPackOrders
              .filter(
                (po) =>
                  po.status === 'por_embalar' || po.status === 'en_preparacion'
              )
              .map((po) => po.id);
            if (estadoPackIds.length > 0) {
              await supabase
                .from('packing_orders')
                .update({
                  status: 'por_embalar',
                  packer_a_id: null,
                  packer_a_name: null,
                  packer_b_id: null,
                  packer_b_name: null,
                  packer_a_completed_at: null,
                  started_at: null,
                })
                .in('id', estadoPackIds);
              await supabase
                .from('packing_order_items')
                .update({ checked_by_a: false, checked_by_b: false })
                .in('packing_order_id', estadoPackIds);
            }

            // Si está en Embalados, mantenerla en Embalados pero limpiar checks para exigir verificación A -> B
            const embaladoPackIds = existingPackOrders
              .filter((po) => po.status === 'embalado')
              .map((po) => po.id);
            if (embaladoPackIds.length > 0) {
              await supabase
                .from('packing_orders')
                .update({ packer_a_completed_at: null })
                .in('id', embaladoPackIds);
              await supabase
                .from('packing_order_items')
                .update({ checked_by_a: false, checked_by_b: false })
                .in('packing_order_id', embaladoPackIds);
            }

            await supabase.from('packing_history').insert({
              packing_order_id: existingPackOrders[0].id,
              order_id: note.id,
              event_type: 'modificado_admin',
              details: isAlreadyDispatched
                ? `Modificada desde Admin después de despacho (${existingPackOrders[0].status.toUpperCase()}): ${changeLines.join(
                    ' | '
                  )}`
                : changeLines.join(' | '),
            });
          }
        } catch (histErr) {
          console.warn(
            'Aviso al registrar detalle de modificación en embalaje:',
            histErr
          );
        }
      }

      // Aplicar ajustes de inventario calculados por diferencia (respetando montos fijados desde Revisión de Embalaje)
      const appliedPidSet = new Set();
      for (const upd of stockUpdates) {
        const hasOverride = Object.prototype.hasOwnProperty.call(
          stagedInventoryOverrides,
          upd.product_id
        );
        const finalStock = hasOverride
          ? Math.max(0, Number(stagedInventoryOverrides[upd.product_id]))
          : upd.newStock;
        appliedPidSet.add(upd.product_id);
        await supabase
          .from('products')
          .update({ stock_current: finalStock })
          .eq('id', upd.product_id);
      }
      for (const [pid, overrideStock] of Object.entries(
        stagedInventoryOverrides
      )) {
        if (!appliedPidSet.has(pid)) {
          await supabase
            .from('products')
            .update({ stock_current: Math.max(0, Number(overrideStock)) })
            .eq('id', pid);
        }
      }

      // Si había revisiones de embalaje aplicadas al guardar la nota, marcarlas como 'aplicada', ajustar ítems activos y registrar historial completo
      if (stagedPackingRevisions.length > 0) {
        const { data: authData } = await supabase.auth.getUser();
        for (const rev of stagedPackingRevisions) {
          const alreadyDelivered = parseRevisionDeliveredQty(rev);
          const adjQty = Math.max(0, Number(rev.available_qty || 0));
          let historyPackOrderId = rev.packing_order_id || null;

          if (rev.packing_order_id) {
            if (rev.issue_type === 'sin_existencia') {
              if (adjQty === 0) {
                await supabase
                  .from('packing_order_items')
                  .delete()
                  .eq('packing_order_id', rev.packing_order_id)
                  .eq('product_id', rev.original_product_id);
              } else {
                await supabase
                  .from('packing_order_items')
                  .update({
                    quantity_required: adjQty,
                    change_type: 'inicial',
                    checked_by_a: false,
                    checked_by_b: false,
                  })
                  .eq('packing_order_id', rev.packing_order_id)
                  .eq('product_id', rev.original_product_id);
              }
            } else if (rev.issue_type === 'sustitucion') {
              await supabase
                .from('packing_order_items')
                .delete()
                .eq('packing_order_id', rev.packing_order_id)
                .eq('product_id', rev.original_product_id);

              if (rev.substitute_product_id) {
                const subQty = Math.max(1, Number(rev.substitute_qty || 1));
                const subProd =
                  editNoteProductsList.find(
                    (p) => p.id === rev.substitute_product_id
                  ) ||
                  allProductsList.find(
                    (p) => p.id === rev.substitute_product_id
                  );
                const { data: existingSubItem } = await supabase
                  .from('packing_order_items')
                  .select('*')
                  .eq('packing_order_id', rev.packing_order_id)
                  .eq('product_id', rev.substitute_product_id)
                  .maybeSingle();
                if (existingSubItem) {
                  await supabase
                    .from('packing_order_items')
                    .update({
                      quantity_required:
                        Number(existingSubItem.quantity_required || 0) + subQty,
                      change_type: 'sustitucion',
                      checked_by_a: false,
                      checked_by_b: false,
                    })
                    .eq('id', existingSubItem.id);
                } else {
                  await supabase.from('packing_order_items').insert({
                    order_id: note.id,
                    packing_order_id: rev.packing_order_id,
                    product_id: rev.substitute_product_id,
                    product_code:
                      rev.substitute_product_code || subProd?.code || 'S/C',
                    product_description:
                      rev.substitute_product_description ||
                      subProd?.description ||
                      'Producto',
                    product_image_url: subProd?.image_url || null,
                    quantity_required: subQty,
                    change_type: 'sustitucion',
                    checked_by_a: false,
                    checked_by_b: false,
                  });
                }
              }
            }

            const { data: remainingItems } = await supabase
              .from('packing_order_items')
              .select('id')
              .eq('packing_order_id', rev.packing_order_id);
            if (!remainingItems || remainingItems.length === 0) {
              await supabase
                .from('packing_orders')
                .delete()
                .eq('id', rev.packing_order_id);
              historyPackOrderId = null;
            } else {
              await supabase
                .from('packing_orders')
                .update({
                  status: 'por_embalar',
                  packer_a_id: null,
                  packer_a_name: null,
                  packer_b_id: null,
                  packer_b_name: null,
                  packer_a_completed_at: null,
                  started_at: null,
                })
                .eq('id', rev.packing_order_id);
              await supabase
                .from('packing_order_items')
                .update({ checked_by_a: false, checked_by_b: false })
                .eq('packing_order_id', rev.packing_order_id);
            }
          }

          const cleanObs = stripDeliveredTag(rev.notes);
          const histDetail =
            rev.issue_type === 'sin_existencia'
              ? alreadyDelivered > 0
                ? `⚖️ Ajuste por Revisión Admin: [${
                    rev.original_product_code
                  }] ${rev.original_product_description} — Se pidieron ${
                    rev.original_qty
                  } und. adicionales, pero almacén indicó que solo hay ${adjQty} und. (ajustado de ${
                    rev.original_qty
                  } → ${adjQty} und. a preparar). Sumadas a las ${alreadyDelivered} und. que ya tiene el cliente, la N.E. queda en ${
                    alreadyDelivered + adjQty
                  } und. totales.${cleanObs ? ` | Obs: ${cleanObs}` : ''}`
                : `⚖️ Ajuste por Revisión Admin: [${
                    rev.original_product_code
                  }] ${rev.original_product_description} — Se pidieron ${
                    rev.original_qty
                  } und., ajustado a ${adjQty} und. por falta de existencia en almacén (inventario fijado en 0).${
                    cleanObs ? ` | Obs: ${cleanObs}` : ''
                  }`
              : `⚖️ Sustitución por Revisión Admin: [${
                  rev.original_product_code
                }] ${rev.original_product_description} (${
                  rev.original_qty
                } und.) sustituido por [${rev.substitute_product_code}] ${
                  rev.substitute_product_description
                } (${rev.substitute_qty} und.).${
                  alreadyDelivered > 0
                    ? ` El cliente conserva ${alreadyDelivered} und. ya entregadas del producto original.`
                    : ''
                }${cleanObs ? ` | Obs: ${cleanObs}` : ''}`;

          await supabase.from('packing_history').insert({
            packing_order_id: historyPackOrderId,
            order_id: note.id,
            event_type: 'modificado_admin',
            actor_name: 'Administrador',
            product_code: rev.original_product_code || null,
            product_description: rev.original_product_description || null,
            details: histDetail,
          });

          await supabase
            .from('packing_revision_requests')
            .update({
              status: 'aplicada',
              resolved_by: authData?.user?.id || null,
              resolved_at: new Date().toISOString(),
            })
            .eq('id', rev.id);
        }
        setStagedPackingRevisions([]);
        setStagedInventoryOverrides({});
        await fetchPendingCounts();
      }
      showToastSuccess(
        `Nota N° ${
          note.transaction_number
        } actualizada y estado sincronizado a ${newPaymentStatus.toUpperCase()}.`
      );
      setEditingNoteId(null);
      fetchTabData();
      fetchGlobalCreateNeAndCierreData();
    } catch (err) {
      setErrorMsg(err.message || 'Error al guardar los cambios de la nota.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterAbono = async (e) => {
    e.preventDefault();
    if (!abonoModalNote) return;
    try {
      const montoNum = parseFloat(abonoMonto);
      if (isNaN(montoNum) || montoNum <= 0) {
        throw new Error('Ingrese un monto válido.');
      }
      const { data: userData } = await supabase.auth.getUser();
      const { error: abonoErr } = await supabase.from('order_payments').insert([
        {
          order_id: abonoModalNote.id,
          payment_date: abonoFecha,
          amount_usd: montoNum,
          payment_method: abonoMetodo,
          reference_number: abonoReferencia,
          created_by: userData?.user?.id,
        },
      ]);
      if (abonoErr) throw abonoErr;
      const nuevoAbonado =
        parseFloat(abonoModalNote.total_paid_usd || 0) + montoNum;
      const nuevoSaldo = Math.max(
        0,
        parseFloat(abonoModalNote.final_price_usd) - nuevoAbonado
      );
      const nuevoEstadoPago = nuevoSaldo === 0 ? 'cerrada' : 'abonada';
      const { error: noteErr } = await supabase
        .from('sales_orders')
        .update({
          total_paid_usd: nuevoAbonado,
          balance_due_usd: nuevoSaldo,
          payment_status: nuevoEstadoPago,
          closed_at: nuevoSaldo === 0 ? new Date() : null,
          updated_at: new Date(),
        })
        .eq('id', abonoModalNote.id);
      if (noteErr) throw noteErr;
      showToastSuccess(
        `Abono registrado con éxito. Nuevo Saldo: $${nuevoSaldo.toFixed(2)}`
      );
      setAbonoModalNote(null);
      setAbonoMonto('');
      setAbonoReferencia('');
      fetchTabData();
    } catch (err) {
      setErrorMsg(err.message || 'Error al registrar el abono.');
    }
  };

  const handleValeAction = async (valeId, status) => {
    try {
      setLoading(true);
      const valeActual = vales.find((v) => v.id === valeId);
      const vendedorEmail = valeActual?.seller?.email;
      const vendedorNombre = valeActual?.seller?.full_name;
      // VALES INDEPENDIENTES: Sin N.E. asociada obligatoria
      const nroTransaccion = 'VALE-IND';
      const montoVale = Number(valeActual?.requested_amount_usd || 0).toFixed(
        2
      );
      const { error } = await supabase
        .from('vales')
        .update({ status: status.toLowerCase(), updated_at: new Date() })
        .eq('id', valeId);
      if (error) throw error;
      if (vendedorEmail && vendedorNombre) {
        try {
          const tipoNotif =
            status.toLowerCase() === 'aprobada'
              ? 'vale_approved'
              : 'vale_rejected';
          await supabase.functions.invoke('send-notification', {
            body: {
              type: tipoNotif,
              payload: {
                nroTransaccion: nroTransaccion,
                vendedorEmail: vendedorEmail,
                vendedorNombre: vendedorNombre,
                montoVale: montoVale,
                estadoVale: status.toLowerCase(),
              },
            },
          });
          console.log(
            `✅ Correo de vale ${status} enviado al vendedor:`,
            vendedorEmail
          );
        } catch (notifErr) {
          console.warn(
            'Error enviando correo de vale (no bloqueante):',
            notifErr
          );
        }
      } else {
        console.warn(
          '⚠️ No se pudo enviar correo de vale: faltan datos del vendedor',
          { vendedorEmail, vendedorNombre }
        );
      }
      showToastSuccess(`Vale actualizado a ${status}.`);
      fetchTabData();
    } catch (err) {
      setErrorMsg('Error al actualizar el estado del vale.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVale = async (valeId) => {
    if (!window.confirm('¿Está seguro de eliminar permanentemente este vale?'))
      return;
    try {
      setLoading(true);
      const { error } = await supabase.from('vales').delete().eq('id', valeId);
      if (error) throw error;
      showToastSuccess('Vale eliminado correctamente.');
      fetchTabData();
    } catch (err) {
      setErrorMsg('Error al eliminar el vale.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePenalty = async (penId) => {
    if (
      !window.confirm(
        '¿Está seguro de eliminar permanentemente esta penalización?'
      )
    )
      return;
    try {
      setLoading(true);
      const { error } = await supabase
        .from('penalties')
        .delete()
        .eq('id', penId);
      if (error) throw error;
      showToastSuccess('Penalización eliminada correctamente.');
      fetchTabData();
    } catch (err) {
      setErrorMsg('Error al eliminar penalización.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminAssignPenaltyWithAbono = async () => {
    if (!assignTargetUserId) return alert('Seleccione un usuario.');
    if (!assignLinkedOrderId)
      return alert('Seleccione la nota de entrega de dicho usuario.');
    const selOrd = allOrdersList.find(
      (o) => String(o.id) === String(assignLinkedOrderId)
    );
    const saldoOrd = Number(selOrd?.balance_due_usd || 0);
    const amt = Number(assignAmountUsd);
    if (isNaN(amt) || amt <= 0)
      return alert('Ingrese un monto de penalización válido.');
    const finalAmt = Math.min(amt, saldoOrd);
    if (finalAmt <= 0)
      return alert(
        'La nota de entrega seleccionada no tiene saldo pendiente o es 0.'
      );
    const vendedorProfile = sellersList.find(
      (s) => String(s.id) === String(assignTargetUserId)
    );
    const vendedorEmail = vendedorProfile?.email;
    const vendedorNombre = vendedorProfile?.full_name || 'Vendedor';
    const nroTransaccion = selOrd?.transaction_number || 'N/A';
    const clienteNombre = selOrd?.client?.name || 'Cliente';
    const motivoPenalizacion =
      assignReason || `Cargo por incumplimiento N.E. #${nroTransaccion}`;
    setLoading(true);
    try {
      const penaltyPayload = {
        seller_id: assignTargetUserId,
        order_id: assignLinkedOrderId,
        amount: finalAmt,
        reason: motivoPenalizacion,
        status: 'pendiente',
      };
      const { error: penErr } = await supabase
        .from('penalties')
        .insert([penaltyPayload]);
      if (penErr) throw penErr;
      if (vendedorEmail) {
        try {
          await supabase.functions.invoke('send-notification', {
            body: {
              type: 'new_penalty',
              payload: {
                nroTransaccion: nroTransaccion,
                vendedorEmail: vendedorEmail,
                vendedorNombre: vendedorNombre,
                clienteNombre: clienteNombre,
                montoPenalizacion: finalAmt.toFixed(2),
                motivo: motivoPenalizacion,
              },
            },
          });
          console.log(
            '✅ Correo de penalización enviado al vendedor:',
            vendedorEmail
          );
        } catch (notifErr) {
          console.warn(
            'Error enviando correo de penalización (no bloqueante):',
            notifErr
          );
        }
      } else {
        console.warn(
          '⚠️ No se pudo enviar correo de penalización: faltan datos del vendedor',
          { vendedorEmail }
        );
      }
      let msg = `Penalización de $${finalAmt.toFixed(
        2
      )} registrada con Estado: PENDIENTE y vendedor notificado.`;
      if (finalAmt < amt) {
        msg += `(Ajustada al saldo máximo de $${saldoOrd.toFixed(2)})`;
      }
      showToastSuccess(msg);
      setAssignTargetUserId('');
      setAssignAmountUsd('');
      setAssignReason('');
      setAssignLinkedOrderId('');
      setValesSubTab('penalidades_lista');
      await fetchTabData();
    } catch (err) {
      setErrorMsg('Error al registrar penalización: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // VALES INDEPENDIENTES: Asignación sin order_id obligatorio
  const handleAdminAssignVale = async () => {
    if (!assignTargetUserId) return alert('Seleccione un usuario.');
    const amt = Number(assignAmountUsd);
    if (isNaN(amt) || amt <= 0) return alert('Monto inválido.');
    setLoading(true);
    try {
      const payload = {
        seller_id: assignTargetUserId,
        requested_amount_usd: amt,
        estimated_commission_usd: 0, // No depende de orden
        status: 'aprobada',
        order_id: null, // Independiente
      };
      const { error } = await supabase.from('vales').insert([payload]);
      if (error) throw error;
      showToastSuccess(
        `Adelanto/Vale de $${amt.toFixed(2)} asignado y aprobado.`
      );
      setAssignTargetUserId('');
      setAssignAmountUsd('');
      setAssignReason('');
      setAssignLinkedOrderId('');
      await fetchTabData();
    } catch (err) {
      setErrorMsg('Error al asignar vale: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const editingNote =
    cobranzaNotes.find((n) => n.id === editingNoteId) ||
    pendingNotes.find((n) => n.id === editingNoteId);
  const filteredProducts = editNoteProductsList.filter(
    (p) =>
      (!p.category ||
        p.category.toLowerCase() === editNoteCategory.toLowerCase()) &&
      (p.description
        ?.toLowerCase()
        .includes(editNoteSearchProd.toLowerCase()) ||
        p.code?.toLowerCase().includes(editNoteSearchProd.toLowerCase()))
  );
  const editTotalSinDesc = editNoteItems.reduce(
    (acc, item) => acc + item.unit_price_usd * item.quantity,
    0
  );
  const editPrecioFinal = editNoteItems.reduce(
    (acc, item) => acc + item.total_line_usd,
    0
  );
  const editMontoAhorrado = editTotalSinDesc - editPrecioFinal;

  const pendingNotifsCount = paymentNotifications.filter(
    (n) => n.status === 'pending'
  ).length;
  const totalPendingNotifsAmount = paymentNotifications
    .filter((n) => n.status === 'pending')
    .reduce((acc, n) => acc + Number(n.amount_usd || 0), 0);

  const filteredHistory = paymentHistory.filter((item) => {
    if (!historySearch.trim()) return true;
    const q = historySearch.toLowerCase();
    return (
      item.id.toLowerCase().includes(q) ||
      item.user?.full_name?.toLowerCase().includes(q)
    );
  });

  const filteredPaymentsHistory = paymentsHistoricalList.filter((item) => {
    if (!paymentsHistorySearch.trim()) return true;
    const q = paymentsHistorySearch.toLowerCase();
    return (
      String(item.client_name || '')
        .toLowerCase()
        .includes(q) ||
      String(item.reference_number || '')
        .toLowerCase()
        .includes(q) ||
      String(item.transaction_folio || '')
        .toLowerCase()
        .includes(q) ||
      String(item.payment_method || '')
        .toLowerCase()
        .includes(q)
    );
  });

  const selectedTargetUserOrders = allOrdersList.filter(
    (o) => String(o.seller_id || o.seller?.id) === String(assignTargetUserId)
  );

  // CÁLCULO DE TOTALES GLOBALES PARA RESUMEN
  const totalCycleValesDeduct = liquidaciones.reduce((sum, usr) => {
    const vList = getApprovedValesForUserAndCycle(usr.id);
    return (
      sum +
      vList.reduce((acc, v) => acc + Number(v.requested_amount_usd || 0), 0)
    );
  }, 0);
  const totalCyclePenaltiesDeduct = liquidaciones.reduce((sum, usr) => {
    const pList = getApprovedPenaltiesForUserAndCycle(usr.id);
    return sum + pList.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  }, 0);

  const formatBs = (num) => {
    const val = Number(num || 0);
    return val.toLocaleString('de-DE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tabId);
    window.history.replaceState({}, '', url.toString());
  };

  const tabsData = [
    { id: 'crear_ne', label: 'Crear N.E.', icon: Plus },
    { id: 'aprobaciones', label: 'Pendientes por Aprobar', icon: Clock },
    { id: 'cobranza', label: 'Gestión de Cobranza', icon: DollarSign },
    {
      id: 'vales_penalizaciones',
      label: 'Vales y Penalización',
      icon: CreditCard,
    },
    {
      id: 'quincena',
      label: 'Cierre de Ciclo Quincenal',
      icon: Calendar,
    },
  ];

  const tabContentWrapperStyle = {
    width: '100%',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    minHeight: '600px',
  };

  const todayISO = getLocalTodayDate();

  // --- RENDER HELPERS FOR MOBILE CARDS (PRODUCTS) ---
  const renderProductCards = (
    items,
    isEditable,
    onRemove,
    onMove,
    onQtyChange
  ) => {
    return items.map((item, idx) => (
      <div
        key={item.product_id || idx}
        style={{
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '12px',
          marginBottom: '10px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px',
            borderBottom: '1px solid #f3f4f6',
            paddingBottom: '6px',
          }}
        >
          <span
            style={{
              fontWeight: '900',
              fontSize: '13px',
              backgroundColor: '#f3f4f6',
              padding: '2px 8px',
              borderRadius: '4px',
            }}
          >
            #{idx + 1}
          </span>
          {isEditable && (
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => onMove && onMove(idx, 'up')}
                disabled={idx === 0}
                style={{
                  background: '#f3f4f6',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 6px',
                  cursor: idx === 0 ? 'not-allowed' : 'pointer',
                }}
              >
                <ChevronUp size={14} />
              </button>
              <button
                type="button"
                onClick={() => onMove && onMove(idx, 'down')}
                disabled={idx === items.length - 1}
                style={{
                  background: '#f3f4f6',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 6px',
                  cursor: idx === items.length - 1 ? 'not-allowed' : 'pointer',
                }}
              >
                <ChevronDown size={14} />
              </button>
              <button
                type="button"
                onClick={() => onRemove(item.product_id)}
                style={{
                  background: '#fee2e2',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 6px',
                  color: '#dc2626',
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
        <div
          style={{
            fontWeight: '700',
            fontSize: '14px',
            color: '#111827',
            marginBottom: '8px',
          }}
        >
          {item.description}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
            fontSize: '12px',
          }}
        >
          <div>
            <span style={{ color: '#6b7280' }}>Código: </span>{' '}
            <strong>{item.code}</strong>
          </div>
          <div
            style={{
              textAlign: 'right',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '4px',
            }}
          >
            <span style={{ color: '#6b7280' }}>Cant: </span>
            {isEditable ? (
              <input
                type="number"
                inputMode="numeric"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  onQtyChange && onQtyChange(item.product_id, e.target.value)
                }
                style={{
                  width: '50px',
                  padding: '2px',
                  textAlign: 'center',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                }}
              />
            ) : (
              <strong>{item.quantity}</strong>
            )}
          </div>
          <div>
            <span style={{ color: '#6b7280' }}>P. Unit: </span>{' '}
            <strong>${Number(item.unit_price_usd).toFixed(2)}</strong>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ color: '#b45309' }}>Desc: </span>{' '}
            <strong>
              ${Number(item.discounted_unit_price_usd).toFixed(2)}
            </strong>
          </div>
          <div
            style={{
              gridColumn: '1 / -1',
              borderTop: '1px dashed #e5e7eb',
              paddingTop: '6px',
              marginTop: '4px',
              textAlign: 'right',
              fontWeight: '800',
              fontSize: '14px',
              color: '#059669',
            }}
          >
            Total Línea: ${Number(item.total_line_usd).toFixed(2)}
          </div>
        </div>
      </div>
    ));
  };

  return (
    <div
      style={{
        padding: '24px',
        maxWidth: '1200px',
        margin: '0 auto',
        fontFamily: 'sans-serif',
        boxSizing: 'border-box',
      }}
    >
      {/* --- ESTILOS RESPONSIVOS (E) --- */}
      <style>{`@keyframes adminBellSwing { 0% { transform: rotate(0deg) scale(1); } 15% { transform: rotate(16deg) scale(1.1); } 30% { transform: rotate(-14deg) scale(1.1); } 45% { transform: rotate(12deg) scale(1.05); } 60% { transform: rotate(-10deg) scale(1.05); } 75% { transform: rotate(6deg) scale(1); } 100% { transform: rotate(0deg) scale(1); } } .admin-tabs-desktop { display: flex; gap: 8px; border-bottom: 2px solid #e5e7eb; margin-bottom: 24px; flex-wrap: wrap; } .admin-tabs-mobile { display: none; position: relative; margin-bottom: 24px; } .admin-mobile-trigger { width: 100%; padding: 12px 16px; background: #ffffff; border: 1px solid #d1d5db; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; font-weight: 700; color: #111827; font-size: 14px; } .admin-mobile-dropdown { position: absolute; top: calc(100% + 4px); left: 0; right: 0; background: #ffffff; border: 1px solid #d1d5db; border-radius: 8px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); z-index: 1000; overflow: hidden; } .admin-mobile-item { padding: 12px 16px; display: flex; alignItems: center; gap: 10px; cursor: pointer; border-bottom: 1px solid #e5e7eb; color: #4b5563; font-size: 14px; transition: background 0.15s; } .admin-mobile-item:last-child { border-bottom: none; } .admin-mobile-item:hover { background: #fef2f2; } .admin-mobile-item.active { background: #fef2f2; color: #dc2626; font-weight: 700; } .admin-aging-section { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 14px 16px; margin-bottom: 16px; } .admin-aging-title { font-size: 13px; font-weight: 800; color: #78350f; margin-bottom: 10px; display: flex; alignItems: center; gap: 8px; } .admin-aging-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; background: #ffffff; border: 1px solid #fde68a; border-radius: 6px; margin-bottom: 6px; font-size: 12px; } .admin-aging-item:last-child { margin-bottom: 0; } .admin-days-30 { text-decoration: underline; text-decoration-color: #eab308; text-decoration-thickness: 3px; text-underline-offset: 3px; } .admin-days-45 { text-decoration: underline; text-decoration-color: #f97316; text-decoration-thickness: 3px; text-underline-offset: 3px; } .admin-days-60 { text-decoration: underline; text-decoration-color: #dc2626; text-decoration-thickness: 3px; text-underline-offset: 3px; } .admin-table-desktop { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; } .admin-mobile-cards { display: none; } .admin-mobile-card { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; marginBottom: 10px; boxShadow: 0 1px 2px rgba(0,0,0,0.05); } .admin-mobile-card-header { font-size: 14px; font-weight: 800; color: #111827; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 8px; } .admin-mobile-card-row { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; font-size: 12px; border-bottom: 1px dashed #f3f4f6; } .admin-mobile-card-row:last-child { border-bottom: none; } .admin-mobile-card-label { color: #6b7280; font-weight: 600; font-size: 11px; } .admin-mobile-card-value { color: #111827; font-weight: 600; text-align: right; max-width: 60%; word-break: break-word; } .admin-mobile-card-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; padding-top: 10px; border-top: 1px solid #e5e7eb; } @media (max-width: 768px) { .admin-tabs-desktop { display: none !important; } .admin-tabs-mobile { display: block !important; } .admin-table-desktop { display: none !important; } .admin-mobile-cards { display: block !important; } .admin-mobile-card-actions button { font-size: 10px !important; padding: 5px 8px !important; } .admin-tab-button-desktop { padding: 10px 12px !important; font-size: 12px !important; } .admin-action-btn-mobile { padding: 5px 8px !important; font-size: 10px !important; } } .floating-toast-success { position: fixed !important; top: 24px !important; left: 50% !important; transform: translateX(-50%) !important; z-index: 99999 !important; width: 90% !important; max-width: 500px !important; box-shadow: 0 10px 25px rgba(0,0,0,0.2) !important; } .floating-toast-error { position: fixed !important; top: 24px !important; left: 50% !important; transform: translateX(-50%) !important; z-index: 99999 !important; width: 90% !important; max-width: 500px !important; box-shadow: 0 10px 25px rgba(0,0,0,0.2) !important; }`}</style>
      {/* F. NOTIFICACIONES GLOBALES FLOTANTES */}
      {errorMsg && (
        <div
          className="floating-toast-error"
          style={{
            padding: '16px',
            backgroundColor: '#fee2e2',
            color: '#b91c1c',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontWeight: '600',
            border: '1px solid #fecaca',
          }}
        >
          <AlertCircle size={20} /> {errorMsg}
        </div>
      )}
      {successMsg && (
        <div
          className="floating-toast-success"
          style={{
            padding: '16px',
            backgroundColor: '#d1fae5',
            color: '#065f46',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontWeight: '600',
            border: '1px solid #a7f3d0',
          }}
        >
          <Check size={20} /> {successMsg}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#111827',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <ShieldCheck color="#dc2626" size={28} /> Módulo Administrativo
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px' }}>
            Aprobación de operaciones, gestión de cobranza unificada y cierres
            financieros.
          </p>
        </div>
        <div
          ref={pendingNotifRef}
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            onClick={() => setIsPendingNotifOpen((prev) => !prev)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 14px',
              backgroundColor:
                pendingCounts.vales +
                  pendingCounts.ne +
                  pendingCounts.abonos +
                  pendingCounts.embalaje >
                0
                  ? '#FEF2F2'
                  : '#F9FAFB',
              border: `1px solid ${
                pendingCounts.vales +
                  pendingCounts.ne +
                  pendingCounts.abonos +
                  pendingCounts.embalaje >
                0
                  ? '#FECACA'
                  : '#E5E7EB'
              }`,
              borderRadius: '10px',
              cursor: 'pointer',
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {pendingCounts.vales +
                pendingCounts.ne +
                pendingCounts.abonos +
                pendingCounts.embalaje >
              0 ? (
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '9999px',
                    backgroundColor: '#DC2626',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 6px rgba(220,38,38,0.45)',
                    animation: 'adminBellSwing 1.4s ease-in-out infinite',
                    transformOrigin: 'top center',
                  }}
                >
                  <Bell size={15} />
                </span>
              ) : (
                <Bell size={18} color="#4B5563" />
              )}
              {pendingCounts.vales +
                pendingCounts.ne +
                pendingCounts.abonos +
                pendingCounts.embalaje >
                0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    backgroundColor: '#111827',
                    color: '#FFFFFF',
                    borderRadius: '9999px',
                    fontSize: '10px',
                    fontWeight: '900',
                    minWidth: '16px',
                    height: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px',
                    border: '1px solid #ffffff',
                  }}
                >
                  {pendingCounts.vales +
                    pendingCounts.ne +
                    pendingCounts.abonos +
                    pendingCounts.embalaje}
                </span>
              )}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
                fontWeight: '700',
                color: '#111827',
                flexWrap: 'wrap',
              }}
            >
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  handleTabChange('vales_penalizaciones');
                  setValesSubTab('vales_lista');
                  setIsPendingNotifOpen(false);
                }}
                style={{
                  backgroundColor:
                    pendingCounts.vales > 0 ? '#FEE2E2' : '#E5E7EB',
                  color: pendingCounts.vales > 0 ? '#B91C1C' : '#4B5563',
                  padding: '3px 8px',
                  borderRadius: '6px',
                }}
              >
                Vales pendientes: {pendingCounts.vales}
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  handleTabChange('aprobaciones');
                  setIsPendingNotifOpen(false);
                }}
                style={{
                  backgroundColor: pendingCounts.ne > 0 ? '#FEF3C7' : '#E5E7EB',
                  color: pendingCounts.ne > 0 ? '#B45309' : '#4B5563',
                  padding: '3px 8px',
                  borderRadius: '6px',
                }}
              >
                N.E. Pendientes: {pendingCounts.ne}
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  handleTabChange('cobranza');
                  setCobranzaInternalTab('control_ne');
                  setIsPendingNotifOpen(false);
                }}
                style={{
                  backgroundColor:
                    pendingCounts.abonos > 0 ? '#DBEAFE' : '#E5E7EB',
                  color: pendingCounts.abonos > 0 ? '#1D4ED8' : '#4B5563',
                  padding: '3px 8px',
                  borderRadius: '6px',
                }}
              >
                Abonos Pendientes: {pendingCounts.abonos}
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPackingRevListOpen(true);
                  setIsPendingNotifOpen(false);
                }}
                style={{
                  backgroundColor:
                    pendingCounts.embalaje > 0 ? '#FEE2E2' : '#E5E7EB',
                  color: pendingCounts.embalaje > 0 ? '#DC2626' : '#4B5563',
                  padding: '3px 8px',
                  borderRadius: '6px',
                }}
              >
                Revisión Embalaje: {pendingCounts.embalaje}
              </span>
            </div>
          </button>

          {isPendingNotifOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '260px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                zIndex: 1100,
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  color: '#6B7280',
                  textTransform: 'uppercase',
                  paddingBottom: '6px',
                  borderBottom: '1px solid #F3F4F6',
                }}
              >
                Resumen de Pendientes
              </div>
              <button
                type="button"
                onClick={() => {
                  handleTabChange('vales_penalizaciones');
                  setValesSubTab('vales_lista');
                  setIsPendingNotifOpen(false);
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#111827',
                }}
              >
                <span>Vales pendientes</span>
                <span
                  style={{
                    backgroundColor:
                      pendingCounts.vales > 0 ? '#DC2626' : '#9CA3AF',
                    color: '#FFFFFF',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '11px',
                  }}
                >
                  {pendingCounts.vales}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleTabChange('aprobaciones');
                  setIsPendingNotifOpen(false);
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#111827',
                }}
              >
                <span>N.E. Pendientes</span>
                <span
                  style={{
                    backgroundColor:
                      pendingCounts.ne > 0 ? '#D97706' : '#9CA3AF',
                    color: '#FFFFFF',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '11px',
                  }}
                >
                  {pendingCounts.ne}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleTabChange('cobranza');
                  setCobranzaInternalTab('control_ne');
                  setIsPendingNotifOpen(false);
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#111827',
                }}
              >
                <span>Abonos Pendientes</span>
                <span
                  style={{
                    backgroundColor:
                      pendingCounts.abonos > 0 ? '#2563EB' : '#9CA3AF',
                    color: '#FFFFFF',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '11px',
                  }}
                >
                  {pendingCounts.abonos}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPackingRevListOpen(true);
                  setIsPendingNotifOpen(false);
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#111827',
                }}
              >
                <span>Revisión Embalaje</span>
                <span
                  style={{
                    backgroundColor:
                      pendingCounts.embalaje > 0 ? '#DC2626' : '#9CA3AF',
                    color: '#FFFFFF',
                    borderRadius: '9999px',
                    padding: '2px 8px',
                    fontSize: '11px',
                  }}
                >
                  {pendingCounts.embalaje}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
      {/* --- MENÚ ESCRITORIO (E) --- */}
      <div className="admin-tabs-desktop">
        {tabsData.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className="admin-tab-button-desktop"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 18px',
                border: 'none',
                borderBottom: isActive
                  ? '3px solid #dc2626'
                  : '3px solid transparent',
                backgroundColor: 'transparent',
                color: isActive ? '#dc2626' : '#4b5563',
                fontWeight: isActive ? 'bold' : '500',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
              }}
            >
              <Icon size={18} color={isActive ? '#dc2626' : '#4b5563'} />
              {tab.label}
            </button>
          );
        })}
      </div>
      {/* --- MENÚ MÓVIL DROPDOWN (E) --- */}
      <div className="admin-tabs-mobile" ref={mobileMenuRef}>
        <div
          className="admin-mobile-trigger"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {(() => {
              const current = tabsData.find((t) => t.id === activeTab);
              const Icon = current?.icon || Plus;
              return (
                <>
                  <Icon size={18} color="#dc2626" />
                  {current?.label || 'Seleccionar módulo'}
                </>
              );
            })()}
          </span>
          <ChevronDown
            size={18}
            style={{
              transform: isMobileMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s',
            }}
          />
        </div>
        {isMobileMenuOpen && (
          <div className="admin-mobile-dropdown">
            {tabsData.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <div
                  key={tab.id}
                  className={`admin-mobile-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    handleTabChange(tab.id);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <Icon size={18} color={isActive ? '#dc2626' : '#4b5563'} />
                  <span>{tab.label}</span>
                  {isActive && (
                    <Check
                      size={16}
                      color="#dc2626"
                      style={{ marginLeft: 'auto' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      {/* PESTAÑA 1: CREAR N.E. */}
      {activeTab === 'crear_ne' && (
        <div style={tabContentWrapperStyle}>
          {/* SECCIÓN DESPLEGABLE: CONFIGURACIÓN GLOBAL DE N.E. */}
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              overflow: 'hidden',
              marginBottom: '16px',
            }}
          >
            <button
              onClick={() => setIsConfigOpen(!isConfigOpen)}
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: '#f9fafb',
                border: 'none',
                borderBottom: isConfigOpen ? '1px solid #e5e7eb' : 'none',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                fontWeight: 'bold',
                color: '#111827',
              }}
            >
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Sliders size={18} color="#111827" />
                <span>Configuración Global de Notas de Entrega</span>
              </div>
              {isConfigOpen ? (
                <ChevronUp size={18} />
              ) : (
                <ChevronDown size={18} />
              )}
            </button>
            {isConfigOpen && (
              <div style={{ padding: '16px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '12px',
                    marginBottom: '16px',
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        marginBottom: '4px',
                      }}
                    >
                      % Descuento Exclusivo Divisas
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={globalDiscount53}
                      onChange={(e) =>
                        setGlobalDiscount53(Number(e.target.value))
                      }
                      style={{
                        width: '100%',
                        padding: '6px',
                        fontSize: '12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        marginBottom: '4px',
                      }}
                    >
                      % Descuento S. Consulta
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={globalDiscount23}
                      onChange={(e) =>
                        setGlobalDiscount23(Number(e.target.value))
                      }
                      style={{
                        width: '100%',
                        padding: '6px',
                        fontSize: '12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        marginBottom: '4px',
                      }}
                    >
                      % Descuento
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={globalDiscount10}
                      onChange={(e) =>
                        setGlobalDiscount10(Number(e.target.value))
                      }
                      style={{
                        width: '100%',
                        padding: '6px',
                        fontSize: '12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        marginBottom: '4px',
                      }}
                    >
                      0% Precio Full
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={globalDiscount0}
                      onChange={(e) =>
                        setGlobalDiscount0(Number(e.target.value))
                      }
                      style={{
                        width: '100%',
                        padding: '6px',
                        fontSize: '12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                      }}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        marginBottom: '4px',
                      }}
                    >
                      Términos y Condiciones (Plantilla)
                    </label>
                    <textarea
                      rows="3"
                      value={globalTerms}
                      onChange={(e) => setGlobalTerms(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '6px',
                        fontSize: '12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    onClick={handleSaveGlobalSettings}
                    disabled={configLoading}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#059669',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Save size={14} />{' '}
                    {configLoading ? 'Guardando...' : 'Guardar Configuración'}
                  </button>
                </div>
              </div>
            )}
          </div>
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #cbd5e1',
              padding: '14px 16px',
              borderRadius: '12px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} color="#0f172a" />
              <div>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: '800',
                    color: '#0f172a',
                    display: 'block',
                  }}
                >
                  FOLIO ESTIMADO AUTOMÁTICO: #{estimatedNextFolio}
                </span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>
                  Si no se fija manual, se asigna el nextval de PostgreSQL.
                </span>
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                }}
              >
                <input
                  type="checkbox"
                  checked={manualFolioMode}
                  onChange={(e) => setManualFolioMode(e.target.checked)}
                />
                Forzar Folio Específico en N.E. actual
              </label>
              {manualFolioMode && (
                <input
                  type="number"
                  placeholder="Ej. 1000"
                  value={specificFolioNum}
                  onChange={(e) => setSpecificFolioNum(e.target.value)}
                  style={{
                    width: '90px',
                    padding: '5px 8px',
                    fontSize: '12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                  }}
                />
              )}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  borderLeft: '1px solid #cbd5e1',
                  paddingLeft: '12px',
                }}
              >
                <Sliders size={14} color="#111827" />
                <span style={{ fontSize: '11px', fontWeight: 'bold' }}>
                  Reiniciar Secuencia Masiva:
                </span>
                <input
                  type="number"
                  placeholder="Nuevo arranque"
                  value={sequenceResetTargetNum}
                  onChange={(e) => setSequenceResetTargetNum(e.target.value)}
                  style={{
                    width: '95px',
                    padding: '5px 8px',
                    fontSize: '12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                  }}
                />
                <button
                  type="button"
                  onClick={handleApplySequenceReset}
                  style={{
                    padding: '5px 10px',
                    backgroundColor: '#111827',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  Aplicar RPC
                </button>
              </div>
            </div>
          </div>
          <div
            style={{
              backgroundColor: '#ffffff',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid #E5E7EB',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
            }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '700',
                  marginBottom: '4px',
                }}
              >
                Fecha de Emisión
              </label>
              <input
                type="date"
                value={neFecha}
                max={todayISO}
                onChange={(e) => setNeFecha(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '14px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  backgroundColor: '#FFFFFF',
                  boxSizing: 'border-box',
                }}
              />
              <span style={{ fontSize: '10px', color: '#6b7280' }}>
                Predeterminada: hoy. Permitidas: hasta hoy.
              </span>
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '700',
                  marginBottom: '4px',
                }}
              >
                Asignar N.E. a Usuario
              </label>
              <select
                value={neTargetUserId}
                onChange={(e) => setNeTargetUserId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '14px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  backgroundColor: '#FFFBEB',
                  fontWeight: '700',
                  boxSizing: 'border-box',
                }}
              >
                <option value="">Seleccionar usuario asignado...</option>
                {sellersList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} ({s.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '700',
                  marginBottom: '4px',
                }}
              >
                Cliente
              </label>
              <SearchableDropdown
                options={allClientsList.map((c) => ({
                  value: c.id,
                  label: `${c.name} ${
                    c.profiles?.full_name
                      ? `[Asig. Orig: ${c.profiles.full_name}]`
                      : ''
                  }`,
                }))}
                value={neClientId}
                onChange={setNeClientId}
                placeholder="-- Buscar / Seleccionar cliente --"
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '700',
                  marginBottom: '4px',
                }}
              >
                Categoría
              </label>
              <select
                value={neCategoria}
                onChange={(e) => {
                  setNeCategoria(e.target.value);
                  setNeCart([]);
                }}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '14px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  backgroundColor: '#FFFFFF',
                  boxSizing: 'border-box',
                }}
              >
                <option value="bombillos">Bombillos</option>
                <option value="fluidos">Fluidos</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '700',
                  marginBottom: '4px',
                }}
              >
                % Descuento (Pago Bs)
              </label>
              <select
                value={neTipoPago}
                onChange={(e) => setNeTipoPago(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '14px',
                  border: '1px solid #F59E0B',
                  borderRadius: '6px',
                  backgroundColor: '#FEF3C7',
                  color: '#78350F',
                  fontWeight: '700',
                  boxSizing: 'border-box',
                }}
              >
                <option value="53.38">{globalDiscount53}% Pagará en $</option>
                <option value="23.08">
                  {globalDiscount23}% Pagará en Bs BCV
                </option>
                <option value="10">
                  {globalDiscount10}% Descuento Especial
                </option>
                <option value="0">{globalDiscount0}% Sin Descuento</option>
              </select>
            </div>
          </div>
          {/* SECCIÓN DE SELECCIÓN DE PRODUCTO CON IMAGEN (CREAR N.E.) */}
          <div
            style={{
              backgroundColor: '#ffffff',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid #E5E7EB',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <h3
              style={{
                fontSize: '13px',
                fontWeight: '900',
                textTransform: 'uppercase',
                margin: 0,
              }}
            >
              Agregar Productos
            </h3>
            {/* Selector desplegable arriba */}
            <div style={{ width: '100%' }}>
              <SearchableDropdown
                options={filteredCreateNeProducts.map((p) => {
                  const desc = p.price_usd * (1 - porcentajeDescuentoNe / 100);
                  return {
                    value: p.id,
                    label: `[${p.code}] ${p.description} | Stock: ${
                      p.stock_current
                    } | Base: $${p.price_usd.toFixed(
                      2
                    )} | Desc: $${desc.toFixed(2)}`,
                    image_url: p.image_url,
                  };
                })}
                value={neSelectedProdId}
                onChange={setNeSelectedProdId}
                placeholder="-- Seleccionar producto --"
                imageKey="image_url"
              />
            </div>
            {/* Visualización de la imagen y breve descripción debajo del selector */}
            {neSelectedProdId &&
              (() => {
                const selectedProd = allProductsList.find(
                  (p) => p.id === neSelectedProdId
                );
                if (!selectedProd) return null;
                return (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px',
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    {selectedProd.image_url ? (
                      <img
                        src={selectedProd.image_url}
                        alt="Producto"
                        title="Haz clic para ver imagen en grande"
                        onClick={() =>
                          setImagePreviewModal(selectedProd.image_url)
                        }
                        style={{
                          width: '60px',
                          height: '60px',
                          objectFit: 'cover',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '60px',
                          height: '60px',
                          backgroundColor: '#e2e8f0',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px',
                          color: '#64748b',
                          flexShrink: 0,
                        }}
                      >
                        Sin Foto
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: '0' }}>
                      <div
                        style={{
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#1e293b',
                          marginBottom: '2px',
                        }}
                      >
                        {selectedProd.code} - {selectedProd.description}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        Stock disponible:{' '}
                        <strong style={{ color: '#0f172a' }}>
                          {selectedProd.stock_current} un.
                        </strong>{' '}
                        | Precio Base:{' '}
                        <strong style={{ color: '#059669' }}>
                          ${Number(selectedProd.price_usd).toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })()}
            {/* Controles de cantidad y botón de agregar */}
            <div
              style={{
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-end',
                justifyContent: 'flex-end',
              }}
            >
              <div style={{ width: '120px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '11px',
                    fontWeight: '600',
                    marginBottom: '4px',
                  }}
                >
                  Cantidad
                </label>
                <input
                  ref={neQuantityInputRef}
                  type="number"
                  min="1"
                  value={neQuantity}
                  onChange={(e) => setNeQuantity(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '14px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '6px',
                    boxSizing: 'border-box',
                    height: '42px',
                  }}
                />
              </div>
              <button
                onClick={handleAddToCartCreateNe}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#059669',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  height: '42px',
                }}
              >
                Agregar al Carrito
              </button>
            </div>
          </div>
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '2px solid #111827',
              borderRadius: '12px',
              padding: '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '1px solid #E5E7EB',
                paddingBottom: '12px',
                marginBottom: '12px',
                fontSize: '12px',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div>
                <h2 style={{ fontSize: '15px', fontWeight: '900', margin: 0 }}>
                  FENIX AUTO PART C.A (ADMIN DIRECTO)
                </h2>
                <p style={{ fontWeight: '700', margin: '2px 0' }}>
                  RIF: J-50261925-2
                </p>
                <p style={{ margin: '6px 0 0 0' }}>
                  <strong>Cliente: </strong>{' '}
                  {selectedClientDataNe?.name || '---'}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0 }}>
                  <strong>Fecha Emisión: </strong>{' '}
                  {/* Se muestra el valor directo del input para evitar conversión de zona horaria */}
                  {neFecha
                    ? neFecha.split('-').reverse().join('/')
                    : new Date().toLocaleDateString()}
                </p>
                <p style={{ margin: '2px 0' }}>
                  <strong>Folio Proyectado: </strong> #{estimatedNextFolio}
                </p>
                <p style={{ margin: '2px 0' }}>
                  <strong>Asignado a: </strong>{' '}
                  {sellersList.find((s) => s.id === neTargetUserId)
                    ?.full_name || 'Sin Asignar'}
                </p>
              </div>
            </div>
            <div className="admin-table-desktop-wrapper">
              <div
                style={{ width: '100%', overflowX: 'auto' }}
                className="admin-table-desktop"
              >
                <table
                  style={{
                    width: '100%',
                    minWidth: '700px',
                    borderCollapse: 'collapse',
                    textAlign: 'left',
                    fontSize: '12px',
                    marginBottom: '12px',
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        backgroundColor: '#F3F4F6',
                        borderBottom: '1px solid #D1D5DB',
                        fontWeight: '700',
                      }}
                    >
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'center',
                          width: '40px',
                        }}
                      >
                        #
                      </th>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'center',
                          width: '70px',
                        }}
                      >
                        Mover
                      </th>
                      <th style={{ padding: '8px' }}>Código</th>
                      <th style={{ padding: '8px' }}>Descripción</th>
                      <th style={{ padding: '8px', textAlign: 'center' }}>
                        Cantidad
                      </th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>
                        Valor Unitario
                      </th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>
                        V. U. con desc.
                      </th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>
                        Valor Total
                      </th>
                      <th style={{ padding: '8px', textAlign: 'center' }}>
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {neCart.length === 0 ? (
                      <tr>
                        <td
                          colSpan="9"
                          style={{
                            padding: '16px',
                            textAlign: 'center',
                            color: '#9CA3AF',
                            fontStyle: 'italic',
                          }}
                        >
                          No hay productos añadidos.
                        </td>
                      </tr>
                    ) : (
                      neCart.map((item, idx) => (
                        <tr
                          key={item.product_id}
                          style={{ borderBottom: '1px solid #E5E7EB' }}
                        >
                          <td
                            style={{
                              padding: '8px',
                              textAlign: 'center',
                              fontWeight: 'bold',
                            }}
                          >
                            {idx + 1}
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <div
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                                alignItems: 'center',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => handleMoveCartItem(idx, 'up')}
                                disabled={idx === 0}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  cursor: idx === 0 ? 'not-allowed' : 'pointer',
                                  color: idx === 0 ? '#d1d5db' : '#374151',
                                  padding: 0,
                                }}
                                title="Mover arriba"
                              >
                                <ChevronUp size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveCartItem(idx, 'down')}
                                disabled={idx === neCart.length - 1}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  cursor:
                                    idx === neCart.length - 1
                                      ? 'not-allowed'
                                      : 'pointer',
                                  color:
                                    idx === neCart.length - 1
                                      ? '#d1d5db'
                                      : '#374151',
                                  padding: 0,
                                }}
                                title="Mover abajo"
                              >
                                <ChevronDown size={14} />
                              </button>
                            </div>
                          </td>
                          <td
                            style={{ padding: '8px', fontFamily: 'monospace' }}
                          >
                            {item.code}
                          </td>
                          <td style={{ padding: '8px', fontWeight: '600' }}>
                            {item.description}
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateCartQuantity(
                                  item.product_id,
                                  e.target.value
                                )
                              }
                              style={{
                                width: '60px',
                                padding: '4px',
                                textAlign: 'center',
                                border: '1px solid #d1d5db',
                                borderRadius: '4px',
                                fontWeight: 'bold',
                              }}
                            />
                          </td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>
                            ${Number(item.unit_price_usd).toFixed(2)}
                          </td>
                          <td
                            style={{
                              padding: '8px',
                              textAlign: 'right',
                              color: '#B45309',
                            }}
                          >
                            ${Number(item.discounted_unit_price_usd).toFixed(2)}
                          </td>
                          <td
                            style={{
                              padding: '8px',
                              textAlign: 'right',
                              fontWeight: '700',
                            }}
                          >
                            ${Number(item.total_line_usd).toFixed(2)}
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveFromCartCreateNe(item.product_id)
                              }
                              style={{
                                border: 'none',
                                background: 'none',
                                cursor: 'pointer',
                                color: '#dc2626',
                              }}
                              title="Eliminar"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="admin-mobile-cards">
              {neCart.length === 0 ? (
                <div
                  style={{
                    padding: '16px',
                    textAlign: 'center',
                    color: '#9CA3AF',
                  }}
                >
                  No hay productos añadidos.
                </div>
              ) : (
                renderProductCards(
                  neCart,
                  true,
                  handleRemoveFromCartCreateNe,
                  handleMoveCartItem,
                  handleUpdateCartQuantity
                )
              )}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginBottom: '12px',
                fontSize: '12px',
              }}
            >
              <div
                style={{
                  width: '320px',
                  backgroundColor: '#F9FAFB',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <span>Total Artículos: </span>
                  <strong>{neCart.length}</strong>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <span>Total Unidades: </span>
                  <strong>
                    {neCart.reduce(
                      (acc, i) => acc + Number(i.quantity || 0),
                      0
                    )}
                  </strong>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px',
                  }}
                >
                  <span>Total sin Descuento: </span>
                  <strong>${totalSinDescuentoNe.toFixed(2)}</strong>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px',
                    color: '#B45309',
                  }}
                >
                  <span>
                    {getDiscountPercent(neTipoPago)}% de descuento aplicado:{' '}
                  </span>
                  <strong>
                    -$
                    {(totalSinDescuentoNe - subtotalConDescuentoNe).toFixed(2)}
                  </strong>
                </div>

                {/* NUEVO CAMPO DE INPUT PARA DESCUENTO ESPECIAL ADICIONAL */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px',
                    borderTop: '1px dashed #D1D5DB',
                    paddingTop: '6px',
                  }}
                >
                  <span style={{ fontWeight: 'bold', color: '#B45309' }}>
                    Descuento Especial ($):
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={neSpecialDiscount}
                    onChange={(e) => setNeSpecialDiscount(e.target.value)}
                    style={{
                      width: '90px',
                      padding: '4px 6px',
                      textAlign: 'right',
                      border: '1px solid #F59E0B',
                      borderRadius: '4px',
                      fontWeight: 'bold',
                      backgroundColor: '#FEF3C7',
                      color: '#78350F',
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #D1D5DB',
                    paddingTop: '6px',
                    fontSize: '13px',
                    fontWeight: '900',
                  }}
                >
                  <span>Precio Final: </span>
                  <span style={{ color: '#059669' }}>
                    ${precioFinalNe.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '700',
                  marginBottom: '4px',
                }}
              >
                Observación:
              </label>
              <textarea
                rows="2"
                value={neObservacion}
                onChange={(e) => setNeObservacion(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  fontSize: '12px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  boxSizing: 'border-box',
                }}
              ></textarea>
            </div>
            <div
              style={{
                backgroundColor: '#F3F4F6',
                padding: '10px',
                borderRadius: '6px',
                fontSize: '10px',
                color: '#4B5563',
                lineHeight: '1.4',
                marginBottom: '12px',
                textAlign: 'justify',
              }}
            >
              <strong>Términos y condiciones: </strong> {globalTerms}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={handleCreateDirectNE}
                disabled={loading}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#111827',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Send size={16} />{' '}
                {loading ? 'Creando...' : 'Crear y Asignar N.E. Directa'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* PESTAÑA APROBACIONES */}
      {activeTab === 'aprobaciones' && (
        <div style={tabContentWrapperStyle}>
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              overflowX: 'auto',
            }}
          >
            <table className="admin-table-desktop">
              <thead>
                <tr
                  style={{
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    borderBottom: '1px solid #e5e7eb',
                  }}
                >
                  <th style={{ padding: '12px 16px' }}>Ver N.E</th>
                  <th style={{ padding: '12px 16px' }}>Fecha</th>
                  <th style={{ padding: '12px 16px' }}>N° Transacción</th>
                  <th style={{ padding: '12px 16px' }}>Vendedor</th>
                  <th style={{ padding: '12px 16px' }}>Cliente</th>
                  <th style={{ padding: '12px 16px' }}>Modalidad</th>
                  <th style={{ padding: '12px 16px' }}>Categoría</th>
                  <th style={{ padding: '12px 16px' }}>Total ($)</th>
                  <th style={{ padding: '12px 16px' }}>Estado</th>
                  <th style={{ padding: '12px 16px' }}>GPS</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading && !editingNoteId ? (
                  <tr>
                    <td
                      colSpan="11"
                      style={{ textAlign: 'center', padding: '20px' }}
                    >
                      Cargando solicitudes...
                    </td>
                  </tr>
                ) : pendingNotes.length === 0 ? (
                  <tr>
                    <td
                      colSpan="11"
                      style={{
                        textAlign: 'center',
                        padding: '20px',
                        color: '#6b7280',
                      }}
                    >
                      No hay solicitudes de aprobación pendientes.
                    </td>
                  </tr>
                ) : (
                  pendingNotes.map((note) => {
                    const lat = note.latitude;
                    const lng = note.longitude;
                    const hasCoords =
                      lat !== null &&
                      lng !== null &&
                      lat !== undefined &&
                      lng !== undefined;
                    const mapsUrl = hasCoords
                      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${lat},${lng}`
                        )}`
                      : null;
                    return (
                      <tr
                        key={note.id}
                        style={{
                          borderBottom: '1px solid #e5e7eb',
                          backgroundColor:
                            note.status === 'rechazada' ? '#fee2e2' : undefined,
                        }}
                      >
                        <td style={{ padding: '12px 16px' }}>
                          <button
                            onClick={() => handleOpenEditNEPanel(note, false)}
                            style={{
                              padding: '6px 12px',
                              backgroundColor:
                                editingNoteId === note.id
                                  ? '#111827'
                                  : '#0284c7',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: '600',
                              cursor: 'pointer',
                            }}
                          >
                            Ver N.E
                          </button>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {new Date(note.created_at).toLocaleDateString()}
                        </td>
                        <td
                          style={{ padding: '12px 16px', fontWeight: 'bold' }}
                        >
                          #{note.transaction_number}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {note.seller?.full_name || 'Vendedor'}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {note.client?.name || 'Cliente'}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span
                            style={{
                              fontSize: '12px',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              backgroundColor:
                                String(note.payment_discount) === '53.38'
                                  ? '#fef3c7'
                                  : String(note.payment_discount) === '23.08'
                                  ? '#e0f2fe'
                                  : String(note.payment_discount) === '10'
                                  ? '#fff7ed'
                                  : '#f3f4f6',
                              color:
                                String(note.payment_discount) === '53.38'
                                  ? '#d97706'
                                  : String(note.payment_discount) === '23.08'
                                  ? '#0369a1'
                                  : String(note.payment_discount) === '10'
                                  ? '#c2410c'
                                  : '#374151',
                            }}
                          >
                            {String(note.payment_discount) === '53.38'
                              ? `${globalDiscount53}% ($)`
                              : String(note.payment_discount) === '23.08'
                              ? `${globalDiscount23}% (Bs)`
                              : String(note.payment_discount) === '10'
                              ? `${globalDiscount10}% (Esp)`
                              : `${globalDiscount0}% (0)`}
                          </span>
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textTransform: 'capitalize',
                          }}
                        >
                          {note.category}
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            fontWeight: 'bold',
                            color: '#059669',
                          }}
                        >
                          ${Number(note.final_price_usd).toFixed(2)}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: '700',
                              padding: '3px 10px',
                              borderRadius: '12px',
                              backgroundColor:
                                note.status === 'rechazada'
                                  ? '#fee2e2'
                                  : '#fef3c7',
                              color:
                                note.status === 'rechazada'
                                  ? '#dc2626'
                                  : '#d97706',
                            }}
                          >
                            {note.status === 'rechazada'
                              ? 'Rechazada'
                              : 'Pendiente'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {hasCoords ? (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '5px 8px',
                                  backgroundColor: '#f0fdf4',
                                  color: '#16a34a',
                                  border: '1px solid #bbf7d0',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  textDecoration: 'none',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                <MapPin size={13} /> Ver mapa
                              </a>
                              <button
                                onClick={() => handleClearNoteGPS(note)}
                                title="Eliminar coordenadas GPS"
                                style={{
                                  padding: '5px',
                                  backgroundColor: '#fee2e2',
                                  color: '#dc2626',
                                  border: '1px solid #fecaca',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                }}
                              >
                                <Trash size={13} />
                              </button>
                            </div>
                          ) : (
                            <span
                              style={{ fontSize: '12px', color: '#9ca3af' }}
                            >
                              Sin GPS
                            </span>
                          )}
                        </td>
                        <td
                          style={{ padding: '12px 16px', textAlign: 'center' }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'center',
                              gap: '8px',
                            }}
                          >
                            <button
                              onClick={() => handleApproveNote(note)}
                              title="Aprobar"
                              style={{
                                padding: '6px',
                                backgroundColor: '#d1fae5',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                              }}
                            >
                              <CheckCircle size={16} color="#059669" />
                            </button>
                            {note.status !== 'rechazada' && (
                              <button
                                onClick={() => setRejectModalNote(note)}
                                title="Rechazar"
                                style={{
                                  padding: '6px',
                                  backgroundColor: '#fee2e2',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                <XCircle size={16} color="#dc2626" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteNoteComplete(note)}
                              title="Eliminar Nota"
                              style={{
                                padding: '6px',
                                backgroundColor: '#fef2f2',
                                border: '1px solid #fecaca',
                                borderRadius: '4px',
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={16} color="#b91c1c" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            <div className="admin-mobile-cards">
              {loading && !editingNoteId ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '20px',
                    color: '#6b7280',
                  }}
                >
                  Cargando solicitudes...
                </div>
              ) : pendingNotes.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '20px',
                    color: '#6b7280',
                  }}
                >
                  No hay solicitudes de aprobación pendientes.
                </div>
              ) : (
                pendingNotes.map((note) => {
                  const lat = note.latitude;
                  const lng = note.longitude;
                  const hasCoords =
                    lat !== null &&
                    lng !== null &&
                    lat !== undefined &&
                    lng !== undefined;
                  const mapsUrl = hasCoords
                    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${lat},${lng}`
                      )}`
                    : null;
                  return (
                    <div
                      key={note.id}
                      className="admin-mobile-card"
                      style={
                        note.status === 'rechazada'
                          ? {
                              backgroundColor: '#fee2e2',
                              borderColor: '#fecaca',
                            }
                          : undefined
                      }
                    >
                      <div className="admin-mobile-card-header">
                        N.E. #{note.transaction_number}
                      </div>
                      <div className="admin-mobile-card-row">
                        <span className="admin-mobile-card-label">Fecha</span>
                        <span className="admin-mobile-card-value">
                          {new Date(note.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="admin-mobile-card-row">
                        <span className="admin-mobile-card-label">
                          Vendedor
                        </span>
                        <span className="admin-mobile-card-value">
                          {note.seller?.full_name || 'Vendedor'}
                        </span>
                      </div>
                      <div className="admin-mobile-card-row">
                        <span className="admin-mobile-card-label">Cliente</span>
                        <span className="admin-mobile-card-value">
                          {note.client?.name || 'Cliente'}
                        </span>
                      </div>
                      <div className="admin-mobile-card-row">
                        <span className="admin-mobile-card-label">
                          Modalidad
                        </span>
                        <span className="admin-mobile-card-value">
                          {String(note.payment_discount) === '53.38'
                            ? `${globalDiscount53}% ($)`
                            : String(note.payment_discount) === '23.08'
                            ? `${globalDiscount23}% (Bs)`
                            : String(note.payment_discount) === '10'
                            ? `${globalDiscount10}% (Esp)`
                            : `${globalDiscount0}% (0)`}
                        </span>
                      </div>
                      <div className="admin-mobile-card-row">
                        <span className="admin-mobile-card-label">Total</span>
                        <span
                          className="admin-mobile-card-value"
                          style={{ color: '#059669', fontWeight: '700' }}
                        >
                          ${Number(note.final_price_usd).toFixed(2)}
                        </span>
                      </div>
                      <div className="admin-mobile-card-row">
                        <span className="admin-mobile-card-label">Estado</span>
                        <span className="admin-mobile-card-value">
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: '700',
                              padding: '2px 8px',
                              borderRadius: '10px',
                              backgroundColor:
                                note.status === 'rechazada'
                                  ? '#fee2e2'
                                  : '#fef3c7',
                              color:
                                note.status === 'rechazada'
                                  ? '#dc2626'
                                  : '#d97706',
                            }}
                          >
                            {note.status === 'rechazada'
                              ? 'Rechazada'
                              : 'Pendiente'}
                          </span>
                        </span>
                      </div>
                      <div className="admin-mobile-card-actions">
                        <button
                          onClick={() => handleOpenEditNEPanel(note, false)}
                          className="admin-action-btn-mobile"
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#0284c7',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          Ver N.E
                        </button>
                        {hasCoords && (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#f0fdf4',
                              color: '#16a34a',
                              border: '1px solid #bbf7d0',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: '700',
                              textDecoration: 'none',
                            }}
                          >
                            GPS
                          </a>
                        )}
                        <button
                          onClick={() => handleApproveNote(note)}
                          className="admin-action-btn-mobile"
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#d1fae5',
                            color: '#059669',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          Aprobar
                        </button>
                        {note.status !== 'rechazada' && (
                          <button
                            onClick={() => setRejectModalNote(note)}
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: '600',
                              cursor: 'pointer',
                            }}
                          >
                            Rechazar
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteNoteComplete(note)}
                          className="admin-action-btn-mobile"
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#fef2f2',
                            color: '#b91c1c',
                            border: '1px solid #fecaca',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          {editingNote && !isCobranzaNEModal && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1250,
                padding: '16px',
              }}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '2px solid #111827',
                  borderRadius: '12px',
                  width: '100%',
                  maxWidth: '850px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  padding: '24px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px',
                    borderBottom: '2px solid #111827',
                    paddingBottom: '12px',
                  }}
                >
                  <div>
                    <h2
                      style={{ fontSize: '18px', fontWeight: '900', margin: 0 }}
                    >
                      Panel Editable - Nota de Entrega #
                      {editingNote.transaction_number}
                    </h2>
                  </div>
                  <button
                    onClick={() => setEditingNoteId(null)}
                    style={{
                      background: '#111827',
                      color: '#fff',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Cerrar Panel
                  </button>
                </div>
                {stagedPackingRevisions.length > 0 && (
                  <div
                    style={{
                      backgroundColor: '#ECFDF5',
                      border: '1px solid #059669',
                      color: '#065F46',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      marginBottom: '12px',
                      fontSize: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ fontWeight: '800' }}>
                      ✓ {stagedPackingRevisions.length} ajuste(s) aplicado(s) en
                      esta nota (pendiente de guardar). Esto es lo que sucederá
                      al pulsar <strong>"Guardar Cambios N.E."</strong>:
                    </div>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '18px',
                        lineHeight: '1.45',
                      }}
                    >
                      {stagedPackingRevisions.map((sRev) => {
                        const deliv = parseRevisionDeliveredQty(sRev);
                        const avail = Math.max(
                          0,
                          Number(sRev.available_qty || 0)
                        );
                        return (
                          <li key={`staged-sum-${sRev.id}`}>
                            {sRev.issue_type === 'sin_existencia' ? (
                              deliv > 0 ? (
                                <>
                                  <strong>
                                    [{sRev.original_product_code}]
                                  </strong>{' '}
                                  {sRev.original_product_description}: Cliente
                                  ya tiene <strong>{deliv} und.</strong> +
                                  almacén preparará{' '}
                                  <strong>{avail} und.</strong> → N.E. queda en{' '}
                                  <strong>{deliv + avail} und.</strong> totales
                                  e inventario en <strong>0</strong>.
                                </>
                              ) : (
                                <>
                                  <strong>
                                    [{sRev.original_product_code}]
                                  </strong>{' '}
                                  {sRev.original_product_description}: Ajustado
                                  de {sRev.original_qty} →{' '}
                                  <strong>{avail} und.</strong> en la N.E. e
                                  inventario fijado en <strong>0</strong>.
                                </>
                              )
                            ) : (
                              <>
                                <strong>[{sRev.original_product_code}]</strong>{' '}
                                {sRev.original_product_description} → Sustituido
                                por{' '}
                                <strong>
                                  [{sRev.substitute_product_code}]
                                </strong>{' '}
                                {sRev.substitute_product_description} (
                                <strong>{sRev.substitute_qty} und.</strong>)
                                {deliv > 0
                                  ? ` (conserva ${deliv} und. ya entregadas del original)`
                                  : ''}
                                .
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                {notePackingRevisions.length > 0 && (
                  <div
                    style={{
                      backgroundColor: '#FEF2F2',
                      border: '2px solid #DC2626',
                      borderRadius: '10px',
                      padding: '14px',
                      marginBottom: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          color: '#991B1B',
                          fontWeight: '900',
                          fontSize: '14px',
                        }}
                      >
                        <AlertTriangle size={18} color="#DC2626" />
                        <span>
                          Revisión de Embalaje Pendiente (
                          {notePackingRevisions.length})
                        </span>
                      </div>
                      {notePackingRevisions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleApplyAllPackingRevisions(editingNote)
                          }
                          disabled={loading}
                          style={{
                            padding: '8px 14px',
                            backgroundColor: '#DC2626',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '800',
                            cursor: 'pointer',
                          }}
                        >
                          Aplicar Todos los Cambios (
                          {notePackingRevisions.length})
                        </button>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#7F1D1D',
                        backgroundColor: '#FEE2E2',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        lineHeight: '1.4',
                      }}
                    >
                      Se muestran todos los cambios solicitados por almacén para
                      esta nota. Revisa qué ocurrirá con cada producto antes de
                      aplicar y guardar:
                    </div>
                    {notePackingRevisions.map((rev) => (
                      <div
                        key={rev.id}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #FCA5A5',
                          borderRadius: '8px',
                          padding: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '6px',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '13px',
                              fontWeight: '800',
                              color: '#111827',
                            }}
                          >
                            Producto original: [{rev.original_product_code}]{' '}
                            {rev.original_product_description} (Pedido:{' '}
                            {rev.original_qty} und.)
                          </div>
                          <span style={{ fontSize: '11px', color: '#6B7280' }}>
                            Reportado por:{' '}
                            <strong>
                              {rev.reported_by_name || 'Embalaje'}
                            </strong>{' '}
                            · {new Date(rev.created_at).toLocaleString()}
                          </span>
                        </div>
                        {(() => {
                          const alreadyDelivered =
                            parseRevisionDeliveredQty(rev);
                          const availQty = Math.max(
                            0,
                            Number(rev.available_qty || 0)
                          );
                          const totalAfter = alreadyDelivered + availQty;
                          const cleanNotes = stripDeliveredTag(rev.notes);
                          return (
                            <>
                              {rev.issue_type === 'sin_existencia' ? (
                                <div
                                  style={{
                                    fontSize: '12px',
                                    color: '#991B1B',
                                    backgroundColor: '#FEF2F2',
                                    padding: '8px 10px',
                                    borderRadius: '6px',
                                    lineHeight: '1.45',
                                  }}
                                >
                                  <div>
                                    <strong>Motivo:</strong> No hay existencia
                                    suficiente en almacén
                                    {alreadyDelivered > 0
                                      ? ' (Anexo post-despacho)'
                                      : ''}
                                    .
                                  </div>
                                  {alreadyDelivered > 0 && (
                                    <div>
                                      <strong>
                                        Ya entregado / enviado al cliente:
                                      </strong>{' '}
                                      {alreadyDelivered} und.
                                    </div>
                                  )}
                                  <div>
                                    <strong>
                                      Existencia física reportada:
                                    </strong>{' '}
                                    {availQty} und. (de {rev.original_qty}{' '}
                                    pedidas
                                    {alreadyDelivered > 0 ? ' en anexo' : ''}).
                                  </div>
                                  <div>
                                    <strong>Acción al aplicar:</strong>{' '}
                                    {alreadyDelivered > 0 ? (
                                      <>
                                        Almacén preparará{' '}
                                        <strong>{availQty} und.</strong>{' '}
                                        adicionales. Sumadas a las{' '}
                                        <strong>{alreadyDelivered} und.</strong>{' '}
                                        que ya tiene el cliente, la N.E. quedará
                                        en <strong>{totalAfter} und.</strong>{' '}
                                        totales, y el inventario quedará en{' '}
                                        <strong>0</strong>.
                                      </>
                                    ) : (
                                      <>
                                        Ajusta la N.E. a{' '}
                                        <strong>{availQty} und.</strong>
                                        {availQty === 0
                                          ? ' (elimina la línea)'
                                          : ''}
                                        , pone el inventario de este producto en{' '}
                                        <strong>0</strong>, recalcula totales y
                                        actualiza el historial.
                                      </>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div
                                  style={{
                                    fontSize: '12px',
                                    color: '#92400E',
                                    backgroundColor: '#FFFBEB',
                                    padding: '8px 10px',
                                    borderRadius: '6px',
                                    lineHeight: '1.45',
                                  }}
                                >
                                  <div>
                                    <strong>Motivo:</strong> Sustitución de
                                    producto.
                                  </div>
                                  {alreadyDelivered > 0 && (
                                    <div>
                                      <strong>
                                        Ya entregado del original:
                                      </strong>{' '}
                                      {alreadyDelivered} und. (se conservan en
                                      la N.E.).
                                    </div>
                                  )}
                                  <div>
                                    <strong>Producto sustituto:</strong> [
                                    {rev.substitute_product_code}]{' '}
                                    {rev.substitute_product_description} —{' '}
                                    <strong>{rev.substitute_qty} und.</strong>
                                  </div>
                                  <div>
                                    <strong>
                                      Situación del producto original:
                                    </strong>{' '}
                                    {Number(rev.available_qty) >= 0
                                      ? `No hay existencia suficiente. Al aplicar, el inventario del original se actualizará a ${rev.available_qty} und.`
                                      : `Sí hay existencia (sustitución por otro motivo). Al aplicar, se restaurarán ${rev.original_qty} und. al inventario del original.`}
                                  </div>
                                  <div>
                                    <strong>Acción al aplicar:</strong>{' '}
                                    {alreadyDelivered > 0
                                      ? `Mantiene ${alreadyDelivered} und. ya entregadas del original, agrega ${rev.substitute_qty} und. del sustituto en N.E. y anexo, y actualiza el historial.`
                                      : `Reemplaza el producto en la N.E., descuenta ${rev.substitute_qty} und. del sustituto, recalcula totales y actualiza el historial.`}
                                  </div>
                                </div>
                              )}
                              {cleanNotes && (
                                <div
                                  style={{
                                    fontSize: '11px',
                                    color: '#374151',
                                    backgroundColor: '#F3F4F6',
                                    padding: '6px 8px',
                                    borderRadius: '6px',
                                  }}
                                >
                                  <strong>Observación del embalador:</strong>{' '}
                                  {cleanNotes}
                                </div>
                              )}
                            </>
                          );
                        })()}
                        <div
                          style={{
                            display: 'flex',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleApplyPackingRevision(rev, editingNote)
                            }
                            disabled={loading}
                            style={{
                              padding: '8px 14px',
                              backgroundColor: '#DC2626',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '800',
                              cursor: 'pointer',
                            }}
                          >
                            Aplicar Cambios a N.E. e Inventario (0)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDiscardPackingRevision(rev.id)}
                            disabled={loading}
                            style={{
                              padding: '8px 12px',
                              backgroundColor: '#F3F4F6',
                              color: '#374151',
                              border: '1px solid #D1D5DB',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '700',
                              cursor: 'pointer',
                            }}
                          >
                            Descartar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                  }}
                >
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fit, minmax(240px, 1fr))',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        Cliente
                      </label>
                      <input
                        type="text"
                        disabled
                        value={editNoteClientName}
                        style={{
                          width: '100%',
                          padding: '6px 8px',
                          fontSize: '12px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '6px',
                          backgroundColor: '#F3F4F6',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        Categoría *
                      </label>
                      <select
                        value={editNoteCategory}
                        onChange={(e) => setEditNoteCategory(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '6px',
                          backgroundColor: '#FFFFFF',
                          boxSizing: 'border-box',
                        }}
                      >
                        <option value="bombillos">Bombillos</option>
                        <option value="fluidos">Fluidos</option>
                      </select>
                    </div>
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        % Descuento (Pago Bs) *
                      </label>
                      <select
                        value={editNotePaymentDiscount}
                        onChange={(e) => {
                          setEditNotePaymentDiscount(e.target.value);
                          handleEditNoteRecalculatePrices(e.target.value);
                        }}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          border: '1px solid #F59E0B',
                          borderRadius: '6px',
                          backgroundColor: '#FEF3C7',
                          color: '#78350F',
                          fontWeight: '700',
                          boxSizing: 'border-box',
                        }}
                      >
                        <option value="53.38">
                          {globalDiscount53}% Pagará en $
                        </option>
                        <option value="23.08">
                          {globalDiscount23}% Pagará en Bs BCV
                        </option>
                        <option value="10">
                          {globalDiscount10}% Descuento Especial
                        </option>
                        <option value="0">
                          {globalDiscount0}% Sin Descuento
                        </option>
                      </select>
                    </div>
                  </div>
                  {/* SECCIÓN DE SELECCIÓN DE PRODUCTO CON IMAGEN (EDITAR DESDE APROBACIONES) */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    <h3
                      style={{
                        fontSize: '13px',
                        fontWeight: '900',
                        textTransform: 'uppercase',
                        margin: 0,
                      }}
                    >
                      Agregar Productos
                    </h3>
                    <div style={{ width: '100%' }}>
                      <SearchableDropdown
                        options={filteredProducts.map((p) => {
                          const descPct = getDiscountPercent(
                            editNotePaymentDiscount
                          );
                          const desc =
                            Number(p.price_usd) * (1 - descPct / 100);
                          return {
                            value: p.id,
                            label: `[${p.code}] ${p.description} | Stock: ${
                              p.stock_current
                            } | Base: $${Number(p.price_usd).toFixed(
                              2
                            )} | Desc: $${desc.toFixed(2)}`,
                            image_url: p.image_url,
                          };
                        })}
                        value={editNoteSelectedProdId}
                        onChange={setEditNoteSelectedProdId}
                        placeholder="-- Seleccionar producto --"
                        imageKey="image_url"
                      />
                    </div>
                    {editNoteSelectedProdId &&
                      (() => {
                        const selectedProd = editNoteProductsList.find(
                          (p) => p.id === editNoteSelectedProdId
                        );
                        if (!selectedProd) return null;
                        return (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              padding: '10px',
                              backgroundColor: '#f8fafc',
                              borderRadius: '8px',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            {selectedProd.image_url ? (
                              <img
                                src={selectedProd.image_url}
                                alt="Producto"
                                onClick={() =>
                                  setImagePreviewModal(selectedProd.image_url)
                                }
                                style={{
                                  width: '60px',
                                  height: '60px',
                                  objectFit: 'cover',
                                  borderRadius: '6px',
                                  border: '1px solid #cbd5e1',
                                  cursor: 'pointer',
                                  flexShrink: 0,
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: '60px',
                                  height: '60px',
                                  backgroundColor: '#e2e8f0',
                                  borderRadius: '6px',
                                  flexShrink: 0,
                                }}
                              />
                            )}
                            <div style={{ flex: 1, minWidth: '0' }}>
                              <div
                                style={{
                                  fontSize: '12px',
                                  fontWeight: '700',
                                  color: '#1e293b',
                                  marginBottom: '2px',
                                }}
                              >
                                {selectedProd.code} - {selectedProd.description}
                              </div>
                              <div
                                style={{ fontSize: '11px', color: '#64748b' }}
                              >
                                Stock:{' '}
                                <strong style={{ color: '#0f172a' }}>
                                  {selectedProd.stock_current}
                                </strong>{' '}
                                | Base:{' '}
                                <strong style={{ color: '#059669' }}>
                                  ${Number(selectedProd.price_usd).toFixed(2)}
                                </strong>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    <div
                      style={{
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'flex-end',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <div style={{ width: '120px' }}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '11px',
                            fontWeight: '600',
                            marginBottom: '4px',
                          }}
                        >
                          Cantidad
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={editNoteQuantity}
                          onChange={(e) => setEditNoteQuantity(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            fontSize: '14px',
                            border: '1px solid #D1D5DB',
                            borderRadius: '6px',
                            boxSizing: 'border-box',
                            height: '42px',
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleEditNoteAddProduct}
                        style={{
                          padding: '10px 20px',
                          backgroundColor: '#059669',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          height: '42px',
                        }}
                      >
                        Agregar
                      </button>
                    </div>
                  </div>
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      border: '2px solid #111827',
                      borderRadius: '12px',
                      padding: '16px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid #E5E7EB',
                        paddingBottom: '12px',
                        marginBottom: '12px',
                        fontSize: '12px',
                        flexWrap: 'wrap',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <h2
                          style={{
                            fontSize: '15px',
                            fontWeight: '900',
                            margin: 0,
                          }}
                        >
                          FENIX AUTO PART C.A
                        </h2>
                        <p style={{ fontWeight: '700', margin: '2px 0' }}>
                          RIF: J-50261925-2
                        </p>
                        <p style={{ margin: '6px 0 0 0' }}>
                          <strong>Cliente: </strong> {editNoteClientName}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0 }}>
                          <strong>Fecha/Hora: </strong>{' '}
                          {new Date(editingNote.created_at).toLocaleString()}
                        </p>
                        <p style={{ margin: '2px 0' }}>
                          <strong>N° Transacción: </strong> #
                          {editingNote.transaction_number}
                        </p>
                      </div>
                    </div>
                    <div
                      style={{ width: '100%', overflowX: 'auto' }}
                      className="admin-table-desktop"
                    >
                      <table
                        style={{
                          width: '100%',
                          minWidth: '700px',
                          borderCollapse: 'collapse',
                          textAlign: 'left',
                          fontSize: '12px',
                          marginBottom: '12px',
                        }}
                      >
                        <thead>
                          <tr
                            style={{
                              backgroundColor: '#F3F4F6',
                              borderBottom: '1px solid #D1D5DB',
                              fontWeight: '700',
                            }}
                          >
                            <th
                              style={{
                                padding: '8px',
                                textAlign: 'center',
                                width: '40px',
                              }}
                            >
                              #
                            </th>
                            <th
                              style={{
                                padding: '8px',
                                textAlign: 'center',
                                width: '70px',
                              }}
                            >
                              Mover
                            </th>
                            <th style={{ padding: '8px' }}>Código</th>
                            <th style={{ padding: '8px' }}>Descripción</th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>
                              Cantidad
                            </th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>
                              Valor Unitario
                            </th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>
                              V. U. con desc.
                            </th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>
                              Valor Total
                            </th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>
                              Acciones
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {editNoteItems.length === 0 ? (
                            <tr>
                              <td
                                colSpan="9"
                                style={{
                                  padding: '16px',
                                  textAlign: 'center',
                                  color: '#9CA3AF',
                                  fontStyle: 'italic',
                                }}
                              >
                                No hay productos añadidos a la nota de entrega.
                              </td>
                            </tr>
                          ) : (
                            editNoteItems.map((item, idx) => (
                              <tr
                                key={item.product_id}
                                style={{ borderBottom: '1px solid #E5E7EB' }}
                              >
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'center',
                                    fontWeight: 'bold',
                                  }}
                                >
                                  {idx + 1}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'center',
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '2px',
                                      alignItems: 'center',
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleMoveEditItem(idx, 'up')
                                      }
                                      disabled={idx === 0}
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor:
                                          idx === 0 ? 'not-allowed' : 'pointer',
                                        color:
                                          idx === 0 ? '#d1d5db' : '#374151',
                                        padding: 0,
                                      }}
                                    >
                                      <ChevronUp size={14} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleMoveEditItem(idx, 'down')
                                      }
                                      disabled={
                                        idx === editNoteItems.length - 1
                                      }
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor:
                                          idx === editNoteItems.length - 1
                                            ? 'not-allowed'
                                            : 'pointer',
                                        color:
                                          idx === editNoteItems.length - 1
                                            ? '#d1d5db'
                                            : '#374151',
                                        padding: 0,
                                      }}
                                    >
                                      <ChevronDown size={14} />
                                    </button>
                                  </div>
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    fontFamily: 'monospace',
                                  }}
                                >
                                  {item.code}
                                </td>
                                <td
                                  style={{ padding: '8px', fontWeight: '600' }}
                                >
                                  {item.description}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'center',
                                  }}
                                >
                                  <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) =>
                                      handleUpdateEditItemQuantity(
                                        item.product_id,
                                        e.target.value
                                      )
                                    }
                                    style={{
                                      width: '60px',
                                      padding: '4px',
                                      textAlign: 'center',
                                      border: '1px solid #d1d5db',
                                      borderRadius: '4px',
                                      fontWeight: 'bold',
                                    }}
                                  />
                                </td>
                                <td
                                  style={{ padding: '8px', textAlign: 'right' }}
                                >
                                  ${Number(item.unit_price_usd).toFixed(2)}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'right',
                                    color: '#B45309',
                                  }}
                                >
                                  $
                                  {Number(
                                    item.discounted_unit_price_usd
                                  ).toFixed(2)}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'right',
                                    fontWeight: '700',
                                  }}
                                >
                                  ${Number(item.total_line_usd).toFixed(2)}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'center',
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleEditNoteRemoveItem(item.product_id)
                                    }
                                    style={{
                                      border: 'none',
                                      background: 'none',
                                      cursor: 'pointer',
                                      color: '#dc2626',
                                    }}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="admin-mobile-cards">
                      {editNoteItems.length === 0 ? (
                        <div
                          style={{
                            padding: '16px',
                            textAlign: 'center',
                            color: '#9CA3AF',
                          }}
                        >
                          No hay productos.
                        </div>
                      ) : (
                        renderProductCards(
                          editNoteItems,
                          true,
                          handleEditNoteRemoveItem,
                          handleMoveEditItem,
                          handleUpdateEditItemQuantity
                        )
                      )}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        marginBottom: '12px',
                        fontSize: '12px',
                      }}
                    >
                      <div
                        style={{
                          width: '320px',
                          backgroundColor: '#F9FAFB',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid #E5E7EB',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: '6px',
                          }}
                        >
                          <span>Total sin Descuento: </span>
                          <strong>${editTotalSinDesc.toFixed(2)}</strong>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: '6px',
                            color: '#B45309',
                          }}
                        >
                          <span>
                            {getDiscountPercent(editNotePaymentDiscount)}% de
                            descuento aplicado:{' '}
                          </span>
                          <strong>
                            -${(editTotalSinDesc - editPrecioFinal).toFixed(2)}
                          </strong>
                        </div>

                        {/* NUEVO INPUT DE DESCUENTO ESPECIAL EN EDICIÓN */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '8px',
                            borderTop: '1px dashed #D1D5DB',
                            paddingTop: '6px',
                          }}
                        >
                          <span
                            style={{ fontWeight: 'bold', color: '#B45309' }}
                          >
                            Descuento Especial ($):
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={editNoteSpecialDiscount}
                            onChange={(e) =>
                              setEditNoteSpecialDiscount(e.target.value)
                            }
                            style={{
                              width: '90px',
                              padding: '4px 6px',
                              textAlign: 'right',
                              border: '1px solid #F59E0B',
                              borderRadius: '4px',
                              fontWeight: 'bold',
                              backgroundColor: '#FEF3C7',
                              color: '#78350F',
                            }}
                          />
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            borderTop: '1px solid #D1D5DB',
                            paddingTop: '6px',
                            fontSize: '13px',
                            fontWeight: '900',
                          }}
                        >
                          <span>Precio Final: </span>
                          <span style={{ color: '#059669' }}>
                            $
                            {Math.max(
                              0,
                              editPrecioFinal -
                                (Number(editNoteSpecialDiscount) || 0)
                            ).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        Observación:
                      </label>
                      <textarea
                        rows="2"
                        value={editNoteObservation}
                        onChange={(e) => setEditNoteObservation(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '6px 8px',
                          fontSize: '12px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '6px',
                          boxSizing: 'border-box',
                        }}
                      ></textarea>
                    </div>
                    <div
                      style={{
                        backgroundColor: '#F3F4F6',
                        padding: '10px',
                        borderRadius: '6px',
                        fontSize: '10px',
                        color: '#4B5563',
                        lineHeight: '1.4',
                        marginBottom: '12px',
                        textAlign: 'justify',
                      }}
                    >
                      <strong>Términos y condiciones: </strong> {globalTerms}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                        borderTop: '1px solid #e5e7eb',
                        paddingTop: '16px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleSaveEditedNote(editingNote)}
                        disabled={loading}
                        style={{
                          padding: '10px 16px',
                          backgroundColor: '#111827',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Guardar Cambios N.E.
                      </button>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={() => handleApproveNote(editingNote)}
                          disabled={loading}
                          style={{
                            padding: '10px 20px',
                            backgroundColor: '#059669',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <CheckCircle size={16} /> Aprobar Nota
                        </button>
                        {editingNote.status !== 'rechazada' && (
                          <button
                            type="button"
                            onClick={() => setRejectModalNote(editingNote)}
                            style={{
                              padding: '10px 20px',
                              backgroundColor: '#dc2626',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '8px',
                              fontSize: '12px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <XCircle size={16} /> Rechazar Nota
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {/* PESTAÑA COBRANZA */}
      {activeTab === 'cobranza' && (
        <div style={tabContentWrapperStyle}>
          <div
            style={{
              display: 'flex',
              gap: '8px',
              borderBottom: '1px solid #e5e7eb',
              paddingBottom: '12px',
              flexWrap: 'wrap',
              marginBottom: '16px',
            }}
          >
            {[
              { id: 'control_ne', label: 'Control de N.E.' },
              { id: 'historico_pagos', label: 'Histórico de Pagos' },
            ].map((sub) => (
              <button
                key={sub.id}
                onClick={() => setCobranzaInternalTab(sub.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor:
                    cobranzaInternalTab === sub.id ? '#111827' : '#f3f4f6',
                  color: cobranzaInternalTab === sub.id ? '#fff' : '#4b5563',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {sub.label}
              </button>
            ))}
          </div>
          {cobranzaInternalTab === 'control_ne' && (
            <>
              {agingNotes.length > 0 && (
                <div className="admin-aging-section">
                  <button
                    type="button"
                    onClick={() => setIsAgingOpen(!isAgingOpen)}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div className="admin-aging-title" style={{ margin: 0 }}>
                      <AlertTriangle size={18} color="#d97706" />
                      Notas de Entrega con Antigüedad Crítica (
                      {agingNotes.length})
                    </div>
                    {isAgingOpen ? (
                      <ChevronUp size={18} color="#78350f" />
                    ) : (
                      <ChevronDown size={18} color="#78350f" />
                    )}
                  </button>
                  {isAgingOpen && (
                    <div
                      style={{
                        marginTop: '10px',
                        maxHeight: '220px',
                        overflowY: 'auto',
                        paddingRight: '4px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}
                    >
                      {agingNotes.map((n) => {
                        let color = '#eab308';
                        let label = '30+ días';
                        if (n.days >= 60) {
                          color = '#dc2626';
                          label = '60+ días';
                        } else if (n.days >= 45) {
                          color = '#f97316';
                          label = '45+ días';
                        }
                        return (
                          <div
                            key={n.id}
                            className="admin-aging-item"
                            style={{ marginBottom: 0 }}
                          >
                            <div>
                              <strong>N.E. #{n.transaction_number}</strong> —{' '}
                              {n.client?.name || 'Cliente'}
                            </div>
                            <div
                              style={{
                                color: color,
                                fontWeight: '800',
                                fontSize: '12px',
                              }}
                            >
                              {n.days} días · {label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  backgroundColor: '#f9fafb',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: 'bold',
                      color: '#374151',
                    }}
                  >
                    Total Abonos Pendientes en Notificaciones:
                  </span>
                  <span
                    style={{
                      fontSize: '15px',
                      fontWeight: '900',
                      color: '#059669',
                    }}
                  >
                    ${totalPendingNotifsAmount.toFixed(2)}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    flex: '1 1 280px',
                    maxWidth: '380px',
                  }}
                >
                  <div style={{ position: 'relative', width: '100%' }}>
                    <Search
                      size={16}
                      color="#6b7280"
                      style={{
                        position: 'absolute',
                        left: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                      }}
                    />
                    <input
                      type="text"
                      value={cobranzaSearch}
                      onChange={(e) => setCobranzaSearch(e.target.value)}
                      placeholder="Filtrar N° N.E., cliente, vendedor..."
                      style={{
                        width: '100%',
                        padding: '7px 12px 7px 34px',
                        fontSize: '13px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>
                <button
                  onClick={() => {
                    const notifModal =
                      document.getElementById('notif-modal-popup');
                    if (notifModal) notifModal.style.display = 'flex';
                  }}
                  style={{
                    position: 'relative',
                    padding: '8px 16px',
                    backgroundColor: '#111827',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '700',
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Bell size={15} /> Notif. Abono
                  {pendingNotifsCount > 0 && (
                    <span
                      style={{
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        borderRadius: '50%',
                        padding: '1px 6px',
                        fontSize: '11px',
                        fontWeight: '900',
                      }}
                    >
                      {pendingNotifsCount}
                    </span>
                  )}
                </button>
              </div>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  overflowX: 'auto',
                }}
              >
                <table className="admin-table-desktop">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: '#f3f4f6',
                        color: '#374151',
                        borderBottom: '1px solid #e5e7eb',
                      }}
                    >
                      {[
                        { field: 'transaction_number', label: 'N°' },
                        { field: 'created_at', label: 'Fecha' },
                        { field: 'days_elapsed', label: 'Días' },
                        { field: 'category', label: 'Categoría' },
                        { field: 'client_name', label: 'Cliente' },
                        { field: 'seller_id', label: 'Vendedor' },
                        { field: 'payment_discount', label: '%' },
                        { field: 'final_price_usd', label: 'Total ($)' },
                        { field: 'total_paid_usd', label: 'Abonado ($)' },
                        { field: 'balance_due_usd', label: 'Saldo ($)' },
                        {
                          field: 'payment_status',
                          label: 'Estado',
                        },
                      ].map((col) => (
                        <th
                          key={col.field}
                          onClick={() => handleSortCobranza(col.field)}
                          style={{
                            padding: '10px 14px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            userSelect: 'none',
                            backgroundColor:
                              cobranzaSortField === col.field
                                ? '#E5E7EB'
                                : 'transparent',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            {col.label}
                            <ArrowUpDown size={12} color="#6B7280" />
                          </div>
                        </th>
                      ))}
                      <th style={{ padding: '10px 14px', textAlign: 'center' }}>
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedCobranzaNotes.length === 0 ? (
                      <tr>
                        <td
                          colSpan="12"
                          style={{
                            textAlign: 'center',
                            padding: '24px',
                            color: '#6b7280',
                          }}
                        >
                          No se encontraron notas de cobranza con los filtros
                          aplicados.
                        </td>
                      </tr>
                    ) : (
                      sortedCobranzaNotes.map((note) => {
                        const rowNotif = paymentNotifications.find(
                          (n) =>
                            n.status === 'pending' &&
                            (n.order_id === note.id ||
                              (Array.isArray(n.notes_breakdown) &&
                                n.notes_breakdown.some(
                                  (b) => b.order_id === note.id
                                )))
                        );
                        const daysElapsed = calcDaysElapsed(note.created_at);
                        let daysClass = '';
                        if (daysElapsed >= 60) daysClass = 'admin-days-60';
                        else if (daysElapsed >= 45) daysClass = 'admin-days-45';
                        else if (daysElapsed >= 30) daysClass = 'admin-days-30';
                        return (
                          <tr
                            key={note.id}
                            style={{ borderBottom: '1px solid #e5e7eb' }}
                          >
                            <td
                              style={{
                                padding: '8px 10px',
                                fontWeight: 'bold',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              #{note.transaction_number}
                            </td>
                            <td
                              style={{
                                padding: '8px 10px',
                                fontSize: '12px',
                                color: '#4b5563',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {note.created_at
                                ? new Date(note.created_at).toLocaleDateString()
                                : 'N/A'}
                            </td>
                            <td
                              className={daysClass}
                              style={{
                                padding: '8px 10px',
                                fontWeight: '700',
                                color: daysElapsed > 15 ? '#dc2626' : '#4b5563',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {daysElapsed >= 0 ? `${daysElapsed}d` : '0d'}
                            </td>
                            <td
                              style={{
                                padding: '8px 10px',
                                fontSize: '12px',
                                fontWeight: '600',
                                textTransform: 'capitalize',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {note.category || 'N/A'}
                            </td>
                            <td style={{ padding: '8px 10px' }}>
                              {note.client?.name || 'Cliente'}
                            </td>
                            <td style={{ padding: '8px 10px' }}>
                              {note.seller?.full_name || 'Vendedor'}
                            </td>
                            <td
                              style={{
                                padding: '8px 10px',
                                fontWeight: '700',
                                whiteSpace: 'nowrap',
                                textAlign: 'center',
                              }}
                            >
                              {String(note.payment_discount) === '53.38'
                                ? `${globalDiscount53}%`
                                : String(note.payment_discount) === '23.08'
                                ? `${globalDiscount23}%`
                                : String(note.payment_discount) === '10'
                                ? `${globalDiscount10}%`
                                : `${globalDiscount0}%`}
                            </td>
                            <td
                              style={{
                                padding: '10px 14px',
                                fontWeight: '600',
                              }}
                            >
                              ${Number(note.final_price_usd).toFixed(2)}
                            </td>
                            <td
                              style={{
                                padding: '10px 14px',
                                color: '#059669',
                                cursor: 'pointer',
                                textDecoration: 'underline dotted',
                              }}
                              onClick={() => handleOpenEditAbonoModal(note)}
                              title="Clic para editar monto abonado"
                            >
                              ${Number(note.total_paid_usd || 0).toFixed(2)}
                            </td>
                            <td
                              style={{
                                padding: '10px 14px',
                                color: '#dc2626',
                                fontWeight: 'bold',
                              }}
                            >
                              ${Number(note.balance_due_usd).toFixed(2)}
                            </td>
                            <td style={{ padding: '10px 14px' }}>
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '3px',
                                }}
                              >
                                {(() => {
                                  const paidAmt = Number(
                                    note.total_paid_usd || 0
                                  );
                                  const balAmt = Number(
                                    note.balance_due_usd || 0
                                  );
                                  const effectiveStatus =
                                    note.payment_status === 'cerrada' ||
                                    balAmt <= 0.009
                                      ? 'cerrada'
                                      : paidAmt <= 0.009
                                      ? 'pendiente'
                                      : 'abonada';
                                  const shortLabel =
                                    effectiveStatus === 'cerrada'
                                      ? 'CERR.'
                                      : effectiveStatus === 'pendiente'
                                      ? 'PEND.'
                                      : 'ABON.';
                                  return (
                                    <span
                                      title={effectiveStatus.toUpperCase()}
                                      style={{
                                        padding: '3px 7px',
                                        borderRadius: '4px',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        backgroundColor:
                                          effectiveStatus === 'cerrada'
                                            ? '#d1fae5'
                                            : effectiveStatus === 'pendiente'
                                            ? '#fee2e2'
                                            : '#fef3c7',
                                        color:
                                          effectiveStatus === 'cerrada'
                                            ? '#065f46'
                                            : effectiveStatus === 'pendiente'
                                            ? '#b91c1c'
                                            : '#b45309',
                                        width: 'fit-content',
                                      }}
                                    >
                                      {shortLabel}
                                    </span>
                                  );
                                })()}
                                {rowNotif && (
                                  <span
                                    style={{
                                      fontSize: '10px',
                                      color: '#b91c1c',
                                      fontWeight: '700',
                                      backgroundColor: '#fee2e2',
                                      padding: '1px 6px',
                                      borderRadius: '4px',
                                      width: 'fit-content',
                                    }}
                                  >
                                    Notif: $
                                    {Number(rowNotif.amount_usd).toFixed(2)}{' '}
                                    pend.
                                  </span>
                                )}
                              </div>
                            </td>
                            <td
                              style={{
                                padding: '8px 10px',
                                textAlign: 'center',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  gap: '6px',
                                  justifyContent: 'center',
                                  flexWrap: 'wrap',
                                }}
                              >
                                {rowNotif && (
                                  <button
                                    onClick={() =>
                                      handleOpenViewNotifModal(rowNotif)
                                    }
                                    style={{
                                      width: '88px',
                                      padding: '5px 6px',
                                      backgroundColor: '#DBEAFE',
                                      color: '#1E40AF',
                                      border: '1px solid #BFDBFE',
                                      borderRadius: '4px',
                                      fontSize: '11px',
                                      fontWeight: 'bold',
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    Ver Notif.
                                  </button>
                                )}
                                {note.payment_status !== 'cerrada' &&
                                  Number(note.balance_due_usd || 0) > 0.009 && (
                                    <button
                                      onClick={() =>
                                        handleOpenManualAbonoModal(note)
                                      }
                                      style={{
                                        width: '88px',
                                        padding: '5px 6px',
                                        backgroundColor: '#D1FAE5',
                                        color: '#065F46',
                                        border: '1px solid #A7F3D0',
                                        borderRadius: '4px',
                                        fontSize: '11px',
                                        fontWeight: 'bold',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                      }}
                                    >
                                      + Abono
                                    </button>
                                  )}
                                <button
                                  onClick={() => setModalGpsNote(note)}
                                  style={{
                                    width: '88px',
                                    padding: '5px 6px',
                                    backgroundColor: '#E0E7FF',
                                    color: '#3730A3',
                                    border: '1px solid #C7D2FE',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '3px',
                                  }}
                                >
                                  <MapPin size={12} /> GPS
                                </button>
                                <button
                                  onClick={() =>
                                    handleOpenEditNEPanel(note, true)
                                  }
                                  style={{
                                    width: '88px',
                                    padding: '5px 6px',
                                    backgroundColor: '#EDE9FE',
                                    color: '#5B21B6',
                                    border: '1px solid #DDD6FE',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '3px',
                                  }}
                                >
                                  <Edit size={12} /> Ver N.E
                                </button>
                                <button
                                  onClick={() => handlePrintNE(note)}
                                  disabled={loading}
                                  className="admin-action-btn-mobile"
                                  style={{
                                    width: '88px',
                                    padding: '5px 6px',
                                    backgroundColor: '#F1F5F9',
                                    color: '#334155',
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  🖨️ Imprimir
                                </button>
                                <button
                                  onClick={() => handleDownloadPDF(note)}
                                  disabled={loading}
                                  style={{
                                    width: '88px',
                                    padding: '5px 6px',
                                    backgroundColor: '#FCE7F3',
                                    color: '#9D174D',
                                    border: '1px solid #FBCFE8',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '3px',
                                  }}
                                >
                                  <Download size={12} /> PDF
                                </button>
                                <button
                                  onClick={() =>
                                    setDeleteCobranzaConfirmNote(note)
                                  }
                                  style={{
                                    width: '88px',
                                    padding: '5px 6px',
                                    backgroundColor: '#FEE2E2',
                                    color: '#B91C1C',
                                    border: '1px solid #FECACA',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '3px',
                                  }}
                                >
                                  <Trash2 size={12} /> Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
                <div className="admin-mobile-cards">
                  {sortedCobranzaNotes.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '24px',
                        color: '#6b7280',
                      }}
                    >
                      No se encontraron notas de cobranza.
                    </div>
                  ) : (
                    sortedCobranzaNotes.map((note) => {
                      const rowNotif = paymentNotifications.find(
                        (n) =>
                          n.status === 'pending' &&
                          (n.order_id === note.id ||
                            (Array.isArray(n.notes_breakdown) &&
                              n.notes_breakdown.some(
                                (b) => b.order_id === note.id
                              )))
                      );
                      const daysElapsed = calcDaysElapsed(note.created_at);
                      let daysClass = '';
                      if (daysElapsed >= 60) daysClass = 'admin-days-60';
                      else if (daysElapsed >= 45) daysClass = 'admin-days-45';
                      else if (daysElapsed >= 30) daysClass = 'admin-days-30';
                      return (
                        <div key={note.id} className="admin-mobile-card">
                          <div className="admin-mobile-card-header">
                            N.E. #{note.transaction_number}
                          </div>
                          <div className="admin-mobile-card-row">
                            <span className="admin-mobile-card-label">
                              Días Transcurridos
                            </span>
                            <span
                              className={`admin-mobile-card-value ${daysClass}`}
                              style={{
                                color: daysElapsed > 15 ? '#dc2626' : '#4b5563',
                                fontWeight: '700',
                              }}
                            >
                              {daysElapsed >= 0
                                ? `${daysElapsed} días`
                                : '0 días'}
                            </span>
                          </div>
                          <div className="admin-mobile-card-row">
                            <span className="admin-mobile-card-label">
                              Cliente
                            </span>
                            <span className="admin-mobile-card-value">
                              {note.client?.name || 'Cliente'}
                            </span>
                          </div>
                          <div className="admin-mobile-card-row">
                            <span className="admin-mobile-card-label">
                              Vendedor
                            </span>
                            <span className="admin-mobile-card-value">
                              {note.seller?.full_name || 'Vendedor'}
                            </span>
                          </div>
                          <div className="admin-mobile-card-row">
                            <span className="admin-mobile-card-label">
                              Modalidad
                            </span>
                            <span className="admin-mobile-card-value">
                              {String(note.payment_discount) === '53.38'
                                ? `${globalDiscount53}% ($)`
                                : String(note.payment_discount) === '23.08'
                                ? `${globalDiscount23}% (Bs)`
                                : String(note.payment_discount) === '10'
                                ? `${globalDiscount10}% (Esp)`
                                : `${globalDiscount0}% (0)`}
                            </span>
                          </div>
                          <div className="admin-mobile-card-row">
                            <span className="admin-mobile-card-label">
                              Total
                            </span>
                            <span className="admin-mobile-card-value">
                              ${Number(note.final_price_usd).toFixed(2)}
                            </span>
                          </div>
                          {/* MODIFÍCALO POR ESTE */}
                          <div className="admin-mobile-card-row">
                            <span className="admin-mobile-card-label">
                              Abonado
                            </span>
                            <span
                              className="admin-mobile-card-value"
                              style={{
                                color: '#059669',
                                cursor: 'pointer',
                                textDecoration: 'underline dotted',
                                fontWeight: '700',
                              }}
                              onClick={() => handleOpenEditAbonoModal(note)}
                              title="Clic para editar monto abonado"
                            >
                              ${Number(note.total_paid_usd || 0).toFixed(2)}
                            </span>
                          </div>
                          <div className="admin-mobile-card-row">
                            <span className="admin-mobile-card-label">
                              Saldo
                            </span>
                            <span
                              className="admin-mobile-card-value"
                              style={{ color: '#dc2626', fontWeight: '700' }}
                            >
                              ${Number(note.balance_due_usd).toFixed(2)}
                            </span>
                          </div>
                          <div className="admin-mobile-card-row">
                            <span className="admin-mobile-card-label">
                              Estado
                            </span>
                            <span
                              className="admin-mobile-card-value"
                              style={{
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontSize: '10px',
                                backgroundColor:
                                  note.payment_status === 'cerrada'
                                    ? '#d1fae5'
                                    : '#fef3c7',
                                color:
                                  note.payment_status === 'cerrada'
                                    ? '#065f46'
                                    : '#b45309',
                              }}
                            >
                              {note.payment_status.toUpperCase()}
                            </span>
                          </div>
                          {rowNotif && (
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                Notificación
                              </span>
                              <span
                                className="admin-mobile-card-value"
                                style={{ color: '#b91c1c', fontWeight: '700' }}
                              >
                                ${Number(rowNotif.amount_usd).toFixed(2)} pend.
                              </span>
                            </div>
                          )}
                          <div className="admin-mobile-card-actions">
                            {rowNotif && (
                              <button
                                onClick={() =>
                                  handleOpenViewNotifModal(rowNotif)
                                }
                                className="admin-action-btn-mobile"
                                style={{
                                  padding: '5px 8px',
                                  backgroundColor: '#1e40af',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                }}
                              >
                                Ver Notif.
                              </button>
                            )}
                            {note.payment_status !== 'cerrada' &&
                              Number(note.balance_due_usd || 0) > 0.009 && (
                                <button
                                  onClick={() =>
                                    handleOpenManualAbonoModal(note)
                                  }
                                  className="admin-action-btn-mobile"
                                  style={{
                                    padding: '5px 8px',
                                    backgroundColor: '#059669',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                  }}
                                >
                                  + Abono
                                </button>
                              )}
                            <button
                              onClick={() => setModalGpsNote(note)}
                              className="admin-action-btn-mobile"
                              style={{
                                padding: '5px 8px',
                                backgroundColor: '#1e3a8a',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              }}
                            >
                              GPS
                            </button>
                            <button
                              onClick={() => handleOpenEditNEPanel(note, true)}
                              className="admin-action-btn-mobile"
                              style={{
                                padding: '5px 8px',
                                backgroundColor: '#4f46e5',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              }}
                            >
                              Ver N.E
                            </button>
                            <button
                              onClick={() => handlePrintNE(note)}
                              disabled={loading}
                              className="admin-action-btn-mobile"
                              style={{
                                padding: '5px 8px',
                                backgroundColor: '#475569',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '10px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              }}
                            >
                              🖨️ Imprimir
                            </button>
                            <button
                              onClick={() => handleDownloadPDF(note)}
                              disabled={loading}
                              className="admin-action-btn-mobile"
                              style={{
                                padding: '5px 8px',
                                backgroundColor: '#881337',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              }}
                            >
                              PDF
                            </button>
                            <button
                              onClick={() => setDeleteCobranzaConfirmNote(note)}
                              className="admin-action-btn-mobile"
                              style={{
                                padding: '5px 8px',
                                backgroundColor: '#dc2626',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              }}
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
          {cobranzaInternalTab === 'historico_pagos' && (
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  backgroundColor: '#f9fafb',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '320px',
                    maxWidth: '100%',
                  }}
                >
                  <Search
                    size={16}
                    color="#6b7280"
                    style={{
                      position: 'absolute',
                      left: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                    }}
                  />
                  <input
                    type="text"
                    value={paymentsHistorySearch}
                    onChange={(e) => setPaymentsHistorySearch(e.target.value)}
                    placeholder="Buscar cliente, referencia, folio..."
                    style={{
                      width: '100%',
                      padding: '7px 12px 7px 34px',
                      fontSize: '13px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <button
                  onClick={() =>
                    setBulkDeleteModal({ ...bulkDeleteModal, open: true })
                  }
                  disabled={loading || filteredPaymentsHistory.length === 0}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#dc2626',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    opacity: filteredPaymentsHistory.length === 0 ? 0.5 : 1,
                  }}
                >
                  <Trash2 size={14} /> Borrar Historial
                </button>
              </div>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  overflowX: 'auto',
                }}
              >
                <table className="admin-table-desktop">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: '#f3f4f6',
                        color: '#374151',
                        borderBottom: '1px solid #e5e7eb',
                      }}
                    >
                      <th style={{ padding: '10px 14px' }}>Cliente</th>
                      <th style={{ padding: '10px 14px' }}>Fecha Pago</th>
                      <th style={{ padding: '10px 14px' }}>Monto ($)</th>
                      <th style={{ padding: '10px 14px' }}>Método</th>
                      <th style={{ padding: '10px 14px' }}>N° Referencia</th>
                      <th style={{ padding: '10px 14px' }}>
                        Transacción (Folio)
                      </th>
                      <th style={{ padding: '10px 14px', textAlign: 'center' }}>
                        Adjunto
                      </th>
                      <th style={{ padding: '10px 14px', textAlign: 'center' }}>
                        Acción
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td
                          colSpan="8"
                          style={{ textAlign: 'center', padding: '20px' }}
                        >
                          Cargando histórico...
                        </td>
                      </tr>
                    ) : filteredPaymentsHistory.length === 0 ? (
                      <tr>
                        <td
                          colSpan="8"
                          style={{
                            textAlign: 'center',
                            padding: '24px',
                            color: '#6b7280',
                          }}
                        >
                          No hay registros en el histórico de pagos
                          independientes.
                        </td>
                      </tr>
                    ) : (
                      filteredPaymentsHistory.map((item) => (
                        <tr
                          key={item.id}
                          style={{ borderBottom: '1px solid #e5e7eb' }}
                        >
                          <td
                            style={{ padding: '10px 14px', fontWeight: '600' }}
                          >
                            {item.client_name}
                          </td>
                          <td style={{ padding: '10px 14px' }}>
                            {new Date(item.payment_date).toLocaleDateString()}
                          </td>
                          <td
                            style={{
                              padding: '10px 14px',
                              fontWeight: 'bold',
                              color: '#059669',
                            }}
                          >
                            <div>${Number(item.amount_usd).toFixed(2)}</div>
                            {getHistoryRefundAmount(item) > 0 && (
                              <div
                                style={{
                                  fontSize: '10px',
                                  color: '#B45309',
                                  backgroundColor: '#FEF3C7',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  marginTop: '3px',
                                  width: 'fit-content',
                                }}
                              >
                                ↩️ Devuelto: $
                                {getHistoryRefundAmount(item).toFixed(2)}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '10px 14px' }}>
                            {item.payment_method}
                          </td>
                          <td
                            style={{
                              padding: '10px 14px',
                              fontFamily: 'monospace',
                            }}
                          >
                            {item.reference_number}
                          </td>
                          <td
                            style={{ padding: '10px 14px', fontWeight: '600' }}
                          >
                            #{item.transaction_folio}
                          </td>
                          <td
                            style={{
                              padding: '10px 14px',
                              textAlign: 'center',
                            }}
                          >
                            {item.receipt_image_url ? (
                              <button
                                onClick={() =>
                                  setImagePreviewModal(item.receipt_image_url)
                                }
                                style={{
                                  padding: '4px',
                                  backgroundColor: '#eff6ff',
                                  border: '1px solid #bfdbfe',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                                title="Ver comprobante"
                              >
                                <ImageIcon size={16} color="#1d4ed8" />
                              </button>
                            ) : (
                              <span
                                style={{ color: '#9ca3af', fontSize: '11px' }}
                              >
                                Sin adjunto
                              </span>
                            )}
                          </td>
                          <td
                            style={{
                              padding: '10px 14px',
                              textAlign: 'center',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                gap: '6px',
                                justifyContent: 'center',
                              }}
                            >
                              <button
                                onClick={() => setHistoryDetailModal(item)}
                                style={{
                                  padding: '5px 8px',
                                  backgroundColor: '#eff6ff',
                                  color: '#1d4ed8',
                                  border: '1px solid #bfdbfe',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                }}
                              >
                                Detalle
                              </button>
                              <button
                                onClick={() =>
                                  handleRequestDeleteSingleHistory(item)
                                }
                                style={{
                                  padding: '5px 8px',
                                  backgroundColor: '#fee2e2',
                                  color: '#dc2626',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                }}
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                <div className="admin-mobile-cards">
                  {loading ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '20px',
                        color: '#6b7280',
                      }}
                    >
                      Cargando histórico...
                    </div>
                  ) : filteredPaymentsHistory.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '24px',
                        color: '#6b7280',
                      }}
                    >
                      No hay registros en el histórico.
                    </div>
                  ) : (
                    filteredPaymentsHistory.map((item) => (
                      <div key={item.id} className="admin-mobile-card">
                        <div className="admin-mobile-card-header">
                          {item.client_name}
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">Fecha</span>
                          <span className="admin-mobile-card-value">
                            {new Date(item.payment_date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">Monto</span>
                          <span
                            className="admin-mobile-card-value"
                            style={{ color: '#059669', fontWeight: '700' }}
                          >
                            ${Number(item.amount_usd).toFixed(2)}
                            {getHistoryRefundAmount(item) > 0 && (
                              <div
                                style={{
                                  fontSize: '10px',
                                  color: '#B45309',
                                }}
                              >
                                ↩️ Devuelto: $
                                {getHistoryRefundAmount(item).toFixed(2)}
                              </div>
                            )}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Método
                          </span>
                          <span className="admin-mobile-card-value">
                            {item.payment_method}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Referencia
                          </span>
                          <span
                            className="admin-mobile-card-value"
                            style={{ fontFamily: 'monospace' }}
                          >
                            {item.reference_number}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">Folio</span>
                          <span className="admin-mobile-card-value">
                            #{item.transaction_folio}
                          </span>
                        </div>
                        <div className="admin-mobile-card-actions">
                          {item.receipt_image_url ? (
                            <button
                              onClick={() =>
                                setImagePreviewModal(item.receipt_image_url)
                              }
                              className="admin-action-btn-mobile"
                              style={{
                                padding: '5px 8px',
                                backgroundColor: '#eff6ff',
                                color: '#1d4ed8',
                                border: '1px solid #bfdbfe',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              }}
                            >
                              Ver Adjunto
                            </button>
                          ) : (
                            <span
                              style={{
                                color: '#9ca3af',
                                fontSize: '11px',
                                padding: '5px 8px',
                              }}
                            >
                              Sin adjunto
                            </span>
                          )}
                          <button
                            onClick={() => setHistoryDetailModal(item)}
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '5px 8px',
                              backgroundColor: '#eff6ff',
                              color: '#1d4ed8',
                              border: '1px solid #bfdbfe',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            Ver Detalle
                          </button>
                          <button
                            onClick={() =>
                              handleRequestDeleteSingleHistory(item)
                            }
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '5px 8px',
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
          {editingNote && isCobranzaNEModal && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1250,
                padding: '16px',
              }}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '2px solid #111827',
                  borderRadius: '12px',
                  width: '100%',
                  maxWidth: '850px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  padding: '24px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px',
                    borderBottom: '2px solid #111827',
                    paddingBottom: '12px',
                  }}
                >
                  <div>
                    <h2
                      style={{ fontSize: '18px', fontWeight: '900', margin: 0 }}
                    >
                      Panel Editable (Cobranza) - Nota de Entrega #
                      {editingNote.transaction_number}
                    </h2>
                  </div>
                  <button
                    onClick={() => setEditingNoteId(null)}
                    style={{
                      background: '#111827',
                      color: '#fff',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Cerrar Panel
                  </button>
                </div>
                {stagedPackingRevisions.length > 0 && (
                  <div
                    style={{
                      backgroundColor: '#ECFDF5',
                      border: '1px solid #059669',
                      color: '#065F46',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      marginBottom: '12px',
                      fontSize: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ fontWeight: '800' }}>
                      ✓ {stagedPackingRevisions.length} ajuste(s) aplicado(s) en
                      esta nota (pendiente de guardar). Esto es lo que sucederá
                      al pulsar <strong>"Guardar Cambios N.E."</strong>:
                    </div>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '18px',
                        lineHeight: '1.45',
                      }}
                    >
                      {stagedPackingRevisions.map((sRev) => {
                        const deliv = parseRevisionDeliveredQty(sRev);
                        const avail = Math.max(
                          0,
                          Number(sRev.available_qty || 0)
                        );
                        return (
                          <li key={`staged-sum-${sRev.id}`}>
                            {sRev.issue_type === 'sin_existencia' ? (
                              deliv > 0 ? (
                                <>
                                  <strong>
                                    [{sRev.original_product_code}]
                                  </strong>{' '}
                                  {sRev.original_product_description}: Cliente
                                  ya tiene <strong>{deliv} und.</strong> +
                                  almacén preparará{' '}
                                  <strong>{avail} und.</strong> → N.E. queda en{' '}
                                  <strong>{deliv + avail} und.</strong> totales
                                  e inventario en <strong>0</strong>.
                                </>
                              ) : (
                                <>
                                  <strong>
                                    [{sRev.original_product_code}]
                                  </strong>{' '}
                                  {sRev.original_product_description}: Ajustado
                                  de {sRev.original_qty} →{' '}
                                  <strong>{avail} und.</strong> en la N.E. e
                                  inventario fijado en <strong>0</strong>.
                                </>
                              )
                            ) : (
                              <>
                                <strong>[{sRev.original_product_code}]</strong>{' '}
                                {sRev.original_product_description} → Sustituido
                                por{' '}
                                <strong>
                                  [{sRev.substitute_product_code}]
                                </strong>{' '}
                                {sRev.substitute_product_description} (
                                <strong>{sRev.substitute_qty} und.</strong>)
                                {deliv > 0
                                  ? ` (conserva ${deliv} und. ya entregadas del original)`
                                  : ''}
                                .
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                {notePackingRevisions.length > 0 && (
                  <div
                    style={{
                      backgroundColor: '#FEF2F2',
                      border: '2px solid #DC2626',
                      borderRadius: '10px',
                      padding: '14px',
                      marginBottom: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          color: '#991B1B',
                          fontWeight: '900',
                          fontSize: '14px',
                        }}
                      >
                        <AlertTriangle size={18} color="#DC2626" />
                        <span>
                          Revisión de Embalaje Pendiente (
                          {notePackingRevisions.length})
                        </span>
                      </div>
                      {notePackingRevisions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleApplyAllPackingRevisions(editingNote)
                          }
                          disabled={loading}
                          style={{
                            padding: '8px 14px',
                            backgroundColor: '#DC2626',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '800',
                            cursor: 'pointer',
                          }}
                        >
                          Aplicar Todos los Cambios (
                          {notePackingRevisions.length})
                        </button>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#7F1D1D',
                        backgroundColor: '#FEE2E2',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        lineHeight: '1.4',
                      }}
                    >
                      Se muestran todos los cambios solicitados por almacén para
                      esta nota. Revisa qué ocurrirá con cada producto antes de
                      aplicar y guardar:
                    </div>
                    {notePackingRevisions.map((rev) => (
                      <div
                        key={rev.id}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #FCA5A5',
                          borderRadius: '8px',
                          padding: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '6px',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '13px',
                              fontWeight: '800',
                              color: '#111827',
                            }}
                          >
                            Producto original: [{rev.original_product_code}]{' '}
                            {rev.original_product_description} (Pedido:{' '}
                            {rev.original_qty} und.)
                          </div>
                          <span style={{ fontSize: '11px', color: '#6B7280' }}>
                            Reportado por:{' '}
                            <strong>
                              {rev.reported_by_name || 'Embalaje'}
                            </strong>{' '}
                            · {new Date(rev.created_at).toLocaleString()}
                          </span>
                        </div>
                        {(() => {
                          const alreadyDelivered =
                            parseRevisionDeliveredQty(rev);
                          const availQty = Math.max(
                            0,
                            Number(rev.available_qty || 0)
                          );
                          const totalAfter = alreadyDelivered + availQty;
                          const cleanNotes = stripDeliveredTag(rev.notes);
                          return (
                            <>
                              {rev.issue_type === 'sin_existencia' ? (
                                <div
                                  style={{
                                    fontSize: '12px',
                                    color: '#991B1B',
                                    backgroundColor: '#FEF2F2',
                                    padding: '8px 10px',
                                    borderRadius: '6px',
                                    lineHeight: '1.45',
                                  }}
                                >
                                  <div>
                                    <strong>Motivo:</strong> No hay existencia
                                    suficiente en almacén
                                    {alreadyDelivered > 0
                                      ? ' (Anexo post-despacho)'
                                      : ''}
                                    .
                                  </div>
                                  {alreadyDelivered > 0 && (
                                    <div>
                                      <strong>
                                        Ya entregado / enviado al cliente:
                                      </strong>{' '}
                                      {alreadyDelivered} und.
                                    </div>
                                  )}
                                  <div>
                                    <strong>
                                      Existencia física reportada:
                                    </strong>{' '}
                                    {availQty} und. (de {rev.original_qty}{' '}
                                    pedidas
                                    {alreadyDelivered > 0 ? ' en anexo' : ''}).
                                  </div>
                                  <div>
                                    <strong>Acción al aplicar:</strong>{' '}
                                    {alreadyDelivered > 0 ? (
                                      <>
                                        Almacén preparará{' '}
                                        <strong>{availQty} und.</strong>{' '}
                                        adicionales. Sumadas a las{' '}
                                        <strong>{alreadyDelivered} und.</strong>{' '}
                                        que ya tiene el cliente, la N.E. quedará
                                        en <strong>{totalAfter} und.</strong>{' '}
                                        totales, y el inventario quedará en{' '}
                                        <strong>0</strong>.
                                      </>
                                    ) : (
                                      <>
                                        Ajusta la N.E. a{' '}
                                        <strong>{availQty} und.</strong>
                                        {availQty === 0
                                          ? ' (elimina la línea)'
                                          : ''}
                                        , pone el inventario de este producto en{' '}
                                        <strong>0</strong>, recalcula totales y
                                        actualiza el historial.
                                      </>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div
                                  style={{
                                    fontSize: '12px',
                                    color: '#92400E',
                                    backgroundColor: '#FFFBEB',
                                    padding: '8px 10px',
                                    borderRadius: '6px',
                                    lineHeight: '1.45',
                                  }}
                                >
                                  <div>
                                    <strong>Motivo:</strong> Sustitución de
                                    producto.
                                  </div>
                                  {alreadyDelivered > 0 && (
                                    <div>
                                      <strong>
                                        Ya entregado del original:
                                      </strong>{' '}
                                      {alreadyDelivered} und. (se conservan en
                                      la N.E.).
                                    </div>
                                  )}
                                  <div>
                                    <strong>Producto sustituto:</strong> [
                                    {rev.substitute_product_code}]{' '}
                                    {rev.substitute_product_description} —{' '}
                                    <strong>{rev.substitute_qty} und.</strong>
                                  </div>
                                  <div>
                                    <strong>
                                      Situación del producto original:
                                    </strong>{' '}
                                    {Number(rev.available_qty) >= 0
                                      ? `No hay existencia suficiente. Al aplicar, el inventario del original se actualizará a ${rev.available_qty} und.`
                                      : `Sí hay existencia (sustitución por otro motivo). Al aplicar, se restaurarán ${rev.original_qty} und. al inventario del original.`}
                                  </div>
                                  <div>
                                    <strong>Acción al aplicar:</strong>{' '}
                                    {alreadyDelivered > 0
                                      ? `Mantiene ${alreadyDelivered} und. ya entregadas del original, agrega ${rev.substitute_qty} und. del sustituto en N.E. y anexo, y actualiza el historial.`
                                      : `Reemplaza el producto en la N.E., descuenta ${rev.substitute_qty} und. del sustituto, recalcula totales y actualiza el historial.`}
                                  </div>
                                </div>
                              )}
                              {cleanNotes && (
                                <div
                                  style={{
                                    fontSize: '11px',
                                    color: '#374151',
                                    backgroundColor: '#F3F4F6',
                                    padding: '6px 8px',
                                    borderRadius: '6px',
                                  }}
                                >
                                  <strong>Observación del embalador:</strong>{' '}
                                  {cleanNotes}
                                </div>
                              )}
                            </>
                          );
                        })()}
                        <div
                          style={{
                            display: 'flex',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleApplyPackingRevision(rev, editingNote)
                            }
                            disabled={loading}
                            style={{
                              padding: '8px 14px',
                              backgroundColor: '#DC2626',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '800',
                              cursor: 'pointer',
                            }}
                          >
                            Aplicar Cambios a N.E. e Inventario (0)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDiscardPackingRevision(rev.id)}
                            disabled={loading}
                            style={{
                              padding: '8px 12px',
                              backgroundColor: '#F3F4F6',
                              color: '#374151',
                              border: '1px solid #D1D5DB',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '700',
                              cursor: 'pointer',
                            }}
                          >
                            Descartar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                  }}
                >
                  {/* ➕ SECCIÓN DE INPUTS SUPERIORES ACTUALIZADA */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fit, minmax(240px, 1fr))',
                      gap: '12px',
                    }}
                  >
                    {/* FECHA DE EMISIÓN */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        Fecha de Emisión
                      </label>
                      <input
                        type="date"
                        value={editNoteFecha}
                        max={getLocalTodayDate()}
                        onChange={(e) => setEditNoteFecha(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '6px',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    {/* ASIGNAR N.E. A USUARIO (REASIGNACIÓN) */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        Asignar N.E. a Usuario
                      </label>
                      <select
                        value={editNoteTargetUserId}
                        onChange={(e) =>
                          setEditNoteTargetUserId(e.target.value)
                        }
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '6px',
                          backgroundColor: '#FFFBEB',
                          fontWeight: '700',
                          boxSizing: 'border-box',
                        }}
                      >
                        <option value="">Seleccionar usuario...</option>
                        {sellersList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.full_name} ({s.role})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* CLIENTE EDITABLE */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        Cliente
                      </label>
                      <SearchableDropdown
                        options={allClientsList.map((c) => ({
                          value: c.id,
                          label: `${c.name} ${
                            c.profiles?.full_name
                              ? `[Asig. Orig: ${c.profiles.full_name}]`
                              : ''
                          }`,
                        }))}
                        value={editNoteClientId}
                        onChange={setEditNoteClientId}
                        placeholder="-- Buscar / Seleccionar cliente --"
                      />
                    </div>

                    {/* CATEGORÍA */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        Categoría *
                      </label>
                      <select
                        value={editNoteCategory}
                        onChange={(e) => setEditNoteCategory(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '6px',
                          backgroundColor: '#FFFFFF',
                          boxSizing: 'border-box',
                        }}
                      >
                        <option value="bombillos">Bombillos</option>
                        <option value="fluidos">Fluidos</option>
                      </select>
                    </div>

                    {/* % DESCUENTO */}
                    <div>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        % Descuento (Pago Bs) *
                      </label>
                      <select
                        value={editNotePaymentDiscount}
                        onChange={(e) => {
                          setEditNotePaymentDiscount(e.target.value);
                          handleEditNoteRecalculatePrices(e.target.value);
                        }}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          border: '1px solid #F59E0B',
                          borderRadius: '6px',
                          backgroundColor: '#FEF3C7',
                          color: '#78350F',
                          fontWeight: '700',
                          boxSizing: 'border-box',
                        }}
                      >
                        <option value="53.38">
                          {globalDiscount53}% Pagará en $
                        </option>
                        <option value="23.08">
                          {globalDiscount23}% Pagará en Bs BCV
                        </option>
                        <option value="10">
                          {globalDiscount10}% Descuento Especial
                        </option>
                        <option value="0">
                          {globalDiscount0}% Sin Descuento
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* SECCIÓN DE SELECCIÓN DE PRODUCTO CON IMAGEN (EDITAR DESDE COBRANZA) */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    <h3
                      style={{
                        fontSize: '13px',
                        fontWeight: '900',
                        textTransform: 'uppercase',
                        margin: 0,
                      }}
                    >
                      Agregar Productos
                    </h3>

                    {/* Selector desplegable con búsqueda avanzada */}
                    <div style={{ width: '100%' }}>
                      <SearchableDropdown
                        options={filteredProducts.map((p) => {
                          const descPct = getDiscountPercent(
                            editNotePaymentDiscount
                          );
                          const desc =
                            Number(p.price_usd) * (1 - descPct / 100);
                          return {
                            value: p.id,
                            label: `[${p.code}] ${p.description} | Stock: ${
                              p.stock_current
                            } | Base: $${Number(p.price_usd).toFixed(
                              2
                            )} | Desc: $${desc.toFixed(2)}`,
                            image_url: p.image_url, // Clave para la miniatura
                          };
                        })}
                        value={editNoteSelectedProdId}
                        onChange={setEditNoteSelectedProdId}
                        placeholder="Seleccionar del catálogo..."
                        imageKey="image_url" // Prop necesaria para mostrar la imagen
                      />
                    </div>

                    {/* Visualización de la imagen seleccionada */}
                    {editNoteSelectedProdId &&
                      (() => {
                        const selectedProd = editNoteProductsList.find(
                          (p) => p.id === editNoteSelectedProdId
                        );
                        if (!selectedProd) return null;
                        return (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              padding: '10px',
                              backgroundColor: '#f8fafc',
                              borderRadius: '8px',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            {selectedProd.image_url ? (
                              <img
                                src={selectedProd.image_url}
                                alt="Producto"
                                onClick={() =>
                                  setImagePreviewModal(selectedProd.image_url)
                                }
                                style={{
                                  width: '60px',
                                  height: '60px',
                                  objectFit: 'cover',
                                  borderRadius: '6px',
                                  border: '1px solid #cbd5e1',
                                  cursor: 'pointer',
                                  flexShrink: 0,
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: '60px',
                                  height: '60px',
                                  backgroundColor: '#e2e8f0',
                                  borderRadius: '6px',
                                  flexShrink: 0,
                                }}
                              />
                            )}
                            <div style={{ flex: 1, minWidth: '0' }}>
                              <div
                                style={{
                                  fontSize: '12px',
                                  fontWeight: '700',
                                  color: '#1e293b',
                                  marginBottom: '2px',
                                }}
                              >
                                {selectedProd.code} - {selectedProd.description}
                              </div>
                              <div
                                style={{ fontSize: '11px', color: '#64748b' }}
                              >
                                Stock:{' '}
                                <strong style={{ color: '#0f172a' }}>
                                  {selectedProd.stock_current}
                                </strong>{' '}
                                | Base:{' '}
                                <strong style={{ color: '#059669' }}>
                                  ${Number(selectedProd.price_usd).toFixed(2)}
                                </strong>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                    {/* Controles de cantidad y botón */}
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '10px',
                        alignItems: 'flex-end',
                      }}
                    >
                      <div style={{ width: '100px' }}>
                        <label
                          style={{
                            display: 'block',
                            fontSize: '11px',
                            fontWeight: '600',
                            marginBottom: '4px',
                          }}
                        >
                          Cantidad
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={editNoteQuantity}
                          onChange={(e) => setEditNoteQuantity(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            fontSize: '14px',
                            border: '1px solid #D1D5DB',
                            borderRadius: '6px',
                            boxSizing: 'border-box',
                            height: '42px',
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleEditNoteAddProduct}
                        style={{
                          padding: '10px 20px',
                          backgroundColor: '#059669',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          height: '42px',
                        }}
                      >
                        Agregar
                      </button>
                    </div>
                  </div>

                  {/* TABLA DE PRODUCTOS Y RESUMEN */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      border: '2px solid #111827',
                      borderRadius: '12px',
                      padding: '16px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid #E5E7EB',
                        paddingBottom: '12px',
                        marginBottom: '12px',
                        fontSize: '12px',
                        flexWrap: 'wrap',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <h2
                          style={{
                            fontSize: '15px',
                            fontWeight: '900',
                            margin: 0,
                          }}
                        >
                          FENIX AUTO PART C.A
                        </h2>
                        <p style={{ fontWeight: '700', margin: '2px 0' }}>
                          RIF: J-50261925-2
                        </p>
                        <p style={{ margin: '6px 0 0 0' }}>
                          <strong>Cliente: </strong>{' '}
                          {allClientsList.find((c) => c.id === editNoteClientId)
                            ?.name || editNoteClientName}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0 }}>
                          <strong>Fecha/Hora: </strong>{' '}
                          {/* Se usa split/reverse para evitar el desfase de zona horaria al crear el objeto Date */}
                          {editNoteFecha
                            ? editNoteFecha.split('-').reverse().join('/')
                            : new Date(editingNote.created_at).toLocaleString()}
                        </p>
                        <p style={{ margin: '2px 0' }}>
                          <strong>N° Transacción: </strong> #
                          {editingNote.transaction_number}
                        </p>
                      </div>
                    </div>

                    {/* Tabla Desktop */}
                    <div
                      style={{ width: '100%', overflowX: 'auto' }}
                      className="admin-table-desktop"
                    >
                      <table
                        style={{
                          width: '100%',
                          minWidth: '700px',
                          borderCollapse: 'collapse',
                          textAlign: 'left',
                          fontSize: '12px',
                          marginBottom: '12px',
                        }}
                      >
                        <thead>
                          <tr
                            style={{
                              backgroundColor: '#F3F4F6',
                              borderBottom: '1px solid #D1D5DB',
                              fontWeight: '700',
                            }}
                          >
                            <th
                              style={{
                                padding: '8px',
                                textAlign: 'center',
                                width: '40px',
                              }}
                            >
                              #
                            </th>
                            <th
                              style={{
                                padding: '8px',
                                textAlign: 'center',
                                width: '70px',
                              }}
                            >
                              Mover
                            </th>
                            <th style={{ padding: '8px' }}>Código</th>
                            <th style={{ padding: '8px' }}>Descripción</th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>
                              Cantidad
                            </th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>
                              Valor Unitario
                            </th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>
                              V. U. con desc.
                            </th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>
                              Valor Total
                            </th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>
                              Acciones
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {editNoteItems.length === 0 ? (
                            <tr>
                              <td
                                colSpan="9"
                                style={{
                                  padding: '16px',
                                  textAlign: 'center',
                                  color: '#9CA3AF',
                                  fontStyle: 'italic',
                                }}
                              >
                                No hay productos añadidos a la nota de entrega.
                              </td>
                            </tr>
                          ) : (
                            editNoteItems.map((item, idx) => (
                              <tr
                                key={item.product_id}
                                style={{ borderBottom: '1px solid #E5E7EB' }}
                              >
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'center',
                                    fontWeight: 'bold',
                                  }}
                                >
                                  {idx + 1}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'center',
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '2px',
                                      alignItems: 'center',
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleMoveEditItem(idx, 'up')
                                      }
                                      disabled={idx === 0}
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor:
                                          idx === 0 ? 'not-allowed' : 'pointer',
                                        color:
                                          idx === 0 ? '#d1d5db' : '#374151',
                                        padding: 0,
                                      }}
                                    >
                                      <ChevronUp size={14} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleMoveEditItem(idx, 'down')
                                      }
                                      disabled={
                                        idx === editNoteItems.length - 1
                                      }
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor:
                                          idx === editNoteItems.length - 1
                                            ? 'not-allowed'
                                            : 'pointer',
                                        color:
                                          idx === editNoteItems.length - 1
                                            ? '#d1d5db'
                                            : '#374151',
                                        padding: 0,
                                      }}
                                    >
                                      <ChevronDown size={14} />
                                    </button>
                                  </div>
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    fontFamily: 'monospace',
                                  }}
                                >
                                  {item.code}
                                </td>
                                <td
                                  style={{ padding: '8px', fontWeight: '600' }}
                                >
                                  {item.description}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'center',
                                  }}
                                >
                                  <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) =>
                                      handleUpdateEditItemQuantity(
                                        item.product_id,
                                        e.target.value
                                      )
                                    }
                                    style={{
                                      width: '60px',
                                      padding: '4px',
                                      textAlign: 'center',
                                      border: '1px solid #d1d5db',
                                      borderRadius: '4px',
                                      fontWeight: 'bold',
                                    }}
                                  />
                                </td>
                                <td
                                  style={{ padding: '8px', textAlign: 'right' }}
                                >
                                  ${Number(item.unit_price_usd).toFixed(2)}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'right',
                                    color: '#B45309',
                                  }}
                                >
                                  $
                                  {Number(
                                    item.discounted_unit_price_usd
                                  ).toFixed(2)}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'right',
                                    fontWeight: '700',
                                  }}
                                >
                                  ${Number(item.total_line_usd).toFixed(2)}
                                </td>
                                <td
                                  style={{
                                    padding: '8px',
                                    textAlign: 'center',
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleEditNoteRemoveItem(item.product_id)
                                    }
                                    style={{
                                      border: 'none',
                                      background: 'none',
                                      cursor: 'pointer',
                                      color: '#dc2626',
                                    }}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Cards Mobile */}
                    <div className="admin-mobile-cards">
                      {editNoteItems.length === 0 ? (
                        <div
                          style={{
                            padding: '16px',
                            textAlign: 'center',
                            color: '#9CA3AF',
                          }}
                        >
                          No hay productos.
                        </div>
                      ) : (
                        renderProductCards(
                          editNoteItems,
                          true,
                          handleEditNoteRemoveItem,
                          handleMoveEditItem,
                          handleUpdateEditItemQuantity
                        )
                      )}
                    </div>

                    {/* Resumen de Precios */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        marginBottom: '12px',
                        fontSize: '12px',
                      }}
                    >
                      <div
                        style={{
                          width: '320px',
                          backgroundColor: '#F9FAFB',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid #E5E7EB',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: '6px',
                            color: '#374151',
                          }}
                        >
                          <span>Total Artículos (Líneas): </span>
                          <strong>{editNoteItems.length}</strong>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: '6px',
                            color: '#374151',
                          }}
                        >
                          <span>Cantidad Total Unidades: </span>
                          <strong>
                            {editNoteItems.reduce(
                              (acc, i) => acc + Number(i.quantity || 0),
                              0
                            )}
                          </strong>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: '6px',
                          }}
                        >
                          <span>Total sin Descuento: </span>
                          <strong>${editTotalSinDesc.toFixed(2)}</strong>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: '6px',
                            color: '#B45309',
                          }}
                        >
                          <span>
                            {getDiscountPercent(editNotePaymentDiscount)}% de
                            descuento aplicado:{' '}
                          </span>
                          <strong>
                            -${(editTotalSinDesc - editPrecioFinal).toFixed(2)}
                          </strong>
                        </div>

                        {/* NUEVO INPUT DE DESCUENTO ESPECIAL EN EDICIÓN (COBRANZA) */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '8px',
                            borderTop: '1px dashed #D1D5DB',
                            paddingTop: '6px',
                          }}
                        >
                          <span
                            style={{ fontWeight: 'bold', color: '#B45309' }}
                          >
                            Descuento Especial ($):
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={editNoteSpecialDiscount}
                            onChange={(e) =>
                              setEditNoteSpecialDiscount(e.target.value)
                            }
                            style={{
                              width: '90px',
                              padding: '4px 6px',
                              textAlign: 'right',
                              border: '1px solid #F59E0B',
                              borderRadius: '4px',
                              fontWeight: 'bold',
                              backgroundColor: '#FEF3C7',
                              color: '#78350F',
                            }}
                          />
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            borderTop: '1px solid #D1D5DB',
                            paddingTop: '6px',
                            fontSize: '13px',
                            fontWeight: '900',
                          }}
                        >
                          <span>Precio Final: </span>
                          <span style={{ color: '#059669' }}>
                            $
                            {Math.max(
                              0,
                              editPrecioFinal -
                                (Number(editNoteSpecialDiscount) || 0)
                            ).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Observación y Términos */}
                    <div style={{ marginBottom: '12px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '12px',
                          fontWeight: '700',
                          marginBottom: '4px',
                        }}
                      >
                        Observación:
                      </label>
                      <textarea
                        rows="2"
                        value={editNoteObservation}
                        onChange={(e) => setEditNoteObservation(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '6px 8px',
                          fontSize: '12px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '6px',
                          boxSizing: 'border-box',
                        }}
                      ></textarea>
                    </div>
                    <div
                      style={{
                        backgroundColor: '#F3F4F6',
                        padding: '10px',
                        borderRadius: '6px',
                        fontSize: '10px',
                        color: '#4B5563',
                        lineHeight: '1.4',
                        marginBottom: '12px',
                        textAlign: 'justify',
                      }}
                    >
                      <strong>Términos y condiciones: </strong> {globalTerms}
                    </div>

                    {/* Botones de Acción */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                        borderTop: '1px solid #e5e7eb',
                        paddingTop: '16px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleSaveEditedNote(editingNote)}
                        disabled={loading}
                        style={{
                          padding: '10px 16px',
                          backgroundColor: '#111827',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Guardar Cambios N.E.
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {/* PESTAÑA VALES Y PENALIZACIÓN */}
      {activeTab === 'vales_penalizaciones' && (
        <div style={tabContentWrapperStyle}>
          <div
            style={{
              display: 'flex',
              gap: '8px',
              borderBottom: '1px solid #e5e7eb',
              paddingBottom: '12px',
              flexWrap: 'wrap',
            }}
          >
            {[
              { id: 'vales_lista', label: 'Lista de Vales' },
              { id: 'asignar_vale', label: '+ Asignar Vale' },
              { id: 'penalidades_lista', label: 'Lista de Penalizaciones' },
              { id: 'asignar_penalidad', label: '+ Asignar Penalización' },
            ].map((sub) => (
              <button
                key={sub.id}
                onClick={() => setValesSubTab(sub.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor:
                    valesSubTab === sub.id ? '#111827' : '#f3f4f6',
                  color: valesSubTab === sub.id ? '#fff' : '#4b5563',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {sub.label}
              </button>
            ))}
          </div>
          {valesSubTab === 'vales_lista' && (
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                overflowX: 'auto',
              }}
            >
              <table className="admin-table-desktop">
                <thead>
                  <tr
                    style={{
                      backgroundColor: '#f3f4f6',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb',
                    }}
                  >
                    <th style={{ padding: '12px 16px' }}>Fecha</th>
                    <th style={{ padding: '12px 16px' }}>Vendedor</th>
                    <th style={{ padding: '12px 16px' }}>
                      Monto Solicitado ($)
                    </th>
                    <th style={{ padding: '12px 16px' }}>Estado</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center' }}>
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan="5"
                        style={{ textAlign: 'center', padding: '20px' }}
                      >
                        Cargando vales...
                      </td>
                    </tr>
                  ) : vales.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        style={{
                          textAlign: 'center',
                          padding: '20px',
                          color: '#6b7280',
                        }}
                      >
                        No hay solicitudes de vales.
                      </td>
                    </tr>
                  ) : (
                    vales.map((v) => {
                      return (
                        <tr
                          key={v.id}
                          style={{ borderBottom: '1px solid #e5e7eb' }}
                        >
                          <td style={{ padding: '12px 16px' }}>
                            {new Date(v.created_at).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            {v.seller?.full_name || 'Vendedor'}
                          </td>
                          <td
                            style={{
                              padding: '12px 16px',
                              color: '#dc2626',
                              fontWeight: 'bold',
                            }}
                          >
                            ${Number(v.requested_amount_usd).toFixed(2)}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span
                              style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: '600',
                                backgroundColor:
                                  v.status === 'aprobada'
                                    ? '#d1fae5'
                                    : v.status === 'rechazada' ||
                                      v.status === 'rechazado'
                                    ? '#fee2e2'
                                    : '#fef3c7',
                                color:
                                  v.status === 'aprobada'
                                    ? '#065f46'
                                    : v.status === 'rechazada' ||
                                      v.status === 'rechazado'
                                    ? '#b91c1c'
                                    : '#b45309',
                              }}
                            >
                              {v.status.toUpperCase()}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: '12px 16px',
                              textAlign: 'center',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'center',
                                gap: '8px',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                              }}
                            >
                              {v.status === 'pendiente' && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleValeAction(v.id, 'aprobada')
                                    }
                                    style={{
                                      padding: '6px 10px',
                                      backgroundColor: '#059669',
                                      color: '#ffffff',
                                      border: 'none',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontWeight: '600',
                                      fontSize: '12px',
                                    }}
                                  >
                                    Aprobar
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleValeAction(v.id, 'rechazada')
                                    }
                                    style={{
                                      padding: '6px 10px',
                                      backgroundColor: '#dc2626',
                                      color: '#ffffff',
                                      border: 'none',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontWeight: '600',
                                      fontSize: '12px',
                                    }}
                                  >
                                    Rechazar
                                  </button>
                                </>
                              )}
                              {v.status !== 'pendiente' && (
                                <button
                                  onClick={() => handleDeleteVale(v.id)}
                                  style={{
                                    padding: '6px 10px',
                                    backgroundColor: '#dc2626',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '11px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                  }}
                                  title="Eliminar vale"
                                >
                                  <Trash2 size={13} /> Eliminar
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
              <div className="admin-mobile-cards">
                {loading ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '20px',
                      color: '#6b7280',
                    }}
                  >
                    Cargando vales...
                  </div>
                ) : vales.length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '20px',
                      color: '#6b7280',
                    }}
                  >
                    No hay solicitudes de vales.
                  </div>
                ) : (
                  vales.map((v) => {
                    return (
                      <div key={v.id} className="admin-mobile-card">
                        <div className="admin-mobile-card-header">
                          Vale #{v.id.substring(0, 8)}
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">Fecha</span>
                          <span className="admin-mobile-card-value">
                            {new Date(v.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Vendedor
                          </span>
                          <span className="admin-mobile-card-value">
                            {v.seller?.full_name || 'Vendedor'}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Solicitado
                          </span>
                          <span
                            className="admin-mobile-card-value"
                            style={{ color: '#dc2626', fontWeight: '700' }}
                          >
                            ${Number(v.requested_amount_usd).toFixed(2)}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Estado
                          </span>
                          <span
                            className="admin-mobile-card-value"
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '10px',
                              backgroundColor:
                                v.status === 'aprobada'
                                  ? '#d1fae5'
                                  : v.status === 'rechazada' ||
                                    v.status === 'rechazado'
                                  ? '#fee2e2'
                                  : '#fef3c7',
                              color:
                                v.status === 'aprobada'
                                  ? '#065f46'
                                  : v.status === 'rechazada' ||
                                    v.status === 'rechazado'
                                  ? '#b91c1c'
                                  : '#b45309',
                            }}
                          >
                            {v.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="admin-mobile-card-actions">
                          {v.status === 'pendiente' && (
                            <>
                              <button
                                onClick={() =>
                                  handleValeAction(v.id, 'aprobada')
                                }
                                className="admin-action-btn-mobile"
                                style={{
                                  padding: '5px 10px',
                                  backgroundColor: '#059669',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: '600',
                                  cursor: 'pointer',
                                }}
                              >
                                Aprobar
                              </button>
                              <button
                                onClick={() =>
                                  handleValeAction(v.id, 'rechazada')
                                }
                                className="admin-action-btn-mobile"
                                style={{
                                  padding: '5px 10px',
                                  backgroundColor: '#dc2626',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: '600',
                                  cursor: 'pointer',
                                }}
                              >
                                Rechazar
                              </button>
                            </>
                          )}
                          {v.status !== 'pendiente' && (
                            <button
                              onClick={() => handleDeleteVale(v.id)}
                              className="admin-action-btn-mobile"
                              style={{
                                padding: '5px 10px',
                                backgroundColor: '#dc2626',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              }}
                            >
                              Eliminar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
          {valesSubTab === 'asignar_vale' && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold' }}>
                Asignar Adelanto / Vale a Usuario (Independiente)
              </h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    Seleccionar Usuario / Vendedor (Buscador)
                  </label>
                  <SearchableDropdown
                    options={sellersList.map((s) => ({
                      value: s.id,
                      label: `${s.full_name} (${s.role})`,
                    }))}
                    value={assignTargetUserId}
                    onChange={setAssignTargetUserId}
                    placeholder="Seleccione vendedor..."
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    Monto ($ USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={assignAmountUsd}
                    onChange={(e) => setAssignAmountUsd(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={handleAdminAssignVale}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#059669',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  Registrar y Aprobar Vale
                </button>
              </div>
            </div>
          )}
          {valesSubTab === 'penalidades_lista' && (
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                overflowX: 'auto',
              }}
            >
              <table className="admin-table-desktop">
                <thead>
                  <tr
                    style={{
                      backgroundColor: '#f3f4f6',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb',
                    }}
                  >
                    <th style={{ padding: '12px 16px' }}>Fecha</th>
                    <th style={{ padding: '12px 16px' }}>Vendedor</th>
                    <th style={{ padding: '12px 16px' }}>N° N.E.</th>
                    <th style={{ padding: '12px 16px' }}>Monto ($)</th>
                    <th style={{ padding: '12px 16px' }}>Estado</th>
                    <th style={{ padding: '12px 16px', textAlign: 'center' }}>
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {penalties.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        style={{
                          textAlign: 'center',
                          padding: '20px',
                          color: '#6b7280',
                        }}
                      >
                        No hay penalizaciones registradas.
                      </td>
                    </tr>
                  ) : (
                    penalties.map((pen) => {
                      const isCobrada =
                        pen.status === 'cobrada' ||
                        pen.status === 'paid' ||
                        pen.status === 'aprobada_pagada';
                      const displayStatus = isCobrada ? 'COBRADA' : 'PENDIENTE';
                      const sellerName =
                        pen.seller?.full_name ||
                        sellersList.find(
                          (s) => String(s.id) === String(pen.seller_id)
                        )?.full_name ||
                        'Vendedor';
                      const matchedOrder = allOrdersList.find(
                        (o) => String(o.id) === String(pen.order_id)
                      );
                      const neNumberDisplay = matchedOrder?.transaction_number
                        ? `#${matchedOrder.transaction_number}`
                        : pen.linked_order?.transaction_number
                        ? `#${pen.linked_order.transaction_number}`
                        : pen.order?.transaction_number
                        ? `#${pen.order.transaction_number}`
                        : 'N/A';
                      return (
                        <tr
                          key={pen.id}
                          style={{ borderBottom: '1px solid #e5e7eb' }}
                        >
                          <td style={{ padding: '12px 16px' }}>
                            {new Date(pen.created_at).toLocaleDateString()}
                          </td>
                          <td
                            style={{ padding: '12px 16px', fontWeight: '500' }}
                          >
                            {sellerName}
                          </td>
                          <td
                            style={{ padding: '12px 16px', fontWeight: 'bold' }}
                          >
                            {neNumberDisplay}
                          </td>
                          <td
                            style={{
                              padding: '12px 16px',
                              fontWeight: 'bold',
                              color: '#b91c1c',
                            }}
                          >
                            -${Number(pen.amount || 0).toFixed(2)}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span
                              style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: '700',
                                backgroundColor: isCobrada
                                  ? '#d1fae5'
                                  : '#fef3c7',
                                color: isCobrada ? '#065f46' : '#b45309',
                              }}
                            >
                              {displayStatus}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: '12px 16px',
                              textAlign: 'center',
                            }}
                          >
                            <button
                              onClick={() => handleDeletePenalty(pen.id)}
                              style={{
                                padding: '6px 10px',
                                backgroundColor: '#dc2626',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                fontSize: '11px',
                              }}
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
              <div className="admin-mobile-cards">
                {penalties.length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '20px',
                      color: '#6b7280',
                    }}
                  >
                    No hay penalizaciones registradas.
                  </div>
                ) : (
                  penalties.map((pen) => {
                    const isCobrada =
                      pen.status === 'cobrada' ||
                      pen.status === 'paid' ||
                      pen.status === 'aprobada_pagada';
                    const displayStatus = isCobrada ? 'COBRADA' : 'PENDIENTE';
                    const sellerName =
                      pen.seller?.full_name ||
                      sellersList.find(
                        (s) => String(s.id) === String(pen.seller_id)
                      )?.full_name ||
                      'Vendedor';
                    const matchedOrder = allOrdersList.find(
                      (o) => String(o.id) === String(pen.order_id)
                    );
                    const neNumberDisplay = matchedOrder?.transaction_number
                      ? `#${matchedOrder.transaction_number}`
                      : pen.linked_order?.transaction_number
                      ? `#${pen.linked_order.transaction_number}`
                      : pen.order?.transaction_number
                      ? `#${pen.order.transaction_number}`
                      : 'N/A';
                    return (
                      <div key={pen.id} className="admin-mobile-card">
                        <div className="admin-mobile-card-header">
                          Penalización {neNumberDisplay}
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">Fecha</span>
                          <span className="admin-mobile-card-value">
                            {new Date(pen.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Vendedor
                          </span>
                          <span className="admin-mobile-card-value">
                            {sellerName}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            N° N.E.
                          </span>
                          <span className="admin-mobile-card-value">
                            {neNumberDisplay}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">Monto</span>
                          <span
                            className="admin-mobile-card-value"
                            style={{ color: '#b91c1c', fontWeight: '700' }}
                          >
                            -${Number(pen.amount || 0).toFixed(2)}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Estado
                          </span>
                          <span
                            className="admin-mobile-card-value"
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '10px',
                              backgroundColor: isCobrada
                                ? '#d1fae5'
                                : '#fef3c7',
                              color: isCobrada ? '#065f46' : '#b45309',
                            }}
                          >
                            {displayStatus}
                          </span>
                        </div>
                        <div className="admin-mobile-card-actions">
                          <button
                            onClick={() => handleDeletePenalty(pen.id)}
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '5px 10px',
                              backgroundColor: '#dc2626',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
          {valesSubTab === 'asignar_penalidad' && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
                  Asignación de Penalización
                </h3>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '16px',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    1. Seleccionar Usuario
                  </label>
                  <SearchableDropdown
                    options={sellersList.map((s) => ({
                      value: s.id,
                      label: `${s.full_name} (${s.role})`,
                    }))}
                    value={assignTargetUserId}
                    onChange={(val) => {
                      setAssignTargetUserId(val);
                      setAssignLinkedOrderId('');
                    }}
                    placeholder="Seleccione vendedor..."
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    2. Seleccionar Nota de Entrega
                  </label>
                  <SearchableDropdown
                    options={selectedTargetUserOrders.map((o) => ({
                      value: o.id,
                      label: `N.E. #${o.transaction_number} | Cliente: ${
                        o.client?.name || 'S/N'
                      } | Saldo Pendiente: $${Number(
                        o.balance_due_usd || 0
                      ).toFixed(2)}`,
                    }))}
                    value={assignLinkedOrderId}
                    onChange={setAssignLinkedOrderId}
                    placeholder={
                      !assignTargetUserId
                        ? '-- Primero seleccione usuario --'
                        : selectedTargetUserOrders.length === 0
                        ? 'Sin notas de entrega para este usuario'
                        : '-- Seleccionar nota de entrega --'
                    }
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    3. Monto de Penalización Deseada ($ USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={assignAmountUsd}
                    onChange={(e) => setAssignAmountUsd(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 8px',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      boxSizing: 'border-box',
                      fontSize: '12px',
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    4. Motivo / Cargo por Incumplimiento
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Incumplimiento o ajuste de cobro"
                    value={assignReason}
                    onChange={(e) => setAssignReason(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 8px',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      boxSizing: 'border-box',
                      fontSize: '12px',
                    }}
                  />
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                }}
              >
                <button
                  type="button"
                  onClick={handleAdminAssignPenaltyWithAbono}
                  disabled={loading}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#059669',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {loading
                    ? 'Procesando...'
                    : 'Registrar Penalización (Estado: Pendiente)'}
                </button>
              </div>
            </div>
          )}
          {valeVistaNote && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1100,
                padding: '16px',
              }}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  width: '100%',
                  maxWidth: '750px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  padding: '24px',
                  boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
                  border: '2px solid #111827',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px',
                    borderBottom: '2px solid #111827',
                    paddingBottom: '12px',
                  }}
                >
                  <div>
                    <h2
                      style={{ fontSize: '18px', fontWeight: '900', margin: 0 }}
                    >
                      Nota de Entrega #{valeVistaNote.transaction_number} (Solo
                      Lectura)
                    </h2>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleDownloadPDF(valeVistaNote)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#881337',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Download size={14} /> PDF
                    </button>
                    <button
                      onClick={() => setValeVistaNote(null)}
                      style={{
                        background: '#111827',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                      }}
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    marginBottom: '16px',
                    background: '#f9fafb',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                  }}
                >
                  <div>
                    <p style={{ margin: '2px 0' }}>
                      <strong>Cliente: </strong>{' '}
                      {valeVistaNote.client?.name || 'Cliente'}
                    </p>
                    <p style={{ margin: '2px 0' }}>
                      <strong>Vendedor: </strong>{' '}
                      {valeVistaNote.seller?.full_name || 'Vendedor'}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: '2px 0' }}>
                      <strong>Fecha: </strong>{' '}
                      {new Date(valeVistaNote.created_at).toLocaleString()}
                    </p>
                    <p
                      style={{
                        margin: '2px 0',
                        fontWeight: 'bold',
                        color: '#dc2626',
                      }}
                    >
                      <strong>Total Final: </strong> $
                      {Number(valeVistaNote.final_price_usd).toFixed(2)}
                    </p>
                  </div>
                </div>
                <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '12px',
                      textAlign: 'left',
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          backgroundColor: '#F3F4F6',
                          borderBottom: '1px solid #D1D5DB',
                          fontWeight: '700',
                        }}
                      >
                        <th
                          style={{
                            padding: '8px',
                            textAlign: 'center',
                            width: '40px',
                          }}
                        >
                          #
                        </th>
                        <th
                          style={{
                            padding: '8px',
                            textAlign: 'center',
                            width: '70px',
                          }}
                        >
                          Mover
                        </th>
                        <th style={{ padding: '8px' }}>Código</th>
                        <th style={{ padding: '8px' }}>Descripción</th>
                        <th style={{ padding: '8px', textAlign: 'center' }}>
                          Cantidad
                        </th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>
                          Valor Unitario
                        </th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>
                          V. U. con desc.
                        </th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>
                          Valor Total
                        </th>
                        <th style={{ padding: '8px', textAlign: 'center' }}>
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {editNoteItems.length === 0 ? (
                        <tr>
                          <td
                            colSpan="9"
                            style={{
                              padding: '16px',
                              textAlign: 'center',
                              color: '#9CA3AF',
                              fontStyle: 'italic',
                            }}
                          >
                            No hay productos añadidos a la nota de entrega.
                          </td>
                        </tr>
                      ) : (
                        editNoteItems.map((item, idx) => (
                          <tr
                            key={item.product_id}
                            style={{ borderBottom: '1px solid #E5E7EB' }}
                          >
                            <td
                              style={{
                                padding: '8px',
                                textAlign: 'center',
                                fontWeight: 'bold',
                              }}
                            >
                              {idx + 1}
                            </td>
                            <td style={{ padding: '8px', textAlign: 'center' }}>
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '2px',
                                  alignItems: 'center',
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleMoveEditItem(idx, 'up')}
                                  disabled={idx === 0}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor:
                                      idx === 0 ? 'not-allowed' : 'pointer',
                                    color: idx === 0 ? '#d1d5db' : '#374151',
                                    padding: 0,
                                  }}
                                >
                                  <ChevronUp size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMoveEditItem(idx, 'down')
                                  }
                                  disabled={idx === editNoteItems.length - 1}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor:
                                      idx === editNoteItems.length - 1
                                        ? 'not-allowed'
                                        : 'pointer',
                                    color:
                                      idx === editNoteItems.length - 1
                                        ? '#d1d5db'
                                        : '#374151',
                                    padding: 0,
                                  }}
                                >
                                  <ChevronDown size={14} />
                                </button>
                              </div>
                            </td>
                            <td
                              style={{
                                padding: '8px',
                                fontFamily: 'monospace',
                              }}
                            >
                              {item.code}
                            </td>
                            <td style={{ padding: '8px', fontWeight: '600' }}>
                              {item.description}
                            </td>
                            <td style={{ padding: '8px', textAlign: 'center' }}>
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) =>
                                  handleUpdateEditItemQuantity(
                                    item.product_id,
                                    e.target.value
                                  )
                                }
                                style={{
                                  width: '60px',
                                  padding: '4px',
                                  textAlign: 'center',
                                  border: '1px solid #d1d5db',
                                  borderRadius: '4px',
                                  fontWeight: 'bold',
                                }}
                              />
                            </td>
                            <td style={{ padding: '8px', textAlign: 'right' }}>
                              ${Number(item.unit_price_usd).toFixed(2)}
                            </td>
                            <td
                              style={{
                                padding: '8px',
                                textAlign: 'right',
                                color: '#B45309',
                              }}
                            >
                              $
                              {Number(item.discounted_unit_price_usd).toFixed(
                                2
                              )}
                            </td>
                            <td
                              style={{
                                padding: '8px',
                                textAlign: 'right',
                                fontWeight: '700',
                              }}
                            >
                              ${Number(item.total_line_usd).toFixed(2)}
                            </td>
                            <td style={{ padding: '8px', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() =>
                                  handleEditNoteRemoveItem(item.product_id)
                                }
                                style={{
                                  border: 'none',
                                  background: 'none',
                                  cursor: 'pointer',
                                  color: '#dc2626',
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div
                  style={{
                    fontSize: '10px',
                    color: '#555',
                    background: '#f3f4f6',
                    padding: '10px',
                    borderRadius: '4px',
                    lineHeight: '1.4',
                    textAlign: 'justify',
                  }}
                >
                  <strong>Términos y condiciones: </strong> {globalTerms}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {/* PESTAÑA CIERRE DE CICLO QUINCENAL */}
      {activeTab === 'quincena' && (
        <div style={tabContentWrapperStyle}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              borderBottom: '2px solid #e5e7eb',
              paddingBottom: '12px',
            }}
          >
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setQuincenaSubView('liquidar')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor:
                    quincenaSubView === 'liquidar' ? '#111827' : '#f3f4f6',
                  color: quincenaSubView === 'liquidar' ? '#fff' : '#4b5563',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cierre y Liquidación
              </button>
              <button
                onClick={() => setQuincenaSubView('historial')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor:
                    quincenaSubView === 'historial' ? '#111827' : '#f3f4f6',
                  color: quincenaSubView === 'historial' ? '#fff' : '#4b5563',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <History size={15} /> Historial de Ciclo / Facturación
              </button>
              {/* NUEVA SUB-PESTAÑA: N.E. JERÁRQUICAS PENDIENTES */}
              <button
                onClick={() => setQuincenaSubView('jerarquicas_pendientes')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor:
                    quincenaSubView === 'jerarquicas_pendientes'
                      ? '#111827'
                      : '#f3f4f6',
                  color:
                    quincenaSubView === 'jerarquicas_pendientes'
                      ? '#fff'
                      : '#4b5563',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <AlertTriangle size={15} /> N.E. Jerárquicas Pendientes
              </button>
            </div>
            {quincenaSubView === 'liquidar' && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontWeight: 'bold' }}>
                  Tasa Ref. BCV (Bs/$):
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={bcvRateUsd}
                  onChange={(e) =>
                    setBcvRateUsd(
                      Number(Number(e.target.value || 1).toFixed(2))
                    )
                  }
                  style={{
                    width: '90px',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: '1px solid #d1d5db',
                  }}
                />
                <button
                  onClick={() => obtenerTasaBCV(true)}
                  disabled={bcvLoading}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 10px',
                    backgroundColor: '#059669',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  <RefreshCw
                    size={13}
                    className={bcvLoading ? 'animate-spin' : ''}
                  />{' '}
                  {bcvLoading ? '⌛' : '🔄'}
                </button>
              </div>
            )}
          </div>

          {/* CONTENIDO DE LA NUEVA PESTAÑA: N.E. JERÁRQUICAS PENDIENTES */}
          {quincenaSubView === 'jerarquicas_pendientes' && (
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              <div
                style={{
                  backgroundColor: '#fffbeb',
                  border: '1px solid #fde68a',
                  padding: '12px',
                  borderRadius: '8px',
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#92400e',
                  }}
                >
                  Notas de Entrega en Estado "Liquidada" (Pendientes de
                  Superiores)
                </h3>
                <p
                  style={{
                    margin: '4px 0 0 0',
                    fontSize: '12px',
                    color: '#92400e',
                  }}
                >
                  Estas notas han sido liquidadas por el vendedor original pero
                  aún faltan beneficiarios jerárquicos por cobrar.
                </p>
              </div>

              {/* Contenedor Desktop */}
              <div
                className="admin-table-desktop-wrapper"
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  overflowX: 'auto',
                }}
              >
                <table className="admin-table-desktop">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: '#f3f4f6',
                        color: '#374151',
                        borderBottom: '1px solid #e5e7eb',
                      }}
                    >
                      <th style={{ padding: '12px 14px' }}>N° Transacción</th>
                      <th style={{ padding: '12px 14px' }}>Cliente</th>
                      <th style={{ padding: '12px 14px' }}>
                        Vendedor Original
                      </th>
                      <th style={{ padding: '12px 14px' }}>Fecha</th>
                      <th style={{ padding: '12px 14px' }}>Monto Total</th>
                      <th style={{ padding: '12px 14px' }}>
                        Falta por Liquidar a
                      </th>
                      <th style={{ padding: '12px 14px', textAlign: 'center' }}>
                        Acción
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {liquidatedNotesList.filter(
                      (n) => (pendingBeneficiariesMap[n.id] || []).length > 0
                    ).length === 0 ? (
                      <tr>
                        <td
                          colSpan="7"
                          style={{
                            textAlign: 'center',
                            padding: '20px',
                            color: '#6b7280',
                          }}
                        >
                          No hay notas en estado "liquidada" pendientes de
                          superiores.
                        </td>
                      </tr>
                    ) : (
                      liquidatedNotesList
                        .filter(
                          (n) =>
                            (pendingBeneficiariesMap[n.id] || []).length > 0
                        )
                        .map((note) => (
                          <tr
                            key={note.id}
                            style={{ borderBottom: '1px solid #e5e7eb' }}
                          >
                            <td
                              style={{
                                padding: '12px 14px',
                                fontWeight: 'bold',
                              }}
                            >
                              #{note.transaction_number}
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              {note.client?.name || 'Cliente'}
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              {note.seller?.full_name || 'Vendedor'}
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              {new Date(note.created_at).toLocaleDateString()}
                            </td>
                            <td
                              style={{
                                padding: '12px 14px',
                                fontWeight: 'bold',
                                color: '#059669',
                              }}
                            >
                              ${Number(note.final_price_usd).toFixed(2)}
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              {pendingBeneficiariesMap[note.id] ? (
                                pendingBeneficiariesMap[note.id].length > 0 ? (
                                  <div
                                    style={{
                                      display: 'flex',
                                      flexWrap: 'wrap',
                                      gap: '4px',
                                    }}
                                  >
                                    {pendingBeneficiariesMap[note.id].map(
                                      (name, idx) => (
                                        <span
                                          key={idx}
                                          style={{
                                            background: '#fee2e2',
                                            color: '#b91c1c',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontSize: '11px',
                                            fontWeight: 'bold',
                                          }}
                                        >
                                          {name}
                                        </span>
                                      )
                                    )}
                                  </div>
                                ) : (
                                  <span
                                    style={{
                                      color: '#059669',
                                      fontSize: '12px',
                                      fontWeight: 'bold',
                                    }}
                                  >
                                    ✓ Todos liquidados
                                  </span>
                                )
                              ) : (
                                <span
                                  style={{ fontSize: '12px', color: '#6b7280' }}
                                >
                                  Calculando...
                                </span>
                              )}
                            </td>
                            <td
                              style={{
                                padding: '12px 14px',
                                textAlign: 'center',
                              }}
                            >
                              <button
                                onClick={() => handleDeleteNoteComplete(note)}
                                style={{
                                  padding: '6px 10px',
                                  backgroundColor: '#dc2626',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                }}
                              >
                                Eliminar
                              </button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Contenedor Móvil (CORREGIDO: Añadida clase admin-mobile-cards) */}
              <div className="admin-mobile-cards">
                {liquidatedNotesList.filter(
                  (n) => (pendingBeneficiariesMap[n.id] || []).length > 0
                ).length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '20px',
                      color: '#6b7280',
                    }}
                  >
                    No hay notas pendientes.
                  </div>
                ) : (
                  liquidatedNotesList
                    .filter(
                      (n) => (pendingBeneficiariesMap[n.id] || []).length > 0
                    )
                    .map((note) => (
                      <div key={note.id} className="admin-mobile-card">
                        <div className="admin-mobile-card-header">
                          N.E. #{note.transaction_number}
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Cliente
                          </span>
                          <span className="admin-mobile-card-value">
                            {note.client?.name || 'Cliente'}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Vendedor
                          </span>
                          <span className="admin-mobile-card-value">
                            {note.seller?.full_name || 'Vendedor'}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">Monto</span>
                          <span
                            className="admin-mobile-card-value"
                            style={{ color: '#059669', fontWeight: 'bold' }}
                          >
                            ${Number(note.final_price_usd).toFixed(2)}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Falta Liquidar a:
                          </span>
                          <span className="admin-mobile-card-value">
                            {pendingBeneficiariesMap[note.id]
                              ? pendingBeneficiariesMap[note.id].join(', ') ||
                                'Nadie (Listo)'
                              : 'Calculando...'}
                          </span>
                        </div>
                        <div className="admin-mobile-card-actions">
                          <button
                            onClick={() => handleDeleteNoteComplete(note)}
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '6px 10px',
                              backgroundColor: '#dc2626',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {quincenaSubView === 'liquidar' ? (
            <>
              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  backgroundColor: '#f9fafb',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    Mes
                  </label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    style={{
                      padding: '8px',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                    }}
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {new Date(0, i)
                          .toLocaleString('es', { month: 'long' })
                          .toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    Ciclo Quincenal
                  </label>
                  <select
                    value={selectedCycle}
                    onChange={(e) => setSelectedCycle(e.target.value)}
                    style={{
                      padding: '8px',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                    }}
                  >
                    <option value="1">Ciclo 1: Día 1 al 15</option>
                    <option value="2">Ciclo 2: Día 16 al 31</option>
                  </select>
                </div>
              </div>
              <div
                style={{
                  backgroundColor: '#fffbeb',
                  border: '1px solid #fde68a',
                  padding: '12px 18px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px',
                  color: '#78350F',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: 'bold',
                    fontSize: '13px',
                  }}
                >
                  <AlertTriangle size={18} color="#d97706" />
                  <span>Resumen de Saldos a Deducir en el Ciclo:</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: '24px',
                    flexWrap: 'wrap',
                    fontSize: '13px',
                  }}
                >
                  <div>
                    <span>Total Vales a Deducir: </span>
                    <strong style={{ color: '#b45309' }}>
                      -${totalCycleValesDeduct.toFixed(2)} USD
                    </strong>
                  </div>
                  <div>
                    <span>Total Penalizaciones a Deducir: </span>
                    <strong style={{ color: '#b91c1c' }}>
                      -${totalCyclePenaltiesDeduct.toFixed(2)} USD
                    </strong>
                  </div>
                </div>
              </div>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  overflowX: 'auto',
                }}
              >
                <table className="admin-table-desktop">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: '#f3f4f6',
                        color: '#374151',
                        borderBottom: '1px solid #e5e7eb',
                      }}
                    >
                      <th
                        onClick={() => handleSortQuincena('full_name')}
                        style={{
                          padding: '12px 14px',
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          Usuario <ArrowUpDown size={12} color="#6B7280" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSortQuincena('role')}
                        style={{
                          padding: '12px 14px',
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          Rol <ArrowUpDown size={12} color="#6B7280" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSortQuincena('assigned')}
                        style={{
                          padding: '12px 14px',
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          Vendedores Asignados{' '}
                          <ArrowUpDown size={12} color="#6B7280" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSortQuincena('sueldo')}
                        style={{
                          padding: '12px 14px',
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          Sueldo Fijo Base{' '}
                          <ArrowUpDown size={12} color="#6B7280" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSortQuincena('closed_count')}
                        style={{
                          padding: '12px 14px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                          }}
                        >
                          N.E Cerradas <ArrowUpDown size={12} color="#6B7280" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSortQuincena('bombillos')}
                        style={{
                          padding: '12px 14px',
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          % Bombillos <ArrowUpDown size={12} color="#6B7280" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSortQuincena('fluidos')}
                        style={{
                          padding: '12px 14px',
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          % Fluidos <ArrowUpDown size={12} color="#6B7280" />
                        </div>
                      </th>
                      <th style={{ padding: '12px 14px' }}>Neto 53.38% ($)</th>
                      <th style={{ padding: '12px 14px' }}>Neto 23.08% ($)</th>
                      <th style={{ padding: '12px 14px', textAlign: 'center' }}>
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td
                          colSpan="10"
                          style={{ textAlign: 'center', padding: '20px' }}
                        >
                          Cargando datos quincenales...
                        </td>
                      </tr>
                    ) : liquidaciones.length === 0 ? (
                      <tr>
                        <td
                          colSpan="10"
                          style={{
                            textAlign: 'center',
                            padding: '20px',
                            color: '#6b7280',
                          }}
                        >
                          No se encontraron perfiles activos para liquidar en
                          este ciclo.
                        </td>
                      </tr>
                    ) : (
                      [...liquidaciones]
                        .sort((a, b) => {
                          const notesA = getClosedNotesForUserAndCycle(
                            a.id
                          ).length;
                          const notesB = getClosedNotesForUserAndCycle(
                            b.id
                          ).length;
                          const detailsA = calculateUserSettlementDetails(
                            a,
                            getClosedNotesForUserAndCycle(a.id),
                            getApprovedValesForUserAndCycle(a.id),
                            getApprovedPenaltiesForUserAndCycle(a.id),
                            sueldoFijoCurrency,
                            bcvRateUsd,
                            penaltyChargeMethod
                          );
                          const detailsB = calculateUserSettlementDetails(
                            b,
                            getClosedNotesForUserAndCycle(b.id),
                            getApprovedValesForUserAndCycle(b.id),
                            getApprovedPenaltiesForUserAndCycle(b.id),
                            sueldoFijoCurrency,
                            bcvRateUsd,
                            penaltyChargeMethod
                          );
                          let valA, valB;
                          if (quincenaSortField === 'full_name') {
                            valA = a.full_name || '';
                            valB = b.full_name || '';
                          } else if (quincenaSortField === 'role') {
                            valA = a.role || '';
                            valB = b.role || '';
                          } else if (quincenaSortField === 'assigned') {
                            valA =
                              detailsA.hierarchyData.assignedLabelText || '';
                            valB =
                              detailsB.hierarchyData.assignedLabelText || '';
                          } else if (quincenaSortField === 'sueldo') {
                            valA = Number(a.sueldo_fijo_usd || 0);
                            valB = Number(b.sueldo_fijo_usd || 0);
                          } else if (quincenaSortField === 'closed_count') {
                            valA = notesA;
                            valB = notesB;
                          } else if (quincenaSortField === 'bombillos') {
                            valA = Number(a.pct_bombillos ?? 3);
                            valB = Number(b.pct_bombillos ?? 3);
                          } else if (quincenaSortField === 'fluidos') {
                            valA = Number(a.pct_fluidos ?? 2);
                            valB = Number(b.pct_fluidos ?? 2);
                          }
                          if (valA < valB) return quincenaSortAsc ? -1 : 1;
                          if (valA > valB) return quincenaSortAsc ? 1 : -1;
                          return 0;
                        })
                        .map((usr) => {
                          const userClosedNotes = getClosedNotesForUserAndCycle(
                            usr.id
                          );
                          const userVales = getApprovedValesForUserAndCycle(
                            usr.id
                          );
                          const userPenalties =
                            getApprovedPenaltiesForUserAndCycle(usr.id);
                          // FILTRO DE INACTIVIDAD: Solo mostrar si tiene actividad
                          const details = calculateUserSettlementDetails(
                            usr,
                            userClosedNotes,
                            userVales,
                            userPenalties,
                            sueldoFijoCurrency,
                            bcvRateUsd,
                            penaltyChargeMethod
                          );
                          const hasActivity =
                            userClosedNotes.length > 0 ||
                            userVales.length > 0 ||
                            details.hierarchyData.subordinateOrdersCount > 0 ||
                            details.sueldoFijoOriginal > 0;
                          if (!hasActivity) return null;
                          const assignedLabel =
                            details.hierarchyData.assignedLabelText;
                          return (
                            <tr
                              key={usr.id}
                              style={{ borderBottom: '1px solid #e5e7eb' }}
                            >
                              <td
                                style={{
                                  padding: '12px 14px',
                                  fontWeight: 'bold',
                                }}
                              >
                                {usr.full_name}
                              </td>
                              <td
                                style={{
                                  padding: '12px 14px',
                                  textTransform: 'capitalize',
                                }}
                              >
                                {usr.role}
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                <span
                                  style={{
                                    fontWeight: '700',
                                    color: '#1e40af',
                                  }}
                                >
                                  {assignedLabel}
                                </span>
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                ${Number(usr.sueldo_fijo_usd || 0).toFixed(2)}
                              </td>
                              <td
                                style={{
                                  padding: '12px 14px',
                                  textAlign: 'center',
                                  fontWeight: 'bold',
                                  color:
                                    userClosedNotes.length > 0
                                      ? '#059669'
                                      : '#6b7280',
                                }}
                              >
                                {userClosedNotes.length}
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                {usr.pct_bombillos ?? 3}%
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                {usr.pct_fluidos ?? 2}%
                              </td>
                              <td
                                style={{
                                  padding: '12px 14px',
                                  fontWeight: '700',
                                  color: '#059669',
                                }}
                              >
                                ${details.comm53NetUsd.toFixed(2)}
                              </td>
                              <td
                                style={{
                                  padding: '12px 14px',
                                  fontWeight: '700',
                                  color: '#0369a1',
                                }}
                              >
                                ${details.comm23NetUsd.toFixed(2)}
                              </td>
                              <td
                                style={{
                                  padding: '12px 14px',
                                  textAlign: 'center',
                                }}
                              >
                                <button
                                  onClick={() => handleOpenSettlementModal(usr)}
                                  style={{
                                    padding: '6px 12px',
                                    backgroundColor: '#111827',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                  }}
                                >
                                  Ver Detalle / Factura
                                </button>
                              </td>
                            </tr>
                          );
                        })
                        .filter(Boolean) // Remover nulls
                    )}
                  </tbody>
                </table>
                <div className="admin-mobile-cards">
                  {loading ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '20px',
                        color: '#6b7280',
                      }}
                    >
                      Cargando datos quincenales...
                    </div>
                  ) : liquidaciones.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '20px',
                        color: '#6b7280',
                      }}
                    >
                      No se encontraron perfiles activos para liquidar.
                    </div>
                  ) : (
                    liquidaciones
                      .map((usr) => {
                        const userClosedNotes = getClosedNotesForUserAndCycle(
                          usr.id
                        );
                        const userVales = getApprovedValesForUserAndCycle(
                          usr.id
                        );
                        const userPenalties =
                          getApprovedPenaltiesForUserAndCycle(usr.id);
                        const details = calculateUserSettlementDetails(
                          usr,
                          userClosedNotes,
                          userVales,
                          userPenalties,
                          sueldoFijoCurrency,
                          bcvRateUsd,
                          penaltyChargeMethod
                        );
                        const hasActivity =
                          userClosedNotes.length > 0 ||
                          userVales.length > 0 ||
                          details.hierarchyData.subordinateOrdersCount > 0 ||
                          details.sueldoFijoOriginal > 0;
                        if (!hasActivity) return null;
                        const assignedLabel =
                          details.hierarchyData.assignedLabelText;
                        return (
                          <div key={usr.id} className="admin-mobile-card">
                            <div className="admin-mobile-card-header">
                              {usr.full_name}
                            </div>
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                Rol
                              </span>
                              <span
                                className="admin-mobile-card-value"
                                style={{ textTransform: 'capitalize' }}
                              >
                                {usr.role}
                              </span>
                            </div>
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                Asignados
                              </span>
                              <span
                                className="admin-mobile-card-value"
                                style={{ color: '#1e40af', fontWeight: '700' }}
                              >
                                {assignedLabel}
                              </span>
                            </div>
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                Sueldo Fijo
                              </span>
                              <span className="admin-mobile-card-value">
                                ${Number(usr.sueldo_fijo_usd || 0).toFixed(2)}
                              </span>
                            </div>
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                N.E. Cerradas
                              </span>
                              <span
                                className="admin-mobile-card-value"
                                style={{
                                  color:
                                    userClosedNotes.length > 0
                                      ? '#059669'
                                      : '#6b7280',
                                  fontWeight: '700',
                                }}
                              >
                                {userClosedNotes.length}
                              </span>
                            </div>
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                % Bombillos
                              </span>
                              <span className="admin-mobile-card-value">
                                {usr.pct_bombillos ?? 3}%
                              </span>
                            </div>
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                % Fluidos
                              </span>
                              <span className="admin-mobile-card-value">
                                {usr.pct_fluidos ?? 2}%
                              </span>
                            </div>
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                Neto 53.38%
                              </span>
                              <span
                                className="admin-mobile-card-value"
                                style={{ color: '#059669', fontWeight: '700' }}
                              >
                                ${details.comm53NetUsd.toFixed(2)}
                              </span>
                            </div>
                            <div className="admin-mobile-card-row">
                              <span className="admin-mobile-card-label">
                                Neto 23.08%
                              </span>
                              <span
                                className="admin-mobile-card-value"
                                style={{ color: '#0369a1', fontWeight: '700' }}
                              >
                                ${details.comm23NetUsd.toFixed(2)}
                              </span>
                            </div>
                            <div className="admin-mobile-card-actions">
                              <button
                                onClick={() => handleOpenSettlementModal(usr)}
                                className="admin-action-btn-mobile"
                                style={{
                                  padding: '6px 12px',
                                  backgroundColor: '#111827',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                }}
                              >
                                Ver Detalle / Factura
                              </button>
                            </div>
                          </div>
                        );
                      })
                      .filter(Boolean)
                  )}
                </div>
              </div>
            </>
          ) : quincenaSubView === 'historial' ? (
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  backgroundColor: '#f9fafb',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '320px',
                    maxWidth: '100%',
                  }}
                >
                  <Search
                    size={16}
                    color="#6b7280"
                    style={{
                      position: 'absolute',
                      left: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                    }}
                  />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Buscar por ID factura o vendedor..."
                    style={{
                      width: '100%',
                      padding: '7px 12px 7px 34px',
                      fontSize: '13px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  overflowX: 'auto',
                }}
              >
                <table className="admin-table-desktop">
                  <thead>
                    <tr
                      style={{
                        backgroundColor: '#f3f4f6',
                        color: '#374151',
                        borderBottom: '1px solid #e5e7eb',
                      }}
                    >
                      <th style={{ padding: '12px 14px' }}>ID Liquidación</th>
                      <th style={{ padding: '12px 14px' }}>Fecha Pago</th>
                      <th style={{ padding: '12px 14px' }}>
                        Usuario / Vendedor
                      </th>
                      <th style={{ padding: '12px 14px' }}>Tasa BCV</th>
                      <th style={{ padding: '12px 14px' }}>Total N.E. ($)</th>
                      <th style={{ padding: '12px 14px' }}>
                        Neto 53.38% Net ($)
                      </th>
                      <th style={{ padding: '12px 14px' }}>
                        Neto 23.08% Net ($)
                      </th>
                      <th style={{ padding: '12px 14px' }}>
                        Total Equivalente ($)
                      </th>
                      <th style={{ padding: '12px 14px', textAlign: 'center' }}>
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.length === 0 ? (
                      <tr>
                        <td
                          colSpan="9"
                          style={{
                            padding: '24px',
                            textAlign: 'center',
                            color: '#6b7280',
                          }}
                        >
                          No hay historial de pago registrado.
                        </td>
                      </tr>
                    ) : (
                      filteredHistory.map((item) => (
                        <tr
                          key={item.id}
                          style={{ borderBottom: '1px solid #e5e7eb' }}
                        >
                          <td
                            style={{ padding: '12px 14px', fontWeight: 'bold' }}
                          >
                            {item.id}
                          </td>
                          <td style={{ padding: '12px 14px' }}>
                            {item.datePaid}
                          </td>
                          <td style={{ padding: '12px 14px' }}>
                            {item.user?.full_name}
                          </td>
                          <td style={{ padding: '12px 14px' }}>
                            {Number(item.bcvRate).toFixed(2)}
                          </td>
                          <td style={{ padding: '12px 14px' }}>
                            ${item.totalNeAmount.toFixed(2)}
                          </td>
                          <td
                            style={{
                              padding: '12px 14px',
                              color: '#059669',
                              fontWeight: 'bold',
                            }}
                          >
                            ${item.comm53Net.toFixed(2)}
                          </td>
                          <td
                            style={{
                              padding: '12px 14px',
                              color: '#0369a1',
                              fontWeight: 'bold',
                            }}
                          >
                            ${item.comm23Net.toFixed(2)}
                          </td>
                          <td
                            style={{
                              padding: '12px 14px',
                              color: '#111827',
                              fontWeight: 'bold',
                            }}
                          >
                            ${item.totalEquivalentUsd.toFixed(2)}
                          </td>
                          <td
                            style={{
                              padding: '12px 14px',
                              textAlign: 'center',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                gap: '6px',
                                justifyContent: 'center',
                                flexWrap: 'wrap',
                              }}
                            >
                              <button
                                onClick={() =>
                                  handleOpenCapturedHistoryInvoiceModal(item)
                                }
                                style={{
                                  padding: '6px 10px',
                                  backgroundColor: '#1e40af',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <Eye size={13} /> Ver Factura
                              </button>
                              <button
                                onClick={() =>
                                  handlePrintCapturedInvoicePDF(item)
                                }
                                style={{
                                  padding: '6px 10px',
                                  backgroundColor: '#881337',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <Download size={13} /> PDF
                              </button>
                              <button
                                onClick={() =>
                                  handleDeleteHistoryInvoice(item.dbId, item.id)
                                }
                                style={{
                                  padding: '6px 10px',
                                  backgroundColor: '#dc2626',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                                title="Eliminar registro de historial"
                              >
                                <Trash2 size={13} /> Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                <div className="admin-mobile-cards">
                  {filteredHistory.length === 0 ? (
                    <div
                      style={{
                        padding: '24px',
                        textAlign: 'center',
                        color: '#6b7280',
                      }}
                    >
                      No hay historial de pago registrado.
                    </div>
                  ) : (
                    filteredHistory.map((item) => (
                      <div key={item.id} className="admin-mobile-card">
                        <div className="admin-mobile-card-header">
                          {item.id}
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Fecha Pago
                          </span>
                          <span className="admin-mobile-card-value">
                            {item.datePaid}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Usuario
                          </span>
                          <span className="admin-mobile-card-value">
                            {item.user?.full_name}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Tasa BCV
                          </span>
                          <span className="admin-mobile-card-value">
                            {Number(item.bcvRate).toFixed(2)}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Total N.E.
                          </span>
                          <span className="admin-mobile-card-value">
                            ${item.totalNeAmount.toFixed(2)}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Neto 53.38%
                          </span>
                          <span
                            className="admin-mobile-card-value"
                            style={{ color: '#059669', fontWeight: '700' }}
                          >
                            ${item.comm53Net.toFixed(2)}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Neto 23.08%
                          </span>
                          <span
                            className="admin-mobile-card-value"
                            style={{ color: '#0369a1', fontWeight: '700' }}
                          >
                            ${item.comm23Net.toFixed(2)}
                          </span>
                        </div>
                        <div className="admin-mobile-card-row">
                          <span className="admin-mobile-card-label">
                            Total Eq.
                          </span>
                          <span
                            className="admin-mobile-card-value"
                            style={{ color: '#111827', fontWeight: '700' }}
                          >
                            ${item.totalEquivalentUsd.toFixed(2)}
                          </span>
                        </div>
                        <div className="admin-mobile-card-actions">
                          <button
                            onClick={() =>
                              handleOpenCapturedHistoryInvoiceModal(item)
                            }
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '6px 10px',
                              backgroundColor: '#1e40af',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            Ver Factura
                          </button>
                          <button
                            onClick={() => handlePrintCapturedInvoicePDF(item)}
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '6px 10px',
                              backgroundColor: '#881337',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            PDF
                          </button>
                          <button
                            onClick={() =>
                              handleDeleteHistoryInvoice(item.dbId, item.id)
                            }
                            className="admin-action-btn-mobile"
                            style={{
                              padding: '6px 10px',
                              backgroundColor: '#dc2626',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
      {/* MODAL DE LIQUIDACIÓN QUINCENAL */}
      {settlementModalData && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1200,
            padding: '16px',
          }}
        >
          <div
            id="settlement-invoice-modal-content"
            style={{
              backgroundColor: '#ffffff',
              border: '2px solid #111827',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '800px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
          >
            {/* ENCABEZADO FACTURA */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '2px solid #111827',
                paddingBottom: '12px',
                marginBottom: '16px',
              }}
            >
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: '900', margin: 0 }}>
                  FACTURA DE LIQUIDACIÓN QUINCENAL
                </h2>
                <p
                  style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    margin: '2px 0 0 0',
                  }}
                >
                  FENIX AUTO PART C.A | RIF: J-50261925-2
                </p>
              </div>
              <button
                onClick={() => setSettlementModalData(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>
            {/* DATOS GENERALES */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                fontSize: '12px',
                background: '#f9fafb',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '16px',
                border: '1px solid #e5e7eb',
              }}
            >
              <div>
                <p style={{ margin: '2px 0' }}>
                  <strong>Usuario: </strong>{' '}
                  {settlementModalData.user.full_name}
                </p>
                <p style={{ margin: '2px 0', textTransform: 'capitalize' }}>
                  <strong>Rol: </strong> {settlementModalData.user.role}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: '2px 0' }}>
                  <strong>Ciclo: </strong> #{selectedCycle} ({selectedMonth}/
                  {selectedYear})
                </p>
                <p style={{ margin: '2px 0' }}>
                  <strong>Tasa BCV Ref: </strong>{' '}
                  {Number(bcvRateUsd).toFixed(2)} Bs/$
                </p>
              </div>
            </div>
            {/* CONFIGURACIÓN SUELDO FIJO */}
            {settlementModalData.sueldoFijoOriginal > 0 && (
              <div
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  padding: '12px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: '11px',
                      color: '#166534',
                      fontWeight: 'bold',
                      display: 'block',
                    }}
                  >
                    Sueldo Fijo Base Configurado (mitad del ciclo)
                  </span>
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: '900',
                      color: '#15803d',
                    }}
                  >
                    ${Number(settlementModalData.sueldoFijoOriginal).toFixed(2)}{' '}
                    USD Nominal
                  </span>
                </div>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <label
                    style={{
                      fontSize: '12px',
                      fontWeight: 'bold',
                      color: '#166534',
                    }}
                  >
                    Pagar en:
                  </label>
                  <select
                    value={sueldoFijoCurrency}
                    onChange={(e) => {
                      const newCurr = e.target.value;
                      setSueldoFijoCurrency(newCurr);
                      // Recalcular detalles al cambiar moneda
                      const updatedDetails = calculateUserSettlementDetails(
                        settlementModalData.user,
                        settlementModalData.notes,
                        settlementModalData.vales,
                        settlementModalData.penalties,
                        newCurr,
                        bcvRateUsd,
                        penaltyChargeMethod,
                        settlementOwnPctOverrides,
                        settlementHierPctOverrides
                      );
                      setSettlementModalData(updatedDetails);
                    }}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '6px',
                      border: '1px solid #16a34a',
                      fontWeight: 'bold',
                      backgroundColor: '#fff',
                      fontSize: '12px',
                    }}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="BS">Bolívares (B.s)</option>
                  </select>
                </div>
              </div>
            )}
            {/* TABLAS DETALLADAS (Notas Propias y Jerarquía) */}
            <h3
              style={{
                fontSize: '13px',
                fontWeight: 'bold',
                marginBottom: '8px',
              }}
            >
              Notas de Entrega Cerradas (Base Comisión Propia):
            </h3>
            <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '12px',
                }}
              >
                <thead>
                  <tr
                    style={{
                      backgroundColor: '#f3f4f6',
                      borderBottom: '1px solid #d1d5db',
                    }}
                  >
                    <th style={{ padding: '8px' }}>N° N.E.</th>
                    <th style={{ padding: '8px' }}>Cliente</th>
                    <th style={{ padding: '8px', textAlign: 'center' }}>
                      Categoría
                    </th>
                    <th style={{ padding: '8px', textAlign: 'center' }}>
                      % Com. Aplicado
                    </th>
                    <th style={{ padding: '8px', textAlign: 'center' }}>
                      Modalidad (%)
                    </th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>
                      Final ($)
                    </th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>
                      Comisión ($)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {settlementModalData.notes.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        style={{
                          padding: '12px',
                          textAlign: 'center',
                          color: '#6b7280',
                        }}
                      >
                        No hay notas cerradas propias para este usuario.
                      </td>
                    </tr>
                  ) : (
                    settlementModalData.notes.map((n) => {
                      const cat = (n.category || 'bombillos').toLowerCase();
                      const defaultPct =
                        cat === 'fluidos'
                          ? Number(settlementModalData.user?.pct_fluidos ?? 2)
                          : Number(
                              settlementModalData.user?.pct_bombillos ?? 3
                            );
                      const hasOwnOverride =
                        Object.prototype.hasOwnProperty.call(
                          settlementOwnPctOverrides,
                          n.id
                        );
                      const pctUsed = hasOwnOverride
                        ? Number(settlementOwnPctOverrides[n.id])
                        : defaultPct;
                      const comm = hasOwnOverride
                        ? Number(n.final_price_usd || 0) * (pctUsed / 100)
                        : calcOrderCommissionUSD(n, settlementModalData.user);
                      const isEditingOwn =
                        editingSettlementPct?.type === 'own' &&
                        editingSettlementPct?.orderId === n.id;
                      return (
                        <tr
                          key={n.id}
                          style={{ borderBottom: '1px solid #e5e7eb' }}
                        >
                          <td style={{ padding: '8px', fontWeight: 'bold' }}>
                            #{n.transaction_number}
                          </td>
                          <td style={{ padding: '8px' }}>
                            {n.client?.name || 'Cliente'}
                          </td>
                          <td
                            style={{
                              padding: '8px',
                              textAlign: 'center',
                              textTransform: 'capitalize',
                            }}
                          >
                            {cat}
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            {isEditingOwn ? (
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                data-settlement-pct="true"
                                autoFocus
                                value={editingSettlementPct.value}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setEditingSettlementPct({
                                    type: 'own',
                                    orderId: n.id,
                                    value: v,
                                  });
                                  handleChangeSettlementNotePct('own', n.id, v);
                                }}
                                onBlur={() => setEditingSettlementPct(null)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    setEditingSettlementPct(null);
                                  }
                                }}
                                style={{
                                  width: '62px',
                                  padding: '3px 5px',
                                  textAlign: 'center',
                                  borderRadius: '4px',
                                  border: '1px solid #059669',
                                  fontWeight: 'bold',
                                  fontSize: '12px',
                                }}
                              />
                            ) : (
                              <span
                                onClick={() =>
                                  setEditingSettlementPct({
                                    type: 'own',
                                    orderId: n.id,
                                    value: String(pctUsed),
                                  })
                                }
                                title="Tocar para ajustar % de esta nota"
                                style={{
                                  cursor: 'pointer',
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  backgroundColor:
                                    hasOwnOverride && pctUsed !== defaultPct
                                      ? '#FEF3C7'
                                      : '#F3F4F6',
                                  color:
                                    hasOwnOverride && pctUsed !== defaultPct
                                      ? '#B45309'
                                      : '#111827',
                                  border:
                                    hasOwnOverride && pctUsed !== defaultPct
                                      ? '1px solid #F59E0B'
                                      : '1px dashed #9CA3AF',
                                  fontWeight: 'bold',
                                  display: 'inline-block',
                                }}
                              >
                                {pctUsed}%
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            {n.payment_discount}%
                          </td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>
                            ${Number(n.final_price_usd).toFixed(2)}
                          </td>
                          <td
                            style={{
                              padding: '8px',
                              textAlign: 'right',
                              fontWeight: 'bold',
                              color: '#059669',
                            }}
                          >
                            ${comm.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {settlementModalData.hierarchyData?.evaluatedOrders?.length > 0 && (
              <>
                <h3
                  style={{
                    fontSize: '13px',
                    fontWeight: 'bold',
                    marginBottom: '8px',
                    color: '#1e40af',
                  }}
                >
                  Comisiones de Jerarquía (
                  {settlementModalData.hierarchyData?.assignedLabelText ||
                    'Asignados'}
                  ):
                </h3>
                <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '12px',
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          backgroundColor: '#eff6ff',
                          borderBottom: '1px solid #bfdbfe',
                          color: '#1e40af',
                        }}
                      >
                        <th style={{ padding: '8px' }}>N° N.E. Subordinada</th>
                        <th style={{ padding: '8px' }}>Vendedor Asignado</th>
                        <th style={{ padding: '8px' }}>Cliente</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>
                          Venta Final ($)
                        </th>
                        <th style={{ padding: '8px', textAlign: 'center' }}>
                          % Jerarquía
                        </th>
                        <th style={{ padding: '8px', textAlign: 'center' }}>
                          Modalidad (%)
                        </th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>
                          Comisión Jerarquía ($)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {settlementModalData.hierarchyData.evaluatedOrders.map(
                        (item) => {
                          const isEditingHier =
                            editingSettlementPct?.type === 'hier' &&
                            editingSettlementPct?.orderId === item.order.id;
                          return (
                            <tr
                              key={item.order.id}
                              style={{ borderBottom: '1px solid #e5e7eb' }}
                            >
                              <td
                                style={{ padding: '8px', fontWeight: 'bold' }}
                              >
                                #{item.order.transaction_number}
                              </td>
                              <td style={{ padding: '8px' }}>
                                {item.order.seller?.full_name || 'Subordinado'}
                              </td>
                              <td style={{ padding: '8px' }}>
                                {item.order.client?.name || 'Cliente'}
                              </td>
                              <td
                                style={{ padding: '8px', textAlign: 'right' }}
                              >
                                ${Number(item.order.final_price_usd).toFixed(2)}
                              </td>
                              <td
                                style={{ padding: '8px', textAlign: 'center' }}
                              >
                                {isEditingHier ? (
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    data-settlement-pct="true"
                                    autoFocus
                                    value={editingSettlementPct.value}
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setEditingSettlementPct({
                                        type: 'hier',
                                        orderId: item.order.id,
                                        value: v,
                                      });
                                      handleChangeSettlementNotePct(
                                        'hier',
                                        item.order.id,
                                        v
                                      );
                                    }}
                                    onBlur={() => setEditingSettlementPct(null)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        setEditingSettlementPct(null);
                                      }
                                    }}
                                    style={{
                                      width: '62px',
                                      padding: '3px 5px',
                                      textAlign: 'center',
                                      borderRadius: '4px',
                                      border: '1px solid #1E40AF',
                                      fontWeight: 'bold',
                                      fontSize: '12px',
                                    }}
                                  />
                                ) : (
                                  <span
                                    onClick={() =>
                                      setEditingSettlementPct({
                                        type: 'hier',
                                        orderId: item.order.id,
                                        value: String(item.pctUsed),
                                      })
                                    }
                                    title="Tocar para ajustar % jerarquía de esta nota"
                                    style={{
                                      cursor: 'pointer',
                                      padding: '3px 8px',
                                      borderRadius: '6px',
                                      backgroundColor: item.isManualOverride
                                        ? '#FEF3C7'
                                        : '#EFF6FF',
                                      color: item.isManualOverride
                                        ? '#B45309'
                                        : '#1E40AF',
                                      border: item.isManualOverride
                                        ? '1px solid #F59E0B'
                                        : '1px dashed #93C5FD',
                                      fontWeight: 'bold',
                                      display: 'inline-block',
                                    }}
                                  >
                                    {item.pctUsed}%
                                  </span>
                                )}
                              </td>
                              <td
                                style={{
                                  padding: '8px',
                                  textAlign: 'center',
                                  fontWeight: 'bold',
                                  color: '#1e40af',
                                }}
                              >
                                {item.paymentDiscount}%
                              </td>
                              <td
                                style={{
                                  padding: '8px',
                                  textAlign: 'right',
                                  fontWeight: 'bold',
                                  color: '#1d4ed8',
                                }}
                              >
                                +${item.commissionUsd.toFixed(2)}
                              </td>
                            </tr>
                          );
                        }
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {/* DEDUCCIONES (Vales y Penalizaciones) */}
            {(settlementModalData.vales.length > 0 ||
              settlementModalData.penalties?.length > 0) && (
              <>
                <h3
                  style={{
                    fontSize: '13px',
                    fontWeight: 'bold',
                    marginBottom: '8px',
                    color: '#dc2626',
                  }}
                >
                  Deducciones de Vales Aprobados y Penalizaciones por Modalidad:
                </h3>
                <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '12px',
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          backgroundColor: '#fee2e2',
                          borderBottom: '1px solid #fecaca',
                          color: '#b91c1c',
                        }}
                      >
                        <th style={{ padding: '8px' }}>Fecha</th>
                        <th style={{ padding: '8px' }}>Tipo / Ref N.E.</th>
                        <th style={{ padding: '8px', textAlign: 'center' }}>
                          Modalidad
                        </th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>
                          Monto Deducido ($)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {settlementModalData.vales.map((v) => {
                        const matchedOrd = v.order_id
                          ? settlementModalData.notes?.find(
                              (o) => String(o.id) === String(v.order_id)
                            ) ||
                            allOrdersList.find(
                              (o) => String(o.id) === String(v.order_id)
                            ) ||
                            cobranzaNotes.find(
                              (o) => String(o.id) === String(v.order_id)
                            )
                          : null;
                        const neNum = matchedOrd?.transaction_number
                          ? `#${matchedOrd.transaction_number}`
                          : null;
                        const valeMode = String(
                          v.order?.payment_discount ||
                            matchedOrd?.payment_discount ||
                            '53.38'
                        );
                        return (
                          <tr
                            key={`vale-${v.id}`}
                            style={{ borderBottom: '1px solid #e5e7eb' }}
                          >
                            <td style={{ padding: '8px' }}>
                              {new Date(v.created_at).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '8px', fontWeight: 'bold' }}>
                              {v.order_id
                                ? `Descuento de la nota ${neNum || 'asociada'}`
                                : 'Vale Independiente'}
                            </td>
                            <td
                              style={{
                                padding: '8px',
                                textAlign: 'center',
                                fontWeight: 'bold',
                              }}
                            >
                              {getDiscountPercent(valeMode)}%
                            </td>
                            <td
                              style={{
                                padding: '8px',
                                textAlign: 'right',
                                fontWeight: 'bold',
                                color: '#dc2626',
                              }}
                            >
                              -${Number(v.requested_amount_usd).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                      {settlementModalData.penalties?.map((pen) => {
                        const matchedOrd =
                          settlementModalData.notes?.find(
                            (o) => String(o.id) === String(pen.order_id)
                          ) ||
                          allOrdersList.find(
                            (o) => String(o.id) === String(pen.order_id)
                          ) ||
                          cobranzaNotes.find(
                            (o) => String(o.id) === String(pen.order_id)
                          );
                        const neNum = matchedOrd?.transaction_number
                          ? `#${matchedOrd.transaction_number}`
                          : 'N/A';
                        const penMode = String(
                          pen.linked_order?.payment_discount ||
                            matchedOrd?.payment_discount ||
                            '53.38'
                        );
                        return (
                          <tr
                            key={`pen-${pen.id}`}
                            style={{ borderBottom: '1px solid #e5e7eb' }}
                          >
                            <td style={{ padding: '8px' }}>
                              {new Date(pen.created_at).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '8px', fontWeight: 'bold' }}>
                              Penalización - N.E. {neNum}
                            </td>
                            <td
                              style={{
                                padding: '8px',
                                textAlign: 'center',
                                fontWeight: 'bold',
                              }}
                            >
                              {getDiscountPercent(penMode)}%
                            </td>
                            <td
                              style={{
                                padding: '8px',
                                textAlign: 'right',
                                fontWeight: 'bold',
                                color: '#b91c1c',
                              }}
                            >
                              -${Number(pen.amount || 0).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {/* D. 4 CUADROS INDEPENDIENTES CON OPERACIONES CORRECTAS */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              {/* 1. BLOQUE 53.38% - PAGO $ */}
              {(Number(settlementModalData.comm53GrossUsd) > 0 ||
                Number(settlementModalData.hierarchyUsd53) > 0 ||
                Number(settlementModalData.valesDeduction53Usd) > 0 ||
                Number(settlementModalData.penDeduction53) > 0 ||
                (sueldoFijoCurrency === 'USD' &&
                  Number(settlementModalData.sueldoFijoOriginal) > 0)) && (
                <div
                  style={{
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    padding: '12px',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    fontSize: '12px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      color: '#166534',
                      fontWeight: 'bold',
                    }}
                  >
                    N.E. con {globalDiscount53}% (Pago $)
                  </span>
                  <div
                    style={{
                      color: '#15803d',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Bruto Com. {globalDiscount53}%: </span>
                    <strong>
                      +${Number(settlementModalData.comm53GrossUsd).toFixed(2)}
                    </strong>
                  </div>
                  <div
                    style={{
                      color: '#1d4ed8',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Comisión Jerarquía ({globalDiscount53}%): </span>
                    <strong>
                      +$
                      {Number(settlementModalData.hierarchyUsd53 || 0).toFixed(
                        2
                      )}
                    </strong>
                  </div>
                  {/* SUELDO EN USD: Se suma aquí visualmente */}
                  {sueldoFijoCurrency === 'USD' &&
                    Number(settlementModalData.sueldoFijoOriginal) > 0 && (
                      <div
                        style={{
                          color: '#15803d',
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>Sueldo Fijo (USD): </span>
                        <strong>
                          +$
                          {Number(
                            settlementModalData.sueldoFijoOriginal
                          ).toFixed(2)}
                        </strong>
                      </div>
                    )}
                  <div
                    style={{
                      color: '#b91c1c',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Vales (Deducción Total): </span>
                    <strong>
                      -$
                      {Number(settlementModalData.valesDeduction53Usd).toFixed(
                        2
                      )}
                    </strong>
                  </div>
                  {Number(settlementModalData.penDeduction53) > 0 && (
                    <div
                      style={{
                        color: '#b91c1c',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>Penalizaciones: </span>
                      <strong>
                        -$
                        {Number(settlementModalData.penDeduction53).toFixed(2)}
                      </strong>
                    </div>
                  )}
                  {/* NETO FINAL: comm53NetUsd (comisiones) + sueldoFijoOriginal (si aplica) */}
                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: '900',
                      color: '#15803d',
                      borderTop: '1px solid #bbf7d0',
                      marginTop: '4px',
                      paddingTop: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Neto Final ($): </span>
                    <span>
                      $
                      {(
                        Number(settlementModalData.comm53NetUsd) +
                        (sueldoFijoCurrency === 'USD'
                          ? Number(settlementModalData.sueldoFijoOriginal)
                          : 0)
                      ).toFixed(2)}{' '}
                      USD
                    </span>
                  </div>
                </div>
              )}
              {/* 2. BLOQUE 23.08% - REF BS BCV EQ $ */}
              {(Number(settlementModalData.comm23GrossUsd) > 0 ||
                Number(settlementModalData.hierarchyUsd23) > 0 ||
                Number(settlementModalData.valesDeduction23Usd) > 0 ||
                Number(settlementModalData.penDeduction23) > 0 ||
                (sueldoFijoCurrency === 'BS' &&
                  Number(settlementModalData.sueldoFijoOriginal) > 0)) && (
                <div
                  style={{
                    background: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    padding: '12px',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    fontSize: '12px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      color: '#0369a1',
                      fontWeight: 'bold',
                    }}
                  >
                    N.E. con {globalDiscount23}% (Ref Bs BCV Eq $)
                  </span>
                  <div
                    style={{
                      color: '#0284c7',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Bruto Com. {globalDiscount23}%: </span>
                    <strong>
                      +${Number(settlementModalData.comm23GrossUsd).toFixed(2)}
                    </strong>
                  </div>
                  <div
                    style={{
                      color: '#1d4ed8',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Comisión Jerarquía ({globalDiscount23}%): </span>
                    <strong>
                      +$
                      {Number(settlementModalData.hierarchyUsd23 || 0).toFixed(
                        2
                      )}
                    </strong>
                  </div>
                  {/* SUELDO EN BS: Se suma aquí visualmente */}
                  {sueldoFijoCurrency === 'BS' &&
                    Number(settlementModalData.sueldoFijoOriginal) > 0 && (
                      <div
                        style={{
                          color: '#0369a1',
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>Sueldo Fijo Eq. (BS): </span>
                        <strong>
                          +$
                          {Number(
                            settlementModalData.sueldoFijoOriginal
                          ).toFixed(2)}{' '}
                          USD
                        </strong>
                      </div>
                    )}
                  <div
                    style={{
                      color: '#b91c1c',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Vales {globalDiscount23}%: </span>
                    <strong>
                      -$
                      {Number(settlementModalData.valesDeduction23Usd).toFixed(
                        2
                      )}
                    </strong>
                  </div>
                  {Number(settlementModalData.penDeduction23) > 0 && (
                    <div
                      style={{
                        color: '#b91c1c',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>Penalizaciones: </span>
                      <strong>
                        -$
                        {Number(settlementModalData.penDeduction23).toFixed(2)}
                      </strong>
                    </div>
                  )}
                  {/* NETO EQ: comm23NetUsd (comisiones) + sueldoFijoOriginal (si aplica) */}
                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: '900',
                      color: '#0369a1',
                      borderTop: '1px solid #bae6fd',
                      marginTop: '4px',
                      paddingTop: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Neto Eq ($): </span>
                    <span>
                      $
                      {(
                        Number(settlementModalData.comm23NetUsd) +
                        (sueldoFijoCurrency === 'BS'
                          ? Number(settlementModalData.sueldoFijoOriginal)
                          : 0)
                      ).toFixed(2)}{' '}
                      USD
                    </span>
                  </div>
                  {/* EQUIVALENTE EN BS: Multiplica el Neto ya corregido por la tasa */}
                  <div
                    style={{
                      marginTop: '4px',
                      paddingTop: '4px',
                      borderTop: '1px dashed #bae6fd',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      color: '#0369a1',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      Equivalente en Bs (Tasa {Number(bcvRateUsd).toFixed(2)}):
                    </span>
                    <span>
                      {formatBs(
                        Math.max(
                          0,
                          Number(settlementModalData.comm23NetUsd) +
                            (sueldoFijoCurrency === 'BS'
                              ? Number(settlementModalData.sueldoFijoOriginal)
                              : 0)
                        ) * Number(bcvRateUsd)
                      )}{' '}
                      Bs.
                    </span>
                  </div>
                </div>
              )}
              {/* 3. BLOQUE 10% - REF BS BCV EQ $ */}
              {(Number(settlementModalData.comm10GrossUsd) > 0 ||
                Number(settlementModalData.hierarchyUsd10) > 0 ||
                Number(settlementModalData.valesDeduction10Usd) > 0 ||
                Number(settlementModalData.penDeduction10) > 0) && (
                <div
                  style={{
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    padding: '12px',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    fontSize: '12px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      color: '#92400e',
                      fontWeight: 'bold',
                    }}
                  >
                    N.E. con {globalDiscount10}% (Ref Bs BCV Eq $)
                  </span>
                  <div
                    style={{
                      color: '#d97706',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Bruto Com. {globalDiscount10}%: </span>
                    <strong>
                      +${Number(settlementModalData.comm10GrossUsd).toFixed(2)}
                    </strong>
                  </div>
                  <div
                    style={{
                      color: '#1d4ed8',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Comisión Jerarquía ({globalDiscount10}%): </span>
                    <strong>
                      +$
                      {Number(settlementModalData.hierarchyUsd10 || 0).toFixed(
                        2
                      )}
                    </strong>
                  </div>
                  <div
                    style={{
                      color: '#b91c1c',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Vales {globalDiscount10}%: </span>
                    <strong>
                      -$
                      {Number(settlementModalData.valesDeduction10Usd).toFixed(
                        2
                      )}
                    </strong>
                  </div>
                  {Number(settlementModalData.penDeduction10) > 0 && (
                    <div
                      style={{
                        color: '#b91c1c',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>Penalizaciones: </span>
                      <strong>
                        -$
                        {Number(settlementModalData.penDeduction10).toFixed(2)}
                      </strong>
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: '900',
                      color: '#92400e',
                      borderTop: '1px solid #fde68a',
                      marginTop: '4px',
                      paddingTop: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Neto Eq ($): </span>
                    <span>
                      ${Number(settlementModalData.comm10NetUsd).toFixed(2)} USD
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: '4px',
                      paddingTop: '4px',
                      borderTop: '1px dashed #fde68a',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      color: '#92400e',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      Equivalente en Bs (Tasa {Number(bcvRateUsd).toFixed(2)}):
                    </span>
                    <span>
                      {formatBs(
                        Math.max(0, Number(settlementModalData.comm10NetUsd)) *
                          Number(bcvRateUsd)
                      )}{' '}
                      Bs.
                    </span>
                  </div>
                </div>
              )}
              {/* 4. BLOQUE 0% - REF BS BCV EQ $ */}
              {(Number(settlementModalData.comm0GrossUsd) > 0 ||
                Number(settlementModalData.hierarchyUsd0) > 0 ||
                Number(settlementModalData.valesDeduction0Usd) > 0 ||
                Number(settlementModalData.penDeduction0) > 0) && (
                <div
                  style={{
                    background: '#f3f4f6',
                    border: '1px solid #e5e7eb',
                    padding: '12px',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    fontSize: '12px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      color: '#374151',
                      fontWeight: 'bold',
                    }}
                  >
                    N.E. con {globalDiscount0}% (Ref Bs BCV Eq $)
                  </span>
                  <div
                    style={{
                      color: '#4b5563',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Bruto Com. {globalDiscount0}%: </span>
                    <strong>
                      +${Number(settlementModalData.comm0GrossUsd).toFixed(2)}
                    </strong>
                  </div>
                  <div
                    style={{
                      color: '#1d4ed8',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Comisión Jerarquía ({globalDiscount0}%): </span>
                    <strong>
                      +$
                      {Number(settlementModalData.hierarchyUsd0 || 0).toFixed(
                        2
                      )}
                    </strong>
                  </div>
                  <div
                    style={{
                      color: '#b91c1c',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Vales {globalDiscount0}%: </span>
                    <strong>
                      -$
                      {Number(settlementModalData.valesDeduction0Usd).toFixed(
                        2
                      )}
                    </strong>
                  </div>
                  {Number(settlementModalData.penDeduction0) > 0 && (
                    <div
                      style={{
                        color: '#b91c1c',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>Penalizaciones: </span>
                      <strong>
                        -${Number(settlementModalData.penDeduction0).toFixed(2)}
                      </strong>
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: '900',
                      color: '#374151',
                      borderTop: '1px solid #e5e7eb',
                      marginTop: '4px',
                      paddingTop: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Neto Eq ($): </span>
                    <span>
                      ${Number(settlementModalData.comm0NetUsd).toFixed(2)} USD
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: '4px',
                      paddingTop: '4px',
                      borderTop: '1px dashed #e5e7eb',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      color: '#374151',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      Equivalente en Bs (Tasa {Number(bcvRateUsd).toFixed(2)}):
                    </span>
                    <span>
                      {formatBs(
                        Math.max(0, Number(settlementModalData.comm0NetUsd)) *
                          Number(bcvRateUsd)
                      )}{' '}
                      Bs.
                    </span>
                  </div>
                </div>
              )}
            </div>
            {/* TOTALES FINALES ESTRICTOS */}
            <div
              style={{
                background: '#f9fafb',
                border: '1px solid #d1d5db',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '13px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '2px solid #111827',
                  paddingTop: '8px',
                  fontSize: '15px',
                  fontWeight: '900',
                  color:
                    Number(settlementModalData.totalEquivalentUsd) < 0
                      ? '#dc2626'
                      : '#059669',
                }}
              >
                <span>TOTAL A PAGAR ($): </span>
                <span>
                  ${Number(settlementModalData.totalEquivalentUsd).toFixed(2)}{' '}
                  USD
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '14px',
                  fontWeight: '800',
                  color: '#0369a1',
                }}
              >
                <span>TOTAL A PAGAR (Bs): </span>
                <span>
                  {formatBs(settlementModalData.totalNetoPagarBs)} Bs.
                </span>
              </div>
            </div>
            {/* BOTONES DE ACCIÓN */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <button
                type="button"
                onClick={() => setSettlementModalData(null)}
                style={{
                  padding: '10px 16px',
                  backgroundColor: '#4b5563',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={handlePayAndLiquidate}
                disabled={loading}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#059669',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '900',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <CheckCircle size={16} />{' '}
                {loading ? 'Procesando...' : 'Pagar y Liquidar'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Historial: Ver Factura Capturada */}
      {historyInvoiceModalData && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1300,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '2px solid #111827',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '750px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                borderBottom: '2px solid #111827',
                paddingBottom: '12px',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: '900', margin: 0 }}>
                Visualización Factura Histórica ({historyInvoiceModalData.id})
              </h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() =>
                    handlePrintCapturedInvoicePDF(historyInvoiceModalData)
                  }
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#881337',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Download size={14} /> Descargar PDF
                </button>
                <button
                  onClick={() => setHistoryInvoiceModalData(null)}
                  style={{
                    background: '#111827',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                >
                  Cerrar
                </button>
              </div>
            </div>
            <div
              dangerouslySetInnerHTML={{
                __html:
                  historyInvoiceModalData.capturedHTML ||
                  '<p>Sin HTML guardado.</p>',
              }}
            />
          </div>
        </div>
      )}
      {/* MODAL FLOTANTE DE NOTIFICACIONES DE ABONO */}
      <div
        id="notif-modal-popup"
        style={{
          display: 'none',
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1400,
          padding: '16px',
        }}
        onClick={(e) => {
          if (e.target.id === 'notif-modal-popup') {
            e.currentTarget.style.display = 'none';
          }
        }}
      >
        <div
          style={{
            backgroundColor: '#fff',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '650px',
            padding: '20px',
            maxHeight: '80vh',
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
              borderBottom: '1px solid #e5e7eb',
              paddingBottom: '10px',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
              Notificaciones de Abono Pendientes
            </h3>
            <button
              onClick={() => {
                const el = document.getElementById('notif-modal-popup');
                if (el) el.style.display = 'none';
              }}
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>
          {paymentNotifications.filter((n) => n.status === 'pending').length ===
          0 ? (
            <p style={{ color: '#6b7280', fontSize: '13px' }}>
              No hay notificaciones de abono pendientes.
            </p>
          ) : (
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              {paymentNotifications
                .filter((n) => n.status === 'pending')
                .map((notif) => (
                  <div
                    key={notif.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      padding: '10px',
                      borderRadius: '6px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: '#f9fafb',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '12px' }}>
                        {notif.client?.name ||
                          notif.client_name ||
                          notif.order?.client?.name ||
                          'Cliente'}{' '}
                        —{' '}
                        {Array.isArray(notif.notes_breakdown) &&
                        notif.notes_breakdown.length > 0
                          ? `${
                              notif.notes_breakdown.length
                            } N.E. (#${notif.notes_breakdown
                              .map((b) => b.transaction_number || 'S/N')
                              .join(', #')})`
                          : `N.E. #${notif.order?.transaction_number || 'S/N'}`}
                      </strong>
                      <p
                        style={{
                          margin: '2px 0',
                          fontSize: '11px',
                          color: '#4b5563',
                        }}
                      >
                        Vendedor: {notif.seller?.full_name || 'Vendedor'} |
                        Monto: ${Number(notif.amount_usd || 0).toFixed(2)}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => handleOpenViewNotifModal(notif)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#1e40af',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                        }}
                      >
                        Ver Notif.
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
      {/* MODAL VER DETALLE NOTIFICACIÓN */}
      {viewNotifModalData &&
        (() => {
          const {
            saldoAnterior,
            abonoActual,
            totalDisponible,
            totalAsignado,
            saldoSobrante,
            montoDevuelto,
            saldoRestanteCliente,
          } = getNotifTotalsSummary(
            viewNotifModalData,
            notifReviewNotes,
            notifClientCredit
          );
          const clientDisplay =
            viewNotifModalData.client?.name ||
            viewNotifModalData.client_name ||
            viewNotifModalData.order?.client?.name ||
            'N/A';

          return (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1500,
                padding: '16px',
              }}
            >
              <div
                style={{
                  backgroundColor: duplicateWarning ? '#fef2f2' : '#ffffff',
                  border: duplicateWarning ? '2px solid #dc2626' : 'none',
                  borderRadius: '12px',
                  width: '100%',
                  maxWidth: '760px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  padding: '24px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px',
                    borderBottom: duplicateWarning
                      ? '1px solid #fecaca'
                      : '1px solid #e5e7eb',
                    paddingBottom: '12px',
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontSize: '16px',
                      fontWeight: '900',
                      color: duplicateWarning ? '#991b1b' : '#111827',
                    }}
                  >
                    Revisión Detallada de Abono
                  </h3>
                  <button
                    onClick={() => {
                      setViewNotifModalData(null);
                      setNotifReviewNotes([]);
                      setDuplicateWarning(null);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>
                {duplicateWarning && (
                  <div
                    style={{
                      backgroundColor: '#fee2e2',
                      border: '1px solid #fca5a5',
                      borderRadius: '6px',
                      padding: '12px',
                      marginBottom: '16px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                    }}
                  >
                    <style>{`@keyframes apifenixPulseWarn { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.35); } }`}</style>
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-block',
                          fontSize: '18px',
                          lineHeight: 1,
                          animation:
                            'apifenixPulseWarn 1.1s ease-in-out infinite',
                        }}
                      >
                        ⚠️
                      </span>
                    </div>
                    <div
                      style={{ fontSize: '12px', color: '#991b1b', flex: 1 }}
                    >
                      <strong>PAGO DUPLICADO DETECTADO</strong>
                      <p style={{ margin: '4px 0 6px 0' }}>
                        Ya existe un pago con este monto y referencia registrado
                        el <strong>{duplicateWarning.date}</strong>
                        {duplicateWarning.client_name
                          ? ` (${duplicateWarning.client_name} — Folio #${
                              duplicateWarning.transaction_folio || 'N/A'
                            })`
                          : ''}
                        .
                      </p>
                      {duplicateWarning.receipt_image_url ? (
                        <button
                          type="button"
                          onClick={() =>
                            setImagePreviewModal(
                              duplicateWarning.receipt_image_url
                            )
                          }
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 10px',
                            backgroundColor: '#FFFFFF',
                            color: '#DC2626',
                            border: '1px solid #FCA5A5',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: '700',
                            cursor: 'pointer',
                          }}
                        >
                          <ImageIcon size={13} /> Ver Comprobante Duplicado
                        </button>
                      ) : (
                        <span style={{ fontSize: '11px', fontStyle: 'italic' }}>
                          El registro previo no tiene comprobante adjunto.
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {(() => {
                  const isBsMethod =
                    viewNotifModalData.payment_method === 'Pago Móvil' ||
                    viewNotifModalData.payment_method === 'Transferencia Bs';
                  return (
                    <>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns:
                            'repeat(auto-fit, minmax(155px, 1fr))',
                          gap: '12px',
                          fontSize: '13px',
                          backgroundColor: '#F9FAFB',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid #E5E7EB',
                          marginBottom: '14px',
                        }}
                      >
                        <div>
                          <span
                            style={{
                              color: '#6b7280',
                              fontSize: '11px',
                              display: 'block',
                            }}
                          >
                            CLIENTE
                          </span>
                          <strong>{clientDisplay}</strong>
                        </div>
                        <div>
                          <span
                            style={{
                              color: '#6b7280',
                              fontSize: '11px',
                              display: 'block',
                            }}
                          >
                            VENDEDOR
                          </span>
                          <strong>
                            {viewNotifModalData.seller?.full_name || 'N/A'}
                          </strong>
                        </div>

                        <div>
                          <span
                            style={{
                              color: '#6b7280',
                              fontSize: '11px',
                              display: 'block',
                            }}
                          >
                            FECHA PAGO
                          </span>
                          {notifEditMode ? (
                            <input
                              type="date"
                              max={getLocalTodayDate()}
                              value={viewNotifModalData.payment_date || ''}
                              onChange={(e) =>
                                setViewNotifModalData({
                                  ...viewNotifModalData,
                                  payment_date: e.target.value,
                                })
                              }
                              style={{
                                width: '100%',
                                padding: '5px 6px',
                                borderRadius: '6px',
                                border: '1px solid #D1D5DB',
                                fontSize: '12px',
                                boxSizing: 'border-box',
                              }}
                            />
                          ) : (
                            <strong>
                              {viewNotifModalData.payment_date || 'N/A'}
                            </strong>
                          )}
                        </div>

                        <div>
                          <span
                            style={{
                              color: '#6b7280',
                              fontSize: '11px',
                              display: 'block',
                            }}
                          >
                            MÉTODO
                          </span>
                          {notifEditMode ? (
                            <select
                              value={viewNotifModalData.payment_method || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                const nextIsBs =
                                  val === 'Pago Móvil' ||
                                  val === 'Transferencia Bs';
                                let nextRef =
                                  viewNotifModalData.reference_number || '';
                                if (val === 'Efectivo $') {
                                  nextRef = '';
                                } else if (val !== 'Zelle') {
                                  nextRef = String(nextRef)
                                    .replace(/\D/g, '')
                                    .slice(0, 4);
                                }
                                setViewNotifModalData({
                                  ...viewNotifModalData,
                                  payment_method: val,
                                  reference_number: nextRef,
                                  exchange_rate: nextIsBs
                                    ? viewNotifModalData.exchange_rate || ''
                                    : null,
                                  amount_bs: nextIsBs
                                    ? viewNotifModalData.amount_bs || ''
                                    : null,
                                  origin_bank: nextIsBs
                                    ? viewNotifModalData.origin_bank || ''
                                    : null,
                                  destination_bank: nextIsBs
                                    ? viewNotifModalData.destination_bank || ''
                                    : null,
                                  amount_usd: nextIsBs
                                    ? Number(viewNotifModalData.exchange_rate) >
                                        0 &&
                                      Number(viewNotifModalData.amount_bs) > 0
                                      ? (
                                          Number(viewNotifModalData.amount_bs) /
                                          Number(
                                            viewNotifModalData.exchange_rate
                                          )
                                        ).toFixed(2)
                                      : ''
                                    : viewNotifModalData.amount_usd,
                                });
                              }}
                              style={{
                                width: '100%',
                                padding: '5px 6px',
                                borderRadius: '6px',
                                border: '1px solid #D1D5DB',
                                fontSize: '12px',
                                backgroundColor: '#FFFFFF',
                              }}
                            >
                              <option value="">-- Método --</option>
                              <option value="Efectivo $">Efectivo ($)</option>
                              <option value="Binance">Binance</option>
                              <option value="Zelle">Zelle</option>
                              <option value="Pago Móvil">
                                Pago Móvil (Bs)
                              </option>
                              <option value="Transferencia Bs">
                                Transferencia Bs
                              </option>
                            </select>
                          ) : (
                            <strong>
                              {viewNotifModalData.payment_method || 'N/A'}
                            </strong>
                          )}
                        </div>

                        {isBsMethod && (
                          <>
                            <div>
                              <span
                                style={{
                                  color: '#6b7280',
                                  fontSize: '11px',
                                  display: 'block',
                                }}
                              >
                                TASA (Bs/$)
                              </span>
                              {notifEditMode ? (
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0.01"
                                  value={viewNotifModalData.exchange_rate || ''}
                                  onChange={(e) => {
                                    const tasaRaw = e.target.value;
                                    const tasaNum = parseFloat(tasaRaw);
                                    const bsNum = parseFloat(
                                      viewNotifModalData.amount_bs
                                    );
                                    const calcUsd =
                                      tasaNum > 0 && bsNum > 0
                                        ? (bsNum / tasaNum).toFixed(2)
                                        : '';
                                    setViewNotifModalData({
                                      ...viewNotifModalData,
                                      exchange_rate: tasaRaw,
                                      amount_usd: calcUsd,
                                    });
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '5px 6px',
                                    borderRadius: '6px',
                                    border: '1px solid #D1D5DB',
                                    fontSize: '12px',
                                    boxSizing: 'border-box',
                                  }}
                                />
                              ) : (
                                <strong style={{ color: '#1E40AF' }}>
                                  {Number(
                                    viewNotifModalData.exchange_rate || 0
                                  ).toFixed(2)}{' '}
                                  Bs/$
                                </strong>
                              )}
                            </div>
                            <div>
                              <span
                                style={{
                                  color: '#6b7280',
                                  fontSize: '11px',
                                  display: 'block',
                                }}
                              >
                                MONTO EN Bs
                              </span>
                              {notifEditMode ? (
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0.01"
                                  value={viewNotifModalData.amount_bs || ''}
                                  onChange={(e) => {
                                    const bsRaw = e.target.value;
                                    const bsNum = parseFloat(bsRaw);
                                    const tasaNum = parseFloat(
                                      viewNotifModalData.exchange_rate
                                    );
                                    const calcUsd =
                                      tasaNum > 0 && bsNum > 0
                                        ? (bsNum / tasaNum).toFixed(2)
                                        : '';
                                    setViewNotifModalData({
                                      ...viewNotifModalData,
                                      amount_bs: bsRaw,
                                      amount_usd: calcUsd,
                                    });
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '5px 6px',
                                    borderRadius: '6px',
                                    border: '1px solid #D1D5DB',
                                    fontSize: '12px',
                                    boxSizing: 'border-box',
                                  }}
                                />
                              ) : (
                                <strong style={{ color: '#1E40AF' }}>
                                  {Number(
                                    viewNotifModalData.amount_bs || 0
                                  ).toFixed(2)}{' '}
                                  Bs
                                </strong>
                              )}
                            </div>
                            <div>
                              <span
                                style={{
                                  color: '#6b7280',
                                  fontSize: '11px',
                                  display: 'block',
                                }}
                              >
                                CUENTA ORIGEN
                              </span>
                              {notifEditMode ? (
                                <select
                                  value={viewNotifModalData.origin_bank || ''}
                                  onChange={(e) =>
                                    setViewNotifModalData({
                                      ...viewNotifModalData,
                                      origin_bank: e.target.value,
                                    })
                                  }
                                  style={{
                                    width: '100%',
                                    padding: '5px 6px',
                                    borderRadius: '6px',
                                    border: '1px solid #D1D5DB',
                                    fontSize: '11px',
                                    backgroundColor: '#FFFFFF',
                                  }}
                                >
                                  <option value="">-- Banco origen --</option>
                                  {VENEZUELAN_BANKS.map((b) => (
                                    <option key={`v-orig-${b}`} value={b}>
                                      {b}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <strong>
                                  {viewNotifModalData.origin_bank || 'N/A'}
                                </strong>
                              )}
                            </div>
                            <div>
                              <span
                                style={{
                                  color: '#6b7280',
                                  fontSize: '11px',
                                  display: 'block',
                                }}
                              >
                                CUENTA DESTINO
                              </span>
                              {notifEditMode ? (
                                <select
                                  value={
                                    viewNotifModalData.destination_bank || ''
                                  }
                                  onChange={(e) =>
                                    setViewNotifModalData({
                                      ...viewNotifModalData,
                                      destination_bank: e.target.value,
                                    })
                                  }
                                  style={{
                                    width: '100%',
                                    padding: '5px 6px',
                                    borderRadius: '6px',
                                    border: '1px solid #D1D5DB',
                                    fontSize: '11px',
                                    backgroundColor: '#FFFFFF',
                                  }}
                                >
                                  <option value="">-- Banco destino --</option>
                                  {VENEZUELAN_BANKS.map((b) => (
                                    <option key={`v-dest-${b}`} value={b}>
                                      {b}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <strong>
                                  {viewNotifModalData.destination_bank || 'N/A'}
                                </strong>
                              )}
                            </div>
                          </>
                        )}

                        <div>
                          <span
                            style={{
                              color: '#6b7280',
                              fontSize: '11px',
                              display: 'block',
                            }}
                          >
                            MONTO PAGO ($)
                          </span>
                          {notifEditMode && !isBsMethod ? (
                            <input
                              type="number"
                              step="0.01"
                              min="0.01"
                              value={viewNotifModalData.amount_usd || ''}
                              onChange={(e) =>
                                setViewNotifModalData({
                                  ...viewNotifModalData,
                                  amount_usd: e.target.value,
                                })
                              }
                              style={{
                                width: '100%',
                                padding: '5px 6px',
                                borderRadius: '6px',
                                border: '1px solid #D1D5DB',
                                fontSize: '12px',
                                fontWeight: '700',
                                boxSizing: 'border-box',
                              }}
                            />
                          ) : (
                            <strong
                              style={{
                                fontSize: '15px',
                                color: duplicateWarning ? '#dc2626' : '#059669',
                              }}
                            >
                              ${abonoActual.toFixed(2)}
                            </strong>
                          )}
                        </div>

                        <div>
                          <span
                            style={{
                              color: '#6b7280',
                              fontSize: '11px',
                              display: 'block',
                            }}
                          >
                            N° REFERENCIA
                          </span>
                          {notifEditMode ? (
                            <input
                              type="text"
                              inputMode={
                                viewNotifModalData.payment_method === 'Zelle'
                                  ? 'text'
                                  : 'numeric'
                              }
                              maxLength={4}
                              value={viewNotifModalData.reference_number || ''}
                              onChange={(e) => {
                                const raw = e.target.value;
                                const formatted =
                                  viewNotifModalData.payment_method === 'Zelle'
                                    ? raw
                                        .replace(/[^a-zA-Z0-9]/g, '')
                                        .toUpperCase()
                                        .slice(0, 4)
                                    : raw.replace(/\D/g, '').slice(0, 4);
                                setViewNotifModalData({
                                  ...viewNotifModalData,
                                  reference_number: formatted,
                                });
                              }}
                              placeholder={
                                viewNotifModalData.payment_method ===
                                'Efectivo $'
                                  ? 'Opcional'
                                  : '4 car.'
                              }
                              style={{
                                width: '100%',
                                padding: '5px 6px',
                                borderRadius: '6px',
                                border: '1px solid #D1D5DB',
                                fontSize: '12px',
                                fontFamily: 'monospace',
                                boxSizing: 'border-box',
                              }}
                            />
                          ) : (
                            <strong
                              style={{
                                fontFamily: 'monospace',
                                color: duplicateWarning ? '#dc2626' : '#111827',
                              }}
                            >
                              {viewNotifModalData.reference_number || 'S/R'}
                            </strong>
                          )}
                        </div>
                      </div>
                      {notifEditMode && (
                        <div style={{ marginBottom: '12px' }}>
                          <span
                            style={{
                              color: '#6b7280',
                              fontSize: '11px',
                              display: 'block',
                              marginBottom: '4px',
                            }}
                          >
                            NOTA / OBSERVACIÓN
                          </span>
                          <input
                            type="text"
                            value={viewNotifModalData.user_note || ''}
                            onChange={(e) =>
                              setViewNotifModalData({
                                ...viewNotifModalData,
                                user_note: e.target.value,
                              })
                            }
                            placeholder="Observación del abono..."
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              border: '1px solid #D1D5DB',
                              fontSize: '12px',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                      )}
                    </>
                  );
                })()}

                {(viewNotifModalData.user_note ||
                  viewNotifModalData.receipt_image_url) && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                      marginBottom: '14px',
                      padding: '10px 12px',
                      backgroundColor: '#FFFBEB',
                      border: '1px solid #FDE68A',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      {viewNotifModalData.user_note && (
                        <span>
                          <strong>Nota del vendedor:</strong> "
                          {viewNotifModalData.user_note}"
                        </span>
                      )}
                    </div>
                    {viewNotifModalData.receipt_image_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setImagePreviewModal(
                            viewNotifModalData.receipt_image_url
                          )
                        }
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 12px',
                          backgroundColor: '#eff6ff',
                          color: '#1d4ed8',
                          border: '1px solid #bfdbfe',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                        }}
                      >
                        <ImageIcon size={14} /> Ver Comprobante
                      </button>
                    )}
                  </div>
                )}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: '8px',
                    padding: '10px 12px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    marginBottom: '14px',
                    fontSize: '12px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: '#64748B',
                        fontWeight: '700',
                      }}
                    >
                      SALDO ANTERIOR
                    </div>
                    <strong style={{ fontSize: '15px', color: '#059669' }}>
                      ${saldoAnterior.toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: '#64748B',
                        fontWeight: '700',
                      }}
                    >
                      ABONO ACTUAL
                    </div>
                    <strong style={{ fontSize: '15px', color: '#0F172A' }}>
                      ${abonoActual.toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: '#64748B',
                        fontWeight: '700',
                      }}
                    >
                      TOTAL DISPONIBLE
                    </div>
                    <strong style={{ fontSize: '15px', color: '#1E40AF' }}>
                      ${totalDisponible.toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: '#64748B',
                        fontWeight: '700',
                      }}
                    >
                      ASIGNADO A NOTAS
                    </div>
                    <strong style={{ fontSize: '15px', color: '#2563EB' }}>
                      ${totalAsignado.toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: '#64748B',
                        fontWeight: '700',
                      }}
                    >
                      SALDO A GUARDAR
                    </div>
                    <strong
                      style={{
                        fontSize: '15px',
                        color: saldoRestanteCliente > 0 ? '#16A34A' : '#64748B',
                      }}
                    >
                      ${saldoRestanteCliente.toFixed(2)}
                    </strong>
                  </div>
                </div>

                {saldoSobrante > 0.009 && (
                  <div
                    style={{
                      backgroundColor: '#FFFBEB',
                      border: '1px solid #FDE68A',
                      color: '#78350F',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      marginBottom: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontWeight: '800',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={notifRefundEnabled}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setNotifRefundEnabled(checked);
                            setNotifRefundAmount(
                              checked ? saldoSobrante.toFixed(2) : ''
                            );
                          }}
                        />
                        Hacer devolución al cliente del saldo sobrante ($
                        {saldoSobrante.toFixed(2)})
                      </label>
                      {notifRefundEnabled && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <span style={{ fontWeight: '700' }}>
                            Monto devuelto ($):
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max={saldoSobrante}
                            value={notifRefundAmount}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === '') {
                                setNotifRefundAmount('');
                                return;
                              }
                              const num = parseFloat(raw);
                              if (!isNaN(num) && num > saldoSobrante) {
                                setNotifRefundAmount(saldoSobrante.toFixed(2));
                              } else {
                                setNotifRefundAmount(raw);
                              }
                            }}
                            style={{
                              width: '95px',
                              padding: '5px 8px',
                              borderRadius: '6px',
                              border: '1px solid #F59E0B',
                              fontWeight: '800',
                              backgroundColor: '#FFFFFF',
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <div style={{ fontWeight: '700' }}>
                      {montoDevuelto > 0.009 ? (
                        <>
                          💸 Se devolverá{' '}
                          <strong>${montoDevuelto.toFixed(2)}</strong> al
                          cliente.{' '}
                          {saldoRestanteCliente > 0.009 ? (
                            <>
                              Saldo restante que quedará a favor del cliente:{' '}
                              <strong>
                                ${saldoRestanteCliente.toFixed(2)}
                              </strong>
                              .
                            </>
                          ) : (
                            <>No quedará saldo a favor en el cliente ($0.00).</>
                          )}
                        </>
                      ) : (
                        <>
                          ℹ️ Quedará un saldo pendiente/a favor del cliente de{' '}
                          <strong>${saldoRestanteCliente.toFixed(2)}</strong>{' '}
                          sin asignar al aprobar este abono.
                        </>
                      )}
                    </div>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: '800',
                        color: '#111827',
                      }}
                    >
                      {notifEditMode
                        ? `Todas las notas abiertas del cliente (${notifReviewNotes.length})`
                        : `Notas incluidas en la solicitud (${
                            notifReviewNotes.filter((n) => n.selected !== false)
                              .length
                          })`}
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifEditMode((prev) => !prev)}
                      style={{
                        padding: '5px 10px',
                        backgroundColor: notifEditMode ? '#111827' : '#EFF6FF',
                        color: notifEditMode ? '#FFFFFF' : '#1D4ED8',
                        border: '1px solid #BFDBFE',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      {notifEditMode
                        ? '✓ Editando Solicitud'
                        : '✏️ Editar Solicitud (Ver todas las notas)'}
                    </button>
                  </div>
                  {notifReviewNotes
                    .filter((item) => notifEditMode || item.selected !== false)
                    .map((item) => {
                      const preview = computeAdminNotePreview(
                        item.total_base_usd,
                        item.applied_payment_discount,
                        item.applied_special_discount_usd,
                        item.previous_total_paid_usd,
                        item.previous_final_price_usd
                      );
                      const appliedNum = Number(
                        parseFloat(item.applied_amount_usd) || 0
                      );
                      const commNum = item.use_commission_discount
                        ? Number(parseFloat(item.commission_discount_usd) || 0)
                        : 0;
                      const remainingAfter = Math.max(
                        0,
                        Number(
                          (preview.newDebt - appliedNum - commNum).toFixed(2)
                        )
                      );
                      const willClose =
                        appliedNum + commNum > 0 && remainingAfter <= 0.009;

                      return (
                        <div
                          key={item.order_id}
                          style={{
                            border: '1px solid #D1D5DB',
                            borderRadius: '8px',
                            padding: '12px',
                            backgroundColor: '#FFFFFF',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '8px',
                            }}
                          >
                            <label
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '14px',
                                fontWeight: '900',
                                color: '#111827',
                                cursor: notifEditMode ? 'pointer' : 'default',
                              }}
                            >
                              {notifEditMode && (
                                <input
                                  type="checkbox"
                                  checked={item.selected !== false}
                                  onChange={(e) =>
                                    handleUpdateNotifReviewNote(
                                      item.order_id,
                                      'selected',
                                      e.target.checked
                                    )
                                  }
                                />
                              )}
                              N.E. #{item.transaction_number}
                            </label>
                            <span
                              style={{
                                padding: '3px 8px',
                                borderRadius: '999px',
                                fontSize: '11px',
                                fontWeight: '700',
                                backgroundColor: willClose
                                  ? '#DCFCE7'
                                  : '#DBEAFE',
                                color: willClose ? '#166534' : '#1E40AF',
                              }}
                            >
                              {willClose
                                ? '✓ Cerrará la Nota'
                                : 'Quedará Abonada'}
                            </span>
                          </div>

                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns:
                                'repeat(auto-fit, minmax(120px, 1fr))',
                              gap: '8px',
                              fontSize: '12px',
                              backgroundColor: '#F9FAFB',
                              padding: '8px',
                              borderRadius: '6px',
                            }}
                          >
                            <div>
                              <span style={{ color: '#6B7280' }}>
                                Total Base:
                              </span>{' '}
                              <strong>${preview.base.toFixed(2)}</strong>
                            </div>
                            <div>
                              <span style={{ color: '#6B7280' }}>
                                Nuevo Final:
                              </span>{' '}
                              <strong>${preview.newFinal.toFixed(2)}</strong>
                            </div>
                            <div>
                              <span style={{ color: '#6B7280' }}>
                                Ya Abonado:
                              </span>{' '}
                              <strong style={{ color: '#2563EB' }}>
                                ${preview.paid.toFixed(2)}
                              </strong>
                            </div>
                            <div>
                              <span style={{ color: '#6B7280' }}>
                                Deuda Previa:
                              </span>{' '}
                              <strong style={{ color: '#DC2626' }}>
                                ${preview.newDebt.toFixed(2)}
                              </strong>
                            </div>
                            <div>
                              <span style={{ color: '#6B7280' }}>
                                Faltaría:
                              </span>{' '}
                              <strong
                                style={{
                                  color: willClose ? '#16A34A' : '#B45309',
                                }}
                              >
                                ${remainingAfter.toFixed(2)}
                              </strong>
                            </div>
                          </div>

                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns:
                                'repeat(auto-fit, minmax(160px, 1fr))',
                              gap: '10px',
                              alignItems: 'end',
                            }}
                          >
                            <div>
                              <label
                                style={{
                                  display: 'block',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  marginBottom: '4px',
                                }}
                              >
                                % Descuento (Editable Admin)
                              </label>
                              <select
                                value={item.applied_payment_discount}
                                onChange={(e) =>
                                  handleUpdateNotifReviewNote(
                                    item.order_id,
                                    'applied_payment_discount',
                                    e.target.value
                                  )
                                }
                                style={{
                                  width: '100%',
                                  padding: '6px 8px',
                                  fontSize: '12px',
                                  border: '1px solid #F59E0B',
                                  borderRadius: '6px',
                                  backgroundColor: '#FEF3C7',
                                  color: '#78350F',
                                  fontWeight: '700',
                                }}
                              >
                                <option value="53.38">
                                  {globalDiscount53}% Pagará en $
                                </option>
                                <option value="23.08">
                                  {globalDiscount23}% Pagará en Bs BCV
                                </option>
                                <option value="10">
                                  {globalDiscount10}% Descuento Especial
                                </option>
                                <option value="0">
                                  {globalDiscount0}% Sin Descuento
                                </option>
                              </select>
                            </div>

                            <div>
                              <label
                                style={{
                                  display: 'block',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  marginBottom: '4px',
                                  color: '#7C3AED',
                                }}
                              >
                                Descuento Especial ($) — Solo Admin
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.applied_special_discount_usd}
                                onChange={(e) =>
                                  handleUpdateNotifReviewNote(
                                    item.order_id,
                                    'applied_special_discount_usd',
                                    e.target.value
                                  )
                                }
                                placeholder="0.00"
                                style={{
                                  width: '100%',
                                  padding: '6px 8px',
                                  borderRadius: '6px',
                                  border: '1px solid #DDD6FE',
                                  backgroundColor: '#F5F3FF',
                                  fontSize: '12px',
                                  boxSizing: 'border-box',
                                }}
                              />
                            </div>

                            <div>
                              <label
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  marginBottom: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(item.pay_full_debt)}
                                  onChange={(e) =>
                                    handleUpdateNotifReviewNote(
                                      item.order_id,
                                      'pay_full_debt',
                                      e.target.checked
                                    )
                                  }
                                />
                                Abonar toda la deuda
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.applied_amount_usd}
                                onChange={(e) =>
                                  handleUpdateNotifReviewNote(
                                    item.order_id,
                                    'applied_amount_usd',
                                    e.target.value
                                  )
                                }
                                placeholder="Monto ($)"
                                style={{
                                  width: '100%',
                                  padding: '6px 8px',
                                  borderRadius: '6px',
                                  border: '1px solid #D1D5DB',
                                  fontSize: '12px',
                                  boxSizing: 'border-box',
                                }}
                              />
                            </div>
                          </div>
                          {item.selected !== false && (
                            <div
                              style={{
                                backgroundColor: '#FEF3C7',
                                border: '1px solid #FDE68A',
                                borderRadius: '6px',
                                padding: '7px 10px',
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                              }}
                            >
                              <label
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  color: '#92400E',
                                  cursor: 'pointer',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(
                                    item.use_commission_discount
                                  )}
                                  onChange={(e) =>
                                    handleUpdateNotifReviewNote(
                                      item.order_id,
                                      'use_commission_discount',
                                      e.target.checked
                                    )
                                  }
                                />
                                Completar / descontar de comisiones del vendedor
                                (próx. ciclo)
                              </label>
                              {item.use_commission_discount && (
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: '11px',
                                      fontWeight: '700',
                                      color: '#92400E',
                                    }}
                                  >
                                    Monto ($):
                                  </span>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={item.commission_discount_usd || ''}
                                    onChange={(e) =>
                                      handleUpdateNotifReviewNote(
                                        item.order_id,
                                        'commission_discount_usd',
                                        e.target.value
                                      )
                                    }
                                    style={{
                                      width: '95px',
                                      padding: '4px 6px',
                                      borderRadius: '4px',
                                      border: '1px solid #F59E0B',
                                      fontSize: '12px',
                                      fontWeight: '700',
                                      backgroundColor: '#FFFFFF',
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginTop: '20px',
                    paddingTop: '16px',
                    borderTop: '1px solid #e5e7eb',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    onClick={() =>
                      handleDeletePaymentNotification(viewNotifModalData.id)
                    }
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#fee2e2',
                      color: '#dc2626',
                      border: '1px solid #fecaca',
                      borderRadius: '6px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Trash2 size={14} /> Desaprobar / Eliminar
                  </button>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() => {
                        setViewNotifModalData(null);
                        setNotifReviewNotes([]);
                        setDuplicateWarning(null);
                      }}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#f3f4f6',
                        color: '#374151',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      Cerrar
                    </button>
                    <button
                      onClick={() =>
                        handleApprovePaymentNotification(viewNotifModalData)
                      }
                      disabled={loading}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#059669',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <CheckCircle size={14} />
                      {loading ? 'Procesando...' : 'Procesar y Aprobar Abono'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      {/* MODAL EDITAR MONTO ABONADO */}
      {editAbonoModalData && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1500,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '400px',
              padding: '24px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}
          >
            <h3
              style={{
                margin: '0 0 16px 0',
                fontSize: '16px',
                fontWeight: '900',
              }}
            >
              Editar Monto Abonado
            </h3>
            <p
              style={{
                fontSize: '12px',
                color: '#6b7280',
                marginBottom: '12px',
              }}
            >
              N.E. #{editAbonoModalData.transaction_number} | Cliente:{' '}
              {editAbonoModalData.client?.name}
            </p>
            <div style={{ marginBottom: '16px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '700',
                  marginBottom: '4px',
                }}
              >
                Nuevo Monto Abonado ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={editAbonoAmount}
                onChange={(e) => setEditAbonoAmount(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  fontSize: '14px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  boxSizing: 'border-box',
                }}
              />
              <p
                style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}
              >
                Precio Final: $
                {Number(editAbonoModalData.final_price_usd).toFixed(2)}
              </p>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <button
                onClick={() => setEditAbonoModalData(null)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveEditedAbono}
                disabled={loading}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#111827',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                {loading ? 'Guardando...' : 'Actualizar Abono'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL DE ABONO MANUAL (ACCESO DIRECTO POR CLIENTE Y NOTA) */}
      {abonoModalNote &&
        (() => {
          const {
            saldoAnterior,
            abonoActual,
            totalDisponible,
            totalAsignado,
            saldoSobrante,
            montoDevuelto,
            saldoRestanteCliente,
          } = getManualAbonoSummary();

          return (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1600,
                padding: '16px',
              }}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  width: '100%',
                  maxWidth: '760px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  padding: '24px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                    borderBottom: '1px solid #E5E7EB',
                    paddingBottom: '10px',
                  }}
                >
                  <div>
                    <h2
                      style={{ fontSize: '18px', fontWeight: '900', margin: 0 }}
                    >
                      Registrar Abono —{' '}
                      {abonoModalNote.client?.name || 'Cliente'}
                    </h2>
                    <span style={{ fontSize: '12px', color: '#6B7280' }}>
                      Nota seleccionada:{' '}
                      <strong>N.E. #{abonoModalNote.transaction_number}</strong>{' '}
                      | Saldo a favor anterior:{' '}
                      <strong style={{ color: '#059669' }}>
                        ${saldoAnterior.toFixed(2)}
                      </strong>
                    </span>
                  </div>
                  <button
                    onClick={() => setAbonoModalNote(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                <form
                  onSubmit={handleRegisterManualAbono}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  {(() => {
                    const isBsMethod =
                      manualAbonoForm.payment_method === 'Pago Móvil' ||
                      manualAbonoForm.payment_method === 'Transferencia Bs';
                    const hasMethod = Boolean(manualAbonoForm.payment_method);

                    return (
                      <>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns:
                              'repeat(auto-fit, minmax(170px, 1fr))',
                            gap: '10px',
                          }}
                        >
                          <div>
                            <label
                              style={{
                                display: 'block',
                                fontSize: '12px',
                                fontWeight: '700',
                                marginBottom: '4px',
                              }}
                            >
                              Fecha del Pago *
                            </label>
                            <input
                              type="date"
                              required
                              max={getLocalTodayDate()}
                              value={manualAbonoForm.payment_date}
                              onChange={(e) =>
                                setManualAbonoForm({
                                  ...manualAbonoForm,
                                  payment_date: e.target.value,
                                })
                              }
                              style={{
                                width: '100%',
                                padding: '8px',
                                borderRadius: '6px',
                                border: '1px solid #d1d5db',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>

                          <div>
                            <label
                              style={{
                                display: 'block',
                                fontSize: '12px',
                                fontWeight: '700',
                                marginBottom: '4px',
                              }}
                            >
                              Método de Recepción *
                            </label>
                            <select
                              required
                              value={manualAbonoForm.payment_method}
                              onChange={(e) => {
                                const val = e.target.value;
                                let nextRef = manualAbonoForm.reference_number;
                                if (val === 'Efectivo $') {
                                  nextRef = '';
                                } else if (val !== 'Zelle') {
                                  nextRef = String(nextRef || '')
                                    .replace(/\D/g, '')
                                    .slice(0, 4);
                                }
                                const nextIsBs =
                                  val === 'Pago Móvil' ||
                                  val === 'Transferencia Bs';
                                setManualAbonoForm({
                                  ...manualAbonoForm,
                                  payment_method: val,
                                  reference_number: nextRef,
                                  exchange_rate: nextIsBs
                                    ? manualAbonoForm.exchange_rate
                                    : '',
                                  amount_bs: nextIsBs
                                    ? manualAbonoForm.amount_bs
                                    : '',
                                  origin_bank: nextIsBs
                                    ? manualAbonoForm.origin_bank
                                    : '',
                                  destination_bank: nextIsBs
                                    ? manualAbonoForm.destination_bank
                                    : '',
                                  amount_usd: nextIsBs
                                    ? ''
                                    : manualAbonoForm.amount_usd,
                                });
                              }}
                              style={{
                                width: '100%',
                                padding: '8px',
                                borderRadius: '6px',
                                border: '1px solid #d1d5db',
                                backgroundColor: '#ffffff',
                              }}
                            >
                              <option value="">-- Seleccionar método --</option>
                              <option value="Efectivo $">Efectivo ($)</option>
                              <option value="Binance">Binance</option>
                              <option value="Zelle">Zelle</option>
                              <option value="Pago Móvil">
                                Pago Móvil (Bs)
                              </option>
                              <option value="Transferencia Bs">
                                Transferencia Bs
                              </option>
                            </select>
                          </div>
                        </div>

                        <div
                          style={{
                            backgroundColor: isBsMethod ? '#FEF3C7' : '#EFF6FF',
                            border: isBsMethod
                              ? '1px solid #FDE68A'
                              : '1px solid #BFDBFE',
                            color: isBsMethod ? '#92400E' : '#1E40AF',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: '600',
                          }}
                        >
                          {!hasMethod
                            ? 'Seleccione primero el método de recepción para ingresar el monto del pago.'
                            : isBsMethod
                            ? 'Pago en Bolívares: Ingrese la tasa del día y el monto en Bs; el sistema calculará automáticamente el equivalente en dólares ($).'
                            : 'Importante: Para este método, el monto recibido debe ingresarse directamente en dólares ($).'}
                        </div>

                        {hasMethod && (
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns:
                                'repeat(auto-fit, minmax(150px, 1fr))',
                              gap: '10px',
                            }}
                          >
                            {isBsMethod ? (
                              <>
                                <div>
                                  <label
                                    style={{
                                      display: 'block',
                                      fontSize: '12px',
                                      fontWeight: '700',
                                      marginBottom: '4px',
                                    }}
                                  >
                                    Tasa (Bs / $) *
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    value={manualAbonoForm.exchange_rate}
                                    onChange={(e) => {
                                      const tasaRaw = e.target.value;
                                      const tasaNum = parseFloat(tasaRaw);
                                      const bsNum = parseFloat(
                                        manualAbonoForm.amount_bs
                                      );
                                      const calcUsd =
                                        tasaNum > 0 && bsNum > 0
                                          ? (bsNum / tasaNum).toFixed(2)
                                          : '';
                                      setManualAbonoForm({
                                        ...manualAbonoForm,
                                        exchange_rate: tasaRaw,
                                        amount_usd: calcUsd,
                                      });
                                    }}
                                    placeholder="Ej: 50.00"
                                    style={{
                                      width: '100%',
                                      padding: '8px',
                                      borderRadius: '6px',
                                      border: '1px solid #d1d5db',
                                      boxSizing: 'border-box',
                                    }}
                                  />
                                </div>
                                <div>
                                  <label
                                    style={{
                                      display: 'block',
                                      fontSize: '12px',
                                      fontWeight: '700',
                                      marginBottom: '4px',
                                    }}
                                  >
                                    Monto en Bs *
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    value={manualAbonoForm.amount_bs}
                                    onChange={(e) => {
                                      const bsRaw = e.target.value;
                                      const bsNum = parseFloat(bsRaw);
                                      const tasaNum = parseFloat(
                                        manualAbonoForm.exchange_rate
                                      );
                                      const calcUsd =
                                        tasaNum > 0 && bsNum > 0
                                          ? (bsNum / tasaNum).toFixed(2)
                                          : '';
                                      setManualAbonoForm({
                                        ...manualAbonoForm,
                                        amount_bs: bsRaw,
                                        amount_usd: calcUsd,
                                      });
                                    }}
                                    placeholder="0.00"
                                    style={{
                                      width: '100%',
                                      padding: '8px',
                                      borderRadius: '6px',
                                      border: '1px solid #d1d5db',
                                      boxSizing: 'border-box',
                                    }}
                                  />
                                </div>
                                <div>
                                  <label
                                    style={{
                                      display: 'block',
                                      fontSize: '12px',
                                      fontWeight: '700',
                                      marginBottom: '4px',
                                    }}
                                  >
                                    Monto Recibido ($)
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    readOnly
                                    value={manualAbonoForm.amount_usd}
                                    placeholder="0.00"
                                    style={{
                                      width: '100%',
                                      padding: '8px',
                                      borderRadius: '6px',
                                      border: '1px solid #d1d5db',
                                      backgroundColor: '#F3F4F6',
                                      fontWeight: '800',
                                      boxSizing: 'border-box',
                                      cursor: 'not-allowed',
                                    }}
                                  />
                                </div>
                                <div>
                                  <label
                                    style={{
                                      display: 'block',
                                      fontSize: '12px',
                                      fontWeight: '700',
                                      marginBottom: '4px',
                                    }}
                                  >
                                    Cuenta Origen (Banco) *
                                  </label>
                                  <select
                                    required
                                    value={manualAbonoForm.origin_bank}
                                    onChange={(e) =>
                                      setManualAbonoForm({
                                        ...manualAbonoForm,
                                        origin_bank: e.target.value,
                                      })
                                    }
                                    style={{
                                      width: '100%',
                                      padding: '8px',
                                      borderRadius: '6px',
                                      border: '1px solid #d1d5db',
                                      backgroundColor: '#ffffff',
                                    }}
                                  >
                                    <option value="">-- Banco origen --</option>
                                    {VENEZUELAN_BANKS.map((b) => (
                                      <option key={`m-orig-${b}`} value={b}>
                                        {b}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label
                                    style={{
                                      display: 'block',
                                      fontSize: '12px',
                                      fontWeight: '700',
                                      marginBottom: '4px',
                                    }}
                                  >
                                    Cuenta Destino (Banco) *
                                  </label>
                                  <select
                                    required
                                    value={manualAbonoForm.destination_bank}
                                    onChange={(e) =>
                                      setManualAbonoForm({
                                        ...manualAbonoForm,
                                        destination_bank: e.target.value,
                                      })
                                    }
                                    style={{
                                      width: '100%',
                                      padding: '8px',
                                      borderRadius: '6px',
                                      border: '1px solid #d1d5db',
                                      backgroundColor: '#ffffff',
                                    }}
                                  >
                                    <option value="">
                                      -- Banco destino --
                                    </option>
                                    {VENEZUELAN_BANKS.map((b) => (
                                      <option key={`m-dest-${b}`} value={b}>
                                        {b}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </>
                            ) : (
                              <div>
                                <label
                                  style={{
                                    display: 'block',
                                    fontSize: '12px',
                                    fontWeight: '700',
                                    marginBottom: '4px',
                                  }}
                                >
                                  Monto Recibido ($) *
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0.01"
                                  required
                                  value={manualAbonoForm.amount_usd}
                                  onChange={(e) =>
                                    setManualAbonoForm({
                                      ...manualAbonoForm,
                                      amount_usd: e.target.value,
                                    })
                                  }
                                  placeholder="0.00"
                                  style={{
                                    width: '100%',
                                    padding: '8px',
                                    borderRadius: '6px',
                                    border: '1px solid #d1d5db',
                                    boxSizing: 'border-box',
                                  }}
                                />
                              </div>
                            )}

                            <div>
                              <label
                                style={{
                                  display: 'block',
                                  fontSize: '12px',
                                  fontWeight: '700',
                                  marginBottom: '4px',
                                }}
                              >
                                {manualAbonoForm.payment_method === 'Efectivo $'
                                  ? 'N° Referencia (Opcional)'
                                  : manualAbonoForm.payment_method === 'Zelle'
                                  ? 'Confirmación Zelle (4 car.) *'
                                  : 'N° Referencia (4 dígitos) *'}
                              </label>
                              <input
                                type="text"
                                inputMode={
                                  manualAbonoForm.payment_method === 'Zelle'
                                    ? 'text'
                                    : 'numeric'
                                }
                                maxLength={4}
                                required={
                                  manualAbonoForm.payment_method !==
                                  'Efectivo $'
                                }
                                value={manualAbonoForm.reference_number}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const formatted =
                                    manualAbonoForm.payment_method === 'Zelle'
                                      ? raw
                                          .replace(/[^a-zA-Z0-9]/g, '')
                                          .toUpperCase()
                                          .slice(0, 4)
                                      : raw.replace(/\D/g, '').slice(0, 4);
                                  setManualAbonoForm({
                                    ...manualAbonoForm,
                                    reference_number: formatted,
                                  });
                                }}
                                placeholder={
                                  manualAbonoForm.payment_method ===
                                  'Efectivo $'
                                    ? 'Opcional'
                                    : manualAbonoForm.payment_method === 'Zelle'
                                    ? 'Ej: A1B2'
                                    : 'Ej: 1234'
                                }
                                style={{
                                  width: '100%',
                                  padding: '8px',
                                  borderRadius: '6px',
                                  border: '1px solid #d1d5db',
                                  boxSizing: 'border-box',
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '700',
                        marginBottom: '4px',
                        color: '#dc2626',
                      }}
                    >
                      {manualAbonoForm.payment_method === 'Efectivo $'
                        ? 'Adjuntar Foto de los Billetes *'
                        : 'Adjuntar Comprobante *'}
                    </label>
                    <input
                      type="file"
                      id="manual_abono_file_input"
                      accept="image/*,.pdf"
                      onChange={async (e) => {
                        const selected = e.target.files && e.target.files[0];
                        if (!selected) {
                          setManualAbonoFile(null);
                          return;
                        }
                        try {
                          const buf = await selected.arrayBuffer();
                          const ext = (
                            selected.name.split('.').pop() || 'jpg'
                          ).toLowerCase();
                          const mime =
                            selected.type ||
                            (ext === 'pdf'
                              ? 'application/pdf'
                              : `image/${ext === 'jpg' ? 'jpeg' : ext}`);
                          setManualAbonoFile(
                            new File([buf], selected.name, {
                              type: mime,
                              lastModified: selected.lastModified || Date.now(),
                            })
                          );
                        } catch {
                          alert(
                            'No se pudo leer el archivo seleccionado. Intente nuevamente.'
                          );
                        }
                      }}
                      style={{ display: 'none' }}
                    />
                    <label
                      htmlFor="manual_abono_file_input"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '9px 14px',
                        backgroundColor: manualAbonoFile
                          ? '#F0FDF4'
                          : '#F9FAFB',
                        color: manualAbonoFile ? '#166534' : '#374151',
                        border: `1px solid ${
                          manualAbonoFile ? '#86EFAC' : '#D1D5DB'
                        }`,
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        width: '100%',
                        boxSizing: 'border-box',
                        justifyContent: 'center',
                      }}
                    >
                      <Upload
                        size={14}
                        style={{
                          color: manualAbonoFile ? '#16A34A' : '#6B7280',
                        }}
                      />
                      <span>
                        {manualAbonoFile
                          ? manualAbonoFile.name
                          : 'Seleccionar archivo'}
                      </span>
                    </label>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fit, minmax(120px, 1fr))',
                      gap: '8px',
                      padding: '10px 12px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: '10px',
                          color: '#64748B',
                          fontWeight: '700',
                        }}
                      >
                        SALDO ANTERIOR
                      </div>
                      <strong style={{ fontSize: '15px', color: '#059669' }}>
                        ${saldoAnterior.toFixed(2)}
                      </strong>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '10px',
                          color: '#64748B',
                          fontWeight: '700',
                        }}
                      >
                        ABONO ACTUAL
                      </div>
                      <strong style={{ fontSize: '15px', color: '#0F172A' }}>
                        ${abonoActual.toFixed(2)}
                      </strong>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '10px',
                          color: '#64748B',
                          fontWeight: '700',
                        }}
                      >
                        TOTAL DISPONIBLE
                      </div>
                      <strong style={{ fontSize: '15px', color: '#1E40AF' }}>
                        ${totalDisponible.toFixed(2)}
                      </strong>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '10px',
                          color: '#64748B',
                          fontWeight: '700',
                        }}
                      >
                        ASIGNADO A NOTAS
                      </div>
                      <strong style={{ fontSize: '15px', color: '#2563EB' }}>
                        ${totalAsignado.toFixed(2)}
                      </strong>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '10px',
                          color: '#64748B',
                          fontWeight: '700',
                        }}
                      >
                        SALDO A GUARDAR
                      </div>
                      <strong
                        style={{
                          fontSize: '15px',
                          color:
                            saldoRestanteCliente > 0 ? '#16A34A' : '#64748B',
                        }}
                      >
                        ${saldoRestanteCliente.toFixed(2)}
                      </strong>
                    </div>
                  </div>

                  {saldoSobrante > 0.009 && (
                    <div
                      style={{
                        backgroundColor: '#FFFBEB',
                        border: '1px solid #FDE68A',
                        color: '#78350F',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '8px',
                        }}
                      >
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontWeight: '800',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={manualRefundEnabled}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setManualRefundEnabled(checked);
                              setManualRefundAmount(
                                checked ? saldoSobrante.toFixed(2) : ''
                              );
                            }}
                          />
                          Hacer devolución al cliente del saldo sobrante ($
                          {saldoSobrante.toFixed(2)})
                        </label>
                        {manualRefundEnabled && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <span style={{ fontWeight: '700' }}>
                              Monto devuelto ($):
                            </span>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              max={saldoSobrante}
                              value={manualRefundAmount}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === '') {
                                  setManualRefundAmount('');
                                  return;
                                }
                                const num = parseFloat(raw);
                                if (!isNaN(num) && num > saldoSobrante) {
                                  setManualRefundAmount(
                                    saldoSobrante.toFixed(2)
                                  );
                                } else {
                                  setManualRefundAmount(raw);
                                }
                              }}
                              style={{
                                width: '95px',
                                padding: '5px 8px',
                                borderRadius: '6px',
                                border: '1px solid #F59E0B',
                                fontWeight: '800',
                                backgroundColor: '#FFFFFF',
                              }}
                            />
                          </div>
                        )}
                      </div>
                      <div style={{ fontWeight: '700' }}>
                        {montoDevuelto > 0.009 ? (
                          <>
                            💸 Se devolverá{' '}
                            <strong>${montoDevuelto.toFixed(2)}</strong> al
                            cliente.{' '}
                            {saldoRestanteCliente > 0.009 ? (
                              <>
                                Saldo restante que quedará a favor del cliente:{' '}
                                <strong>
                                  ${saldoRestanteCliente.toFixed(2)}
                                </strong>
                                .
                              </>
                            ) : (
                              <>
                                No quedará saldo a favor en el cliente ($0.00).
                              </>
                            )}
                          </>
                        ) : (
                          <>
                            ℹ️ Quedará un saldo pendiente/a favor del cliente de{' '}
                            <strong>${saldoRestanteCliente.toFixed(2)}</strong>{' '}
                            sin asignar al guardar este abono.
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '800',
                        color: '#111827',
                      }}
                    >
                      Notas Abiertas del Cliente (
                      {manualAbonoClientNotes.length})
                    </div>
                    {manualAbonoClientNotes.map((nota) => {
                      const sel = manualAbonoSelections[nota.id] || {
                        selected: false,
                        applied_payment_discount: String(
                          nota.payment_discount || '53.38'
                        ),
                        applied_special_discount_usd: String(
                          Number(nota.special_discount_usd || 0)
                        ),
                        pay_full_debt: false,
                        applied_amount_usd: '',
                      };
                      const preview = computeAdminNotePreview(
                        nota.total_base_usd,
                        sel.applied_payment_discount,
                        sel.applied_special_discount_usd,
                        nota.total_paid_usd,
                        nota.final_price_usd
                      );
                      const appliedNum = Number(
                        parseFloat(sel.applied_amount_usd) || 0
                      );
                      const commNum = sel.use_commission_discount
                        ? Number(parseFloat(sel.commission_discount_usd) || 0)
                        : 0;
                      const remainingAfter = Math.max(
                        0,
                        Number(
                          (preview.newDebt - appliedNum - commNum).toFixed(2)
                        )
                      );
                      const willClose =
                        sel.selected &&
                        appliedNum + commNum > 0 &&
                        remainingAfter <= 0.009;

                      return (
                        <div
                          key={nota.id}
                          style={{
                            border: sel.selected
                              ? '2px solid #059669'
                              : '1px solid #E5E7EB',
                            borderRadius: '8px',
                            padding: '10px',
                            backgroundColor: sel.selected
                              ? '#F0FDF4'
                              : '#FFFFFF',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <label
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontWeight: '900',
                                fontSize: '13px',
                                cursor: 'pointer',
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={Boolean(sel.selected)}
                                onChange={(e) =>
                                  handleUpdateManualAbonoSelection(
                                    nota,
                                    'selected',
                                    e.target.checked
                                  )
                                }
                              />
                              N.E. #{nota.transaction_number}
                              {nota.id === abonoModalNote.id && (
                                <span
                                  style={{
                                    fontSize: '10px',
                                    backgroundColor: '#D1FAE5',
                                    color: '#065F46',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                  }}
                                >
                                  Actual
                                </span>
                              )}
                            </label>
                            <span
                              style={{ fontSize: '11px', color: '#6B7280' }}
                            >
                              Total: ${preview.newFinal.toFixed(2)} | Abonado: $
                              {preview.paid.toFixed(2)} | Deuda:{' '}
                              <strong style={{ color: '#DC2626' }}>
                                ${preview.newDebt.toFixed(2)}
                              </strong>
                            </span>
                          </div>

                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns:
                                'repeat(auto-fit, minmax(150px, 1fr))',
                              gap: '8px',
                              alignItems: 'end',
                            }}
                          >
                            <div>
                              <label
                                style={{
                                  display: 'block',
                                  fontSize: '10px',
                                  fontWeight: '700',
                                  marginBottom: '2px',
                                }}
                              >
                                % Descuento
                              </label>
                              <select
                                value={sel.applied_payment_discount}
                                onChange={(e) =>
                                  handleUpdateManualAbonoSelection(
                                    nota,
                                    'applied_payment_discount',
                                    e.target.value
                                  )
                                }
                                style={{
                                  width: '100%',
                                  padding: '5px 6px',
                                  fontSize: '11px',
                                  border: '1px solid #F59E0B',
                                  borderRadius: '6px',
                                  backgroundColor: '#FEF3C7',
                                  fontWeight: '700',
                                }}
                              >
                                <option value="53.38">
                                  {globalDiscount53}% Pagará en $
                                </option>
                                <option value="23.08">
                                  {globalDiscount23}% Pagará en Bs BCV
                                </option>
                                <option value="10">
                                  {globalDiscount10}% Descuento Especial
                                </option>
                                <option value="0">
                                  {globalDiscount0}% Sin Descuento
                                </option>
                              </select>
                            </div>

                            <div>
                              <label
                                style={{
                                  display: 'block',
                                  fontSize: '10px',
                                  fontWeight: '700',
                                  marginBottom: '2px',
                                  color: '#7C3AED',
                                }}
                              >
                                Desc. Especial ($)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={sel.applied_special_discount_usd}
                                onChange={(e) =>
                                  handleUpdateManualAbonoSelection(
                                    nota,
                                    'applied_special_discount_usd',
                                    e.target.value
                                  )
                                }
                                style={{
                                  width: '100%',
                                  padding: '5px 6px',
                                  borderRadius: '6px',
                                  border: '1px solid #DDD6FE',
                                  backgroundColor: '#F5F3FF',
                                  fontSize: '11px',
                                  boxSizing: 'border-box',
                                }}
                              />
                            </div>

                            <div>
                              <label
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '10px',
                                  fontWeight: '700',
                                  marginBottom: '2px',
                                  cursor: 'pointer',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(sel.pay_full_debt)}
                                  onChange={(e) =>
                                    handleUpdateManualAbonoSelection(
                                      nota,
                                      'pay_full_debt',
                                      e.target.checked
                                    )
                                  }
                                />
                                Abonar toda la deuda
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                disabled={!sel.selected}
                                value={sel.applied_amount_usd}
                                onChange={(e) =>
                                  handleUpdateManualAbonoSelection(
                                    nota,
                                    'applied_amount_usd',
                                    e.target.value
                                  )
                                }
                                placeholder="Monto ($)"
                                style={{
                                  width: '100%',
                                  padding: '5px 6px',
                                  borderRadius: '6px',
                                  border: '1px solid #D1D5DB',
                                  fontSize: '11px',
                                  boxSizing: 'border-box',
                                }}
                              />
                            </div>

                            {sel.selected && (
                              <div
                                style={{ fontSize: '11px', fontWeight: '700' }}
                              >
                                Faltaría: ${remainingAfter.toFixed(2)}{' '}
                                <span
                                  style={{
                                    color: willClose ? '#16A34A' : '#2563EB',
                                  }}
                                >
                                  ({willClose ? 'Cerrará' : 'Abonada'})
                                </span>
                              </div>
                            )}
                          </div>
                          {sel.selected && (
                            <div
                              style={{
                                backgroundColor: '#FEF3C7',
                                border: '1px solid #FDE68A',
                                borderRadius: '6px',
                                padding: '6px 8px',
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                              }}
                            >
                              <label
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  color: '#92400E',
                                  cursor: 'pointer',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(sel.use_commission_discount)}
                                  onChange={(e) =>
                                    handleUpdateManualAbonoSelection(
                                      nota,
                                      'use_commission_discount',
                                      e.target.checked
                                    )
                                  }
                                />
                                Completar / descontar de comisiones del vendedor
                                (próx. ciclo)
                              </label>
                              {sel.use_commission_discount && (
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: '11px',
                                      fontWeight: '700',
                                      color: '#92400E',
                                    }}
                                  >
                                    Monto ($):
                                  </span>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={sel.commission_discount_usd || ''}
                                    onChange={(e) =>
                                      handleUpdateManualAbonoSelection(
                                        nota,
                                        'commission_discount_usd',
                                        e.target.value
                                      )
                                    }
                                    style={{
                                      width: '90px',
                                      padding: '4px 6px',
                                      borderRadius: '4px',
                                      border: '1px solid #F59E0B',
                                      fontSize: '11px',
                                      fontWeight: '700',
                                      backgroundColor: '#FFFFFF',
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: '10px',
                      marginTop: '10px',
                    }}
                  >
                    <button
                      type="button"
                      disabled={loading || isSubmittingAbono}
                      onClick={() => setAbonoModalNote(null)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '6px',
                        border: '1px solid #d1d5db',
                        background: '#fff',
                        cursor:
                          loading || isSubmittingAbono
                            ? 'not-allowed'
                            : 'pointer',
                      }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={loading || isSubmittingAbono}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '6px',
                        border: 'none',
                        background:
                          loading || isSubmittingAbono ? '#9ca3af' : '#059669',
                        color: '#fff',
                        fontWeight: 'bold',
                        cursor:
                          loading || isSubmittingAbono
                            ? 'not-allowed'
                            : 'pointer',
                        opacity: loading || isSubmittingAbono ? 0.7 : 1,
                      }}
                    >
                      {loading || isSubmittingAbono
                        ? 'Guardando...'
                        : 'Guardar Abono'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          );
        })()}

      {/* MODAL ALERTA MONTO > $1,000 EN ABONO MANUAL */}
      {manualAbonoHighAmountModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1750,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '420px',
              padding: '20px',
            }}
          >
            <h3
              style={{
                margin: '0 0 10px 0',
                color: '#B45309',
                fontSize: '16px',
              }}
            >
              ⚠️ Verifique el Monto en Dólares ($)
            </h3>
            <p
              style={{
                fontSize: '13px',
                color: '#374151',
                margin: '0 0 14px 0',
              }}
            >
              Ingresó{' '}
              <strong>
                $
                {Number(parseFloat(manualAbonoForm.amount_usd) || 0).toFixed(2)}
              </strong>
              . Los montos deben expresarse en <strong>dólares ($)</strong> y no
              en bolívares (Bs). ¿Es correcta la cantidad de dólares?
            </p>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <button
                type="button"
                onClick={() => setManualAbonoHighAmountModal(false)}
                style={{
                  padding: '8px 14px',
                  backgroundColor: '#FEE2E2',
                  color: '#B91C1C',
                  border: '1px solid #FECACA',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                No, corregir
              </button>
              <button
                type="button"
                onClick={async () => {
                  setManualAbonoHighAmountModal(false);
                  await executeRegisterManualAbono();
                }}
                style={{
                  padding: '8px 14px',
                  backgroundColor: '#16A34A',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Sí, guardar abono
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETALLE DE REGISTRO EN HISTÓRICO DE ABONOS */}
      {historyDetailModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1700,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #E5E7EB',
                paddingBottom: '10px',
                marginBottom: '12px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '900' }}>
                Detalle Completo del Abono
              </h3>
              <button
                onClick={() => setHistoryDetailModal(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '10px',
                fontSize: '12px',
                backgroundColor: '#F9FAFB',
                padding: '10px',
                borderRadius: '8px',
                marginBottom: '12px',
              }}
            >
              <div>
                <strong>Cliente:</strong> {historyDetailModal.client_name}
              </div>
              <div>
                <strong>Vendedor:</strong>{' '}
                {historyDetailModal.seller_name || 'N/A'}
              </div>
              <div>
                <strong>Fecha:</strong> {historyDetailModal.payment_date}
              </div>
              <div>
                <strong>Método:</strong> {historyDetailModal.payment_method}
              </div>
              <div>
                <strong>Referencia:</strong>{' '}
                {historyDetailModal.reference_number || 'S/R'}
              </div>
              <div>
                <strong>Monto Pagado:</strong> $
                {Number(historyDetailModal.amount_usd || 0).toFixed(2)}
              </div>
              {(Number(historyDetailModal.amount_bs || 0) > 0 ||
                Number(historyDetailModal.exchange_rate || 0) > 0) && (
                <>
                  <div>
                    <strong>Tasa (Bs/$):</strong>{' '}
                    {Number(historyDetailModal.exchange_rate || 0).toFixed(2)}{' '}
                    Bs/$
                  </div>
                  <div>
                    <strong>Monto en Bs:</strong>{' '}
                    {Number(historyDetailModal.amount_bs || 0).toFixed(2)} Bs
                  </div>
                  {historyDetailModal.origin_bank && (
                    <div>
                      <strong>Cuenta Origen:</strong>{' '}
                      {historyDetailModal.origin_bank}
                    </div>
                  )}
                  {historyDetailModal.destination_bank && (
                    <div>
                      <strong>Cuenta Destino:</strong>{' '}
                      {historyDetailModal.destination_bank}
                    </div>
                  )}
                </>
              )}
              <div>
                <strong>Saldo Ant. Cliente:</strong> $
                {Number(
                  historyDetailModal.previous_client_credit_usd || 0
                ).toFixed(2)}
              </div>
              {getHistoryRefundAmount(historyDetailModal) > 0 && (
                <div style={{ color: '#B45309' }}>
                  <strong>Devolución al Cliente:</strong> -$
                  {getHistoryRefundAmount(historyDetailModal).toFixed(2)}
                </div>
              )}
              <div>
                <strong>Saldo Nuevo Cliente:</strong> $
                {Number(historyDetailModal.new_client_credit_usd || 0).toFixed(
                  2
                )}
              </div>
            </div>
            {historyDetailModal.user_note && (
              <p
                style={{
                  fontSize: '12px',
                  fontStyle: 'italic',
                  color: '#4B5563',
                }}
              >
                Observación: "{historyDetailModal.user_note}"
              </p>
            )}
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              <strong style={{ fontSize: '13px' }}>Notas Afectadas:</strong>
              {Array.isArray(historyDetailModal.notes_breakdown) &&
              historyDetailModal.notes_breakdown.filter(
                (b) => !b?.is_refund_summary
              ).length > 0 ? (
                historyDetailModal.notes_breakdown
                  .filter((b) => !b?.is_refund_summary)
                  .map((b, idx) => (
                    <div
                      key={idx}
                      style={{
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        padding: '10px',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{ fontWeight: '900', marginBottom: '4px' }}>
                        N.E. #{b.transaction_number} — Abonado: $
                        {Number(b.applied_amount_usd || 0).toFixed(2)} (
                        {b.closed_by_this_payment ? 'Cerró la nota' : 'Abonada'}
                        )
                      </div>
                      <div style={{ color: '#4B5563' }}>
                        % Descuento: {b.applied_payment_discount}% | Desc.
                        Especial: $
                        {Number(b.applied_special_discount_usd || 0).toFixed(2)}{' '}
                        | Final: $
                        {Number(b.new_final_price_usd || 0).toFixed(2)} | Saldo
                        Restante: $
                        {Number(b.new_balance_due_usd || 0).toFixed(2)}
                      </div>
                    </div>
                  ))
              ) : (
                <div style={{ fontSize: '12px', color: '#6B7280' }}>
                  Folio registrado: #{historyDetailModal.transaction_folio}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMACIÓN ELIMINAR / REVERTIR HISTÓRICO */}
      {historyDeleteModal.open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1800,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '460px',
              padding: '22px',
            }}
          >
            <h3
              style={{
                margin: '0 0 10px 0',
                fontSize: '16px',
                color: '#B91C1C',
              }}
            >
              ⚠️ Notas Existentes Detectadas
            </h3>
            <p style={{ fontSize: '13px', color: '#374151', lineHeight: 1.5 }}>
              {historyDeleteModal.mode === 'single'
                ? `Se encontraron ${historyDeleteModal.existingOrdersCount} nota(s) existente(s) vinculada(s) a este abono.`
                : `Se encontraron ${historyDeleteModal.existingOrdersCount} nota(s) existente(s) vinculada(s) a los ${historyDeleteModal.records.length} registros seleccionados.`}{' '}
              ¿Desea <strong>revertir el abono</strong> (y el saldo a favor) en
              las notas afectadas antes de eliminar el historial?
            </p>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                marginTop: '16px',
              }}
            >
              <button
                type="button"
                disabled={loading}
                onClick={() => handleExecuteHistoryDeleteChoice(true)}
                style={{
                  padding: '10px',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Sí, revertir abono en las notas y eliminar historial
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleExecuteHistoryDeleteChoice(false)}
                style={{
                  padding: '10px',
                  backgroundColor: '#F59E0B',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                No, eliminar solo el historial (sin tocar las notas)
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  setHistoryDeleteModal({
                    open: false,
                    mode: 'single',
                    item: null,
                    records: [],
                    existingOrdersCount: 0,
                  })
                }
                style={{
                  padding: '10px',
                  backgroundColor: '#F3F4F6',
                  color: '#374151',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE BORRADO MASIVO */}
      {bulkDeleteModal.open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1600,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '400px',
              padding: '24px',
            }}
          >
            <h3
              style={{
                margin: '0 0 16px 0',
                fontSize: '16px',
                fontWeight: '900',
              }}
            >
              Borrar Histórico de Pagos
            </h3>
            <div style={{ marginBottom: '16px' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name="deleteMode"
                  checked={bulkDeleteModal.mode === 'all'}
                  onChange={() =>
                    setBulkDeleteModal({ ...bulkDeleteModal, mode: 'all' })
                  }
                />
                Borrar TODO el historial
              </label>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name="deleteMode"
                  checked={bulkDeleteModal.mode === 'range'}
                  onChange={() =>
                    setBulkDeleteModal({ ...bulkDeleteModal, mode: 'range' })
                  }
                />
                Borrar por Rango de Fechas
              </label>
            </div>
            {bulkDeleteModal.mode === 'range' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginBottom: '16px',
                  paddingLeft: '24px',
                }}
              >
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Desde:
                  </label>
                  <input
                    type="date"
                    value={bulkDeleteModal.startDate}
                    onChange={(e) =>
                      setBulkDeleteModal({
                        ...bulkDeleteModal,
                        startDate: e.target.value,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '6px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 'bold' }}>
                    Hasta:
                  </label>
                  <input
                    type="date"
                    value={bulkDeleteModal.endDate}
                    onChange={(e) =>
                      setBulkDeleteModal({
                        ...bulkDeleteModal,
                        endDate: e.target.value,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '6px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                    }}
                  />
                </div>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <button
                onClick={() =>
                  setBulkDeleteModal({
                    open: false,
                    mode: 'all',
                    startDate: '',
                    endDate: '',
                  })
                }
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmBulkDelete}
                disabled={loading}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                {loading ? 'Borrando...' : 'Confirmar Borrado'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL PREVISUALIZACIÓN DE IMAGEN */}
      {zeroItemsConfirmNote && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            zIndex: 99998,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              padding: '22px',
              maxWidth: '460px',
              width: '100%',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              border: '2px solid #DC2626',
              display: 'grid',
              gap: '14px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: '#991B1B',
              }}
            >
              <AlertTriangle size={24} />
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '900' }}>
                Nota sin artículos (N.E. #
                {zeroItemsConfirmNote.transaction_number})
              </h3>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: '14px',
                color: '#374151',
                lineHeight: '1.5',
              }}
            >
              No puede guardar una nota con 0 artículos. ¿Desea eliminar esta
              nota y la solicitud de embalaje?
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                justifyContent: 'flex-end',
              }}
            >
              <button
                type="button"
                onClick={() => setZeroItemsConfirmNote(null)}
                style={{
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  backgroundColor: '#f9fafb',
                  color: '#111827',
                  fontWeight: '700',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Seguir editando
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteZeroItemsNote}
                disabled={loading}
                style={{
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#DC2626',
                  color: '#ffffff',
                  fontWeight: '800',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {loading ? 'Eliminando...' : 'Sí, eliminar nota y solicitud'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteCobranzaConfirmNote && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            zIndex: 99998,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              padding: '22px',
              maxWidth: '480px',
              width: '100%',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              border: '2px solid #DC2626',
              display: 'grid',
              gap: '14px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: '#991B1B',
              }}
            >
              <AlertTriangle size={24} />
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '900' }}>
                Eliminar Nota de Entrega #
                {deleteCobranzaConfirmNote.transaction_number}
              </h3>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: '14px',
                color: '#374151',
                lineHeight: '1.5',
              }}
            >
              ¿Desea restituir los productos de la Nota de Entrega #
              {deleteCobranzaConfirmNote.transaction_number} al inventario?
            </p>
            <p
              style={{
                margin: 0,
                fontSize: '12px',
                color: '#6b7280',
                lineHeight: '1.4',
              }}
            >
              Esta acción eliminará permanentemente la nota, sus respaldos
              jerárquicos y dependencias.
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                justifyContent: 'flex-end',
              }}
            >
              <button
                type="button"
                onClick={() => setDeleteCobranzaConfirmNote(null)}
                disabled={loading}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  backgroundColor: '#f9fafb',
                  color: '#111827',
                  fontWeight: '700',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeleteCobranzaNote(false)}
                disabled={loading}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #fecaca',
                  backgroundColor: '#fee2e2',
                  color: '#991B1B',
                  fontWeight: '800',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                No, solo eliminar
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeleteCobranzaNote(true)}
                disabled={loading}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#DC2626',
                  color: '#ffffff',
                  fontWeight: '800',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Sí, restituir al inventario
              </button>
            </div>
          </div>
        </div>
      )}

      {imagePreviewModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '16px',
          }}
          onClick={() => setImagePreviewModal(null)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              padding: '16px',
              maxWidth: '90vw',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                width: '100%',
              }}
            >
              <button
                onClick={() => setImagePreviewModal(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={24} color="#111827" />
              </button>
            </div>
            <img
              src={imagePreviewModal}
              alt="Comprobante"
              style={{
                maxWidth: '100%',
                maxHeight: '70vh',
                objectFit: 'contain',
                borderRadius: '8px',
              }}
            />
            <a
              href={imagePreviewModal}
              target="_blank"
              rel="noopener noreferrer"
              download
              style={{
                padding: '8px 16px',
                backgroundColor: '#111827',
                color: '#ffffff',
                borderRadius: '6px',
                textDecoration: 'none',
                fontSize: '12px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Download size={14} /> Descargar Imagen
            </a>
          </div>
        </div>
      )}
      {/* MODAL DE CONFIRMACIÓN DE RECHAZO (CAPA SUPERIOR) */}
      {rejectModalNote && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '420px',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
              border: '1px solid #e5e7eb',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
              }}
            >
              <XCircle size={28} />
            </div>
            <h3
              style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#111827',
                marginBottom: '8px',
                margin: '0 0 8px 0',
              }}
            >
              ¿Rechazar Nota de Entrega?
            </h3>
            <p
              style={{
                fontSize: '14px',
                color: '#4b5563',
                marginBottom: '24px',
                lineHeight: '1.4',
              }}
            >
              ¿Está seguro de que desea rechazar la nota de entrega{' '}
              <strong style={{ color: '#111827' }}>
                #{rejectModalNote.transaction_number}
              </strong>
              ? Esta acción no se puede deshacer.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setRejectModalNote(null)}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                No
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                disabled={loading}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                {loading ? 'Procesando...' : 'Sí, Rechazar'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL GPS */}
      {modalGpsNote && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '450px',
              padding: '24px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
                Ubicación GPS N.E. #{modalGpsNote.transaction_number}
              </h3>
              <button
                onClick={() => setModalGpsNote(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>
            {modalGpsNote.latitude && modalGpsNote.longitude ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <p style={{ margin: 0, fontSize: '13px' }}>
                  <strong>Latitud: </strong> {modalGpsNote.latitude}
                  <br />
                  <strong>Longitud: </strong> {modalGpsNote.longitude}
                  <br />
                  <strong>Capturado: </strong>{' '}
                  {modalGpsNote.gps_captured_at
                    ? new Date(modalGpsNote.gps_captured_at).toLocaleString()
                    : 'N/A'}
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${modalGpsNote.latitude},${modalGpsNote.longitude}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-block',
                    padding: '10px',
                    backgroundColor: '#1e40af',
                    color: '#fff',
                    textAlign: 'center',
                    borderRadius: '6px',
                    fontWeight: 'bold',
                    textDecoration: 'none',
                    fontSize: '13px',
                  }}
                >
                  Abrir en Google Maps
                </a>
              </div>
            ) : (
              <p style={{ color: '#6b7280', fontSize: '13px' }}>
                Esta nota no tiene coordenadas GPS registradas.
              </p>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '16px',
              }}
            >
              <button
                onClick={() => setModalGpsNote(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  background: '#fff',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
      {isPackingRevListOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1500,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '620px',
              maxHeight: '80vh',
              overflowY: 'auto',
              padding: '20px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #e5e7eb',
                paddingBottom: '10px',
                marginBottom: '12px',
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: '16px',
                  fontWeight: '900',
                  color: '#991B1B',
                }}
              >
                Solicitudes de Revisión desde Embalaje (
                {packingRevisionsList.length})
              </h3>
              <button
                onClick={() => setIsPackingRevListOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>
            {packingRevisionsList.length === 0 ? (
              <p style={{ color: '#6b7280', fontSize: '13px' }}>
                No hay revisiones de embalaje pendientes.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                {packingRevisionsList.map((rev) => (
                  <div
                    key={rev.id}
                    style={{
                      border: '1px solid #FCA5A5',
                      backgroundColor: '#FEF2F2',
                      borderRadius: '8px',
                      padding: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div style={{ flex: '1 1 260px' }}>
                      <div
                        style={{
                          fontWeight: '800',
                          fontSize: '13px',
                          color: '#111827',
                        }}
                      >
                        N.E. #{rev.transaction_number || 'S/N'} — [
                        {rev.original_product_code}]{' '}
                        {rev.original_product_description}
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#991B1B',
                          marginTop: '2px',
                        }}
                      >
                        {(() => {
                          const delQty = parseRevisionDeliveredQty(rev);
                          if (rev.issue_type === 'sin_existencia') {
                            return delQty > 0
                              ? `Ya entregadas: ${delQty} und. | Anexo pidió ${
                                  rev.original_qty
                                } und. → Almacén reporta ${
                                  rev.available_qty
                                } und. (N.E. → ${
                                  delQty + Number(rev.available_qty || 0)
                                } und.)`
                              : `Sin existencia suficiente: Pedido ${rev.original_qty} und. → Quedan ${rev.available_qty} und.`;
                          }
                          return `Sustituir ${rev.original_qty} und. por [${rev.substitute_product_code}] ${rev.substitute_product_description} (${rev.substitute_qty} und.)`;
                        })()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenRevisionNoteByOrderId(rev.order_id)
                      }
                      style={{
                        padding: '8px 14px',
                        backgroundColor: '#111827',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      Ver N.E.
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}