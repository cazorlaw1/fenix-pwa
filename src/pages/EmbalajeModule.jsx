// src/pages/EmbalajeModule.jsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useLoader } from '../context/LoaderContext';
import {
  ShoppingCart,
  Package,
  Truck,
  UserCheck,
  Lock,
  KeyRound,
  Search,
  Volume2,
  VolumeX,
  CheckCircle,
  Clock,
  Camera,
  Image as ImageIcon,
  X,
  Trash2,
  History,
  AlertTriangle,
  RefreshCw,
  Check,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Printer,
  Save,
  Bell,
  Plus,
  Settings,
  Users,
} from 'lucide-react';

// ============================================================================
// UTILIDADES DE AUDIO DE ALTA POTENCIA (TONOS FUERTES Y CLAROS PARA ALMACÉN)
// ============================================================================
const SOUND_OPTIONS = [
  { id: 'sirena_almacen', label: 'Sirena Fuerte Almacén' },
  { id: 'campana_industrial', label: 'Campana Industrial Alta' },
  { id: 'doble_alerta', label: 'Doble Alerta Potente' },
  { id: 'timbre_urgente', label: 'Timbre Urgente Intenso' },
  { id: 'bocina_despacho', label: 'Bocina de Despacho' },
  { id: 'sonar_agudo', label: 'Sonar Agudo Penetrante' },
  { id: 'triada_metalica', label: 'Tríada Metálica Fuerte' },
  { id: 'pulso_triple', label: 'Pulso Triple Rápido' },
];

async function playNotificationChime(
  audioCtxRef,
  soundId = 'sirena_almacen',
  volumeBoost = 1.0
) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    // Compresor dinámico para maximizar volumen percibido sin distorsión en tablets/móviles
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, ctx.currentTime);
    compressor.knee.setValueAtTime(10, ctx.currentTime);
    compressor.ratio.setValueAtTime(12, ctx.currentTime);
    compressor.attack.setValueAtTime(0.003, ctx.currentTime);
    compressor.release.setValueAtTime(0.15, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(
      Math.min(1.5, Math.max(0.4, volumeBoost)),
      ctx.currentTime
    );
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    const now = ctx.currentTime;
    const playTone = (
      freq,
      startOffset,
      duration,
      type = 'sawtooth',
      peak = 0.85,
      endFreq = null
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(
          endFreq,
          now + startOffset + duration
        );
      }
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peak, now + startOffset + 0.015);
      gain.gain.setValueAtTime(peak * 0.9, now + startOffset + duration * 0.7);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + startOffset + duration
      );
      osc.connect(gain);
      gain.connect(compressor);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    switch (soundId) {
      case 'campana_industrial':
        playTone(1046.5, 0, 0.35, 'triangle', 0.9);
        playTone(1567.98, 0, 0.35, 'sine', 0.75);
        playTone(1046.5, 0.32, 0.45, 'triangle', 0.9);
        playTone(1567.98, 0.32, 0.45, 'sine', 0.75);
        break;
      case 'doble_alerta':
        playTone(987.77, 0, 0.16, 'sawtooth', 0.8);
        playTone(1318.51, 0.14, 0.2, 'sawtooth', 0.85);
        playTone(987.77, 0.38, 0.16, 'sawtooth', 0.8);
        playTone(1318.51, 0.52, 0.28, 'sawtooth', 0.9);
        break;
      case 'timbre_urgente':
        playTone(880, 0, 0.12, 'square', 0.75);
        playTone(1174.66, 0.12, 0.12, 'square', 0.8);
        playTone(1396.91, 0.24, 0.12, 'square', 0.85);
        playTone(1760, 0.36, 0.32, 'sawtooth', 0.9);
        break;
      case 'bocina_despacho':
        playTone(440, 0, 0.22, 'sawtooth', 0.85);
        playTone(554.37, 0, 0.22, 'square', 0.7);
        playTone(440, 0.28, 0.36, 'sawtooth', 0.9);
        playTone(554.37, 0.28, 0.36, 'square', 0.75);
        break;
      case 'sonar_agudo':
        playTone(1760, 0, 0.18, 'sine', 0.95);
        playTone(2093, 0.18, 0.18, 'sine', 0.95);
        playTone(2349.32, 0.36, 0.34, 'triangle', 0.95);
        break;
      case 'triada_metalica':
        playTone(783.99, 0, 0.25, 'sawtooth', 0.8);
        playTone(987.77, 0.12, 0.25, 'sawtooth', 0.8);
        playTone(1174.66, 0.24, 0.4, 'sawtooth', 0.9);
        break;
      case 'pulso_triple':
        playTone(1318.51, 0, 0.13, 'square', 0.8);
        playTone(1318.51, 0.18, 0.13, 'square', 0.8);
        playTone(1567.98, 0.36, 0.28, 'sawtooth', 0.9);
        break;
      case 'sirena_almacen':
      default:
        playTone(780, 0, 0.28, 'sawtooth', 0.85, 1320);
        playTone(780, 0.32, 0.32, 'sawtooth', 0.9, 1480);
        break;
    }
  } catch (err) {
    console.warn('No se pudo reproducir el sonido de notificación:', err);
  }
}

// --- COMPONENTE SEARCHABLE DROPDOWN (IGUAL AL DE ADMINMODULE CREAR N.E.) ---
function SearchableDropdown({
  options,
  value,
  onChange,
  placeholder,
  labelKey = 'label',
  valueKey = 'value',
  imageKey = 'image_url',
  onClear,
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
          fontSize: '13px',
          border: '1px solid #D1D5DB',
          borderRadius: '8px',
          backgroundColor: '#FFFFFF',
          boxSizing: 'border-box',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          minHeight: '42px',
          gap: '8px',
        }}
      >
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
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              lineHeight: '1.2',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              color: selectedOption ? '#111827' : '#6b7280',
              fontWeight: selectedOption ? '600' : '400',
            }}
          >
            {selectedOption ? selectedOption[labelKey] : placeholder}
          </span>
        </div>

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
            borderRadius: '8px',
            boxShadow: '0 6px 18px rgba(0,0,0,0.16)',
            marginTop: '4px',
            maxHeight: '260px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ padding: '8px', borderBottom: '1px solid #e5e7eb' }}>
            <input
              type="text"
              placeholder="🔍 Filtrar por código o descripción..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              autoFocus
              style={{
                width: '100%',
                padding: '8px 10px',
                fontSize: '13px',
                border: '1px solid #9ca3af',
                borderRadius: '6px',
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
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    borderBottom: '1px solid #f3f4f6',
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
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '4px',
                        backgroundColor: '#f3f4f6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <ImageIcon size={14} color="#9ca3af" />
                    </div>
                  )}
                  <span
                    style={{
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                      lineHeight: '1.25',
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

// ============================================================================
// LECTURA SEGURA DE IMÁGENES EN MEMORIA (COMPATIBLE iOS / ANDROID)
// ============================================================================
async function readFilesSafelyIntoMemory(fileList) {
  const results = [];
  for (const file of Array.from(fileList || [])) {
    if (!file) continue;
    const buffer = await file.arrayBuffer();
    const contentType = file.type || 'image/jpeg';
    const blob = new Blob([buffer], { type: contentType });
    const previewUrl = URL.createObjectURL(blob);
    const ext = (file.name?.split('.').pop() || 'jpg').toLowerCase();
    results.push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      blob,
      contentType,
      ext,
      previewUrl,
      name: file.name || `foto.${ext}`,
    });
  }
  return results;
}

const getOrderStatusBadge = (ord) => {
  if (ord.status === 'por_embalar') {
    return {
      label: 'Por Embalar',
      bg: '#FEF3C7',
      color: '#92400E',
      border: '#F59E0B',
      Icon: Clock,
    };
  }
  if (ord.status === 'en_preparacion') {
    if (ord.packer_a_completed_at) {
      return {
        label: `Esperando Revisión (${ord.packer_b_name || '2do Perfil'})`,
        bg: '#E0F2FE',
        color: '#075985',
        border: '#0284C7',
        Icon: Lock,
      };
    }
    return {
      label: `En Armado (${ord.packer_a_name || '1er Perfil'})`,
      bg: '#DBEAFE',
      color: '#1E40AF',
      border: '#3B82F6',
      Icon: Package,
    };
  }
  if (ord.status === 'embalado') {
    return {
      label: 'Embalado (Listo)',
      bg: '#D1FAE5',
      color: '#065F46',
      border: '#10B981',
      Icon: CheckCircle,
    };
  }
  if (ord.status === 'entregado') {
    return {
      label: 'Entregado a Vendedor',
      bg: '#E0E7FF',
      color: '#3730A3',
      border: '#6366F1',
      Icon: UserCheck,
    };
  }
  return {
    label: 'Enviado por Encomienda',
    bg: '#F3E8FF',
    color: '#6B21A8',
    border: '#A855F7',
    Icon: Truck,
  };
};

const CHANGE_TYPE_LABELS = {
  inicial: { label: 'Pedido Inicial', bg: '#F3F4F6', color: '#374151' },
  agregado: { label: 'Se Agregó Producto', bg: '#DBEAFE', color: '#1E40AF' },
  aumento_cantidad: {
    label: 'Aumento de Cantidad',
    bg: '#FEF3C7',
    color: '#92400E',
  },
  sustitucion: {
    label: 'Sustitución de Producto',
    bg: '#FCE7F3',
    color: '#9D174D',
  },
};

const HISTORY_EVENT_STYLES = {
  creacion: { label: 'Aprobada / Cola', bg: '#FEF3C7', color: '#92400E' },
  agregado: { label: 'Se Agregó Producto', bg: '#DBEAFE', color: '#1E40AF' },
  aumento_cantidad: {
    label: 'Aumento de Cantidad',
    bg: '#FEF3C7',
    color: '#92400E',
  },
  cantidad_aumentada: {
    label: 'Aumento de Cantidad',
    bg: '#FEF3C7',
    color: '#92400E',
  },
  sustitucion: {
    label: 'Sustitución de Producto',
    bg: '#FCE7F3',
    color: '#9D174D',
  },
  eliminado: {
    label: 'PRODUCTO ELIMINADO / DEVOLUCIÓN',
    bg: '#FEE2E2',
    color: '#991B1B',
  },
  modificado_admin: {
    label: 'MODIFICADO DESDE ADMIN',
    bg: '#FEF3C7',
    color: '#92400E',
  },
  reduccion_cantidad: {
    label: 'DEVOLUCIÓN / REDUCCIÓN',
    bg: '#FFEDD5',
    color: '#9A3412',
  },
  inicio_embalaje: {
    label: 'Inicio de Armado',
    bg: '#E0F2FE',
    color: '#075985',
  },
  confirmado_a: { label: 'Armado Completado', bg: '#DBEAFE', color: '#1E40AF' },
  embalado: {
    label: 'Verificado y Embalado (+ Fotos)',
    bg: '#D1FAE5',
    color: '#065F46',
  },
  entregado: { label: 'Entregado a Vendedor', bg: '#E0E7FF', color: '#3730A3' },
  enviado: { label: 'Enviado Encomienda', bg: '#F3E8FF', color: '#6B21A8' },
  forzada_admin: {
    label: 'Forzada Por Admin',
    bg: '#E0E7FF',
    color: '#3730A3',
  },
  reporte_revision: {
    label: 'Reporte Enviado a Revisión',
    bg: '#FEE2E2',
    color: '#991B1B',
  },
  perfil_embalador: {
    label: 'Gestión de Perfiles',
    bg: '#F3F4F6',
    color: '#374151',
  },
};

function hasOrderItemsMismatch(orderItems = [], packItems = []) {
  if (!orderItems || orderItems.length === 0) return false;
  const oiMap = new Map();
  for (const oi of orderItems) {
    const k = String(oi.product_id);
    oiMap.set(k, (oiMap.get(k) || 0) + Number(oi.quantity || 0));
  }
  const piMap = new Map();
  for (const pi of packItems || []) {
    const k = String(pi.product_id);
    piMap.set(k, (piMap.get(k) || 0) + Number(pi.quantity_required || 0));
  }
  if (oiMap.size !== piMap.size) return true;
  for (const [k, qty] of oiMap.entries()) {
    if (piMap.get(k) !== qty) return true;
  }
  return false;
}

function getOrderAdminEditEvents(ord, hist = []) {
  const editTypes = [
    'modificado_admin',
    'eliminado',
    'agregado',
    'cantidad_aumentada',
    'aumento_cantidad',
    'reduccion_cantidad',
    'sustitucion',
  ];
  let filtered = (hist || []).filter((h) => editTypes.includes(h.event_type));

  if (ord && ord.status === 'embalado') {
    const packedTime = ord.packed_at ? new Date(ord.packed_at).getTime() : 0;
    const latestEmbaladoHistTime = (hist || [])
      .filter(
        (h) =>
          h.event_type === 'embalado' &&
          (!h.packing_order_id || h.packing_order_id === ord.id)
      )
      .reduce((max, h) => Math.max(max, new Date(h.created_at).getTime()), 0);
    const verifiedTime = Math.max(packedTime, latestEmbaladoHistTime);
    const recentOnly = filtered.filter(
      (ev) => new Date(ev.created_at).getTime() > verifiedTime
    );
    if (recentOnly.length > 0) filtered = recentOnly;
  }

  const sorted = [...filtered].sort((a, b) => {
    const ta = new Date(a.created_at).getTime();
    const tb = new Date(b.created_at).getTime();
    if (Math.abs(tb - ta) > 2000) return tb - ta;
    if (
      a.event_type === 'modificado_admin' &&
      b.event_type !== 'modificado_admin'
    )
      return -1;
    if (
      b.event_type === 'modificado_admin' &&
      a.event_type !== 'modificado_admin'
    )
      return 1;
    return tb - ta;
  });

  const adminMsgs = sorted.filter((ev) => ev.event_type === 'modificado_admin');
  return adminMsgs.length > 0 ? adminMsgs : sorted;
}

function hasUnreviewedAdminChanges(
  ord,
  hist = [],
  items = [],
  orderItems = [],
  allOrders = []
) {
  if (!ord || ord.status === 'entregado' || ord.status === 'enviado')
    return false;
  const adminEvents = getOrderAdminEditEvents(ord, hist);
  const itemsMismatch =
    !ord.is_edit_addition && hasOrderItemsMismatch(orderItems, items);

  if (ord.status === 'embalado') {
    const packedTime = ord.packed_at ? new Date(ord.packed_at).getTime() : 0;
    const latestEmbaladoHistTime = (hist || [])
      .filter(
        (h) =>
          h.event_type === 'embalado' &&
          (!h.packing_order_id || h.packing_order_id === ord.id)
      )
      .reduce((max, h) => Math.max(max, new Date(h.created_at).getTime()), 0);
    const verifiedTime = Math.max(packedTime, latestEmbaladoHistTime);
    const hasNewAdminOrPendingEvent = (hist || []).some(
      (ev) =>
        [
          'modificado_admin',
          'eliminado',
          'agregado',
          'cantidad_aumentada',
          'aumento_cantidad',
          'reduccion_cantidad',
          'sustitucion',
          'en_preparacion',
        ].includes(ev.event_type) &&
        new Date(ev.created_at).getTime() > verifiedTime
    );
    const hasUncheckedItems =
      (items || []).length > 0 &&
      (items || []).some((it) => !it.checked_by_a || !it.checked_by_b);
    const hasNewSiblingActive = (allOrders || []).some(
      (o) =>
        o.id !== ord.id &&
        o.order_id === ord.order_id &&
        (o.status === 'por_embalar' || o.status === 'en_preparacion') &&
        new Date(o.created_at).getTime() > verifiedTime
    );
    return (
      hasNewAdminOrPendingEvent || hasUncheckedItems || hasNewSiblingActive
    );
  }
  return (
    Boolean(ord.is_edit_addition) ||
    (items || []).some(
      (it) => it.change_type && it.change_type !== 'inicial'
    ) ||
    adminEvents.length > 0 ||
    itemsMismatch
  );
}

export default function EmbalajeModule() {
  const { user, profile } = useAuth() || {};
  const { showLoader, hideLoader } = useLoader() || {
    showLoader: () => {},
    hideLoader: () => {},
  };
  const role = (profile?.role || '').toLowerCase().trim();
  const canOperate = role === 'stock' || role === 'administrador';
  const isAdmin = role === 'administrador';

  // Estados principales
  const [loading, setLoading] = useState(true);
  const [packerProfiles, setPackerProfiles] = useState([]);
  const [orders, setOrders] = useState([]);
  const [itemsByPackingId, setItemsByPackingId] = useState({});
  const [historyByOrderId, setHistoryByOrderId] = useState({});
  const [orderItemsByOrderId, setOrderItemsByOrderId] = useState({});
  const [activeTab, setActiveTab] = useState('estado'); // 'estado' | 'embalado' | 'historial'
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Configuración global para impresión idéntica a AdminModule
  const [globalTerms, setGlobalTerms] = useState(
    'LOS PAGOS O ABONOS DEBEN SER NOTIFICADOS AL 04140512684 / 04243759568. PREGUNTAR LOS DATOS DEL PAGO MÓVIL, BINANCE O ZELLE A LOS NÚMEROS ANTES MENCIONADOS. SOLO SE PROCESARÁN PAGOS A LAS CUENTAS SUMINISTRADAS POR LOS NÚMEROS OFICIALES.'
  );
  const [globalDiscount53, setGlobalDiscount53] = useState(53.38);
  const [globalDiscount23, setGlobalDiscount23] = useState(23.08);
  const [globalDiscount10, setGlobalDiscount10] = useState(10);
  const [globalDiscount0, setGlobalDiscount0] = useState(0);

  // Panel desplegable de Configuración y Audio de alta potencia
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);
  const settingsDropdownRef = useRef(null);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem('embalaje_sound_enabled') !== 'false';
    } catch {
      return true;
    }
  });
  const [selectedSound, setSelectedSound] = useState(() => {
    try {
      return localStorage.getItem('embalaje_sound_id') || 'sirena_almacen';
    } catch {
      return 'sirena_almacen';
    }
  });
  const [soundBoost, setSoundBoost] = useState(() => {
    try {
      const saved = parseFloat(localStorage.getItem('embalaje_sound_boost'));
      return !isNaN(saved) && saved >= 0.5 ? saved : 1.35;
    } catch {
      return 1.35;
    }
  });
  const soundEnabledRef = useRef(soundEnabled);
  const selectedSoundRef = useRef(selectedSound);
  const soundBoostRef = useRef(soundBoost);
  const audioCtxRef = useRef(null);
  const hasLoadedInitialOrdersRef = useRef(false);
  const knownPorEmbalarIdsRef = useRef(new Set());

  // Gestión de múltiples perfiles de embaladores con PIN (sin límite A/B)
  const [showProfilesModal, setShowProfilesModal] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfilePin, setNewProfilePin] = useState('');
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [editingProfileName, setEditingProfileName] = useState('');
  const [savingProfiles, setSavingProfiles] = useState(false);

  // Reset de PIN (solo administrador)
  const [resetPinTarget, setResetPinTarget] = useState(null);
  const [newPinInput, setNewPinInput] = useState('');

  // Confirmación personalizada (sin window.confirm/alert)
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Flujo de preparación con perfiles dinámicos (1er Embalador -> 2do Revisor + Fotos)
  const [activePackingOrder, setActivePackingOrder] = useState(null);
  const [prepStage, setPrepStage] = useState(null); // 'select_packers' | 'stage_a' | 'pin_b' | 'stage_b'
  const [selectedPackerAId, setSelectedPackerAId] = useState('');
  const [selectedPackerBId, setSelectedPackerBId] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [packingPhotos, setPackingPhotos] = useState([]);
  const [submittingPrep, setSubmittingPrep] = useState(false);

  // Flujo de despacho desde 'embalado'
  const [dispatchOrder, setDispatchOrder] = useState(null);
  const [dispatchMethod, setDispatchMethod] = useState('vendedor'); // 'vendedor' | 'encomienda'
  const [dispatchPackerId, setDispatchPackerId] = useState('');
  const [dispatchPinInput, setDispatchPinInput] = useState('');
  const [dispatchPinError, setDispatchPinError] = useState('');
  const [dispatchPinVerified, setDispatchPinVerified] = useState(false);
  const [dispatchPhotos, setDispatchPhotos] = useState([]);
  const [submittingDispatch, setSubmittingDispatch] = useState(false);

  // Modal de detalle e historial + Visor de imagen ampliada
  const [detailOrder, setDetailOrder] = useState(null);
  const [zoomImageUrl, setZoomImageUrl] = useState(null);
  const [zoomImageTitle, setZoomImageTitle] = useState('');

  // Catálogo para sustituciones y solicitudes de revisión enviadas a AdminModule (multi-producto en lote)
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [pendingRevisionsByOrderId, setPendingRevisionsByOrderId] = useState(
    {}
  );
  const [stagedReportDrafts, setStagedReportDrafts] = useState({});
  const [submittingReport, setSubmittingReport] = useState(false);

  // Limpieza de historial antiguo (solo entregados/enviados - solo admin)
  const [showCleanupModal, setShowCleanupModal] = useState(false);
  const [cleanupDays, setCleanupDays] = useState('30');
  const [cleaningHistory, setCleaningHistory] = useState(false);
  const [forcingDispatched, setForcingDispatched] = useState(false);
  const [deletingAllHistory, setDeletingAllHistory] = useState(false);
  const [deletingAllEstado, setDeletingAllEstado] = useState(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    selectedSoundRef.current = selectedSound;
  }, [selectedSound]);

  useEffect(() => {
    soundBoostRef.current = soundBoost;
  }, [soundBoost]);

  useEffect(() => {
    function handleOutsideSettings(e) {
      if (
        settingsDropdownRef.current &&
        !settingsDropdownRef.current.contains(e.target)
      ) {
        setShowSettingsDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideSettings);
    return () =>
      document.removeEventListener('mousedown', handleOutsideSettings);
  }, []);

  const showToast = (msg, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(''), 5500);
    } else {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem('embalaje_sound_enabled', next ? 'true' : 'false');
    } catch {}
    if (next) {
      playNotificationChime(
        audioCtxRef,
        selectedSoundRef.current,
        soundBoostRef.current
      );
      showToast('Alertas sonoras activadas a volumen alto.');
    }
  };

  const handleSelectSound = (newSoundId) => {
    setSelectedSound(newSoundId);
    try {
      localStorage.setItem('embalaje_sound_id', newSoundId);
    } catch {}
    if (!soundEnabled) {
      setSoundEnabled(true);
      try {
        localStorage.setItem('embalaje_sound_enabled', 'true');
      } catch {}
    }
    playNotificationChime(audioCtxRef, newSoundId, soundBoostRef.current);
  };

  const handleChangeBoost = (val) => {
    const num = Number(val) || 1.35;
    setSoundBoost(num);
    try {
      localStorage.setItem('embalaje_sound_boost', String(num));
    } catch {}
    playNotificationChime(audioCtxRef, selectedSoundRef.current, num);
  };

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

  // ============================================================================
  // IMPRESIÓN DE NOTA DE ENTREGA (IDÉNTICA A AdminModule.jsx)
  // ============================================================================
  const handlePrintNE = async (packingOrd) => {
    try {
      setLoading(true);
      showLoader('Generando Nota de Entrega...');

      const { data: nota, error: notaErr } = await supabase
        .from('sales_orders')
        .select(
          '*, client:client_id(name, address_detail), seller:seller_id(full_name)'
        )
        .eq('id', packingOrd.order_id)
        .single();
      if (notaErr || !nota)
        throw notaErr || new Error('No se encontró la Nota de Entrega.');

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
        hideLoader();
      }, 500);
    } catch (err) {
      showToast('Error al preparar la impresión: ' + err.message, true);
      setLoading(false);
      hideLoader();
    }
  };

  // ============================================================================
  // CARGA DE DATOS
  // ============================================================================
  const fetchAllPackingData = async (isSilent = false) => {
    if (!isSilent) {
      setLoading(true);
      showLoader('Cargando pedidos de embalaje...');
    }
    try {
      const { data: settingsData } = await supabase
        .from('global_settings')
        .select('setting_key, setting_value');
      if (settingsData && settingsData.length > 0) {
        settingsData.forEach((s) => {
          if (s.setting_key === 'ne_terms_conditions' && s.setting_value) {
            setGlobalTerms(s.setting_value);
          }
          if (
            (s.setting_key === 'ne_discount_53' ||
              s.setting_key === 'discount_53_38') &&
            s.setting_value !== null
          ) {
            setGlobalDiscount53(Number(s.setting_value));
          }
          if (
            (s.setting_key === 'ne_discount_23' ||
              s.setting_key === 'discount_23_08') &&
            s.setting_value !== null
          ) {
            setGlobalDiscount23(Number(s.setting_value));
          }
          if (
            (s.setting_key === 'ne_discount_10' ||
              s.setting_key === 'discount_10') &&
            s.setting_value !== null
          ) {
            setGlobalDiscount10(Number(s.setting_value));
          }
          if (
            (s.setting_key === 'ne_discount_0' ||
              s.setting_key === 'discount_0') &&
            s.setting_value !== null
          ) {
            setGlobalDiscount0(Number(s.setting_value));
          }
        });
      }

      const { data: profData, error: profErr } = await supabase
        .from('packing_profiles')
        .select('*')
        .order('created_at', { ascending: true });
      if (profErr) throw profErr;
      setPackerProfiles(profData || []);

      let ordersQuery = supabase
        .from('packing_orders')
        .select(
          `
          *,
          client:client_id(id, name, phone, city),
          seller:seller_id(id, full_name, email)
        `
        )
        .order('created_at', { ascending: false });

      if (!canOperate && user?.id) {
        ordersQuery = ordersQuery.eq('seller_id', user.id);
      }

      const { data: ordData, error: ordErr } = await ordersQuery;
      if (ordErr) throw ordErr;
      const loadedOrders = ordData || [];
      setOrders(loadedOrders);

      const currentPorEmbalar = loadedOrders.filter(
        (o) => o.status === 'por_embalar'
      );
      const currentPorEmbalarIds = new Set(currentPorEmbalar.map((o) => o.id));

      if (!hasLoadedInitialOrdersRef.current) {
        hasLoadedInitialOrdersRef.current = true;
        knownPorEmbalarIdsRef.current = currentPorEmbalarIds;
      } else {
        const newlyAddedOrders = currentPorEmbalar.filter(
          (o) => !knownPorEmbalarIdsRef.current.has(o.id)
        );
        knownPorEmbalarIdsRef.current = currentPorEmbalarIds;

        if (
          newlyAddedOrders.length > 0 &&
          canOperate &&
          soundEnabledRef.current
        ) {
          playNotificationChime(
            audioCtxRef,
            selectedSoundRef.current,
            soundBoostRef.current
          );
          const latestNew = newlyAddedOrders[0];
          showToast(
            newlyAddedOrders.length > 1
              ? `${newlyAddedOrders.length} nuevos pedidos listos para preparar.`
              : `Nuevo pedido listo para preparar: N.E. #${
                  latestNew?.transaction_number || ''
                }`
          );
        }
      }

      if (loadedOrders.length > 0) {
        const packingIds = Array.from(
          new Set(loadedOrders.map((o) => o.id).filter(Boolean))
        );
        const orderIds = Array.from(
          new Set(loadedOrders.map((o) => o.order_id).filter(Boolean))
        );

        const fetchInChunks = async (ids, buildQuery, chunkSize = 40) => {
          if (!ids || ids.length === 0) return [];
          const results = [];
          for (let i = 0; i < ids.length; i += chunkSize) {
            const chunk = ids.slice(i, i + chunkSize);
            const { data, error } = await buildQuery(chunk);
            if (error) {
              console.error('Error consultando lote en embalaje:', error);
            } else if (Array.isArray(data)) {
              results.push(...data);
            }
          }
          return results;
        };

        const [itemsData, histData, origOrderItemsData, revData] =
          await Promise.all([
            fetchInChunks(packingIds, (chunk) =>
              supabase
                .from('packing_order_items')
                .select('*')
                .in('packing_order_id', chunk)
                .order('created_at', { ascending: true })
            ),
            fetchInChunks(orderIds, (chunk) =>
              supabase
                .from('packing_history')
                .select('*')
                .in('order_id', chunk)
                .order('created_at', { ascending: false })
            ),
            fetchInChunks(orderIds, (chunk) =>
              supabase
                .from('order_items')
                .select(
                  'order_id, product_id, quantity, products(id, code, description, image_url)'
                )
                .in('order_id', chunk)
            ),
            fetchInChunks(orderIds, (chunk) =>
              supabase
                .from('packing_revision_requests')
                .select('*')
                .in('order_id', chunk)
                .eq('status', 'pendiente')
            ),
          ]);

        const groupedItems = {};
        (itemsData || []).forEach((it) => {
          if (!groupedItems[it.packing_order_id])
            groupedItems[it.packing_order_id] = [];
          groupedItems[it.packing_order_id].push(it);
        });
        setItemsByPackingId(groupedItems);

        const groupedHistory = {};
        (histData || []).forEach((h) => {
          if (!groupedHistory[h.order_id]) groupedHistory[h.order_id] = [];
          groupedHistory[h.order_id].push(h);
        });
        setHistoryByOrderId(groupedHistory);

        const groupedOrderItems = {};
        (origOrderItemsData || []).forEach((oi) => {
          if (!groupedOrderItems[oi.order_id])
            groupedOrderItems[oi.order_id] = [];
          groupedOrderItems[oi.order_id].push(oi);
        });
        setOrderItemsByOrderId(groupedOrderItems);
        const revMap = {};
        (revData || []).forEach((r) => {
          if (!revMap[r.order_id]) revMap[r.order_id] = [];
          revMap[r.order_id].push(r);
        });
        setPendingRevisionsByOrderId(revMap);
      } else {
        setItemsByPackingId({});
        setHistoryByOrderId({});
        setOrderItemsByOrderId({});
        setPendingRevisionsByOrderId({});
      }

      if (canOperate && catalogProducts.length === 0) {
        const { data: prods } = await supabase
          .from('products')
          .select('id, code, description, image_url, stock_current, price_usd')
          .order('description', { ascending: true });
        if (prods) setCatalogProducts(prods);
      }
    } catch (err) {
      console.error('Error cargando módulo de embalaje:', err);
      showToast(err.message || 'Error al cargar datos de embalaje.', true);
    } finally {
      if (!isSilent) {
        setLoading(false);
        hideLoader();
      }
    }
  };

  useEffect(() => {
    hasLoadedInitialOrdersRef.current = false;
    knownPorEmbalarIdsRef.current = new Set();
    fetchAllPackingData();
  }, [user?.id, canOperate]);

  // Desbloqueo automático de AudioContext en el primer toque/clic (evita bloqueo de autoplay)
  useEffect(() => {
    if (!canOperate) return;
    const unlockAudio = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        // Buffer silencioso mínimo para desbloquear audio en iOS/Safari/Android
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      } catch {}
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [canOperate]);

  // ============================================================================
  // SUPABASE REALTIME + RESPALDO PERIÓDICO: ACTUALIZACIÓN Y SONIDO EN NUEVOS EVENTOS
  // ============================================================================
  useEffect(() => {
    const pollInterval = canOperate
      ? setInterval(() => {
          fetchAllPackingData(true);
        }, 10000)
      : null;

    const channel = supabase
      .channel('packing-orders-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'packing_orders' },
        (payload) => {
          const eventType = payload.eventType;
          const newRow = payload.new;
          const oldRow = payload.old;

          const isNowPorEmbalar =
            (eventType === 'INSERT' || eventType === 'UPDATE') &&
            newRow?.status === 'por_embalar' &&
            hasLoadedInitialOrdersRef.current &&
            !knownPorEmbalarIdsRef.current.has(newRow.id);

          if (newRow?.status === 'por_embalar' && newRow?.id) {
            knownPorEmbalarIdsRef.current.add(newRow.id);
          } else if (
            (eventType === 'DELETE' ||
              (eventType === 'UPDATE' && newRow?.status !== 'por_embalar')) &&
            (newRow?.id || oldRow?.id)
          ) {
            knownPorEmbalarIdsRef.current.delete(newRow?.id || oldRow?.id);
          }

          if (isNowPorEmbalar && canOperate && soundEnabledRef.current) {
            playNotificationChime(
              audioCtxRef,
              selectedSoundRef.current,
              soundBoostRef.current
            );
            showToast(
              `Nuevo pedido listo para preparar: N.E. #${
                newRow?.transaction_number || ''
              }`
            );
          }

          fetchAllPackingData(true);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'packing_history' },
        (payload) => {
          const evType = payload.new?.event_type;
          if (
            [
              'modificado_admin',
              'eliminado',
              'agregado',
              'cantidad_aumentada',
              'aumento_cantidad',
              'reduccion_cantidad',
              'sustitucion',
            ].includes(evType) &&
            canOperate &&
            soundEnabledRef.current
          ) {
            playNotificationChime(
              audioCtxRef,
              selectedSoundRef.current,
              soundBoostRef.current
            );
          }
          fetchAllPackingData(true);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'packing_revision_requests' },
        () => {
          fetchAllPackingData(true);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'packing_order_items' },
        () => {
          fetchAllPackingData(true);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'packing_profiles' },
        () => {
          fetchAllPackingData(true);
        }
      )
      .subscribe();

    return () => {
      if (pollInterval) clearInterval(pollInterval);
      supabase.removeChannel(channel);
    };
  }, [canOperate, user?.id]);

  // ============================================================================
  // GESTIÓN DE MÚLTIPLES PERFILES DE EMBALADORES CON PIN (SIN RESTRICCIÓN A/B)
  // ============================================================================
  const handleAddPackerProfile = async (e) => {
    e.preventDefault();
    if (!canOperate) return;

    const cleanName = newProfileName.trim();
    if (!cleanName) {
      showToast('Debes ingresar el nombre del embalador.', true);
      return;
    }
    if (!/^\d{4}$/.test(newProfilePin)) {
      showToast('El PIN debe tener exactamente 4 dígitos numéricos.', true);
      return;
    }
    const nameExists = packerProfiles.some(
      (p) =>
        String(p.full_name || '')
          .trim()
          .toLowerCase() === cleanName.toLowerCase()
    );
    if (nameExists) {
      showToast('Ya existe un perfil registrado con ese nombre.', true);
      return;
    }

    try {
      setSavingProfiles(true);
      showLoader('Registrando perfil de embalador...');
      const nextSlot =
        packerProfiles.reduce(
          (max, p) => Math.max(max, Number(p.slot_number || 0)),
          0
        ) + 1;

      const { error } = await supabase.from('packing_profiles').insert({
        slot_number: nextSlot,
        full_name: cleanName,
        pin_code: newProfilePin,
        created_by: user?.id || null,
      });
      if (error) throw error;

      setNewProfileName('');
      setNewProfilePin('');
      showToast(`Perfil "${cleanName}" registrado correctamente.`);
      await fetchAllPackingData(true);
    } catch (err) {
      showToast(err.message || 'Error al registrar perfil de embalador.', true);
    } finally {
      setSavingProfiles(false);
      hideLoader();
    }
  };

  const handleRenamePackerProfile = async (profId) => {
    if (!isAdmin) return;
    const cleanName = editingProfileName.trim();
    if (!cleanName) {
      showToast('El nombre del perfil no puede estar vacío.', true);
      return;
    }
    try {
      setSavingProfiles(true);
      showLoader('Actualizando nombre del perfil...');
      const { error } = await supabase
        .from('packing_profiles')
        .update({
          full_name: cleanName,
          updated_by: user?.id || null,
        })
        .eq('id', profId);
      if (error) throw error;

      setEditingProfileId(null);
      setEditingProfileName('');
      showToast(`Nombre actualizado a "${cleanName}".`);
      await fetchAllPackingData(true);
    } catch (err) {
      showToast(err.message || 'Error actualizando nombre del perfil.', true);
    } finally {
      setSavingProfiles(false);
      hideLoader();
    }
  };

  const handleDeletePackerProfile = (prof) => {
    if (!isAdmin) {
      showToast(
        'Solo el rol Administrador puede eliminar perfiles de embaladores.',
        true
      );
      return;
    }
    setConfirmDialog({
      title: `Eliminar Perfil "${prof.full_name}"`,
      message: `¿Seguro que deseas eliminar el perfil de "${prof.full_name}"? Todos los registros históricos de pedidos embalados o revisados por "${prof.full_name}" conservarán su nombre intacto.`,
      confirmLabel: 'Sí, Eliminar Perfil',
      danger: true,
      onConfirm: async () => {
        try {
          setSavingProfiles(true);
          showLoader('Eliminando perfil...');
          // Desvincular FK si existiera en órdenes activas manteniendo siempre packer_a_name / packer_b_name intactos
          const [{ error: errUnlinkA }, { error: errUnlinkB }] =
            await Promise.all([
              supabase
                .from('packing_orders')
                .update({ packer_a_id: null })
                .eq('packer_a_id', prof.id),
              supabase
                .from('packing_orders')
                .update({ packer_b_id: null })
                .eq('packer_b_id', prof.id),
            ]);
          if (errUnlinkA) {
            console.warn('Aviso desvinculando packer_a_id:', errUnlinkA);
          }
          if (errUnlinkB) {
            console.warn('Aviso desvinculando packer_b_id:', errUnlinkB);
          }

          const { data: deletedRows, error } = await supabase
            .from('packing_profiles')
            .delete()
            .eq('id', prof.id)
            .select('id');
          if (error) throw error;

          if (!deletedRows || deletedRows.length === 0) {
            const { data: stillExists } = await supabase
              .from('packing_profiles')
              .select('id')
              .eq('id', prof.id)
              .maybeSingle();
            if (stillExists) {
              throw new Error(
                'No se pudo eliminar el perfil en Supabase (0 filas eliminadas). Verifica que la tabla packing_profiles tenga una política RLS de DELETE habilitada.'
              );
            }
          }

          setPackerProfiles((prev) => prev.filter((p) => p.id !== prof.id));
          showToast(
            `Perfil "${prof.full_name}" eliminado. Su nombre permanece en todo el historial.`
          );
          await fetchAllPackingData(true);
        } catch (err) {
          showToast(err.message || 'No se pudo eliminar el perfil.', true);
        } finally {
          setSavingProfiles(false);
          hideLoader();
        }
      },
    });
  };

  const handleAdminResetPin = async (e) => {
    e.preventDefault();
    if (!isAdmin || !resetPinTarget) return;
    if (!/^\d{4}$/.test(newPinInput)) {
      showToast(
        'El nuevo PIN debe tener exactamente 4 dígitos numéricos.',
        true
      );
      return;
    }

    try {
      setSavingProfiles(true);
      showLoader('Actualizando PIN de embalador...');
      const { error } = await supabase
        .from('packing_profiles')
        .update({
          pin_code: newPinInput,
          updated_by: user?.id || null,
        })
        .eq('id', resetPinTarget.id);
      if (error) throw error;

      showToast(
        `PIN de ${resetPinTarget.full_name} restablecido por Administrador.`
      );
      setResetPinTarget(null);
      setNewPinInput('');
      await fetchAllPackingData(true);
    } catch (err) {
      showToast(err.message || 'Error al restablecer PIN.', true);
    } finally {
      setSavingProfiles(false);
      hideLoader();
    }
  };

  // ============================================================================
  // FLUJO DE PREPARACIÓN: 1ER EMBALADOR -> GUARDAR/ESPERAR -> 2DO REVISOR + FOTOS
  // ============================================================================
  const openPreparationFlow = async (order) => {
    if (!canOperate) return;
    if (packerProfiles.length < 2) {
      setShowProfilesModal(true);
      showToast(
        'Debes registrar al menos 2 perfiles de embaladores con su PIN antes de preparar pedidos.',
        true
      );
      return;
    }

    // Si existieran 2 registros activos para la misma N.E., unificar en uno solo antes de abrir
    const siblingActives = orders.filter(
      (o) =>
        o.id !== order.id &&
        o.order_id === order.order_id &&
        (o.status === 'por_embalar' || o.status === 'en_preparacion')
    );
    const needsItemSync =
      siblingActives.length > 0 ||
      (itemsByPackingId[order.id] || []).length === 0 ||
      (!order.is_edit_addition &&
        hasOrderItemsMismatch(
          orderItemsByOrderId[order.order_id] || [],
          itemsByPackingId[order.id] || []
        ));
    if (needsItemSync) {
      try {
        showLoader('Sincronizando productos del pedido...');
        const [{ data: latestOI }, { data: currentPI }] = await Promise.all([
          supabase
            .from('order_items')
            .select(
              'order_id, product_id, quantity, products(id, code, description, image_url)'
            )
            .eq('order_id', order.order_id),
          supabase
            .from('packing_order_items')
            .select('*')
            .eq('packing_order_id', order.id)
            .order('created_at', { ascending: true }),
        ]);

        if (!order.is_edit_addition) {
          const latestMap = new Map();
          for (const oi of latestOI || []) {
            const k = String(oi.product_id);
            if (latestMap.has(k)) {
              const prev = latestMap.get(k);
              latestMap.set(k, {
                ...prev,
                quantity: Number(prev.quantity || 0) + Number(oi.quantity || 0),
              });
            } else {
              latestMap.set(k, oi);
            }
          }
          const currentMap = new Map(
            (currentPI || []).map((pi) => [String(pi.product_id), pi])
          );
          for (const [pid, oi] of latestMap.entries()) {
            const existing = currentMap.get(pid);
            const newQty = Number(oi.quantity || 0);
            if (!existing) {
              await supabase.from('packing_order_items').insert({
                order_id: order.order_id,
                packing_order_id: order.id,
                product_id: oi.product_id,
                product_code: oi.products?.code || 'S/C',
                product_description: oi.products?.description || 'Producto',
                product_image_url: oi.products?.image_url || null,
                quantity_required: newQty,
                change_type:
                  (currentPI || []).length === 0 ? 'inicial' : 'agregado',
                checked_by_a: false,
                checked_by_b: false,
              });
            } else if (Number(existing.quantity_required) !== newQty) {
              await supabase
                .from('packing_order_items')
                .update({
                  quantity_required: newQty,
                  change_type: 'inicial',
                  checked_by_a: false,
                  checked_by_b: false,
                })
                .eq('id', existing.id);
            }
          }
          for (const [pid, existing] of currentMap.entries()) {
            if (!latestMap.has(pid)) {
              await supabase
                .from('packing_order_items')
                .delete()
                .eq('id', existing.id);
            }
          }
        }

        if (siblingActives.length > 0) {
          await supabase
            .from('packing_orders')
            .delete()
            .in(
              'id',
              siblingActives.map((s) => s.id)
            );
        }

        const { data: refreshedPI } = await supabase
          .from('packing_order_items')
          .select('*')
          .eq('packing_order_id', order.id)
          .order('created_at', { ascending: true });

        if (Array.isArray(refreshedPI)) {
          setItemsByPackingId((prev) => ({
            ...prev,
            [order.id]: refreshedPI,
          }));
        }
        if (Array.isArray(latestOI)) {
          setOrderItemsByOrderId((prev) => ({
            ...prev,
            [order.order_id]: latestOI,
          }));
        }

        await fetchAllPackingData(true);
      } catch (mergeErr) {
        console.warn('Error unificando órdenes duplicadas:', mergeErr);
      } finally {
        hideLoader();
      }
    }

    setActivePackingOrder(order);
    setPinInput('');
    setPinError('');
    setPackingPhotos([]);
    setStagedReportDrafts({});

    if (order.status === 'por_embalar' || order.status === 'embalado') {
      const defaultA = packerProfiles.some((p) => p.id === order.packer_a_id)
        ? order.packer_a_id
        : packerProfiles[0]?.id || '';
      const defaultB = packerProfiles.some(
        (p) => p.id === order.packer_b_id && p.id !== defaultA
      )
        ? order.packer_b_id
        : packerProfiles.find((p) => p.id !== defaultA)?.id || '';
      setSelectedPackerAId(defaultA);
      setSelectedPackerBId(defaultB);
      setPrepStage('select_packers');
    } else if (order.status === 'en_preparacion') {
      setSelectedPackerAId(order.packer_a_id || '');
      const validB = packerProfiles.some((p) => p.id === order.packer_b_id)
        ? order.packer_b_id
        : packerProfiles.find((p) => p.id !== order.packer_a_id)?.id || '';
      setSelectedPackerBId(validB);
      if (order.packer_a_completed_at) {
        setPrepStage('pin_b');
      } else {
        setPrepStage('stage_a');
      }
    }
  };

  const handleSaveAndPausePrep = () => {
    setActivePackingOrder(null);
    setPrepStage(null);
    setPinInput('');
    setPinError('');
    showToast('Progreso guardado. El pedido queda en espera para continuar.');
  };

  const handleStartPackerA = async (e, directPin = null) => {
    if (e) e.preventDefault();
    if (submittingPrep) return;
    const enteredPin = directPin !== null ? directPin : pinInput;
    setPinError('');
    if (!selectedPackerAId || !selectedPackerBId) {
      setPinError(
        'Debes seleccionar quién arma primero y quién revisará el pedido.'
      );
      return;
    }
    if (selectedPackerAId === selectedPackerBId) {
      setPinError(
        'La persona que arma y la persona que revisa deben ser distintas.'
      );
      return;
    }
    const packerA = packerProfiles.find((p) => p.id === selectedPackerAId);
    const packerB = packerProfiles.find((p) => p.id === selectedPackerBId);
    if (!packerA || packerA.pin_code !== enteredPin) {
      setPinError(
        `PIN incorrecto para ${packerA?.full_name || 'el perfil seleccionado'}.`
      );
      return;
    }

    try {
      setSubmittingPrep(true);
      showLoader(`Iniciando armado (${packerA.full_name})...`);
      const nowIso = new Date().toISOString();
      const nextStatus =
        activePackingOrder.status === 'embalado'
          ? 'embalado'
          : 'en_preparacion';
      if (activePackingOrder.status === 'embalado') {
        await supabase
          .from('packing_order_items')
          .update({ checked_by_a: false, checked_by_b: false })
          .eq('packing_order_id', activePackingOrder.id);
      }

      const { error } = await supabase
        .from('packing_orders')
        .update({
          status: nextStatus,
          packer_a_id: packerA.id,
          packer_a_name: packerA.full_name,
          packer_b_id: packerB.id,
          packer_b_name: packerB.full_name,
          packer_a_completed_at: null,
          started_at: nowIso,
        })
        .eq('id', activePackingOrder.id);
      if (error) throw error;

      await supabase.from('packing_history').insert({
        order_id: activePackingOrder.order_id,
        packing_order_id: activePackingOrder.id,
        event_type: 'inicio_embalaje',
        actor_name: packerA.full_name,
        details: `${packerA.full_name} inició el armado del pedido. Revisor asignado: ${packerB.full_name}.`,
      });

      setActivePackingOrder((prev) => ({
        ...prev,
        status: prev?.status === 'embalado' ? 'embalado' : 'en_preparacion',
        packer_a_completed_at: null,
        packer_a_id: packerA.id,
        packer_a_name: packerA.full_name,
        packer_b_id: packerB.id,
        packer_b_name: packerB.full_name,
        started_at: nowIso,
      }));
      setPinInput('');
      setPrepStage('stage_a');
      await fetchAllPackingData(true);
    } catch (err) {
      setPinError(err.message || 'Error iniciando embalaje.');
    } finally {
      setSubmittingPrep(false);
      hideLoader();
    }
  };

  const toggleInlineReportForItem = (item) => {
    setStagedReportDrafts((prev) => {
      if (prev[item.id]) {
        const next = { ...prev };
        delete next[item.id];
        return next;
      }
      return {
        ...prev,
        [item.id]: {
          item,
          issueType: 'sin_existencia',
          availableQty: '0',
          subOutOfStock: true,
          subProductId: '',
          subQty: String(item.quantity_required || 1),
          notes: '',
        },
      };
    });
  };

  const updateReportDraft = (itemId, patch) => {
    setStagedReportDrafts((prev) => {
      if (!prev[itemId]) return prev;
      return {
        ...prev,
        [itemId]: { ...prev[itemId], ...patch },
      };
    });
  };

  const handleSubmitAllReportIssues = async (order) => {
    const draftEntries = Object.values(stagedReportDrafts);
    if (!order || draftEntries.length === 0) return;

    for (const draft of draftEntries) {
      const { item, issueType, availableQty, subProductId, subQty } = draft;
      if (issueType === 'sin_existencia') {
        const availNum = parseInt(availableQty, 10);
        if (isNaN(availNum) || availNum < 0) {
          showToast(
            `Indica una cantidad válida en existencia para [${item.product_code}] (0 o mayor).`,
            true
          );
          return;
        }
      } else {
        if (!subProductId) {
          showToast(
            `Selecciona el producto sustituto para [${item.product_code}].`,
            true
          );
          return;
        }
        const subQtyNum = parseInt(subQty, 10);
        if (isNaN(subQtyNum) || subQtyNum <= 0) {
          showToast(
            `La cantidad del sustituto para [${item.product_code}] debe ser mayor a 0.`,
            true
          );
          return;
        }
      }
    }

    try {
      setSubmittingReport(true);
      showLoader(
        `Enviando ${draftEntries.length} producto(s) a Revisión Admin...`
      );
      const reporterName =
        prepStage === 'stage_b'
          ? order.packer_b_name
          : order.packer_a_name || profile?.full_name || 'Embalaje';
      const dispInfo = getAlreadyDispatchedInfo(order);

      for (const draft of draftEntries) {
        const {
          item,
          issueType,
          availableQty,
          subOutOfStock,
          subProductId,
          subQty,
          notes,
        } = draft;
        const subProd =
          issueType === 'sustitucion'
            ? catalogProducts.find((p) => p.id === subProductId)
            : null;

        let realItemId = item.id;
        if (String(realItemId || '').startsWith('fallback-')) {
          const { data: existingRows, error: findErr } = await supabase
            .from('packing_order_items')
            .select('id')
            .eq('packing_order_id', order.id)
            .eq('product_id', item.product_id)
            .limit(1);
          if (findErr) throw findErr;

          if (existingRows && existingRows.length > 0) {
            realItemId = existingRows[0].id;
          } else {
            const { data: insRow, error: insErr } = await supabase
              .from('packing_order_items')
              .insert({
                order_id: order.order_id,
                packing_order_id: order.id,
                product_id: item.product_id,
                product_code: item.product_code || 'S/C',
                product_description: item.product_description || 'Producto',
                product_image_url: item.product_image_url || null,
                quantity_required: Number(item.quantity_required || 1),
                change_type: 'inicial',
                checked_by_a: false,
                checked_by_b: false,
              })
              .select('id')
              .single();
            if (insErr) throw insErr;
            realItemId = insRow.id;
          }
        }

        const availParsed =
          issueType === 'sin_existencia'
            ? Math.max(0, parseInt(availableQty, 10) || 0)
            : subOutOfStock
            ? Math.max(0, parseInt(availableQty, 10) || 0)
            : -1;
        const subQtyParsed =
          issueType === 'sustitucion'
            ? Math.max(1, parseInt(subQty, 10) || 1)
            : 0;

        const prevDeliveredObj = dispInfo.hasDispatched
          ? dispInfo.deliveredItems.find(
              (d) => String(d.product_id) === String(item.product_id)
            )
          : null;
        const alreadyDeliveredQty = prevDeliveredObj
          ? Number(prevDeliveredObj.quantity_required || 0)
          : 0;

        const deliveredNoteTag =
          alreadyDeliveredQty > 0
            ? `[YA_ENTREGADO:${alreadyDeliveredQty}] `
            : '';
        const cleanUserNote = String(notes || '').trim();
        const storedNotes =
          `${deliveredNoteTag}${cleanUserNote}`.trim() || null;

        const { error } = await supabase
          .from('packing_revision_requests')
          .insert({
            order_id: order.order_id,
            packing_order_id: order.id,
            packing_item_id: realItemId,
            transaction_number: order.transaction_number,
            issue_type: issueType,
            original_product_id: item.product_id,
            original_product_code: item.product_code,
            original_product_description: item.product_description,
            original_qty: Number(item.quantity_required || 0),
            available_qty: availParsed,
            substitute_product_id: subProd?.id || null,
            substitute_product_code: subProd?.code || null,
            substitute_product_description: subProd?.description || null,
            substitute_qty: subQtyParsed,
            reported_by_name: reporterName,
            notes: storedNotes,
            status: 'pendiente',
          });
        if (error) throw error;

        const totalResultanteNE = alreadyDeliveredQty + availParsed;
        const detailSummary =
          issueType === 'sin_existencia'
            ? alreadyDeliveredQty > 0
              ? `Reporte de ajuste en anexo para [${
                  item.product_code || 'S/C'
                }] ${item.product_description}: se pidieron ${
                  item.quantity_required
                } und. adicionales, pero en almacén solo hay ${availParsed} und. disponibles (se ajusta anexo de ${
                  item.quantity_required
                } → ${availParsed} und.; sumadas a las ${alreadyDeliveredQty} und. ya entregadas, el total de la N.E. será ${totalResultanteNE} und.). Registrado por: ${reporterName}${
                  cleanUserNote ? ` | Obs: ${cleanUserNote}` : ''
                }.`
              : `Reporte de falta de existencia en [${
                  item.product_code || 'S/C'
                }] ${item.product_description}: se pidieron ${
                  item.quantity_required
                } und., existencia física reportada ${availParsed} und. (ajuste de ${
                  item.quantity_required
                } → ${availParsed} und.). Registrado por: ${reporterName}${
                  cleanUserNote ? ` | Obs: ${cleanUserNote}` : ''
                }.`
            : alreadyDeliveredQty > 0
            ? `Reporte de sustitución en anexo para [${
                item.product_code || 'S/C'
              }] ${item.product_description} (anexo pedido: ${
                item.quantity_required
              } und., ya entregadas: ${alreadyDeliveredQty} und.) → sustituir por [${
                subProd?.code || 'S/C'
              }] ${
                subProd?.description || ''
              } (${subQtyParsed} und.). Registrado por: ${reporterName}${
                cleanUserNote ? ` | Obs: ${cleanUserNote}` : ''
              }.`
            : `Reporte de sustitución en [${item.product_code || 'S/C'}] ${
                item.product_description
              } (${item.quantity_required} und.) → sustituir por [${
                subProd?.code || 'S/C'
              }] ${
                subProd?.description || ''
              } (${subQtyParsed} und.). Registrado por: ${reporterName}${
                cleanUserNote ? ` | Obs: ${cleanUserNote}` : ''
              }.`;

        await supabase.from('packing_history').insert({
          order_id: order.order_id,
          packing_order_id: order.id,
          event_type: 'reporte_revision',
          actor_name: reporterName,
          product_code: item.product_code || null,
          product_description: item.product_description || null,
          details: detailSummary,
        });
      }

      showToast(
        `${draftEntries.length} novedad(es) enviada(s) a Revisión Admin por ${reporterName}.`
      );
      setStagedReportDrafts({});
      await fetchAllPackingData(true);
    } catch (err) {
      showToast(err.message || 'Error enviando reporte a revisión.', true);
    } finally {
      setSubmittingReport(false);
      hideLoader();
    }
  };

  const handleToggleItemCheck = async (item, who) => {
    const field = who === 'A' ? 'checked_by_a' : 'checked_by_b';
    const timeField = who === 'A' ? 'checked_by_a_at' : 'checked_by_b_at';
    const nextVal = !item[field];
    const nowIso = nextVal ? new Date().toISOString() : null;
    const isFallback = String(item.id || '').startsWith('fallback-');

    try {
      if (isFallback) {
        const { data: existingRows, error: findErr } = await supabase
          .from('packing_order_items')
          .select('*')
          .eq('packing_order_id', item.packing_order_id)
          .eq('product_id', item.product_id)
          .limit(1);
        if (findErr) throw findErr;

        let savedRow = null;
        if (existingRows && existingRows.length > 0) {
          const { data: updRow, error: updErr } = await supabase
            .from('packing_order_items')
            .update({
              quantity_required: Number(item.quantity_required || 1),
              [field]: nextVal,
              [timeField]: nowIso,
            })
            .eq('id', existingRows[0].id)
            .select('*')
            .single();
          if (updErr) throw updErr;
          savedRow = updRow;
        } else {
          const { data: insRow, error: insErr } = await supabase
            .from('packing_order_items')
            .insert({
              order_id: item.order_id || activePackingOrder?.order_id,
              packing_order_id: item.packing_order_id,
              product_id: item.product_id,
              product_code: item.product_code || 'S/C',
              product_description: item.product_description || 'Producto',
              product_image_url: item.product_image_url || null,
              quantity_required: Number(item.quantity_required || 1),
              change_type: 'inicial',
              checked_by_a: who === 'A' ? nextVal : false,
              checked_by_b: who === 'B' ? nextVal : false,
              [timeField]: nowIso,
            })
            .select('*')
            .single();
          if (insErr) throw insErr;
          savedRow = insRow;
        }

        if (savedRow) {
          setItemsByPackingId((prev) => {
            const cur = prev[item.packing_order_id] || [];
            const exists = cur.some(
              (it) => String(it.product_id) === String(savedRow.product_id)
            );
            return {
              ...prev,
              [item.packing_order_id]: exists
                ? cur.map((it) =>
                    String(it.product_id) === String(savedRow.product_id)
                      ? savedRow
                      : it
                  )
                : [...cur, savedRow],
            };
          });
        }
        return;
      }

      setItemsByPackingId((prev) => ({
        ...prev,
        [item.packing_order_id]: (prev[item.packing_order_id] || []).map((it) =>
          it.id === item.id
            ? { ...it, [field]: nextVal, [timeField]: nowIso }
            : it
        ),
      }));

      const { error } = await supabase
        .from('packing_order_items')
        .update({
          [field]: nextVal,
          [timeField]: nowIso,
        })
        .eq('id', item.id);
      if (error) throw error;
    } catch (err) {
      showToast(
        err.message || 'No se pudo actualizar el chequeo del producto.',
        true
      );
      fetchAllPackingData(true);
    }
  };

  const handleCompleteStageA = async () => {
    if (
      (pendingRevisionsByOrderId[activePackingOrder?.order_id]?.length || 0) > 0
    ) {
      showToast(
        '⚠️ No puedes avanzar esta nota mientras tenga productos pendientes por Revisión Admin.',
        true
      );
      return;
    }
    if (Object.keys(stagedReportDrafts).length > 0) {
      showToast(
        '⚠️ Tienes cambios abiertos sin enviar a Revisión Admin. Envíalos o ciérralos antes de avanzar.',
        true
      );
      return;
    }
    const items = getDisplayItemsForOrder(activePackingOrder);
    if (items.length === 0 || !items.every((it) => it.checked_by_a)) {
      showToast(
        `${activePackingOrder.packer_a_name} debe chequear todos los productos antes de pasar la tablet.`,
        true
      );
      return;
    }

    try {
      setSubmittingPrep(true);
      showLoader(`Confirmando armado (${activePackingOrder.packer_a_name})...`);
      const nowIso = new Date().toISOString();
      const { error } = await supabase
        .from('packing_orders')
        .update({ packer_a_completed_at: nowIso })
        .eq('id', activePackingOrder.id);
      if (error) throw error;

      const itemsSummary = items
        .map(
          (it) => `[${it.product_code || 'S/C'}] ${it.quantity_required} und.`
        )
        .join(', ');

      await supabase.from('packing_history').insert({
        order_id: activePackingOrder.order_id,
        packing_order_id: activePackingOrder.id,
        event_type: 'confirmado_a',
        actor_name: activePackingOrder.packer_a_name,
        details: `${activePackingOrder.packer_a_name} completó el armado (${itemsSummary}). En espera de revisión de ${activePackingOrder.packer_b_name}.`,
      });

      setActivePackingOrder((prev) => ({
        ...prev,
        packer_a_completed_at: nowIso,
      }));
      setPinInput('');
      setPinError('');
      setPrepStage('pin_b');
      await fetchAllPackingData(true);
    } catch (err) {
      showToast(err.message || 'Error al completar armado.', true);
    } finally {
      setSubmittingPrep(false);
      hideLoader();
    }
  };

  const handleVerifyPinB = async (e, directPin = null) => {
    if (e) e.preventDefault();
    const enteredPin = directPin !== null ? directPin : pinInput;
    setPinError('');

    // Si el revisor asignado fue eliminado, permitir seleccionar cualquiera de los perfiles activos disponibles
    let reviewerProfile = packerProfiles.find(
      (p) => p.id === selectedPackerBId
    );
    if (!reviewerProfile) {
      reviewerProfile = packerProfiles.find(
        (p) => p.id !== activePackingOrder.packer_a_id
      );
    }
    if (!reviewerProfile || reviewerProfile.pin_code !== enteredPin) {
      setPinError(
        `PIN incorrecto para ${reviewerProfile?.full_name || 'el revisor'}.`
      );
      return;
    }
    if (reviewerProfile.id === activePackingOrder.packer_a_id) {
      setPinError(
        'El revisor debe ser una persona distinta a quien armó el pedido.'
      );
      return;
    }

    // Si cambió el perfil revisor respecto al asignado inicialmente, actualizar en BD
    if (
      reviewerProfile.id !== activePackingOrder.packer_b_id ||
      reviewerProfile.full_name !== activePackingOrder.packer_b_name
    ) {
      await supabase
        .from('packing_orders')
        .update({
          packer_b_id: reviewerProfile.id,
          packer_b_name: reviewerProfile.full_name,
        })
        .eq('id', activePackingOrder.id);
      setActivePackingOrder((prev) => ({
        ...prev,
        packer_b_id: reviewerProfile.id,
        packer_b_name: reviewerProfile.full_name,
      }));
    }

    setPinInput('');
    setPrepStage('stage_b');
  };

  const handleSelectPackingPhotos = async (e) => {
    try {
      const files = await readFilesSafelyIntoMemory(e.target.files);
      setPackingPhotos((prev) => [...prev, ...files]);
      e.target.value = '';
    } catch (err) {
      showToast('Error al leer la foto seleccionada.', true);
    }
  };

  const handleRemovePackingPhoto = (photoId) => {
    setPackingPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const uploadPhotosBatch = async (orderId, folder, photoObjects) => {
    const uploadedUrls = [];
    for (const ph of photoObjects) {
      const filePath = `${orderId}/${folder}/${Date.now()}_${ph.id}.${ph.ext}`;
      const { error: upErr } = await supabase.storage
        .from('packing-photos')
        .upload(filePath, ph.blob, {
          contentType: ph.contentType,
          upsert: false,
        });
      if (upErr) throw upErr;
      const { data: pubData } = supabase.storage
        .from('packing-photos')
        .getPublicUrl(filePath);
      if (pubData?.publicUrl) {
        uploadedUrls.push(pubData.publicUrl);
      }
    }
    return uploadedUrls;
  };

  const handleFinishStageB = async () => {
    if (
      (pendingRevisionsByOrderId[activePackingOrder?.order_id]?.length || 0) > 0
    ) {
      showToast(
        '⚠️ No puedes finalizar el embalaje mientras haya productos pendientes por Revisión Admin.',
        true
      );
      return;
    }
    if (Object.keys(stagedReportDrafts).length > 0) {
      showToast(
        '⚠️ Tienes cambios abiertos sin enviar a Revisión Admin. Envíalos o ciérralos antes de finalizar.',
        true
      );
      return;
    }
    const items = getDisplayItemsForOrder(activePackingOrder);
    if (!items.every((it) => it.checked_by_b)) {
      showToast(
        `${activePackingOrder.packer_b_name} debe confirmar todos los productos del pedido.`,
        true
      );
      return;
    }
    if (packingPhotos.length === 0) {
      showToast(
        'Debes adjuntar al menos 1 foto donde se visualicen los productos embalados.',
        true
      );
      return;
    }

    try {
      setSubmittingPrep(true);
      showLoader('Subiendo fotos y finalizando embalaje...');
      const previousPhotos = Array.isArray(activePackingOrder.packing_photos)
        ? activePackingOrder.packing_photos
        : [];
      const uploadedUrls = await uploadPhotosBatch(
        activePackingOrder.order_id,
        'embalaje',
        packingPhotos
      );
      const nowIso = new Date().toISOString();

      if (!activePackingOrder.is_edit_addition) {
        const currentOrigItems =
          orderItemsByOrderId[activePackingOrder.order_id] || [];
        const currentPackItems = itemsByPackingId[activePackingOrder.id] || [];
        const origQtyMap = new Map();
        for (const oi of currentOrigItems) {
          const k = String(oi.product_id);
          origQtyMap.set(
            k,
            (origQtyMap.get(k) || 0) + Number(oi.quantity || 0)
          );
        }
        for (const pi of currentPackItems) {
          const realQty = origQtyMap.get(String(pi.product_id));
          if (
            realQty !== undefined &&
            Number(pi.quantity_required) !== Number(realQty)
          ) {
            await supabase
              .from('packing_order_items')
              .update({ quantity_required: realQty })
              .eq('id', pi.id);
          }
        }
      }

      const { error } = await supabase
        .from('packing_orders')
        .update({
          status: 'embalado',
          packed_at: nowIso,
          packing_photos: uploadedUrls,
          is_edit_addition: Boolean(activePackingOrder.is_edit_addition),
        })
        .eq('id', activePackingOrder.id);
      if (error) throw error;

      if (previousPhotos.length > 0) {
        try {
          const oldPaths = previousPhotos
            .map((url) => {
              const marker = '/packing-photos/';
              const idx = String(url || '').indexOf(marker);
              return idx !== -1
                ? decodeURIComponent(
                    String(url)
                      .slice(idx + marker.length)
                      .split('?')[0]
                  )
                : null;
            })
            .filter(Boolean);
          if (oldPaths.length > 0) {
            await supabase.storage.from('packing-photos').remove(oldPaths);
          }
        } catch (delPhotoErr) {
          console.warn(
            'No se pudieron eliminar fotos anteriores del bucket:',
            delPhotoErr
          );
        }
      }

      await supabase
        .from('packing_orders')
        .delete()
        .eq('order_id', activePackingOrder.order_id)
        .neq('id', activePackingOrder.id)
        .in('status', ['por_embalar', 'en_preparacion']);

      const itemsListTxt = items
        .map(
          (it) =>
            `[${it.product_code || 'S/C'}] ${it.product_description} (${
              it.quantity_required
            } und.)`
        )
        .join(', ');

      await supabase.from('packing_history').insert({
        order_id: activePackingOrder.order_id,
        packing_order_id: activePackingOrder.id,
        event_type: 'embalado',
        actor_name: activePackingOrder.packer_b_name,
        details: `Armado por: ${activePackingOrder.packer_a_name} | Verificado y cerrado por: ${activePackingOrder.packer_b_name} con ${uploadedUrls.length} foto(s). Productos: ${itemsListTxt}. Estado: EMBALADO.`,
      });

      await supabase.functions.invoke('send-notification', {
        body: {
          type: 'order_packed',
          payload: {
            nroTransaccion: activePackingOrder.transaction_number,
            clienteNombre: activePackingOrder.client?.name || 'Cliente',
            vendedorEmail: activePackingOrder.seller?.email || null,
            vendedorNombre: activePackingOrder.seller?.full_name || 'Vendedor',
            embaladorA: activePackingOrder.packer_a_name,
            embaladorB: activePackingOrder.packer_b_name,
            esAnexoEdicion: Boolean(activePackingOrder.is_edit_addition),
          },
        },
      });

      setOrders((prev) =>
        prev.map((o) =>
          o.id === activePackingOrder.id
            ? {
                ...o,
                status: 'embalado',
                packed_at: nowIso,
                packing_photos: uploadedUrls,
              }
            : o
        )
      );
      showToast(
        `N.E. #${activePackingOrder.transaction_number} marcada como EMBALADA por ${activePackingOrder.packer_b_name} y notificada.`
      );
      setActivePackingOrder(null);
      setPrepStage(null);
      setPackingPhotos([]);
      await fetchAllPackingData(true);
    } catch (err) {
      showToast(err.message || 'Error al finalizar el embalaje.', true);
    } finally {
      setSubmittingPrep(false);
      hideLoader();
    }
  };

  // ============================================================================
  // FLUJO DE DESPACHO DESDE 'EMBALADO' (VENDEDOR / ENCOMIENDA + FOTO)
  // ============================================================================
  const handleReopenOrderForAdminReview = async (order) => {
    if (!canOperate) return;
    try {
      showLoader('Sincronizando cambios de la orden...');
      const [
        { data: latestOrderItems, error: oiErr },
        { data: currentPackItems, error: piErr },
      ] = await Promise.all([
        supabase
          .from('order_items')
          .select(
            'product_id, quantity, products(id, code, description, image_url)'
          )
          .eq('order_id', order.order_id),
        supabase
          .from('packing_order_items')
          .select('*')
          .eq('packing_order_id', order.id),
      ]);
      if (oiErr) throw oiErr;
      if (piErr) throw piErr;

      const latestMap = new Map();
      for (const oi of latestOrderItems || []) {
        const k = String(oi.product_id);
        if (latestMap.has(k)) {
          const prev = latestMap.get(k);
          latestMap.set(k, {
            ...prev,
            quantity: Number(prev.quantity || 0) + Number(oi.quantity || 0),
          });
        } else {
          latestMap.set(k, oi);
        }
      }
      const currentMap = new Map(
        (currentPackItems || []).map((pi) => [String(pi.product_id), pi])
      );
      const syncDetails = [];

      await supabase
        .from('packing_order_items')
        .update({ checked_by_a: false, checked_by_b: false })
        .eq('packing_order_id', order.id);

      for (const [pid, oi] of latestMap.entries()) {
        const existing = currentMap.get(pid);
        const newQty = Number(oi.quantity || 0);
        if (!existing) {
          await supabase.from('packing_order_items').insert({
            order_id: order.order_id,
            packing_order_id: order.id,
            product_id: oi.product_id,
            product_code: oi.products?.code || 'S/C',
            product_description: oi.products?.description || 'Producto',
            product_image_url: oi.products?.image_url || null,
            quantity_required: newQty,
            change_type: 'agregado',
            checked_by_a: false,
            checked_by_b: false,
          });
          syncDetails.push(
            `Se agregó: [${oi.products?.code || 'S/C'}] ${
              oi.products?.description || ''
            } (${newQty} und.)`
          );
        } else if (Number(existing.quantity_required) !== newQty) {
          const oldQty = Number(existing.quantity_required || 0);
          await supabase
            .from('packing_order_items')
            .update({
              quantity_required: newQty,
              change_type: 'inicial',
              checked_by_a: false,
              checked_by_b: false,
            })
            .eq('id', existing.id);
          syncDetails.push(
            newQty > oldQty
              ? `Aumento de [${
                  existing.product_code || 'S/C'
                }]: ${oldQty} → ${newQty} und.`
              : `Devolución / reducción de [${
                  existing.product_code || 'S/C'
                }]: ${oldQty} → ${newQty} und.`
          );
        }
      }

      for (const [pid, existing] of currentMap.entries()) {
        if (!latestMap.has(pid)) {
          await supabase
            .from('packing_order_items')
            .delete()
            .eq('id', existing.id);
          syncDetails.push(
            `Devolución / retirado: [${existing.product_code || 'S/C'}] ${
              existing.product_description || ''
            }`
          );
        }
      }

      await supabase
        .from('packing_orders')
        .delete()
        .eq('order_id', order.order_id)
        .neq('id', order.id)
        .in('status', ['por_embalar', 'en_preparacion']);

      const { error } = await supabase
        .from('packing_orders')
        .update({
          packer_a_completed_at: null,
        })
        .eq('id', order.id);
      if (error) throw error;

      const actorActor =
        profile?.full_name || order.packer_a_name || 'Embalaje';
      await supabase.from('packing_history').insert({
        order_id: order.order_id,
        packing_order_id: order.id,
        event_type: 'en_preparacion',
        actor_name: actorActor,
        details:
          syncDetails.length > 0
            ? `Revisión de cambios iniciada por ${actorActor}: ${syncDetails.join(
                ' | '
              )}`
            : `Revisión de modificaciones iniciada por ${actorActor}.`,
      });

      const updated = {
        ...order,
        status: 'embalado',
        packer_a_completed_at: null,
      };
      await fetchAllPackingData(true);
      await openPreparationFlow(updated);
    } catch (err) {
      showToast(
        err.message || 'No se pudo reabrir la orden para revisión.',
        true
      );
    } finally {
      hideLoader();
    }
  };

  const checkOrderBlockedForDispatch = async (order) => {
    const hist = historyByOrderId[order.order_id] || [];
    const items = itemsByPackingId[order.id] || [];
    const hasPendingRevLocal =
      (pendingRevisionsByOrderId[order.order_id]?.length || 0) > 0;
    if (
      hasPendingRevLocal ||
      hasUnreviewedAdminChanges(
        order,
        hist,
        items,
        orderItemsByOrderId[order.order_id] || [],
        orders
      )
    ) {
      return true;
    }

    const [
      { data: liveRevs },
      { data: liveSiblings },
      { data: livePI },
      { data: liveHist },
    ] = await Promise.all([
      supabase
        .from('packing_revision_requests')
        .select('id')
        .eq('order_id', order.order_id)
        .eq('status', 'pendiente')
        .limit(1),
      supabase
        .from('packing_orders')
        .select('id, created_at')
        .eq('order_id', order.order_id)
        .neq('id', order.id)
        .in('status', ['por_embalar', 'en_preparacion']),
      supabase
        .from('packing_order_items')
        .select('product_id, quantity_required, checked_by_a, checked_by_b')
        .eq('packing_order_id', order.id),
      supabase
        .from('packing_history')
        .select('event_type, created_at, packing_order_id')
        .eq('order_id', order.order_id)
        .in('event_type', [
          'modificado_admin',
          'eliminado',
          'agregado',
          'cantidad_aumentada',
          'aumento_cantidad',
          'reduccion_cantidad',
          'sustitucion',
          'en_preparacion',
          'embalado',
        ]),
    ]);
    const packedTime = order.packed_at
      ? new Date(order.packed_at).getTime()
      : 0;
    const latestEmbaladoLive = (liveHist || [])
      .filter(
        (ev) =>
          ev.event_type === 'embalado' &&
          (!ev.packing_order_id || ev.packing_order_id === order.id)
      )
      .reduce((max, ev) => Math.max(max, new Date(ev.created_at).getTime()), 0);
    const verifiedTime = Math.max(packedTime, latestEmbaladoLive);
    const hasLiveHist = (liveHist || [])
      .filter((ev) => ev.event_type !== 'embalado')
      .some((ev) => new Date(ev.created_at).getTime() > verifiedTime);
    const hasLiveNewSibling = (liveSiblings || []).some(
      (s) => new Date(s.created_at).getTime() > verifiedTime
    );
    const hasLiveUnchecked =
      (livePI || []).length > 0 &&
      (livePI || []).some((it) => !it.checked_by_a || !it.checked_by_b);
    return (
      (liveRevs && liveRevs.length > 0) ||
      hasLiveNewSibling ||
      hasLiveHist ||
      hasLiveUnchecked
    );
  };

  const openDispatchModal = async (order, method) => {
    try {
      showLoader('Verificando estado del pedido...');
      const isBlocked = await checkOrderBlockedForDispatch(order);
      if (isBlocked) {
        showToast(
          '⚠️ Esta nota fue modificada o tiene una revisión pendiente. Presiona "Verificar Cambios Ahora" aquí mismo en Embalados.',
          true
        );
        return;
      }
      if (packerProfiles.length === 0) {
        setShowProfilesModal(true);
        showToast(
          'Debes tener al menos 1 perfil de embalador registrado para entregar o enviar.',
          true
        );
        return;
      }
      setDispatchOrder(order);
      setDispatchMethod(method);
      setDispatchPackerId(
        packerProfiles.some((p) => p.id === order.packer_b_id)
          ? order.packer_b_id
          : packerProfiles[0]?.id || ''
      );
      setDispatchPinInput('');
      setDispatchPinError('');
      setDispatchPinVerified(false);
      setDispatchPhotos([]);
    } catch (err) {
      showToast(err.message || 'Error verificando estado de la nota.', true);
    } finally {
      hideLoader();
    }
  };

  const handleVerifyDispatchPin = (e, directPin = null) => {
    if (e) e.preventDefault();
    const enteredPin = directPin !== null ? directPin : dispatchPinInput;
    setDispatchPinError('');
    const packer = packerProfiles.find((p) => p.id === dispatchPackerId);
    if (!packer) {
      setDispatchPinError('Selecciona el embalador que entrega/envía.');
      return;
    }
    if (packer.pin_code !== enteredPin) {
      setDispatchPinError(`PIN incorrecto para ${packer.full_name}.`);
      return;
    }
    setDispatchPinVerified(true);
    setDispatchPinInput('');
  };

  const handleSelectDispatchPhotos = async (e) => {
    try {
      const files = await readFilesSafelyIntoMemory(e.target.files);
      setDispatchPhotos((prev) => [...prev, ...files]);
      e.target.value = '';
    } catch (err) {
      showToast('Error leyendo foto de despacho.', true);
    }
  };

  const handleConfirmDispatch = async () => {
    if (!dispatchOrder) return;
    const dispatcherProfile = packerProfiles.find(
      (p) => p.id === dispatchPackerId
    );
    if (!dispatchPinVerified || !dispatcherProfile) {
      showToast(
        'Debes seleccionar el embalador y validar su PIN antes de confirmar.',
        true
      );
      return;
    }
    const isBlocked = await checkOrderBlockedForDispatch(dispatchOrder);
    if (isBlocked) {
      showToast(
        '⚠️ Esta nota tiene una revisión o modificación pendiente. Verifica los cambios aquí en Embalados antes de despachar.',
        true
      );
      setDispatchOrder(null);
      return;
    }
    if (dispatchPhotos.length === 0) {
      showToast(
        dispatchMethod === 'encomienda'
          ? 'Debes adjuntar al menos 1 foto de la caja o guía de encomienda.'
          : 'Debes adjuntar al menos 1 foto de la entrega al vendedor.',
        true
      );
      return;
    }

    try {
      setSubmittingDispatch(true);
      showLoader('Registrando despacho y subiendo fotos...');
      const uploadedUrls = await uploadPhotosBatch(
        dispatchOrder.order_id,
        dispatchMethod === 'encomienda' ? 'encomienda' : 'entrega_vendedor',
        dispatchPhotos
      );
      const newStatus =
        dispatchMethod === 'encomienda' ? 'enviado' : 'entregado';
      const nowIso = new Date().toISOString();

      const { error } = await supabase
        .from('packing_orders')
        .update({
          status: newStatus,
          dispatch_method: dispatchMethod,
          dispatch_photos: uploadedUrls,
          dispatched_at: nowIso,
          dispatched_by: user?.id || null,
        })
        .eq('id', dispatchOrder.id);
      if (error) throw error;

      const actorName = dispatcherProfile.full_name;
      await supabase.from('packing_history').insert({
        order_id: dispatchOrder.order_id,
        packing_order_id: dispatchOrder.id,
        event_type: newStatus,
        actor_name: actorName,
        details: (() => {
          const dispItems = getDisplayItemsForOrder(dispatchOrder);
          const itemsSummary = dispItems
            .map(
              (it) =>
                `[${it.product_code || 'S/C'}] ${
                  it.product_description || ''
                } (${it.quantity_required} und.)`
            )
            .join(', ');
          const packersRef =
            dispatchOrder.packer_a_name &&
            dispatchOrder.packer_a_name !== 'No aplica'
              ? ` | Embaladores: ${dispatchOrder.packer_a_name} y ${
                  dispatchOrder.packer_b_name || 'N/A'
                }`
              : '';
          const baseMsg =
            dispatchMethod === 'encomienda'
              ? `Pedido enviado por encomienda por ${actorName} con ${uploadedUrls.length} foto(s) de caja/guía${packersRef}.`
              : `Pedido entregado al vendedor encargado (${
                  dispatchOrder.seller?.full_name || 'Vendedor'
                }) por ${actorName} con ${
                  uploadedUrls.length
                } foto(s)${packersRef}.`;
          return dispatchOrder.is_edit_addition && itemsSummary
            ? `${baseMsg} — Anexo entregado/enviado: ${itemsSummary}.`
            : baseMsg;
        })(),
      });

      await supabase.functions.invoke('send-notification', {
        body: {
          type: 'order_dispatched',
          payload: {
            nroTransaccion: dispatchOrder.transaction_number,
            clienteNombre: dispatchOrder.client?.name || 'Cliente',
            vendedorEmail: dispatchOrder.seller?.email || null,
            vendedorNombre: dispatchOrder.seller?.full_name || 'Vendedor',
            metodoDespacho: dispatchMethod,
            embaladorA: dispatchOrder.packer_a_name,
            embaladorB: dispatchOrder.packer_b_name,
          },
        },
      });

      showToast(
        `N.E. #${
          dispatchOrder.transaction_number
        } marcada como ${newStatus.toUpperCase()} y notificada.`
      );
      setDispatchOrder(null);
      setDispatchPhotos([]);
      await fetchAllPackingData(true);
    } catch (err) {
      showToast(err.message || 'Error al registrar despacho.', true);
    } finally {
      setSubmittingDispatch(false);
      hideLoader();
    }
  };

  // ============================================================================
  // ELIMINACIÓN / LIMPIEZA DE ÓRDENES (EXCLUSIVO ROL ADMINISTRADOR)
  // ============================================================================
  const deleteStoragePhotosFromOrder = async (order) => {
    const allUrls = [
      ...(Array.isArray(order.packing_photos) ? order.packing_photos : []),
      ...(Array.isArray(order.dispatch_photos) ? order.dispatch_photos : []),
    ];
    const paths = [];
    for (const url of allUrls) {
      const marker = '/packing-photos/';
      const idx = String(url).indexOf(marker);
      if (idx !== -1) {
        paths.push(decodeURIComponent(String(url).slice(idx + marker.length)));
      }
    }
    if (paths.length > 0) {
      await supabase.storage.from('packing-photos').remove(paths);
    }
  };

  const handleDeletePackingOrder = (order) => {
    if (!isAdmin) {
      showToast(
        'Solo el rol Administrador puede eliminar órdenes de embalaje.',
        true
      );
      return;
    }

    setConfirmDialog({
      title: `Eliminar Orden N.E. #${order.transaction_number}`,
      message: `¿Eliminar la orden de Embalaje y Despacho de la N.E. #${order.transaction_number}? Se borrará todo lo relacionado en este módulo (ítems, historial y fotos). La Nota de Entrega comercial y pagos NO se verán afectados.`,
      confirmLabel: 'Sí, Eliminar Orden',
      danger: true,
      onConfirm: async () => {
        try {
          showLoader('Eliminando orden de embalaje...');
          const targetIds =
            Array.isArray(order._mergedPackingOrderIds) &&
            order._mergedPackingOrderIds.length > 0
              ? order._mergedPackingOrderIds
              : [order.id];
          const targetIdSet = new Set(targetIds.map(String));
          const targetOrders = orders.filter((o) =>
            targetIdSet.has(String(o.id))
          );
          for (const tOrd of targetOrders.length > 0 ? targetOrders : [order]) {
            await deleteStoragePhotosFromOrder(tOrd);
          }

          const { error: delOrdErr } = await supabase
            .from('packing_orders')
            .delete()
            .in('id', targetIds);
          if (delOrdErr) throw delOrdErr;

          const remainingForSameNE = orders.filter(
            (o) =>
              o.order_id === order.order_id && !targetIdSet.has(String(o.id))
          );
          if (remainingForSameNE.length === 0) {
            await supabase
              .from('packing_history')
              .delete()
              .eq('order_id', order.order_id);
            await supabase
              .from('packing_order_snapshots')
              .delete()
              .eq('order_id', order.order_id);
          } else {
            await supabase
              .from('packing_history')
              .delete()
              .in('packing_order_id', targetIds);
          }

          showToast(
            `Orden N.E. #${order.transaction_number} eliminada de Embalaje y Despacho.`
          );
          if (detailOrder?.id === order.id) setDetailOrder(null);
          await fetchAllPackingData(true);
        } catch (err) {
          showToast(
            err.message || 'No se pudo eliminar la orden de embalaje.',
            true
          );
        } finally {
          hideLoader();
        }
      },
    });
  };

  const handleForceDispatchedNotes = () => {
    if (!isAdmin) return;
    setConfirmDialog({
      title: 'Forzar Notas Despachadas en Historial',
      message:
        'Se buscarán todas las Notas de Entrega aprobadas que aún no tengan registro en Embalaje y se agregarán al Historial como "Entregado a Vendedor" con etiqueta "Forzada Por Admin" (Embaladores y Fotos: No aplica). Las notas que ya pasaron por el flujo normal no se tocarán.',
      confirmLabel: 'Sincronizar Ahora',
      danger: false,
      onConfirm: async () => {
        try {
          setForcingDispatched(true);
          showLoader('Sincronizando notas despachadas...');
          const [
            { data: approvedNotes, error: notesErr },
            { data: existingPacking, error: packErr },
          ] = await Promise.all([
            supabase
              .from('sales_orders')
              .select(
                'id, transaction_number, client_id, seller_id, created_at'
              )
              .eq('status', 'aprobada'),
            supabase.from('packing_orders').select('order_id'),
          ]);
          if (notesErr) throw notesErr;
          if (packErr) throw packErr;

          const existingOrderIds = new Set(
            (existingPacking || []).map((p) => String(p.order_id))
          );
          const missingNotes = (approvedNotes || []).filter(
            (n) => !existingOrderIds.has(String(n.id))
          );

          if (missingNotes.length === 0) {
            showToast(
              'Todas las notas aprobadas ya tienen su historial en Embalaje.'
            );
            return;
          }

          const missingIds = missingNotes.map((n) => n.id);
          const { data: orderItemsData, error: oiErr } = await supabase
            .from('order_items')
            .select(
              'order_id, product_id, quantity, products(id, code, description, image_url)'
            )
            .in('order_id', missingIds);
          if (oiErr) throw oiErr;

          const itemsByOrder = {};
          (orderItemsData || []).forEach((oi) => {
            if (!itemsByOrder[oi.order_id]) itemsByOrder[oi.order_id] = [];
            itemsByOrder[oi.order_id].push(oi);
          });

          const nowIso = new Date().toISOString();
          let createdCount = 0;

          for (const note of missingNotes) {
            const { data: insertedOrder, error: insOrdErr } = await supabase
              .from('packing_orders')
              .insert({
                order_id: note.id,
                transaction_number: note.transaction_number,
                client_id: note.client_id,
                seller_id: note.seller_id,
                status: 'entregado',
                dispatch_method: 'vendedor',
                packer_a_name: 'No aplica',
                packer_b_name: 'No aplica',
                packing_photos: [],
                dispatch_photos: [],
                packed_at: nowIso,
                dispatched_at: nowIso,
                dispatched_by: user?.id || null,
                is_edit_addition: false,
              })
              .select('id')
              .single();
            if (insOrdErr) throw insOrdErr;

            const noteItems = itemsByOrder[note.id] || [];
            if (noteItems.length > 0) {
              const itemRows = noteItems.map((oi) => ({
                order_id: note.id,
                packing_order_id: insertedOrder.id,
                product_id: oi.product_id,
                product_code: oi.products?.code || 'S/C',
                product_description: oi.products?.description || 'Producto',
                product_image_url: oi.products?.image_url || null,
                quantity_required: Number(oi.quantity || 1),
                change_type: 'inicial',
                checked_by_a: true,
                checked_by_b: true,
              }));
              const { error: insItErr } = await supabase
                .from('packing_order_items')
                .insert(itemRows);
              if (insItErr) throw insItErr;
            }

            await supabase.from('packing_history').insert({
              order_id: note.id,
              packing_order_id: insertedOrder.id,
              event_type: 'forzada_admin',
              actor_name: profile?.full_name || 'Administrador',
              details:
                'Forzada Por Admin: registrada en Historial como Entregado a Vendedor. Embaladores: No aplica | Fotos: No aplica.',
            });
            createdCount++;
          }

          await fetchAllPackingData(true);
          showToast(
            `Se agregaron ${createdCount} nota(s) al Historial como Entregado a Vendedor (Forzada Por Admin).`
          );
        } catch (err) {
          showToast(err.message || 'Error al forzar notas despachadas.', true);
        } finally {
          setForcingDispatched(false);
          hideLoader();
        }
      },
    });
  };

  const handleDeleteAllEstadoOrders = () => {
    if (!isAdmin) return;
    const targets = orders.filter(
      (o) => o.status === 'por_embalar' || o.status === 'en_preparacion'
    );
    if (targets.length === 0) {
      showToast('No hay órdenes en Estado de Órdenes para eliminar.');
      return;
    }

    setConfirmDialog({
      title: 'Eliminar Todo en Estado de Órdenes',
      message: `ATENCIÓN: ¿Está seguro de ELIMINAR TODAS las órdenes pendientes de Estado de Órdenes (${targets.length} registro(s))? Esto solo afecta a Embalaje y Despacho (órdenes en preparación/por embalar, sus ítems y revisiones pendientes). Ninguna Nota de Entrega ni pago de AdminModule será eliminado.`,
      confirmLabel: 'Sí, Eliminar Todo',
      danger: true,
      onConfirm: async () => {
        try {
          setDeletingAllEstado(true);
          showLoader('Eliminando órdenes de Estado de Órdenes...');
          for (const ord of targets) {
            await deleteStoragePhotosFromOrder(ord);
          }
          const targetIds = targets.map((t) => t.id);
          const targetIdSet = new Set(targetIds.map(String));
          const affectedOrderIds = Array.from(
            new Set(targets.map((t) => t.order_id).filter(Boolean))
          );

          await supabase
            .from('packing_revision_requests')
            .delete()
            .in('packing_order_id', targetIds);
          await supabase
            .from('packing_order_items')
            .delete()
            .in('packing_order_id', targetIds);
          await supabase
            .from('packing_order_snapshots')
            .delete()
            .in('packing_order_id', targetIds);

          const { error } = await supabase
            .from('packing_orders')
            .delete()
            .in('id', targetIds);
          if (error) throw error;

          for (const oid of affectedOrderIds) {
            const remaining = orders.filter(
              (o) => o.order_id === oid && !targetIdSet.has(String(o.id))
            );
            if (remaining.length === 0) {
              await supabase
                .from('packing_history')
                .delete()
                .eq('order_id', oid);
            } else {
              await supabase
                .from('packing_history')
                .delete()
                .in('packing_order_id', targetIds);
            }
          }

          showToast(
            `Se eliminaron ${targets.length} orden(es) de Estado de Órdenes (solo Embalaje y Despacho).`
          );
          await fetchAllPackingData(true);
        } catch (err) {
          showToast(
            err.message || 'Error al eliminar todas las órdenes.',
            true
          );
        } finally {
          setDeletingAllEstado(false);
          hideLoader();
        }
      },
    });
  };

  const handleDeleteAllHistory = () => {
    if (!isAdmin) return;
    const targets = orders.filter((o) =>
      ['entregado', 'enviado'].includes(o.status)
    );
    if (targets.length === 0) {
      showToast('No hay registros en el Historial para borrar.');
      return;
    }

    setConfirmDialog({
      title: 'Borrar Todo el Historial de Embalaje',
      message: `ATENCIÓN: ¿Está seguro de BORRAR TODO el Historial (${targets.length} orden(es) entregada(s)/enviada(s))? Se eliminarán sus registros, ítems, historial y fotos de este módulo. Las Notas de Entrega comerciales y pagos NO se verán afectados.`,
      confirmLabel: 'Sí, Borrar Todo',
      danger: true,
      onConfirm: async () => {
        try {
          setDeletingAllHistory(true);
          showLoader('Eliminando historial de embalaje...');
          for (const ord of targets) {
            await deleteStoragePhotosFromOrder(ord);
          }
          const targetIds = targets.map((t) => t.id);
          const { error } = await supabase
            .from('packing_orders')
            .delete()
            .in('id', targetIds);
          if (error) throw error;

          showToast(
            `Se borraron ${targets.length} registro(s) del Historial de Embalaje.`
          );
          await fetchAllPackingData(true);
        } catch (err) {
          showToast(err.message || 'Error al borrar todo el historial.', true);
        } finally {
          setDeletingAllHistory(false);
          hideLoader();
        }
      },
    });
  };

  const handleBulkCleanupHistory = async () => {
    if (!isAdmin) return;
    const daysNum = Math.max(1, parseInt(cleanupDays, 10) || 30);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysNum);

    const targets = orders.filter(
      (o) =>
        ['entregado', 'enviado'].includes(o.status) &&
        new Date(o.dispatched_at || o.created_at) < cutoff
    );

    if (targets.length === 0) {
      showToast(
        `No hay órdenes despachadas con más de ${daysNum} días de antigüedad.`
      );
      setShowCleanupModal(false);
      return;
    }

    try {
      setCleaningHistory(true);
      showLoader('Limpiando historial antiguo...');
      for (const ord of targets) {
        await deleteStoragePhotosFromOrder(ord);
      }
      const targetIds = targets.map((t) => t.id);
      const { error } = await supabase
        .from('packing_orders')
        .delete()
        .in('id', targetIds);
      if (error) throw error;

      showToast(
        `Limpieza completada: ${targets.length} registro(s) antiguo(s) eliminado(s).`
      );
      setShowCleanupModal(false);
      await fetchAllPackingData(true);
    } catch (err) {
      showToast(err.message || 'Error limpiando historial antiguo.', true);
    } finally {
      setCleaningHistory(false);
      hideLoader();
    }
  };

  // ============================================================================
  // FILTRADO UNIVERSAL POR LAS 3 SECCIONES Y BUSCADOR
  // ============================================================================
  const deduplicatedEstadoOrders = useMemo(() => {
    const activeList = orders.filter(
      (o) => o.status === 'por_embalar' || o.status === 'en_preparacion'
    );
    const byOrderId = new Map();
    for (const o of activeList) {
      const existing = byOrderId.get(o.order_id);
      if (!existing) {
        byOrderId.set(o.order_id, o);
      } else {
        const existingScore = existing.status === 'en_preparacion' ? 2 : 1;
        const currentScore = o.status === 'en_preparacion' ? 2 : 1;
        if (currentScore > existingScore) {
          byOrderId.set(o.order_id, o);
        }
      }
    }
    return Array.from(byOrderId.values());
  }, [orders]);

  const deduplicatedHistorialOrders = useMemo(() => {
    const histList = orders.filter(
      (o) => o.status === 'entregado' || o.status === 'enviado'
    );
    const groups = new Map();
    for (const o of histList) {
      if (!groups.has(o.order_id)) groups.set(o.order_id, []);
      groups.get(o.order_id).push(o);
    }
    const merged = [];
    for (const group of groups.values()) {
      const sortedGroup = [...group].sort((a, b) => {
        const ta = new Date(a.dispatched_at || a.created_at).getTime();
        const tb = new Date(b.dispatched_at || b.created_at).getTime();
        return tb - ta;
      });
      const primary = sortedGroup[0];
      const allPackPhotos = Array.from(
        new Set(
          sortedGroup.flatMap((g) =>
            Array.isArray(g.packing_photos) ? g.packing_photos : []
          )
        )
      );
      const allDispatchPhotos = Array.from(
        new Set(
          sortedGroup.flatMap((g) =>
            Array.isArray(g.dispatch_photos) ? g.dispatch_photos : []
          )
        )
      );
      merged.push({
        ...primary,
        is_edit_addition: false,
        packing_photos: allPackPhotos,
        dispatch_photos: allDispatchPhotos,
        _isUnifiedHistory: true,
        _mergedPackingOrderIds: sortedGroup.map((g) => g.id),
      });
    }
    return merged;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const terms = q ? q.split(/\s+/) : [];
    const sourceOrders =
      activeTab === 'estado'
        ? deduplicatedEstadoOrders
        : activeTab === 'historial'
        ? deduplicatedHistorialOrders
        : orders;

    return sourceOrders.filter((ord) => {
      if (
        activeTab === 'estado' &&
        ord.status !== 'por_embalar' &&
        ord.status !== 'en_preparacion'
      ) {
        return false;
      }
      if (activeTab === 'embalado' && ord.status !== 'embalado') return false;
      if (
        activeTab === 'historial' &&
        ord.status !== 'entregado' &&
        ord.status !== 'enviado'
      ) {
        return false;
      }

      if (terms.length === 0) return true;

      const items =
        ord._isUnifiedHistory && Array.isArray(ord._mergedPackingOrderIds)
          ? ord._mergedPackingOrderIds.flatMap(
              (pid) => itemsByPackingId[pid] || []
            )
          : itemsByPackingId[ord.id] || [];
      const history = historyByOrderId[ord.order_id] || [];
      const badge = getOrderStatusBadge(ord);
      const searchableBlob = [
        ord.transaction_number,
        ord.client?.name,
        ord.seller?.full_name,
        ord.packer_a_name,
        ord.packer_b_name,
        ord.status,
        ord.dispatch_method,
        badge.label,
        ...items.map(
          (it) => `${it.product_code || ''} ${it.product_description || ''}`
        ),
        ...history.map(
          (h) =>
            `${h.product_code || ''} ${h.product_description || ''} ${
              h.event_type || ''
            } ${h.actor_name || ''} ${h.details || ''}`
        ),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return terms.every((t) => searchableBlob.includes(t));
    });
  }, [
    orders,
    deduplicatedEstadoOrders,
    deduplicatedHistorialOrders,
    activeTab,
    searchQuery,
    itemsByPackingId,
    historyByOrderId,
  ]);

  const counts = useMemo(() => {
    const embaladosList = orders.filter((o) => o.status === 'embalado');
    const embaladoNeedsReviewCount = embaladosList.filter((o) => {
      const hist = historyByOrderId[o.order_id] || [];
      const items = itemsByPackingId[o.id] || [];
      const hasPendingRev =
        (pendingRevisionsByOrderId[o.order_id]?.length || 0) > 0;
      return (
        hasPendingRev ||
        hasUnreviewedAdminChanges(
          o,
          hist,
          items,
          orderItemsByOrderId[o.order_id] || [],
          orders
        )
      );
    }).length;
    return {
      estado: deduplicatedEstadoOrders.length,
      embalado: embaladosList.length,
      embaladoNeedsReview: embaladoNeedsReviewCount,
      historial: deduplicatedHistorialOrders.length,
    };
  }, [
    orders,
    deduplicatedEstadoOrders,
    deduplicatedHistorialOrders,
    historyByOrderId,
    itemsByPackingId,
    orderItemsByOrderId,
    pendingRevisionsByOrderId,
  ]);

  const needsInitialProfiles = canOperate && packerProfiles.length < 2;

  const getAlreadyDispatchedInfo = (ord) => {
    if (!ord || !ord.is_edit_addition)
      return { hasDispatched: false, methodLabel: '', deliveredItems: [] };
    const priorDispatched = orders.filter(
      (o) =>
        o.id !== ord.id &&
        o.order_id === ord.order_id &&
        (o.status === 'entregado' || o.status === 'enviado')
    );
    if (priorDispatched.length === 0) {
      return { hasDispatched: false, methodLabel: '', deliveredItems: [] };
    }
    const latest = priorDispatched[0];
    const methodLabel =
      latest.status === 'enviado'
        ? 'ENVIADO POR ENCOMIENDA'
        : 'ENTREGADO A VENDEDOR';

    const delMap = new Map();
    for (const po of priorDispatched) {
      const pItems = itemsByPackingId[po.id] || [];
      for (const it of pItems) {
        const k = String(it.product_id);
        if (delMap.has(k)) {
          const prev = delMap.get(k);
          delMap.set(k, {
            ...prev,
            quantity_required:
              Number(prev.quantity_required || 0) +
              Number(it.quantity_required || 0),
          });
        } else {
          delMap.set(k, { ...it });
        }
      }
    }

    const origItems = orderItemsByOrderId[ord.order_id] || [];
    const origMap = new Map();
    for (const oi of origItems) {
      const k = String(oi.product_id);
      origMap.set(k, (origMap.get(k) || 0) + Number(oi.quantity || 0));
    }
    const currentPackItems = itemsByPackingId[ord.id] || [];
    const currentPackMap = new Map(
      currentPackItems.map((pi) => [
        String(pi.product_id),
        Number(pi.quantity_required || 0),
      ])
    );

    const adjustedDelivered = [];
    for (const [k, delItem] of delMap.entries()) {
      const noteQty = origMap.get(k);
      const packQty = currentPackMap.get(k);
      let realDeliveredQty = Number(delItem.quantity_required || 0);

      if (noteQty !== undefined && packQty !== undefined && packQty > 0) {
        // Si el anexo pide embalar packQty (ej: 80) de un total en nota de noteQty (ej: 90), el vendedor ya tiene 90 - 80 = 10
        realDeliveredQty = Math.max(0, noteQty - packQty);
      } else {
        const latestDispTime = priorDispatched.reduce(
          (mx, po) =>
            Math.max(mx, new Date(po.dispatched_at || po.created_at).getTime()),
          0
        );
        const hist = historyByOrderId[ord.order_id] || [];
        const codeTag = `[${delItem.product_code || 'S/C'}]`;
        const postReturns = hist.filter(
          (h) =>
            (h.event_type === 'reduccion_cantidad' ||
              h.event_type === 'eliminado') &&
            new Date(h.created_at).getTime() > latestDispTime &&
            String(h.details || '').includes(codeTag)
        );
        for (const retEv of postReturns) {
          const m = String(retEv.details || '').match(/se devolvieron (\d+)/i);
          if (m) {
            realDeliveredQty = Math.max(
              0,
              realDeliveredQty - Number(m[1] || 0)
            );
          }
        }
        if (noteQty !== undefined && realDeliveredQty > noteQty) {
          realDeliveredQty = noteQty;
        }
      }

      if (realDeliveredQty > 0) {
        adjustedDelivered.push({
          ...delItem,
          quantity_required: realDeliveredQty,
        });
      }
    }

    return {
      hasDispatched: true,
      methodLabel,
      deliveredItems: adjustedDelivered,
    };
  };

  const getDisplayItemsForOrder = (ord) => {
    if (!ord) return [];
    if (
      ord._isUnifiedHistory &&
      Array.isArray(ord._mergedPackingOrderIds) &&
      ord._mergedPackingOrderIds.length > 1
    ) {
      const mergedMap = new Map();
      for (const pid of ord._mergedPackingOrderIds) {
        for (const it of itemsByPackingId[pid] || []) {
          const k = String(it.product_id);
          if (mergedMap.has(k)) {
            const prev = mergedMap.get(k);
            mergedMap.set(k, {
              ...prev,
              quantity_required:
                Number(prev.quantity_required || 0) +
                Number(it.quantity_required || 0),
            });
          } else {
            mergedMap.set(k, { ...it });
          }
        }
      }
      return Array.from(mergedMap.values());
    }
    const packItems = itemsByPackingId[ord.id] || [];
    if (ord.is_edit_addition) {
      if (packItems.length > 0) return packItems;
      const origItems = orderItemsByOrderId[ord.order_id] || [];
      if (origItems.length === 0) return [];
      const dispInfo = getAlreadyDispatchedInfo(ord);
      const delQtyMap = new Map(
        (dispInfo.deliveredItems || []).map((d) => [
          String(d.product_id),
          Number(d.quantity_required || 0),
        ])
      );
      const origMap = new Map();
      for (const oi of origItems) {
        const k = String(oi.product_id);
        if (origMap.has(k)) {
          const prev = origMap.get(k);
          origMap.set(k, {
            ...prev,
            quantity: Number(prev.quantity || 0) + Number(oi.quantity || 0),
          });
        } else {
          origMap.set(k, oi);
        }
      }
      const computed = [];
      for (const [k, oi] of origMap.entries()) {
        const alreadyDel = delQtyMap.get(k) || 0;
        const diff = Number(oi.quantity || 0) - alreadyDel;
        if (diff > 0) {
          computed.push({
            id: `fallback-${ord.id}-${oi.product_id}`,
            order_id: ord.order_id,
            packing_order_id: ord.id,
            product_id: oi.product_id,
            product_code: oi.products?.code || 'S/C',
            product_description: oi.products?.description || 'Producto',
            product_image_url: oi.products?.image_url || null,
            quantity_required: diff,
            change_type: 'inicial',
            checked_by_a: false,
            checked_by_b: false,
          });
        }
      }
      return computed;
    }
    const origItems = orderItemsByOrderId[ord.order_id] || [];
    if (origItems.length === 0) return packItems;

    if (ord.status === 'entregado' || ord.status === 'enviado') {
      const dispTime = ord.dispatched_at
        ? new Date(ord.dispatched_at).getTime()
        : 0;
      const hist = historyByOrderId[ord.order_id] || [];
      const editedAfterDispatch = hist.some(
        (h) =>
          h.event_type === 'modificado_admin' &&
          new Date(h.created_at).getTime() > dispTime
      );
      if (editedAfterDispatch) {
        return packItems;
      }
    }

    const packMap = new Map(packItems.map((pi) => [String(pi.product_id), pi]));
    const origMap = new Map();
    for (const oi of origItems) {
      const k = String(oi.product_id);
      if (origMap.has(k)) {
        const prev = origMap.get(k);
        origMap.set(k, {
          ...prev,
          quantity: Number(prev.quantity || 0) + Number(oi.quantity || 0),
        });
      } else {
        origMap.set(k, oi);
      }
    }

    const merged = [];
    for (const [k, oi] of origMap.entries()) {
      const existing = packMap.get(k);
      if (existing) {
        merged.push({
          ...existing,
          quantity_required: Number(
            oi.quantity || existing.quantity_required || 0
          ),
        });
      } else {
        merged.push({
          id: `fallback-${ord.id}-${oi.product_id}`,
          order_id: ord.order_id,
          packing_order_id: ord.id,
          product_id: oi.product_id,
          product_code: oi.products?.code || 'S/C',
          product_description: oi.products?.description || 'Producto',
          product_image_url: oi.products?.image_url || null,
          quantity_required: Number(oi.quantity || 0),
          change_type: 'agregado',
          checked_by_a: false,
          checked_by_b: false,
        });
      }
    }
    return merged;
  };

  // ============================================================================
  // RENDERIZADO PRINCIPAL (SIN SCROLL HORIZONTAL)
  // ============================================================================
  return (
    <div
      style={{
        padding: '16px',
        maxWidth: '1280px',
        width: '100%',
        margin: '0 auto',
        overflowX: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* CABECERA DEL MÓDULO CON ICONO DEL CARRITO Y PANEL DESPLEGABLE DE CONFIGURACIÓN */}
      <div
        style={{
          backgroundColor: '#1c1917',
          color: '#ffffff',
          borderRadius: '14px',
          padding: '18px 20px',
          marginBottom: '16px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          borderBottom: '3px solid #D4AF37',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <ShoppingCart size={26} color="#D4AF37" />
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '800' }}>
              Embalaje y Despacho
            </h1>
          </div>
          <p
            style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#d6d3d1' }}
          >
            {canOperate
              ? 'Control táctil de armado, doble verificación por perfiles con PIN, evidencias y despacho.'
              : 'Vista informativa en tiempo real del estado de tus Notas de Entrega.'}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            alignItems: 'center',
          }}
        >
          {canOperate && (
            <button
              onClick={() => setShowProfilesModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: '#D4AF37',
                color: '#1c1917',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              <Users size={18} />
              <span>Perfiles ({packerProfiles.length})</span>
            </button>
          )}

          {/* PANEL DESPLEGABLE DE CONFIGURACIÓN (SONIDO SOLO PARA ADMINISTRADOR Y STOCK) */}
          {canOperate && (
            <div ref={settingsDropdownRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setShowSettingsDropdown((prev) => !prev)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #44403c',
                  backgroundColor: soundEnabled ? '#059669' : '#292524',
                  color: '#ffffff',
                  fontWeight: '700',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
                title="Configuración de audio y alertas"
              >
                <Settings size={17} />
                <span>Configuración</span>
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                <ChevronDown
                  size={15}
                  style={{
                    transform: showSettingsDropdown
                      ? 'rotate(180deg)'
                      : 'rotate(0deg)',
                    transition: 'transform 0.15s',
                  }}
                />
              </button>

              {showSettingsDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: '300px',
                    maxWidth: '90vw',
                    backgroundColor: '#ffffff',
                    color: '#111827',
                    borderRadius: '12px',
                    border: '1px solid #d1d5db',
                    boxShadow: '0 14px 32px rgba(0,0,0,0.28)',
                    zIndex: 99980,
                    padding: '14px',
                    display: 'grid',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: '1px solid #e5e7eb',
                      paddingBottom: '8px',
                    }}
                  >
                    <strong style={{ fontSize: '14px', color: '#111827' }}>
                      🔔 Alertas Sonoras Almacén
                    </strong>
                    <button
                      type="button"
                      onClick={() => setShowSettingsDropdown(false)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#6b7280',
                        padding: '2px',
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: soundEnabled ? '#ECFDF5' : '#F3F4F6',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: soundEnabled
                        ? '1px solid #A7F3D0'
                        : '1px solid #D1D5DB',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: '700',
                        color: '#111827',
                      }}
                    >
                      {soundEnabled ? 'Sonido Activado' : 'Sonido Silenciado'}
                    </span>
                    <button
                      type="button"
                      onClick={toggleSound}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: soundEnabled ? '#059669' : '#111827',
                        color: '#ffffff',
                        fontWeight: '800',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      {soundEnabled ? 'Apagar' : 'Encender'}
                    </button>
                  </div>

                  <div>
                    <label
                      style={{
                        ...labelStyle,
                        fontSize: '12px',
                        marginBottom: '6px',
                      }}
                    >
                      Selecciona Tono Fuerte (toca para probar):
                    </label>
                    <div
                      style={{
                        display: 'grid',
                        gap: '6px',
                        maxHeight: '190px',
                        overflowY: 'auto',
                      }}
                    >
                      {SOUND_OPTIONS.map((opt) => {
                        const active = selectedSound === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectSound(opt.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '8px 10px',
                              borderRadius: '8px',
                              border: active
                                ? '2px solid #D4AF37'
                                : '1px solid #e5e7eb',
                              backgroundColor: active ? '#1c1917' : '#f9fafb',
                              color: active ? '#D4AF37' : '#1f2937',
                              fontWeight: active ? '800' : '600',
                              fontSize: '12px',
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <span>🔊 {opt.label}</span>
                            {active && <Check size={14} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        fontWeight: '700',
                        marginBottom: '4px',
                      }}
                    >
                      <span>Potencia / Amplificación:</span>
                      <span style={{ color: '#059669' }}>
                        {soundBoost >= 1.35
                          ? 'Máxima (Almacén)'
                          : soundBoost >= 1.0
                          ? 'Alta'
                          : 'Media'}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        gap: '6px',
                      }}
                    >
                      {[
                        { val: 0.75, text: 'Media' },
                        { val: 1.05, text: 'Alta' },
                        { val: 1.45, text: 'Máxima' },
                      ].map((lvl) => (
                        <button
                          key={lvl.val}
                          type="button"
                          onClick={() => handleChangeBoost(lvl.val)}
                          style={{
                            padding: '6px',
                            borderRadius: '6px',
                            border:
                              Math.abs(soundBoost - lvl.val) < 0.1
                                ? '2px solid #059669'
                                : '1px solid #d1d5db',
                            backgroundColor:
                              Math.abs(soundBoost - lvl.val) < 0.1
                                ? '#ECFDF5'
                                : '#ffffff',
                            color: '#111827',
                            fontWeight: '700',
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          {lvl.text}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      playNotificationChime(
                        audioCtxRef,
                        selectedSound,
                        soundBoost
                      )
                    }
                    style={{
                      width: '100%',
                      padding: '9px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#1c1917',
                      color: '#D4AF37',
                      fontWeight: '800',
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <Volume2 size={15} />
                    <span>Probar Volumen Ahora</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => fetchAllPackingData()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 12px',
              borderRadius: '10px',
              border: '1px solid #44403c',
              backgroundColor: '#292524',
              color: '#ffffff',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
            }}
            title="Actualizar lista"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* MENSAJES DE ALERTA / ÉXITO FLOTANTES SOBRE MODALES Y SCROLL */}
      {errorMsg && (
        <div
          style={{
            position: 'fixed',
            top: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 99999,
            width: 'min(92vw, 540px)',
            backgroundColor: '#FEF2F2',
            border: '2px solid #DC2626',
            color: '#991B1B',
            padding: '14px 16px',
            borderRadius: '12px',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            fontWeight: '700',
            fontSize: '14px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flex: 1,
            }}
          >
            <AlertTriangle size={20} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            style={{
              background: 'none',
              border: 'none',
              color: '#991B1B',
              cursor: 'pointer',
              padding: '2px',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Cerrar"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            position: 'fixed',
            top: errorMsg ? '82px' : '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 99999,
            width: 'min(92vw, 540px)',
            backgroundColor: '#ECFDF5',
            border: '2px solid #059669',
            color: '#065F46',
            padding: '14px 16px',
            borderRadius: '12px',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            fontWeight: '700',
            fontSize: '14px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flex: 1,
            }}
          >
            <CheckCircle size={20} style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            style={{
              background: 'none',
              border: 'none',
              color: '#065F46',
              cursor: 'pointer',
              padding: '2px',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Cerrar"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* PANTALLA OBLIGATORIA SI HAY MENOS DE 2 PERFILES REGISTRADOS */}
      {needsInitialProfiles ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '2px solid #D4AF37',
            borderRadius: '14px',
            padding: '24px',
            maxWidth: '640px',
            margin: '24px auto',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <ShieldCheck size={28} color="#D4AF37" />
            <h2
              style={{
                margin: 0,
                fontSize: '19px',
                fontWeight: '800',
                color: '#1c1917',
              }}
            >
              Registro de Perfiles de Embalaje ({packerProfiles.length}/2
              mínimo)
            </h2>
          </div>
          <p
            style={{ fontSize: '14px', color: '#4b5563', marginBottom: '16px' }}
          >
            Para realizar la doble verificación de pedidos necesitas tener al
            menos <strong>2 perfiles registrados</strong> con su nombre y PIN de
            4 dígitos. Puedes agregar tantos perfiles como necesites.
          </p>

          {packerProfiles.length > 0 && (
            <div style={{ display: 'grid', gap: '8px', marginBottom: '16px' }}>
              {packerProfiles.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <strong style={{ fontSize: '14px', color: '#065F46' }}>
                    {p.full_name}
                  </strong>
                  <span
                    style={{
                      fontSize: '12px',
                      color: '#059669',
                      fontWeight: '700',
                    }}
                  >
                    ✓ Registrado
                  </span>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddPackerProfile}
            style={{ display: 'grid', gap: '12px' }}
          >
            <div
              style={{
                padding: '14px',
                borderRadius: '10px',
                backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb',
                display: 'grid',
                gap: '10px',
              }}
            >
              <strong style={{ fontSize: '14px' }}>
                Agregar Nuevo Perfil de Embalador
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="Nombre completo del embalador"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  required
                  style={{ ...inputStyle, flex: '1 1 200px' }}
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  maxLength={4}
                  placeholder="PIN 4 dígitos"
                  value={newProfilePin}
                  onChange={(e) =>
                    setNewProfilePin(
                      e.target.value.replace(/\D/g, '').slice(0, 4)
                    )
                  }
                  required
                  style={{ ...inputStyle, flex: '0 1 140px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfiles}
              style={{
                padding: '14px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: '#1c1917',
                color: '#D4AF37',
                fontWeight: '800',
                fontSize: '15px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <Plus size={18} />
              <span>
                {savingProfiles ? 'Guardando perfil...' : 'Agregar Perfil'}
              </span>
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* BUSCADOR UNIVERSAL Y LAS 3 SECCIONES CLARAS */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              padding: '14px',
              marginBottom: '16px',
              border: '1px solid #e5e7eb',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div
              style={{
                position: 'relative',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{ position: 'relative', flex: '1 1 240px', minWidth: 0 }}
              >
                <Search
                  size={18}
                  color="#6b7280"
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por N.E., cliente, vendedor, código, producto, embalador o envío..."
                  style={{
                    width: '100%',
                    padding: '12px 36px 12px 38px',
                    borderRadius: '10px',
                    border: '1px solid #d1d5db',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#6b7280',
                    }}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {isAdmin && activeTab === 'estado' && counts.estado > 0 && (
                <button
                  type="button"
                  onClick={handleDeleteAllEstadoOrders}
                  disabled={deletingAllEstado}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#DC2626',
                    color: '#ffffff',
                    fontWeight: '800',
                    fontSize: '13px',
                    cursor: deletingAllEstado ? 'wait' : 'pointer',
                  }}
                >
                  <Trash2 size={16} />
                  <span>
                    {deletingAllEstado ? 'Eliminando todo...' : 'Eliminar Todo'}
                  </span>
                </button>
              )}

              {isAdmin && activeTab === 'historial' && (
                <button
                  type="button"
                  onClick={handleForceDispatchedNotes}
                  disabled={forcingDispatched}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #6366F1',
                    backgroundColor: '#EEF2FF',
                    color: '#3730A3',
                    fontWeight: '800',
                    fontSize: '13px',
                    cursor: forcingDispatched ? 'wait' : 'pointer',
                  }}
                >
                  <ShieldCheck size={16} />
                  <span>
                    {forcingDispatched
                      ? 'Forzando notas...'
                      : 'Forzar Notas Despachadas'}
                  </span>
                </button>
              )}

              {isAdmin && activeTab === 'historial' && counts.historial > 0 && (
                <button
                  type="button"
                  onClick={handleDeleteAllHistory}
                  disabled={deletingAllHistory}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#DC2626',
                    color: '#ffffff',
                    fontWeight: '800',
                    fontSize: '13px',
                    cursor: deletingAllHistory ? 'wait' : 'pointer',
                  }}
                >
                  <Trash2 size={16} />
                  <span>
                    {deletingAllHistory ? 'Borrando todo...' : 'Borrar Todo'}
                  </span>
                </button>
              )}

              {isAdmin && activeTab === 'historial' && counts.historial > 0 && (
                <button
                  onClick={() => setShowCleanupModal(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fca5a5',
                    backgroundColor: '#fef2f2',
                    color: '#dc2626',
                    fontWeight: '700',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <Trash2 size={16} />
                  <span>Limpiar Antiguas</span>
                </button>
              )}
            </div>

            <style>{`
              @keyframes embalajeBellSwing {
                0% { transform: rotate(0deg) scale(1); }
                15% { transform: rotate(16deg) scale(1.1); }
                30% { transform: rotate(-14deg) scale(1.1); }
                45% { transform: rotate(12deg) scale(1.05); }
                60% { transform: rotate(-10deg) scale(1.05); }
                75% { transform: rotate(6deg) scale(1); }
                100% { transform: rotate(0deg) scale(1); }
              }
            `}</style>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {[
                {
                  id: 'estado',
                  label: 'Estado de Órdenes',
                  count: counts.estado,
                  showCount: true,
                  hasBell: canOperate && counts.estado > 0,
                  Icon: Clock,
                },
                {
                  id: 'embalado',
                  label: 'Embalados',
                  count: counts.embalado,
                  showCount: true,
                  hasBell: canOperate
                    ? counts.embaladoNeedsReview > 0
                    : counts.embalado > 0,
                  Icon: CheckCircle,
                },
                {
                  id: 'historial',
                  label: 'Historial',
                  count: null,
                  showCount: false,
                  hasBell: false,
                  Icon: History,
                },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                const TabIcon = tab.Icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      borderRadius: '10px',
                      border: isActive
                        ? '2px solid #D4AF37'
                        : '1px solid #e5e7eb',
                      backgroundColor: isActive ? '#1c1917' : '#f9fafb',
                      color: isActive ? '#D4AF37' : '#374151',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    <TabIcon size={16} />
                    <span>{tab.label}</span>
                    {tab.showCount && (
                      <span
                        style={{
                          backgroundColor: isActive ? '#D4AF37' : '#e5e7eb',
                          color: isActive ? '#1c1917' : '#374151',
                          padding: '2px 8px',
                          borderRadius: '999px',
                          fontSize: '12px',
                          fontWeight: '800',
                        }}
                      >
                        {tab.count}
                      </span>
                    )}
                    {tab.hasBell && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '-7px',
                          right: '-7px',
                          width: '22px',
                          height: '22px',
                          borderRadius: '999px',
                          backgroundColor: '#DC2626',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(220,38,38,0.45)',
                          animation:
                            'embalajeBellSwing 1.4s ease-in-out infinite',
                          transformOrigin: 'top center',
                        }}
                        title="Tienes órdenes pendientes de atención o revisión"
                      >
                        <Bell size={12} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* LISTADO DE ÓRDENES */}
          {loading ? (
            <div
              style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}
            >
              Cargando órdenes de embalaje...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                padding: '40px 20px',
                textAlign: 'center',
                color: '#6b7280',
                border: '1px solid #e5e7eb',
              }}
            >
              No hay pedidos en esta sección con el filtro actual.
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '14px',
              }}
            >
              {filteredOrders.map((ord) => {
                const badge = getOrderStatusBadge(ord);
                const BadgeIcon = badge.Icon;
                const items = getDisplayItemsForOrder(ord);
                const hist = historyByOrderId[ord.order_id] || [];
                const hasEliminados = hist.some(
                  (h) => h.event_type === 'eliminado'
                );
                const adminEditEvents = getOrderAdminEditEvents(ord, hist);
                const isForcedByAdmin =
                  ord.packer_a_name === 'No aplica' ||
                  hist.some((h) => h.event_type === 'forzada_admin');
                const dispatchedInfo = getAlreadyDispatchedInfo(ord);
                const hasPendingRevForOrder =
                  (pendingRevisionsByOrderId[ord.order_id]?.length || 0) > 0;
                const needsAdminReview =
                  ord.status !== 'entregado' &&
                  ord.status !== 'enviado' &&
                  (hasPendingRevForOrder ||
                    hasUnreviewedAdminChanges(
                      ord,
                      hist,
                      items,
                      orderItemsByOrderId[ord.order_id] || [],
                      orders
                    ));

                return (
                  <div
                    key={ord.id}
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '14px',
                      padding: '16px',
                      border: needsAdminReview
                        ? ord.status === 'embalado'
                          ? '2px solid #DC2626'
                          : '2px solid #F59E0B'
                        : '1px solid #e5e7eb',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '12px',
                      minWidth: 0,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          flexWrap: 'wrap',
                          gap: '8px',
                          marginBottom: '10px',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: '18px',
                              fontWeight: '800',
                              color: '#111827',
                            }}
                          >
                            N.E. #{ord.transaction_number || 'S/N'}
                          </div>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>
                            {new Date(ord.created_at).toLocaleString()}
                          </div>
                        </div>

                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '5px 10px',
                            borderRadius: '999px',
                            fontSize: '11px',
                            fontWeight: '800',
                            backgroundColor: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                          }}
                        >
                          <BadgeIcon size={13} />
                          <span>{badge.label}</span>
                        </span>
                      </div>

                      {!canOperate &&
                        ord.status === 'embalado' &&
                        !needsAdminReview && (
                          <div
                            style={{
                              marginBottom: '10px',
                              padding: '10px 12px',
                              borderRadius: '10px',
                              backgroundColor: '#ECFDF5',
                              border: '1px solid #10B981',
                              color: '#065F46',
                              fontSize: '12px',
                              fontWeight: '800',
                            }}
                          >
                            ✅ Tu pedido está listo y ya disponible para retiro
                            o envío.
                          </div>
                        )}

                      {dispatchedInfo.hasDispatched &&
                        ord.status !== 'entregado' &&
                        ord.status !== 'enviado' && (
                          <div
                            style={{
                              marginBottom: '8px',
                              padding: '8px 12px',
                              borderRadius: '10px',
                              backgroundColor: '#E0E7FF',
                              border: '1px solid #6366F1',
                              color: '#3730A3',
                              fontSize: '12px',
                              fontWeight: '800',
                            }}
                          >
                            ✅ YA {dispatchedInfo.methodLabel} — EMBALAR SOLO LO
                            NUEVO / ADICIONAL
                          </div>
                        )}

                      {needsAdminReview && (
                        <div
                          style={{
                            marginBottom: '10px',
                            padding: '10px 12px',
                            borderRadius: '10px',
                            backgroundColor:
                              ord.status === 'embalado' ? '#FEF2F2' : '#FFFBEB',
                            border:
                              ord.status === 'embalado'
                                ? '1px solid #DC2626'
                                : '1px solid #F59E0B',
                            display: 'grid',
                            gap: '4px',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '12px',
                              fontWeight: '900',
                              color:
                                ord.status === 'embalado'
                                  ? '#991B1B'
                                  : '#92400E',
                            }}
                          >
                            {ord.status === 'embalado'
                              ? '🔴 MODIFICADA DESDE ADMIN — VERIFICAR ANTES DE ENTREGAR/ENVIAR'
                              : '🔄 MODIFICADA DESDE ADMIN — REVISAR DE NUEVO'}
                          </div>
                          {items.length > 0 && (
                            <div
                              style={{
                                fontSize: '11px',
                                fontWeight: '800',
                                color:
                                  ord.status === 'embalado'
                                    ? '#7F1D1D'
                                    : '#78350F',
                                lineHeight: '1.35',
                              }}
                            >
                              📦 Cantidad actual en N.E.:{' '}
                              {items
                                .map(
                                  (it) =>
                                    `[${it.product_code || 'S/C'}] ${
                                      it.quantity_required
                                    } und.`
                                )
                                .join(' · ')}
                            </div>
                          )}
                          {adminEditEvents.slice(0, 1).map((ev) => (
                            <div
                              key={ev.id}
                              style={{
                                fontSize: '11px',
                                color:
                                  ord.status === 'embalado'
                                    ? '#7F1D1D'
                                    : '#78350F',
                                lineHeight: '1.35',
                              }}
                            >
                              • Último cambio: {ev.details}
                            </div>
                          ))}
                          {adminEditEvents.length === 0 &&
                            hasPendingRevForOrder && (
                              <div
                                style={{
                                  fontSize: '11px',
                                  color: '#7F1D1D',
                                  lineHeight: '1.35',
                                }}
                              >
                                • Hay una solicitud de revisión pendiente de
                                aplicar en AdminModule.
                              </div>
                            )}
                          {adminEditEvents.length === 0 &&
                            !hasPendingRevForOrder && (
                              <div
                                style={{
                                  fontSize: '11px',
                                  color: '#7F1D1D',
                                  lineHeight: '1.35',
                                }}
                              >
                                • Se detectaron cambios en los
                                productos/cantidades de la N.E. respecto al
                                empaque anterior.
                              </div>
                            )}
                        </div>
                      )}

                      {(isForcedByAdmin ||
                        ord.is_edit_addition ||
                        hasEliminados ||
                        pendingRevisionsByOrderId[ord.order_id]?.length >
                          0) && (
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '6px',
                            marginBottom: '10px',
                          }}
                        >
                          {isForcedByAdmin && (
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '800',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                backgroundColor: '#E0E7FF',
                                color: '#3730A3',
                                border: '1px solid #A5B4FC',
                              }}
                            >
                              🛡️ Forzada Por Admin
                            </span>
                          )}
                          {ord.is_edit_addition && (
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '700',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                backgroundColor: '#FEF3C7',
                                color: '#92400E',
                              }}
                            >
                              ⚡ Anexo por Edición (Solo diferencia)
                            </span>
                          )}
                          {hasEliminados && (
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '700',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                backgroundColor: '#FEE2E2',
                                color: '#991B1B',
                              }}
                            >
                              ⚠ Contiene producto(s) eliminado(s)
                            </span>
                          )}
                          {pendingRevisionsByOrderId[ord.order_id]?.length >
                            0 && (
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '800',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                backgroundColor: '#DC2626',
                                color: '#FFFFFF',
                              }}
                            >
                              🔔 En Revisión Admin (
                              {pendingRevisionsByOrderId[ord.order_id].length})
                            </span>
                          )}
                        </div>
                      )}

                      <div
                        style={{
                          fontSize: '13px',
                          color: '#374151',
                          display: 'grid',
                          gap: '4px',
                        }}
                      >
                        <div>
                          <strong>Cliente:</strong>{' '}
                          {ord.client?.name || 'Sin cliente'}
                        </div>
                        <div>
                          <strong>Vendedor:</strong>{' '}
                          {ord.seller?.full_name || 'Sin asignar'}
                        </div>
                        <div>
                          <strong>Ítems a preparar:</strong> {items.length}{' '}
                          producto(s) (
                          {items.reduce(
                            (acc, it) =>
                              acc + Number(it.quantity_required || 0),
                            0
                          )}{' '}
                          und.)
                        </div>
                        {ord.packer_a_name && (
                          <div>
                            <strong>Responsables:</strong> Armado:{' '}
                            {ord.packer_a_name} | Revisión:{' '}
                            {ord.packer_b_name || 'Pendiente'}
                            {(ord.status === 'entregado' ||
                              ord.status === 'enviado') &&
                              (() => {
                                const dispEv = (
                                  historyByOrderId[ord.order_id] || []
                                ).find(
                                  (h) =>
                                    h.event_type === 'entregado' ||
                                    h.event_type === 'enviado'
                                );
                                if (!dispEv?.actor_name) return null;
                                return (
                                  <span>
                                    {' '}
                                    |{' '}
                                    <strong>
                                      {ord.status === 'enviado'
                                        ? 'Enviado por:'
                                        : 'Entregado por:'}
                                    </strong>{' '}
                                    {dispEv.actor_name}
                                  </span>
                                );
                              })()}
                            {isForcedByAdmin && (
                              <span
                                style={{ marginLeft: '8px', color: '#4B5563' }}
                              >
                                | <strong>Fotos:</strong> No aplica
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        paddingTop: '8px',
                        borderTop: '1px solid #f3f4f6',
                      }}
                    >
                      <button
                        onClick={() => setDetailOrder(ord)}
                        style={{
                          flex: '1 1 130px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          border: '1px solid #d1d5db',
                          backgroundColor: '#f9fafb',
                          color: '#111827',
                          fontWeight: '700',
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                      >
                        <History size={16} />
                        <span>Detalle</span>
                      </button>

                      <button
                        onClick={() => handlePrintNE(ord)}
                        style={{
                          flex: '0 1 auto',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          border: '1px solid #d1d5db',
                          backgroundColor: '#ffffff',
                          color: '#1f2937',
                          fontWeight: '700',
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                        title="Imprimir Nota de Entrega"
                      >
                        <Printer size={16} />
                        <span>Imprimir</span>
                      </button>

                      {canOperate && ord.status === 'por_embalar' && (
                        <button
                          onClick={() => openPreparationFlow(ord)}
                          style={{
                            flex: '1 1 150px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: 'none',
                            backgroundColor: '#1c1917',
                            color: '#D4AF37',
                            fontWeight: '800',
                            fontSize: '13px',
                            cursor: 'pointer',
                          }}
                        >
                          <Package size={16} />
                          <span>Preparar Pedido</span>
                        </button>
                      )}

                      {canOperate && ord.status === 'en_preparacion' && (
                        <button
                          onClick={() => openPreparationFlow(ord)}
                          style={{
                            flex: '1 1 160px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: 'none',
                            backgroundColor: ord.packer_a_completed_at
                              ? '#0284C7'
                              : '#2563EB',
                            color: '#ffffff',
                            fontWeight: '800',
                            fontSize: '13px',
                            cursor: 'pointer',
                          }}
                        >
                          <ChevronRight size={16} />
                          <span>
                            {ord.packer_a_completed_at
                              ? `Revisar (${ord.packer_b_name || '2do Perfil'})`
                              : `Continuar Armado (${
                                  ord.packer_a_name || '1er Perfil'
                                })`}
                          </span>
                        </button>
                      )}

                      {canOperate &&
                        ord.status === 'embalado' &&
                        needsAdminReview && (
                          <button
                            onClick={() => handleReopenOrderForAdminReview(ord)}
                            style={{
                              flex: '1 1 100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              padding: '11px',
                              borderRadius: '10px',
                              border: 'none',
                              backgroundColor: '#DC2626',
                              color: '#ffffff',
                              fontWeight: '800',
                              fontSize: '13px',
                              cursor: 'pointer',
                            }}
                          >
                            <RefreshCw size={15} />
                            <span>Verificar Cambios Ahora</span>
                          </button>
                        )}

                      {canOperate && ord.status === 'embalado' && (
                        <>
                          <button
                            type="button"
                            disabled={needsAdminReview}
                            onClick={() =>
                              !needsAdminReview &&
                              openDispatchModal(ord, 'vendedor')
                            }
                            style={{
                              flex: '1 1 140px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              padding: '10px',
                              borderRadius: '10px',
                              border: 'none',
                              backgroundColor: needsAdminReview
                                ? '#e5e7eb'
                                : '#059669',
                              color: needsAdminReview ? '#9ca3af' : '#ffffff',
                              fontWeight: '800',
                              fontSize: '12px',
                              cursor: needsAdminReview
                                ? 'not-allowed'
                                : 'pointer',
                            }}
                          >
                            <UserCheck size={15} />
                            <span>Entregar a Vendedor</span>
                          </button>
                          <button
                            type="button"
                            disabled={needsAdminReview}
                            onClick={() =>
                              !needsAdminReview &&
                              openDispatchModal(ord, 'encomienda')
                            }
                            style={{
                              flex: '1 1 140px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              padding: '10px',
                              borderRadius: '10px',
                              border: 'none',
                              backgroundColor: needsAdminReview
                                ? '#e5e7eb'
                                : '#7C3AED',
                              color: needsAdminReview ? '#9ca3af' : '#ffffff',
                              fontWeight: '800',
                              fontSize: '12px',
                              cursor: needsAdminReview
                                ? 'not-allowed'
                                : 'pointer',
                            }}
                          >
                            <Truck size={15} />
                            <span>Enviar Encomienda</span>
                          </button>
                        </>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => handleDeletePackingOrder(ord)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                            padding: '10px 12px',
                            borderRadius: '10px',
                            border: '1px solid #fca5a5',
                            backgroundColor: '#fef2f2',
                            color: '#dc2626',
                            fontWeight: '700',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                          title="Eliminar orden (Solo Administrador)"
                        >
                          <Trash2 size={16} />
                          <span>Eliminar</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ====================================================================
          MODAL: GESTIÓN DE MÚLTIPLES PERFILES DE EMBALADORES + PIN (ADMIN)
         ==================================================================== */}
      {showProfilesModal && canOperate && (
        <div style={modalOverlayStyle}>
          <div style={{ ...modalCardStyle, maxWidth: '580px' }}>
            <div style={modalHeaderStyle}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800' }}>
                  Perfiles de Embaladores ({packerProfiles.length})
                </h3>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                  Registra todos los perfiles de almacén con su PIN de 4
                  dígitos.
                </span>
              </div>
              <button
                onClick={() => {
                  setShowProfilesModal(false);
                  setResetPinTarget(null);
                  setEditingProfileId(null);
                }}
                style={closeBtnStyle}
              >
                <X size={20} />
              </button>
            </div>

            {/* Formulario para agregar nuevo perfil */}
            <form
              onSubmit={handleAddPackerProfile}
              style={{
                padding: '12px',
                borderRadius: '10px',
                backgroundColor: '#FFFBEB',
                border: '1px solid #FDE68A',
                display: 'grid',
                gap: '10px',
                marginBottom: '14px',
              }}
            >
              <strong style={{ fontSize: '13px', color: '#92400E' }}>
                + Registrar Nuevo Perfil
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Nombre del embalador"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  required
                  style={{ ...inputStyle, flex: '1 1 200px' }}
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  maxLength={4}
                  placeholder="PIN 4 dígitos"
                  value={newProfilePin}
                  onChange={(e) =>
                    setNewProfilePin(
                      e.target.value.replace(/\D/g, '').slice(0, 4)
                    )
                  }
                  required
                  style={{ ...inputStyle, flex: '0 1 130px' }}
                />
                <button
                  type="submit"
                  disabled={savingProfiles}
                  style={{
                    flex: '0 1 auto',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#1c1917',
                    color: '#D4AF37',
                    fontWeight: '800',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Plus size={16} />
                  <span>Agregar</span>
                </button>
              </div>
            </form>

            {/* Listado de perfiles registrados */}
            <div
              style={{
                display: 'grid',
                gap: '10px',
                maxHeight: '45vh',
                overflowY: 'auto',
              }}
            >
              {packerProfiles.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '16px',
                    color: '#6b7280',
                    fontSize: '13px',
                  }}
                >
                  No hay perfiles registrados aún.
                </div>
              ) : (
                packerProfiles.map((prof) => {
                  const isEditingName = editingProfileId === prof.id;
                  return (
                    <div
                      key={prof.id}
                      style={{
                        padding: '12px',
                        borderRadius: '10px',
                        backgroundColor: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        display: 'grid',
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
                        {isEditingName ? (
                          <div
                            style={{
                              display: 'flex',
                              gap: '6px',
                              flex: '1 1 200px',
                            }}
                          >
                            <input
                              type="text"
                              value={editingProfileName}
                              onChange={(e) =>
                                setEditingProfileName(e.target.value)
                              }
                              style={{ ...inputStyle, padding: '6px 10px' }}
                            />
                            <button
                              type="button"
                              onClick={() => handleRenamePackerProfile(prof.id)}
                              disabled={savingProfiles}
                              style={{
                                padding: '6px 12px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: '#059669',
                                color: '#ffffff',
                                fontWeight: '700',
                                fontSize: '12px',
                                cursor: 'pointer',
                              }}
                            >
                              Guardar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProfileId(null);
                                setEditingProfileName('');
                              }}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                border: '1px solid #d1d5db',
                                backgroundColor: '#ffffff',
                                fontSize: '12px',
                                cursor: 'pointer',
                              }}
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                            }}
                          >
                            <strong
                              style={{ fontSize: '15px', color: '#111827' }}
                            >
                              {prof.full_name}
                            </strong>
                            <span
                              style={{
                                fontSize: '11px',
                                color: '#059669',
                                fontWeight: '700',
                              }}
                            >
                              ✓ PIN activo
                            </span>
                          </div>
                        )}

                        {!isEditingName && isAdmin && (
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '6px',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProfileId(prof.id);
                                setEditingProfileName(prof.full_name);
                              }}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                border: '1px solid #d1d5db',
                                backgroundColor: '#ffffff',
                                color: '#374151',
                                fontWeight: '700',
                                fontSize: '12px',
                                cursor: 'pointer',
                              }}
                            >
                              Editar Nombre
                            </button>

                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResetPinTarget(prof);
                                    setNewPinInput('');
                                  }}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '6px 10px',
                                    borderRadius: '8px',
                                    border: '1px solid #f59e0b',
                                    backgroundColor: '#fef3c7',
                                    color: '#92400e',
                                    fontWeight: '700',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <KeyRound size={14} />
                                  <span>Reset PIN</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeletePackerProfile(prof)
                                  }
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '6px 10px',
                                    borderRadius: '8px',
                                    border: '1px solid #fca5a5',
                                    backgroundColor: '#fef2f2',
                                    color: '#dc2626',
                                    fontWeight: '700',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                  }}
                                  title="Eliminar perfil (Solo Administrador)"
                                >
                                  <Trash2 size={14} />
                                  <span>Eliminar</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {!isAdmin && (
              <div
                style={{
                  marginTop: '10px',
                  fontSize: '12px',
                  color: '#6b7280',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Lock size={13} />
                <span>
                  Solo el rol Administrador puede editar nombres, restablecer
                  PIN o eliminar perfiles.
                </span>
              </div>
            )}

            {resetPinTarget && isAdmin && (
              <form
                onSubmit={handleAdminResetPin}
                style={{
                  marginTop: '14px',
                  padding: '12px',
                  borderRadius: '10px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #DC2626',
                  display: 'grid',
                  gap: '10px',
                }}
              >
                <strong style={{ fontSize: '13px', color: '#991B1B' }}>
                  Nuevo PIN de 4 dígitos para {resetPinTarget.full_name}
                </strong>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  maxLength={4}
                  placeholder="Nuevo PIN (4 dígitos)"
                  value={newPinInput}
                  onChange={(e) =>
                    setNewPinInput(
                      e.target.value.replace(/\D/g, '').slice(0, 4)
                    )
                  }
                  required
                  style={inputStyle}
                />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setResetPinTarget(null)}
                    style={{
                      flex: '1 1 100px',
                      padding: '8px',
                      borderRadius: '8px',
                      border: '1px solid #d1d5db',
                      backgroundColor: '#fff',
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: '1 1 140px',
                      padding: '8px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#dc2626',
                      color: '#fff',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Confirmar Reset PIN
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: PREPARACIÓN DE PEDIDO (TODOS LOS PERFILES REGISTRADOS)
         ==================================================================== */}
      {activePackingOrder && prepStage && (
        <div style={modalOverlayStyle}>
          <div style={{ ...modalCardStyle, maxWidth: '720px' }}>
            <div style={modalHeaderStyle}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>
                  Preparar N.E. #{activePackingOrder.transaction_number}
                </h3>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                  Cliente: {activePackingOrder.client?.name || 'Cliente'}
                </span>
              </div>
              <button
                onClick={() => {
                  setActivePackingOrder(null);
                  setPrepStage(null);
                }}
                style={closeBtnStyle}
              >
                <X size={22} />
              </button>
            </div>

            {/* ETAPA 1: ELEGIR QUIÉN ARMA Y QUIÉN REVISA ENTRE TODOS LOS PERFILES REGISTRADOS */}
            {prepStage === 'select_packers' && (
              <form
                onSubmit={handleStartPackerA}
                autoComplete="off"
                style={{ display: 'grid', gap: '14px' }}
              >
                <div>
                  <label style={labelStyle}>
                    1. Selecciona quién armará el pedido:
                  </label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fill, minmax(145px, 1fr))',
                      gap: '8px',
                    }}
                  >
                    {packerProfiles.map((p) => {
                      const isSelected = selectedPackerAId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedPackerAId(p.id);
                            if (selectedPackerBId === p.id) {
                              const nextOther = packerProfiles.find(
                                (o) => o.id !== p.id
                              );
                              setSelectedPackerBId(
                                nextOther ? nextOther.id : ''
                              );
                            }
                          }}
                          style={{
                            padding: '12px 10px',
                            borderRadius: '10px',
                            border: isSelected
                              ? '2px solid #D4AF37'
                              : '1px solid #d1d5db',
                            backgroundColor: isSelected ? '#1c1917' : '#f9fafb',
                            color: isSelected ? '#D4AF37' : '#111827',
                            fontWeight: '800',
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'center',
                          }}
                        >
                          {p.full_name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>
                    2. Selecciona quién revisará el pedido al finalizar:
                  </label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fill, minmax(145px, 1fr))',
                      gap: '8px',
                    }}
                  >
                    {packerProfiles
                      .filter((p) => p.id !== selectedPackerAId)
                      .map((p) => {
                        const isSelected = selectedPackerBId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelectedPackerBId(p.id)}
                            style={{
                              padding: '12px 10px',
                              borderRadius: '10px',
                              border: isSelected
                                ? '2px solid #0284C7'
                                : '1px solid #d1d5db',
                              backgroundColor: isSelected
                                ? '#E0F2FE'
                                : '#f9fafb',
                              color: isSelected ? '#075985' : '#111827',
                              fontWeight: '800',
                              fontSize: '13px',
                              cursor: 'pointer',
                              textAlign: 'center',
                            }}
                          >
                            {p.full_name}
                          </button>
                        );
                      })}
                  </div>
                </div>

                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#f3f4f6',
                    border: '1px solid #e5e7eb',
                    fontSize: '13px',
                    color: '#374151',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <span>
                    <strong>Arma:</strong>{' '}
                    {packerProfiles.find((p) => p.id === selectedPackerAId)
                      ?.full_name || 'Seleccionar'}
                  </span>
                  <span>
                    <strong>Revisa al pasar tablet:</strong>{' '}
                    {packerProfiles.find((p) => p.id === selectedPackerBId)
                      ?.full_name || 'Seleccionar'}
                  </span>
                </div>

                <div>
                  <label style={labelStyle}>
                    Ingresa el PIN de 4 dígitos de{' '}
                    <strong>
                      {packerProfiles.find((p) => p.id === selectedPackerAId)
                        ?.full_name || 'quien arma'}
                    </strong>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    name="embalaje_pin_a_code"
                    maxLength={4}
                    placeholder="PIN de 4 dígitos"
                    value={pinInput}
                    onChange={(e) => {
                      const nextPin = e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 4);
                      setPinInput(nextPin);
                      if (nextPin.length === 4) {
                        handleStartPackerA(null, nextPin);
                      }
                    }}
                    required
                    style={{
                      ...inputStyle,
                      fontSize: '18px',
                      letterSpacing: '4px',
                      textAlign: 'center',
                      WebkitTextSecurity: 'disc',
                    }}
                  />
                </div>

                {pinError && (
                  <div
                    style={{
                      color: '#dc2626',
                      fontSize: '13px',
                      fontWeight: '700',
                    }}
                  >
                    {pinError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingPrep}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#1c1917',
                    color: '#D4AF37',
                    fontWeight: '800',
                    fontSize: '15px',
                    cursor: 'pointer',
                  }}
                >
                  {submittingPrep
                    ? 'Iniciando...'
                    : `Iniciar Armado (${
                        packerProfiles.find((p) => p.id === selectedPackerAId)
                          ?.full_name || ''
                      })`}
                </button>
              </form>
            )}

            {/* ETAPA 2: ARMADO POR EL PRIMER PERFIL */}
            {prepStage === 'stage_a' && (
              <div style={{ display: 'grid', gap: '12px' }}>
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#DBEAFE',
                    color: '#1E40AF',
                    fontWeight: '700',
                    fontSize: '13px',
                  }}
                >
                  Turno de <strong>{activePackingOrder.packer_a_name}</strong>:
                  Marca cada producto mientras armas el pedido. Toca la imagen
                  para verla en grande.
                </div>

                {hasUnreviewedAdminChanges(
                  activePackingOrder,
                  historyByOrderId[activePackingOrder.order_id] || [],
                  itemsByPackingId[activePackingOrder.id] || [],
                  orderItemsByOrderId[activePackingOrder.order_id] || [],
                  orders
                ) && (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#FFFBEB',
                      border: '1px solid #F59E0B',
                      display: 'grid',
                      gap: '4px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '900',
                        color: '#92400E',
                      }}
                    >
                      🔄 Cambios realizados desde AdminModule — Verifica cada
                      producto afectado:
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '800',
                        color: '#78350F',
                        lineHeight: '1.35',
                      }}
                    >
                      📦 Cantidad actual en N.E.:{' '}
                      {getDisplayItemsForOrder(activePackingOrder)
                        .map(
                          (it) =>
                            `[${it.product_code || 'S/C'}] ${
                              it.quantity_required
                            } und.`
                        )
                        .join(' · ')}
                    </div>
                    {getOrderAdminEditEvents(
                      activePackingOrder,
                      historyByOrderId[activePackingOrder.order_id] || []
                    )
                      .slice(0, 2)
                      .map((ev) => (
                        <div
                          key={ev.id}
                          style={{
                            fontSize: '12px',
                            color: '#78350F',
                            lineHeight: '1.35',
                          }}
                        >
                          • Último cambio: {ev.details}
                        </div>
                      ))}
                  </div>
                )}

                <div
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    overflowY: 'auto',
                    maxHeight: '48vh',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '48px minmax(110px, 1fr) 92px 116px',
                      gap: '10px',
                      alignItems: 'center',
                      padding: '8px 12px',
                      backgroundColor: '#f3f4f6',
                      borderBottom: '1px solid #e5e7eb',
                      fontSize: '11px',
                      fontWeight: '800',
                      color: '#4b5563',
                      textTransform: 'uppercase',
                      letterSpacing: '0.03em',
                    }}
                  >
                    <div>Foto</div>
                    <div>Producto</div>
                    <div style={{ textAlign: 'center' }}>Cantidad</div>
                    <div style={{ textAlign: 'right' }}>¿Se embaló?</div>
                  </div>

                  {getDisplayItemsForOrder(activePackingOrder).length === 0 && (
                    <div
                      style={{
                        padding: '24px 16px',
                        textAlign: 'center',
                        color: '#6b7280',
                        fontSize: '13px',
                        display: 'grid',
                        gap: '10px',
                        justifyItems: 'center',
                      }}
                    >
                      <div>
                        No se encontraron productos cargados para esta nota.
                      </div>
                      <button
                        type="button"
                        onClick={() => openPreparationFlow(activePackingOrder)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '8px',
                          border: '1px solid #d1d5db',
                          backgroundColor: '#f9fafb',
                          color: '#111827',
                          fontWeight: '700',
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <RefreshCw size={14} /> Recargar productos
                      </button>
                    </div>
                  )}
                  {getDisplayItemsForOrder(activePackingOrder).map(
                    (item, idx, arr) => {
                      const chLabel =
                        CHANGE_TYPE_LABELS[item.change_type] ||
                        CHANGE_TYPE_LABELS.inicial;
                      const hasPendingRev = (
                        pendingRevisionsByOrderId[
                          activePackingOrder.order_id
                        ] || []
                      ).some((r) => r.original_product_id === item.product_id);
                      const isChecked = Boolean(item.checked_by_a);
                      return (
                        <div
                          key={item.id}
                          style={{
                            borderBottom:
                              idx < arr.length - 1
                                ? '1px solid #e5e7eb'
                                : 'none',
                            backgroundColor: isChecked ? '#F0FDF4' : '#ffffff',
                            padding: '10px 12px',
                          }}
                        >
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns:
                                '48px minmax(110px, 1fr) 92px 116px',
                              gap: '10px',
                              alignItems: 'center',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (item.product_image_url) {
                                  setZoomImageUrl(item.product_image_url);
                                  setZoomImageTitle(
                                    `${item.product_code || ''} - ${
                                      item.product_description || ''
                                    }`
                                  );
                                }
                              }}
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb',
                                overflow: 'hidden',
                                padding: 0,
                                backgroundColor: '#f3f4f6',
                                cursor: item.product_image_url
                                  ? 'pointer'
                                  : 'default',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                              title="Toca para ampliar imagen"
                            >
                              {item.product_image_url ? (
                                <img
                                  src={item.product_image_url}
                                  alt={item.product_code || 'Producto'}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                  }}
                                />
                              ) : (
                                <ImageIcon size={18} color="#9ca3af" />
                              )}
                            </button>

                            <div style={{ minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: '13px',
                                  fontWeight: '800',
                                  color: '#111827',
                                  fontFamily: 'monospace',
                                }}
                              >
                                {item.product_code || 'S/C'}
                              </div>
                              <div
                                style={{
                                  fontSize: '12px',
                                  color: '#374151',
                                  lineHeight: '1.3',
                                  wordBreak: 'break-word',
                                }}
                              >
                                {item.product_description}
                              </div>
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '4px',
                                  marginTop: '3px',
                                }}
                              >
                                {(() => {
                                  const dInfo =
                                    getAlreadyDispatchedInfo(
                                      activePackingOrder
                                    );
                                  const prevDel = dInfo.deliveredItems.find(
                                    (d) =>
                                      String(d.product_id) ===
                                      String(item.product_id)
                                  );
                                  if (!dInfo.hasDispatched || !prevDel)
                                    return null;
                                  return (
                                    <span
                                      style={{
                                        fontSize: '10px',
                                        fontWeight: '800',
                                        padding: '2px 6px',
                                        borderRadius: '4px',
                                        backgroundColor: '#E0E7FF',
                                        color: '#3730A3',
                                      }}
                                    >
                                      Vendedor ya tiene{' '}
                                      {prevDel.quantity_required} und. — Embalar{' '}
                                      {item.quantity_required} nueva(s)
                                    </span>
                                  );
                                })()}
                                {item.change_type !== 'inicial' && (
                                  <span
                                    style={{
                                      fontSize: '10px',
                                      fontWeight: '700',
                                      padding: '1px 5px',
                                      borderRadius: '4px',
                                      backgroundColor: chLabel.bg,
                                      color: chLabel.color,
                                    }}
                                  >
                                    {chLabel.label}
                                  </span>
                                )}
                                {hasPendingRev && (
                                  <span
                                    style={{
                                      fontSize: '10px',
                                      fontWeight: '800',
                                      padding: '1px 5px',
                                      borderRadius: '4px',
                                      backgroundColor: '#FEE2E2',
                                      color: '#DC2626',
                                    }}
                                  >
                                    En Revisión Admin
                                  </span>
                                )}
                              </div>
                            </div>

                            <div style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => toggleInlineReportForItem(item)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: '4px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  gap: '2px',
                                }}
                                title="Toca si falta existencia o necesitas sustituir"
                              >
                                <span
                                  style={{
                                    fontSize: '14px',
                                    fontWeight: '800',
                                    color: '#111827',
                                  }}
                                >
                                  {item.quantity_required} und.
                                </span>
                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    color: stagedReportDrafts[item.id]
                                      ? '#DC2626'
                                      : '#2563EB',
                                    textDecoration: 'underline',
                                  }}
                                >
                                  {stagedReportDrafts[item.id]
                                    ? 'Quitar'
                                    : 'Cambiar'}
                                </span>
                              </button>
                            </div>

                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => handleToggleItemCheck(item, 'A')}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  padding: '6px 10px',
                                  borderRadius: '8px',
                                  border: isChecked
                                    ? '1px solid #059669'
                                    : '1px solid #d1d5db',
                                  backgroundColor: isChecked
                                    ? '#059669'
                                    : '#f9fafb',
                                  color: isChecked ? '#ffffff' : '#374151',
                                  cursor: 'pointer',
                                }}
                                title={`¿Se embaló este producto y ${item.quantity_required} und.?`}
                              >
                                <span
                                  style={{
                                    width: '18px',
                                    height: '18px',
                                    borderRadius: '4px',
                                    border: isChecked
                                      ? '2px solid #ffffff'
                                      : '2px solid #9ca3af',
                                    backgroundColor: isChecked
                                      ? '#047857'
                                      : '#ffffff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  {isChecked && (
                                    <Check size={13} color="#ffffff" />
                                  )}
                                </span>
                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {isChecked ? 'Listo' : 'Confirmar'}
                                </span>
                              </button>
                            </div>
                          </div>

                          {stagedReportDrafts[item.id] &&
                            (() => {
                              const draft = stagedReportDrafts[item.id];
                              return (
                                <div
                                  style={{
                                    marginTop: '10px',
                                    backgroundColor: '#FEF2F2',
                                    border: '1px solid #FCA5A5',
                                    borderRadius: '8px',
                                    padding: '10px',
                                    display: 'grid',
                                    gap: '8px',
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      flexWrap: 'wrap',
                                      gap: '8px',
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateReportDraft(item.id, {
                                          issueType: 'sin_existencia',
                                        })
                                      }
                                      style={{
                                        flex: '1 1 160px',
                                        padding: '8px',
                                        borderRadius: '8px',
                                        border:
                                          draft.issueType === 'sin_existencia'
                                            ? '2px solid #DC2626'
                                            : '1px solid #d1d5db',
                                        backgroundColor:
                                          draft.issueType === 'sin_existencia'
                                            ? '#ffffff'
                                            : '#f9fafb',
                                        color:
                                          draft.issueType === 'sin_existencia'
                                            ? '#991B1B'
                                            : '#374151',
                                        fontWeight: '800',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      No hay / Cantidad incompleta
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateReportDraft(item.id, {
                                          issueType: 'sustitucion',
                                        })
                                      }
                                      style={{
                                        flex: '1 1 160px',
                                        padding: '8px',
                                        borderRadius: '8px',
                                        border:
                                          draft.issueType === 'sustitucion'
                                            ? '2px solid #D97706'
                                            : '1px solid #d1d5db',
                                        backgroundColor:
                                          draft.issueType === 'sustitucion'
                                            ? '#FFFBEB'
                                            : '#f9fafb',
                                        color:
                                          draft.issueType === 'sustitucion'
                                            ? '#92400E'
                                            : '#374151',
                                        fontWeight: '800',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      Sustituir por otro producto
                                    </button>
                                  </div>

                                  {draft.issueType === 'sin_existencia' ? (
                                    <div>
                                      <label
                                        style={{
                                          ...labelStyle,
                                          fontSize: '12px',
                                        }}
                                      >
                                        ¿Cuánto hay en existencia física? (0 si
                                        no hay nada):
                                      </label>
                                      <input
                                        type="number"
                                        min="0"
                                        max={item.quantity_required}
                                        value={draft.availableQty}
                                        onChange={(e) =>
                                          updateReportDraft(item.id, {
                                            availableQty: e.target.value,
                                          })
                                        }
                                        style={inputStyle}
                                      />
                                    </div>
                                  ) : (
                                    <div
                                      style={{ display: 'grid', gap: '8px' }}
                                    >
                                      <div
                                        style={{
                                          backgroundColor: '#FFFBEB',
                                          border: '1px solid #FDE68A',
                                          borderRadius: '8px',
                                          padding: '8px',
                                          display: 'grid',
                                          gap: '6px',
                                        }}
                                      >
                                        <span
                                          style={{
                                            fontSize: '12px',
                                            fontWeight: '800',
                                            color: '#92400E',
                                          }}
                                        >
                                          ¿Se sustituye porque no hay este
                                          producto o la cantidad pedida?
                                        </span>
                                        <div
                                          style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '6px',
                                          }}
                                        >
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updateReportDraft(item.id, {
                                                subOutOfStock: true,
                                              })
                                            }
                                            style={{
                                              flex: '1 1 130px',
                                              padding: '6px 8px',
                                              borderRadius: '6px',
                                              border: draft.subOutOfStock
                                                ? '2px solid #DC2626'
                                                : '1px solid #d1d5db',
                                              backgroundColor:
                                                draft.subOutOfStock
                                                  ? '#FEE2E2'
                                                  : '#ffffff',
                                              color: draft.subOutOfStock
                                                ? '#991B1B'
                                                : '#374151',
                                              fontWeight: '700',
                                              fontSize: '11px',
                                              cursor: 'pointer',
                                            }}
                                          >
                                            Sí, no hay / falta cantidad
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updateReportDraft(item.id, {
                                                subOutOfStock: false,
                                              })
                                            }
                                            style={{
                                              flex: '1 1 130px',
                                              padding: '6px 8px',
                                              borderRadius: '6px',
                                              border: !draft.subOutOfStock
                                                ? '2px solid #059669'
                                                : '1px solid #d1d5db',
                                              backgroundColor:
                                                !draft.subOutOfStock
                                                  ? '#ECFDF5'
                                                  : '#ffffff',
                                              color: !draft.subOutOfStock
                                                ? '#065F46'
                                                : '#374151',
                                              fontWeight: '700',
                                              fontSize: '11px',
                                              cursor: 'pointer',
                                            }}
                                          >
                                            No, sí hay (otro motivo)
                                          </button>
                                        </div>
                                        {draft.subOutOfStock && (
                                          <div>
                                            <label
                                              style={{
                                                ...labelStyle,
                                                fontSize: '11px',
                                                marginBottom: '3px',
                                              }}
                                            >
                                              Cantidad real del producto
                                              original para actualizar
                                              inventario (0 si no queda):
                                            </label>
                                            <input
                                              type="number"
                                              min="0"
                                              value={draft.availableQty}
                                              onChange={(e) =>
                                                updateReportDraft(item.id, {
                                                  availableQty: e.target.value,
                                                })
                                              }
                                              style={inputStyle}
                                            />
                                          </div>
                                        )}
                                      </div>
                                      <SearchableDropdown
                                        options={catalogProducts
                                          .filter(
                                            (p) => p.id !== item.product_id
                                          )
                                          .map((p) => ({
                                            value: p.id,
                                            label: `[${p.code}] ${
                                              p.description
                                            } | Stock: ${
                                              p.stock_current || 0
                                            } | Base: $${Number(
                                              p.price_usd || 0
                                            ).toFixed(2)}`,
                                            image_url: p.image_url,
                                          }))}
                                        value={draft.subProductId}
                                        onChange={(val) =>
                                          updateReportDraft(item.id, {
                                            subProductId: val,
                                          })
                                        }
                                        onClear={() =>
                                          updateReportDraft(item.id, {
                                            subProductId: '',
                                          })
                                        }
                                        placeholder="-- Seleccionar producto sustituto --"
                                        imageKey="image_url"
                                      />
                                      {draft.subProductId &&
                                        (() => {
                                          const subProd = catalogProducts.find(
                                            (p) => p.id === draft.subProductId
                                          );
                                          if (!subProd) return null;
                                          return (
                                            <div
                                              style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                padding: '8px',
                                                backgroundColor: '#f8fafc',
                                                borderRadius: '8px',
                                                border: '1px solid #e2e8f0',
                                              }}
                                            >
                                              {subProd.image_url ? (
                                                <img
                                                  src={subProd.image_url}
                                                  alt={subProd.code}
                                                  onClick={() => {
                                                    setZoomImageUrl(
                                                      subProd.image_url
                                                    );
                                                    setZoomImageTitle(
                                                      `[${subProd.code}] ${subProd.description}`
                                                    );
                                                  }}
                                                  style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    objectFit: 'cover',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    flexShrink: 0,
                                                  }}
                                                  title="Toca para ampliar"
                                                />
                                              ) : null}
                                              <div
                                                style={{
                                                  fontSize: '12px',
                                                  color: '#1f2937',
                                                }}
                                              >
                                                <strong>
                                                  [{subProd.code}]
                                                </strong>{' '}
                                                {subProd.description}
                                                <div
                                                  style={{
                                                    color: '#059669',
                                                    fontWeight: '700',
                                                  }}
                                                >
                                                  Stock disponible:{' '}
                                                  {subProd.stock_current || 0}{' '}
                                                  und.
                                                </div>
                                              </div>
                                            </div>
                                          );
                                        })()}
                                      <input
                                        type="number"
                                        min="1"
                                        placeholder="Cantidad del sustituto"
                                        value={draft.subQty}
                                        onChange={(e) =>
                                          updateReportDraft(item.id, {
                                            subQty: e.target.value,
                                          })
                                        }
                                        style={inputStyle}
                                      />
                                    </div>
                                  )}

                                  <input
                                    type="text"
                                    placeholder="Observación (opcional)..."
                                    value={draft.notes}
                                    onChange={(e) =>
                                      updateReportDraft(item.id, {
                                        notes: e.target.value,
                                      })
                                    }
                                    style={inputStyle}
                                  />

                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: '8px',
                                      flexWrap: 'wrap',
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: '11px',
                                        color: '#991B1B',
                                        fontWeight: '700',
                                      }}
                                    >
                                      ✓ Listo para enviar con el botón global de
                                      abajo
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleInlineReportForItem(item)
                                      }
                                      style={{
                                        padding: '6px 12px',
                                        borderRadius: '8px',
                                        border: '1px solid #d1d5db',
                                        backgroundColor: '#ffffff',
                                        fontWeight: '700',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      Quitar
                                    </button>
                                  </div>
                                </div>
                              );
                            })()}
                        </div>
                      );
                    }
                  )}
                </div>

                {(() => {
                  const dispInfo = getAlreadyDispatchedInfo(activePackingOrder);
                  if (
                    !dispInfo.hasDispatched ||
                    dispInfo.deliveredItems.length === 0
                  )
                    return null;
                  return (
                    <div
                      style={{
                        border: '1px solid #CBD5E1',
                        borderRadius: '10px',
                        backgroundColor: '#F8FAFC',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          padding: '8px 12px',
                          backgroundColor: '#E2E8F0',
                          color: '#334155',
                          fontSize: '11px',
                          fontWeight: '900',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <span>
                          🔒 YA {dispInfo.methodLabel} — NO EMBALAR (YA EN MANOS
                          DEL VENDEDOR)
                        </span>
                      </div>
                      <div style={{ maxHeight: '140px', overflowY: 'auto' }}>
                        {dispInfo.deliveredItems.map((delIt, idx) => (
                          <div
                            key={`${delIt.product_id}-${idx}`}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              padding: '8px 12px',
                              borderTop: idx > 0 ? '1px solid #E2E8F0' : 'none',
                              opacity: 0.78,
                            }}
                          >
                            <div style={{ fontSize: '12px', color: '#334155' }}>
                              <strong style={{ fontFamily: 'monospace' }}>
                                [{delIt.product_code || 'S/C'}]
                              </strong>{' '}
                              {delIt.product_description}
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                flexShrink: 0,
                              }}
                            >
                              <span
                                style={{
                                  fontSize: '12px',
                                  fontWeight: '800',
                                  color: '#475569',
                                }}
                              >
                                {delIt.quantity_required} und.
                              </span>
                              <span
                                style={{
                                  fontSize: '10px',
                                  fontWeight: '800',
                                  padding: '2px 7px',
                                  borderRadius: '6px',
                                  backgroundColor: '#CBD5E1',
                                  color: '#1E293B',
                                }}
                              >
                                🔒 Ya entregado
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {(pendingRevisionsByOrderId[activePackingOrder.order_id]
                  ?.length || 0) > 0 && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#FEE2E2',
                      border: '1px solid #DC2626',
                      color: '#991B1B',
                      fontSize: '12px',
                      fontWeight: '800',
                    }}
                  >
                    🔒 Nota bloqueada: tiene{' '}
                    {
                      pendingRevisionsByOrderId[activePackingOrder.order_id]
                        .length
                    }{' '}
                    producto(s) pendiente(s) por Revisión Admin. No se puede
                    avanzar hasta que Administración aplique o descarte los
                    cambios.
                  </div>
                )}

                {Object.keys(stagedReportDrafts).length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSubmitAllReportIssues(activePackingOrder)
                    }
                    disabled={submittingReport}
                    style={{
                      width: '100%',
                      padding: '13px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      fontWeight: '900',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    {submittingReport
                      ? 'Enviando a Revisión Admin...'
                      : `📤 Mandar a Revisión Admin (${
                          Object.keys(stagedReportDrafts).length
                        } producto(s))`}
                  </button>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleSaveAndPausePrep}
                    style={{
                      flex: '1 1 160px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '1px solid #d1d5db',
                      backgroundColor: '#f9fafb',
                      color: '#111827',
                      fontWeight: '700',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    <Save size={16} />
                    <span>Guardar Progreso y Salir</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCompleteStageA}
                    disabled={
                      submittingPrep ||
                      (pendingRevisionsByOrderId[activePackingOrder.order_id]
                        ?.length || 0) > 0
                    }
                    style={{
                      flex: '2 1 240px',
                      padding: '14px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor:
                        (pendingRevisionsByOrderId[activePackingOrder.order_id]
                          ?.length || 0) > 0
                          ? '#e5e7eb'
                          : '#1c1917',
                      color:
                        (pendingRevisionsByOrderId[activePackingOrder.order_id]
                          ?.length || 0) > 0
                          ? '#9ca3af'
                          : '#D4AF37',
                      fontWeight: '800',
                      fontSize: '14px',
                      cursor:
                        (pendingRevisionsByOrderId[activePackingOrder.order_id]
                          ?.length || 0) > 0
                          ? 'not-allowed'
                          : 'pointer',
                    }}
                  >
                    Armado Completo → Pasar a {activePackingOrder.packer_b_name}
                  </button>
                </div>
              </div>
            )}

            {/* ETAPA 3: VALIDACIÓN DE PIN DEL REVISOR (TODOS LOS PERFILES DISPONIBLES SI SE CAMBIA) */}
            {prepStage === 'pin_b' && (
              <form
                onSubmit={handleVerifyPinB}
                autoComplete="off"
                style={{ display: 'grid', gap: '14px' }}
              >
                <div
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    backgroundColor: '#E0F2FE',
                    color: '#075985',
                    fontWeight: '700',
                    fontSize: '14px',
                  }}
                >
                  Armado de <strong>{activePackingOrder.packer_a_name}</strong>{' '}
                  completado. Entrega la tablet a{' '}
                  <strong>
                    {packerProfiles.find((p) => p.id === selectedPackerBId)
                      ?.full_name || activePackingOrder.packer_b_name}
                  </strong>{' '}
                  para su revisión.
                </div>

                {/* Selector con todos los perfiles disponibles (distintos al que armó) */}
                <div>
                  <label style={labelStyle}>Perfil que revisa el pedido:</label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fill, minmax(140px, 1fr))',
                      gap: '8px',
                    }}
                  >
                    {packerProfiles
                      .filter((p) => p.id !== activePackingOrder.packer_a_id)
                      .map((p) => {
                        const isSelected = selectedPackerBId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedPackerBId(p.id);
                              setPinInput('');
                              setPinError('');
                            }}
                            style={{
                              padding: '10px',
                              borderRadius: '10px',
                              border: isSelected
                                ? '2px solid #0284C7'
                                : '1px solid #d1d5db',
                              backgroundColor: isSelected
                                ? '#E0F2FE'
                                : '#f9fafb',
                              color: isSelected ? '#075985' : '#111827',
                              fontWeight: '800',
                              fontSize: '13px',
                              cursor: 'pointer',
                              textAlign: 'center',
                            }}
                          >
                            {p.full_name}
                          </button>
                        );
                      })}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>
                    PIN de 4 dígitos de{' '}
                    <strong>
                      {packerProfiles.find((p) => p.id === selectedPackerBId)
                        ?.full_name || activePackingOrder.packer_b_name}
                    </strong>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    name="embalaje_pin_b_code"
                    maxLength={4}
                    placeholder="PIN de 4 dígitos"
                    value={pinInput}
                    onChange={(e) => {
                      const nextPin = e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 4);
                      setPinInput(nextPin);
                      if (nextPin.length === 4) {
                        handleVerifyPinB(null, nextPin);
                      }
                    }}
                    required
                    style={{
                      ...inputStyle,
                      fontSize: '18px',
                      letterSpacing: '4px',
                      textAlign: 'center',
                      WebkitTextSecurity: 'disc',
                    }}
                  />
                </div>

                {pinError && (
                  <div
                    style={{
                      color: '#dc2626',
                      fontSize: '13px',
                      fontWeight: '700',
                    }}
                  >
                    {pinError}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleSaveAndPausePrep}
                    style={{
                      flex: '1 1 180px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '1px solid #0284C7',
                      backgroundColor: '#ffffff',
                      color: '#075985',
                      fontWeight: '800',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    <Save size={16} />
                    <span>Guardar y Esperar Revisión</span>
                  </button>

                  <button
                    type="submit"
                    style={{
                      flex: '1 1 200px',
                      padding: '14px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: '#2563EB',
                      color: '#ffffff',
                      fontWeight: '800',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    Desbloquear Revisión
                  </button>
                </div>
              </form>
            )}

            {/* ETAPA 4: CONFIRMACIÓN POR EL REVISOR + FOTOS OBLIGATORIAS */}
            {prepStage === 'stage_b' && (
              <div style={{ display: 'grid', gap: '12px' }}>
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#ECFDF5',
                    color: '#065F46',
                    fontWeight: '700',
                    fontSize: '13px',
                  }}
                >
                  Revisión de{' '}
                  <strong>{activePackingOrder.packer_b_name}</strong>: Verifica
                  cada producto y adjunta al menos 1 foto del pedido embalado.
                </div>

                {hasUnreviewedAdminChanges(
                  activePackingOrder,
                  historyByOrderId[activePackingOrder.order_id] || [],
                  itemsByPackingId[activePackingOrder.id] || [],
                  orderItemsByOrderId[activePackingOrder.order_id] || [],
                  orders
                ) && (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#FFFBEB',
                      border: '1px solid #F59E0B',
                      display: 'grid',
                      gap: '4px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '900',
                        color: '#92400E',
                      }}
                    >
                      🔄 Cambios realizados desde AdminModule — Verifica cada
                      producto afectado:
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '800',
                        color: '#78350F',
                        lineHeight: '1.35',
                      }}
                    >
                      📦 Cantidad actual en N.E.:{' '}
                      {getDisplayItemsForOrder(activePackingOrder)
                        .map(
                          (it) =>
                            `[${it.product_code || 'S/C'}] ${
                              it.quantity_required
                            } und.`
                        )
                        .join(' · ')}
                    </div>
                    {getOrderAdminEditEvents(
                      activePackingOrder,
                      historyByOrderId[activePackingOrder.order_id] || []
                    )
                      .slice(0, 2)
                      .map((ev) => (
                        <div
                          key={ev.id}
                          style={{
                            fontSize: '12px',
                            color: '#78350F',
                            lineHeight: '1.35',
                          }}
                        >
                          • Último cambio: {ev.details}
                        </div>
                      ))}
                  </div>
                )}

                <div
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    overflowY: 'auto',
                    maxHeight: '38vh',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '48px minmax(110px, 1fr) 92px 116px',
                      gap: '10px',
                      alignItems: 'center',
                      padding: '8px 12px',
                      backgroundColor: '#f3f4f6',
                      borderBottom: '1px solid #e5e7eb',
                      fontSize: '11px',
                      fontWeight: '800',
                      color: '#4b5563',
                      textTransform: 'uppercase',
                      letterSpacing: '0.03em',
                    }}
                  >
                    <div>Foto</div>
                    <div>Producto</div>
                    <div style={{ textAlign: 'center' }}>Cantidad</div>
                    <div style={{ textAlign: 'right' }}>¿Se embaló?</div>
                  </div>

                  {getDisplayItemsForOrder(activePackingOrder).length === 0 && (
                    <div
                      style={{
                        padding: '24px 16px',
                        textAlign: 'center',
                        color: '#6b7280',
                        fontSize: '13px',
                        display: 'grid',
                        gap: '10px',
                        justifyItems: 'center',
                      }}
                    >
                      <div>
                        No se encontraron productos cargados para esta nota.
                      </div>
                      <button
                        type="button"
                        onClick={() => openPreparationFlow(activePackingOrder)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '8px',
                          border: '1px solid #d1d5db',
                          backgroundColor: '#f9fafb',
                          color: '#111827',
                          fontWeight: '700',
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <RefreshCw size={14} /> Recargar productos
                      </button>
                    </div>
                  )}
                  {getDisplayItemsForOrder(activePackingOrder).map(
                    (item, idx, arr) => {
                      const chLabel =
                        CHANGE_TYPE_LABELS[item.change_type] ||
                        CHANGE_TYPE_LABELS.inicial;
                      const hasPendingRev = (
                        pendingRevisionsByOrderId[
                          activePackingOrder.order_id
                        ] || []
                      ).some((r) => r.original_product_id === item.product_id);
                      const isChecked = Boolean(item.checked_by_b);
                      return (
                        <div
                          key={item.id}
                          style={{
                            borderBottom:
                              idx < arr.length - 1
                                ? '1px solid #e5e7eb'
                                : 'none',
                            backgroundColor: isChecked ? '#F0FDF4' : '#ffffff',
                            padding: '10px 12px',
                          }}
                        >
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns:
                                '48px minmax(110px, 1fr) 92px 116px',
                              gap: '10px',
                              alignItems: 'center',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (item.product_image_url) {
                                  setZoomImageUrl(item.product_image_url);
                                  setZoomImageTitle(
                                    `${item.product_code || ''} - ${
                                      item.product_description || ''
                                    }`
                                  );
                                }
                              }}
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb',
                                overflow: 'hidden',
                                padding: 0,
                                backgroundColor: '#f3f4f6',
                                cursor: item.product_image_url
                                  ? 'pointer'
                                  : 'default',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                              title="Toca para ampliar imagen"
                            >
                              {item.product_image_url ? (
                                <img
                                  src={item.product_image_url}
                                  alt={item.product_code || 'Producto'}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                  }}
                                />
                              ) : (
                                <ImageIcon size={18} color="#9ca3af" />
                              )}
                            </button>

                            <div style={{ minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: '13px',
                                  fontWeight: '800',
                                  color: '#111827',
                                  fontFamily: 'monospace',
                                }}
                              >
                                {item.product_code || 'S/C'}
                              </div>
                              <div
                                style={{
                                  fontSize: '12px',
                                  color: '#374151',
                                  lineHeight: '1.3',
                                  wordBreak: 'break-word',
                                }}
                              >
                                {item.product_description}
                              </div>
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '4px',
                                  marginTop: '3px',
                                }}
                              >
                                {(() => {
                                  const dInfo =
                                    getAlreadyDispatchedInfo(
                                      activePackingOrder
                                    );
                                  const prevDel = dInfo.deliveredItems.find(
                                    (d) =>
                                      String(d.product_id) ===
                                      String(item.product_id)
                                  );
                                  if (!dInfo.hasDispatched || !prevDel)
                                    return null;
                                  return (
                                    <span
                                      style={{
                                        fontSize: '10px',
                                        fontWeight: '800',
                                        padding: '2px 6px',
                                        borderRadius: '4px',
                                        backgroundColor: '#E0E7FF',
                                        color: '#3730A3',
                                      }}
                                    >
                                      Vendedor ya tiene{' '}
                                      {prevDel.quantity_required} und. — Embalar{' '}
                                      {item.quantity_required} nueva(s)
                                    </span>
                                  );
                                })()}
                                {item.change_type !== 'inicial' && (
                                  <span
                                    style={{
                                      fontSize: '10px',
                                      fontWeight: '700',
                                      padding: '1px 5px',
                                      borderRadius: '4px',
                                      backgroundColor: chLabel.bg,
                                      color: chLabel.color,
                                    }}
                                  >
                                    {chLabel.label}
                                  </span>
                                )}
                                {hasPendingRev && (
                                  <span
                                    style={{
                                      fontSize: '10px',
                                      fontWeight: '800',
                                      padding: '1px 5px',
                                      borderRadius: '4px',
                                      backgroundColor: '#FEE2E2',
                                      color: '#DC2626',
                                    }}
                                  >
                                    En Revisión Admin
                                  </span>
                                )}
                              </div>
                            </div>

                            <div style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => toggleInlineReportForItem(item)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: '4px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  gap: '2px',
                                }}
                                title="Toca si falta existencia o necesitas sustituir"
                              >
                                <span
                                  style={{
                                    fontSize: '14px',
                                    fontWeight: '800',
                                    color: '#111827',
                                  }}
                                >
                                  {item.quantity_required} und.
                                </span>
                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    color: stagedReportDrafts[item.id]
                                      ? '#DC2626'
                                      : '#2563EB',
                                    textDecoration: 'underline',
                                  }}
                                >
                                  {stagedReportDrafts[item.id]
                                    ? 'Quitar'
                                    : 'Cambiar'}
                                </span>
                              </button>
                            </div>

                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => handleToggleItemCheck(item, 'B')}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  padding: '6px 10px',
                                  borderRadius: '8px',
                                  border: isChecked
                                    ? '1px solid #059669'
                                    : '1px solid #d1d5db',
                                  backgroundColor: isChecked
                                    ? '#059669'
                                    : '#f9fafb',
                                  color: isChecked ? '#ffffff' : '#374151',
                                  cursor: 'pointer',
                                }}
                                title={`¿Se embaló este producto y ${item.quantity_required} und.?`}
                              >
                                <span
                                  style={{
                                    width: '18px',
                                    height: '18px',
                                    borderRadius: '4px',
                                    border: isChecked
                                      ? '2px solid #ffffff'
                                      : '2px solid #9ca3af',
                                    backgroundColor: isChecked
                                      ? '#047857'
                                      : '#ffffff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  {isChecked && (
                                    <Check size={13} color="#ffffff" />
                                  )}
                                </span>
                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {isChecked ? 'Listo' : 'Confirmar'}
                                </span>
                              </button>
                            </div>
                          </div>

                          {stagedReportDrafts[item.id] &&
                            (() => {
                              const draft = stagedReportDrafts[item.id];
                              return (
                                <div
                                  style={{
                                    marginTop: '10px',
                                    backgroundColor: '#FEF2F2',
                                    border: '1px solid #FCA5A5',
                                    borderRadius: '8px',
                                    padding: '10px',
                                    display: 'grid',
                                    gap: '8px',
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      flexWrap: 'wrap',
                                      gap: '8px',
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateReportDraft(item.id, {
                                          issueType: 'sin_existencia',
                                        })
                                      }
                                      style={{
                                        flex: '1 1 160px',
                                        padding: '8px',
                                        borderRadius: '8px',
                                        border:
                                          draft.issueType === 'sin_existencia'
                                            ? '2px solid #DC2626'
                                            : '1px solid #d1d5db',
                                        backgroundColor:
                                          draft.issueType === 'sin_existencia'
                                            ? '#ffffff'
                                            : '#f9fafb',
                                        color:
                                          draft.issueType === 'sin_existencia'
                                            ? '#991B1B'
                                            : '#374151',
                                        fontWeight: '800',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      No hay / Cantidad incompleta
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateReportDraft(item.id, {
                                          issueType: 'sustitucion',
                                        })
                                      }
                                      style={{
                                        flex: '1 1 160px',
                                        padding: '8px',
                                        borderRadius: '8px',
                                        border:
                                          draft.issueType === 'sustitucion'
                                            ? '2px solid #D97706'
                                            : '1px solid #d1d5db',
                                        backgroundColor:
                                          draft.issueType === 'sustitucion'
                                            ? '#FFFBEB'
                                            : '#f9fafb',
                                        color:
                                          draft.issueType === 'sustitucion'
                                            ? '#92400E'
                                            : '#374151',
                                        fontWeight: '800',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      Sustituir por otro producto
                                    </button>
                                  </div>

                                  {draft.issueType === 'sin_existencia' ? (
                                    <div>
                                      <label
                                        style={{
                                          ...labelStyle,
                                          fontSize: '12px',
                                        }}
                                      >
                                        ¿Cuánto hay en existencia física? (0 si
                                        no hay nada):
                                      </label>
                                      <input
                                        type="number"
                                        min="0"
                                        max={item.quantity_required}
                                        value={draft.availableQty}
                                        onChange={(e) =>
                                          updateReportDraft(item.id, {
                                            availableQty: e.target.value,
                                          })
                                        }
                                        style={inputStyle}
                                      />
                                    </div>
                                  ) : (
                                    <div
                                      style={{ display: 'grid', gap: '8px' }}
                                    >
                                      <div
                                        style={{
                                          backgroundColor: '#FFFBEB',
                                          border: '1px solid #FDE68A',
                                          borderRadius: '8px',
                                          padding: '8px',
                                          display: 'grid',
                                          gap: '6px',
                                        }}
                                      >
                                        <span
                                          style={{
                                            fontSize: '12px',
                                            fontWeight: '800',
                                            color: '#92400E',
                                          }}
                                        >
                                          ¿Se sustituye porque no hay este
                                          producto o la cantidad pedida?
                                        </span>
                                        <div
                                          style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '6px',
                                          }}
                                        >
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updateReportDraft(item.id, {
                                                subOutOfStock: true,
                                              })
                                            }
                                            style={{
                                              flex: '1 1 130px',
                                              padding: '6px 8px',
                                              borderRadius: '6px',
                                              border: draft.subOutOfStock
                                                ? '2px solid #DC2626'
                                                : '1px solid #d1d5db',
                                              backgroundColor:
                                                draft.subOutOfStock
                                                  ? '#FEE2E2'
                                                  : '#ffffff',
                                              color: draft.subOutOfStock
                                                ? '#991B1B'
                                                : '#374151',
                                              fontWeight: '700',
                                              fontSize: '11px',
                                              cursor: 'pointer',
                                            }}
                                          >
                                            Sí, no hay / falta cantidad
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updateReportDraft(item.id, {
                                                subOutOfStock: false,
                                              })
                                            }
                                            style={{
                                              flex: '1 1 130px',
                                              padding: '6px 8px',
                                              borderRadius: '6px',
                                              border: !draft.subOutOfStock
                                                ? '2px solid #059669'
                                                : '1px solid #d1d5db',
                                              backgroundColor:
                                                !draft.subOutOfStock
                                                  ? '#ECFDF5'
                                                  : '#ffffff',
                                              color: !draft.subOutOfStock
                                                ? '#065F46'
                                                : '#374151',
                                              fontWeight: '700',
                                              fontSize: '11px',
                                              cursor: 'pointer',
                                            }}
                                          >
                                            No, sí hay (otro motivo)
                                          </button>
                                        </div>
                                        {draft.subOutOfStock && (
                                          <div>
                                            <label
                                              style={{
                                                ...labelStyle,
                                                fontSize: '11px',
                                                marginBottom: '3px',
                                              }}
                                            >
                                              Cantidad real del producto
                                              original para actualizar
                                              inventario (0 si no queda):
                                            </label>
                                            <input
                                              type="number"
                                              min="0"
                                              value={draft.availableQty}
                                              onChange={(e) =>
                                                updateReportDraft(item.id, {
                                                  availableQty: e.target.value,
                                                })
                                              }
                                              style={inputStyle}
                                            />
                                          </div>
                                        )}
                                      </div>
                                      <SearchableDropdown
                                        options={catalogProducts
                                          .filter(
                                            (p) => p.id !== item.product_id
                                          )
                                          .map((p) => ({
                                            value: p.id,
                                            label: `[${p.code}] ${
                                              p.description
                                            } | Stock: ${
                                              p.stock_current || 0
                                            } | Base: $${Number(
                                              p.price_usd || 0
                                            ).toFixed(2)}`,
                                            image_url: p.image_url,
                                          }))}
                                        value={draft.subProductId}
                                        onChange={(val) =>
                                          updateReportDraft(item.id, {
                                            subProductId: val,
                                          })
                                        }
                                        onClear={() =>
                                          updateReportDraft(item.id, {
                                            subProductId: '',
                                          })
                                        }
                                        placeholder="-- Seleccionar producto sustituto --"
                                        imageKey="image_url"
                                      />
                                      {draft.subProductId &&
                                        (() => {
                                          const subProd = catalogProducts.find(
                                            (p) => p.id === draft.subProductId
                                          );
                                          if (!subProd) return null;
                                          return (
                                            <div
                                              style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                padding: '8px',
                                                backgroundColor: '#f8fafc',
                                                borderRadius: '8px',
                                                border: '1px solid #e2e8f0',
                                              }}
                                            >
                                              {subProd.image_url ? (
                                                <img
                                                  src={subProd.image_url}
                                                  alt={subProd.code}
                                                  onClick={() => {
                                                    setZoomImageUrl(
                                                      subProd.image_url
                                                    );
                                                    setZoomImageTitle(
                                                      `[${subProd.code}] ${subProd.description}`
                                                    );
                                                  }}
                                                  style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    objectFit: 'cover',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    flexShrink: 0,
                                                  }}
                                                  title="Toca para ampliar"
                                                />
                                              ) : null}
                                              <div
                                                style={{
                                                  fontSize: '12px',
                                                  color: '#1f2937',
                                                }}
                                              >
                                                <strong>
                                                  [{subProd.code}]
                                                </strong>{' '}
                                                {subProd.description}
                                                <div
                                                  style={{
                                                    color: '#059669',
                                                    fontWeight: '700',
                                                  }}
                                                >
                                                  Stock disponible:{' '}
                                                  {subProd.stock_current || 0}{' '}
                                                  und.
                                                </div>
                                              </div>
                                            </div>
                                          );
                                        })()}
                                      <input
                                        type="number"
                                        min="1"
                                        placeholder="Cantidad del sustituto"
                                        value={draft.subQty}
                                        onChange={(e) =>
                                          updateReportDraft(item.id, {
                                            subQty: e.target.value,
                                          })
                                        }
                                        style={inputStyle}
                                      />
                                    </div>
                                  )}

                                  <input
                                    type="text"
                                    placeholder="Observación (opcional)..."
                                    value={draft.notes}
                                    onChange={(e) =>
                                      updateReportDraft(item.id, {
                                        notes: e.target.value,
                                      })
                                    }
                                    style={inputStyle}
                                  />

                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: '8px',
                                      flexWrap: 'wrap',
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: '11px',
                                        color: '#991B1B',
                                        fontWeight: '700',
                                      }}
                                    >
                                      ✓ Listo para enviar con el botón global de
                                      abajo
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleInlineReportForItem(item)
                                      }
                                      style={{
                                        padding: '6px 12px',
                                        borderRadius: '8px',
                                        border: '1px solid #d1d5db',
                                        backgroundColor: '#ffffff',
                                        fontWeight: '700',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      Quitar
                                    </button>
                                  </div>
                                </div>
                              );
                            })()}
                        </div>
                      );
                    }
                  )}
                </div>

                {(() => {
                  const dispInfo = getAlreadyDispatchedInfo(activePackingOrder);
                  if (
                    !dispInfo.hasDispatched ||
                    dispInfo.deliveredItems.length === 0
                  )
                    return null;
                  return (
                    <div
                      style={{
                        border: '1px solid #CBD5E1',
                        borderRadius: '10px',
                        backgroundColor: '#F8FAFC',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          padding: '8px 12px',
                          backgroundColor: '#E2E8F0',
                          color: '#334155',
                          fontSize: '11px',
                          fontWeight: '900',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <span>
                          🔒 YA {dispInfo.methodLabel} — NO EMBALAR (YA EN MANOS
                          DEL VENDEDOR)
                        </span>
                      </div>
                      <div style={{ maxHeight: '140px', overflowY: 'auto' }}>
                        {dispInfo.deliveredItems.map((delIt, idx) => (
                          <div
                            key={`${delIt.product_id}-${idx}`}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              padding: '8px 12px',
                              borderTop: idx > 0 ? '1px solid #E2E8F0' : 'none',
                              opacity: 0.78,
                            }}
                          >
                            <div style={{ fontSize: '12px', color: '#334155' }}>
                              <strong style={{ fontFamily: 'monospace' }}>
                                [{delIt.product_code || 'S/C'}]
                              </strong>{' '}
                              {delIt.product_description}
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                flexShrink: 0,
                              }}
                            >
                              <span
                                style={{
                                  fontSize: '12px',
                                  fontWeight: '800',
                                  color: '#475569',
                                }}
                              >
                                {delIt.quantity_required} und.
                              </span>
                              <span
                                style={{
                                  fontSize: '10px',
                                  fontWeight: '800',
                                  padding: '2px 7px',
                                  borderRadius: '6px',
                                  backgroundColor: '#CBD5E1',
                                  color: '#1E293B',
                                }}
                              >
                                🔒 Ya entregado
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <div
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: '#f9fafb',
                    border: '1px dashed #9ca3af',
                    display: 'grid',
                    gap: '10px',
                  }}
                >
                  {Array.isArray(activePackingOrder?.packing_photos) &&
                    activePackingOrder.packing_photos.length > 0 && (
                      <div
                        style={{
                          padding: '10px',
                          borderRadius: '8px',
                          backgroundColor: '#FEF2F2',
                          border: '1px solid #FCA5A5',
                          display: 'grid',
                          gap: '8px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '12px',
                            fontWeight: '800',
                            color: '#991B1B',
                          }}
                        >
                          📸 Foto(s) anterior(es) adjunta(s) — Debes subir otra
                          foto para eliminar y reemplazar la anterior:
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '8px',
                          }}
                        >
                          {activePackingOrder.packing_photos.map((url, idx) => (
                            <img
                              key={idx}
                              src={url}
                              alt={`Foto anterior ${idx + 1}`}
                              onClick={() => {
                                setZoomImageUrl(url);
                                setZoomImageTitle(
                                  `Foto anterior #${idx + 1} (N.E. #${
                                    activePackingOrder.transaction_number
                                  })`
                                );
                              }}
                              style={{
                                width: '68px',
                                height: '68px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '2px solid #DC2626',
                                cursor: 'pointer',
                              }}
                              title="Toca para ampliar foto anterior"
                            />
                          ))}
                        </div>
                      </div>
                    )}

                  <label
                    style={{
                      fontSize: '13px',
                      fontWeight: '700',
                      color: '#111827',
                    }}
                  >
                    {Array.isArray(activePackingOrder?.packing_photos) &&
                    activePackingOrder.packing_photos.length > 0
                      ? 'Subir nueva(s) foto(s) del pedido revisado (obligatorio para eliminar la anterior):'
                      : 'Fotos del pedido embalado (obligatorio al menos 1, puedes agregar varias):'}
                  </label>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#1c1917',
                      color: '#D4AF37',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer',
                      width: 'fit-content',
                    }}
                  >
                    <Camera size={18} />
                    <span>Tomar / Adjuntar Foto(s)</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleSelectPackingPhotos}
                      style={{ display: 'none' }}
                    />
                  </label>

                  {packingPhotos.length > 0 && (
                    <div
                      style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
                    >
                      {packingPhotos.map((ph) => (
                        <div
                          key={ph.id}
                          style={{
                            position: 'relative',
                            width: '76px',
                            height: '76px',
                          }}
                        >
                          <img
                            src={ph.previewUrl}
                            alt="Evidencia"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: '8px',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleRemovePackingPhoto(ph.id)}
                            style={{
                              position: 'absolute',
                              top: '-6px',
                              right: '-6px',
                              width: '22px',
                              height: '22px',
                              borderRadius: '999px',
                              border: 'none',
                              backgroundColor: '#dc2626',
                              color: '#fff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {(pendingRevisionsByOrderId[activePackingOrder.order_id]
                  ?.length || 0) > 0 && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#FEE2E2',
                      border: '1px solid #DC2626',
                      color: '#991B1B',
                      fontSize: '12px',
                      fontWeight: '800',
                    }}
                  >
                    🔒 Nota bloqueada: tiene{' '}
                    {
                      pendingRevisionsByOrderId[activePackingOrder.order_id]
                        .length
                    }{' '}
                    producto(s) pendiente(s) por Revisión Admin. No se puede
                    finalizar hasta que Administración resuelva la revisión.
                  </div>
                )}

                {Object.keys(stagedReportDrafts).length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSubmitAllReportIssues(activePackingOrder)
                    }
                    disabled={submittingReport}
                    style={{
                      width: '100%',
                      padding: '13px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      fontWeight: '900',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    {submittingReport
                      ? 'Enviando a Revisión Admin...'
                      : `📤 Mandar a Revisión Admin (${
                          Object.keys(stagedReportDrafts).length
                        } producto(s))`}
                  </button>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleSaveAndPausePrep}
                    style={{
                      flex: '1 1 160px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '1px solid #d1d5db',
                      backgroundColor: '#f9fafb',
                      color: '#111827',
                      fontWeight: '700',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    <Save size={16} />
                    <span>Guardar Progreso y Salir</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFinishStageB}
                    disabled={
                      submittingPrep ||
                      (pendingRevisionsByOrderId[activePackingOrder.order_id]
                        ?.length || 0) > 0
                    }
                    style={{
                      flex: '2 1 220px',
                      padding: '14px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor:
                        (pendingRevisionsByOrderId[activePackingOrder.order_id]
                          ?.length || 0) > 0
                          ? '#e5e7eb'
                          : '#059669',
                      color:
                        (pendingRevisionsByOrderId[activePackingOrder.order_id]
                          ?.length || 0) > 0
                          ? '#9ca3af'
                          : '#ffffff',
                      fontWeight: '800',
                      fontSize: '15px',
                      cursor:
                        (pendingRevisionsByOrderId[activePackingOrder.order_id]
                          ?.length || 0) > 0
                          ? 'not-allowed'
                          : 'pointer',
                    }}
                  >
                    {submittingPrep
                      ? 'Guardando y notificando...'
                      : 'Finalizar y Pasar a EMBALADO'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: DESPACHO DESDE EMBALADO (VENDEDOR / ENCOMIENDA + FOTO)
         ==================================================================== */}
      {dispatchOrder && (
        <div style={modalOverlayStyle}>
          <div style={modalCardStyle}>
            <div style={modalHeaderStyle}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>
                {dispatchMethod === 'encomienda'
                  ? `Enviar por Encomienda - N.E. #${dispatchOrder.transaction_number}`
                  : `Entregar a Vendedor - N.E. #${dispatchOrder.transaction_number}`}
              </h3>
              <button
                onClick={() => setDispatchOrder(null)}
                style={closeBtnStyle}
              >
                <X size={20} />
              </button>
            </div>

            {!dispatchPinVerified ? (
              <form
                onSubmit={handleVerifyDispatchPin}
                autoComplete="off"
                style={{ display: 'grid', gap: '14px' }}
              >
                <div>
                  <label style={labelStyle}>
                    Selecciona el embalador que{' '}
                    {dispatchMethod === 'encomienda'
                      ? 'envía por encomienda:'
                      : 'entrega al vendedor:'}
                  </label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fill, minmax(140px, 1fr))',
                      gap: '8px',
                    }}
                  >
                    {packerProfiles.map((p) => {
                      const isSelected = dispatchPackerId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setDispatchPackerId(p.id);
                            setDispatchPinInput('');
                            setDispatchPinError('');
                          }}
                          style={{
                            padding: '10px',
                            borderRadius: '10px',
                            border: isSelected
                              ? '2px solid #D4AF37'
                              : '1px solid #d1d5db',
                            backgroundColor: isSelected ? '#1c1917' : '#f9fafb',
                            color: isSelected ? '#D4AF37' : '#111827',
                            fontWeight: '800',
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'center',
                          }}
                        >
                          {p.full_name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>
                    PIN de 4 dígitos de{' '}
                    <strong>
                      {packerProfiles.find((p) => p.id === dispatchPackerId)
                        ?.full_name || 'embalador'}
                    </strong>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    name="embalaje_dispatch_pin"
                    maxLength={4}
                    placeholder="PIN de 4 dígitos"
                    value={dispatchPinInput}
                    onChange={(e) => {
                      const nextPin = e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 4);
                      setDispatchPinInput(nextPin);
                      if (nextPin.length === 4) {
                        handleVerifyDispatchPin(null, nextPin);
                      }
                    }}
                    required
                    style={{
                      ...inputStyle,
                      fontSize: '18px',
                      letterSpacing: '4px',
                      textAlign: 'center',
                      WebkitTextSecurity: 'disc',
                    }}
                  />
                </div>

                {dispatchPinError && (
                  <div
                    style={{
                      color: '#dc2626',
                      fontSize: '13px',
                      fontWeight: '700',
                    }}
                  >
                    {dispatchPinError}
                  </div>
                )}

                <button
                  type="submit"
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#1c1917',
                    color: '#D4AF37',
                    fontWeight: '800',
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  Verificar PIN y Continuar
                </button>
              </form>
            ) : (
              <div style={{ display: 'grid', gap: '14px' }}>
                <div
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    color: '#065F46',
                    fontSize: '13px',
                    fontWeight: '700',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span>
                    ✓{' '}
                    {dispatchMethod === 'encomienda'
                      ? 'Enviado por:'
                      : 'Entregado por:'}{' '}
                    <strong>
                      {
                        packerProfiles.find((p) => p.id === dispatchPackerId)
                          ?.full_name
                      }
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDispatchPinVerified(false);
                      setDispatchPinInput('');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#059669',
                      fontWeight: '800',
                      fontSize: '12px',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    Cambiar
                  </button>
                </div>
                <p style={{ margin: 0, fontSize: '14px', color: '#374151' }}>
                  {dispatchMethod === 'encomienda'
                    ? 'Adjunta al menos una foto clara de la caja embalada o guía de envío para marcar el pedido como ENVIADO.'
                    : `Adjunta al menos una foto de la entrega al vendedor (${
                        dispatchOrder.seller?.full_name || 'Vendedor'
                      }) para marcar el pedido como ENTREGADO.`}
                </p>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: '#1c1917',
                    color: '#D4AF37',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  <Camera size={18} />
                  <span>Adjuntar Foto(s) Obligatoria(s)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleSelectDispatchPhotos}
                    style={{ display: 'none' }}
                  />
                </label>

                {dispatchPhotos.length > 0 && (
                  <div
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
                  >
                    {dispatchPhotos.map((ph) => (
                      <div
                        key={ph.id}
                        style={{
                          position: 'relative',
                          width: '80px',
                          height: '80px',
                        }}
                      >
                        <img
                          src={ph.previewUrl}
                          alt="Despacho"
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: '8px',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDispatchPhotos((prev) =>
                              prev.filter((p) => p.id !== ph.id)
                            )
                          }
                          style={{
                            position: 'absolute',
                            top: '-6px',
                            right: '-6px',
                            width: '22px',
                            height: '22px',
                            borderRadius: '999px',
                            border: 'none',
                            backgroundColor: '#dc2626',
                            color: '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleConfirmDispatch}
                  disabled={submittingDispatch}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor:
                      dispatchMethod === 'encomienda' ? '#7C3AED' : '#059669',
                    color: '#ffffff',
                    fontWeight: '800',
                    fontSize: '15px',
                    cursor: 'pointer',
                  }}
                >
                  {submittingDispatch
                    ? 'Procesando despacho...'
                    : dispatchMethod === 'encomienda'
                    ? 'Confirmar Envío (ENVIADO)'
                    : 'Confirmar Entrega (ENTREGADO)'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: DETALLE E HISTORIAL COMPLETO DEL PEDIDO
         ==================================================================== */}
      {detailOrder && (
        <div style={modalOverlayStyle}>
          <div style={{ ...modalCardStyle, maxWidth: '760px' }}>
            <div style={modalHeaderStyle}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>
                  Estado e Historial - N.E. #{detailOrder.transaction_number}
                </h3>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                  Cliente: {detailOrder.client?.name || 'Cliente'} | Vendedor:{' '}
                  {detailOrder.seller?.full_name || 'N/A'}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  onClick={() => handlePrintNE(detailOrder)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #d1d5db',
                    backgroundColor: '#ffffff',
                    color: '#1f2937',
                    fontWeight: '700',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <Printer size={15} />
                  <span>Imprimir N.E.</span>
                </button>
                <button
                  onClick={() => setDetailOrder(null)}
                  style={closeBtnStyle}
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gap: '16px',
                maxHeight: '72vh',
                overflowY: 'auto',
              }}
            >
              <div>
                <h4
                  style={{
                    margin: '0 0 8px 0',
                    fontSize: '14px',
                    fontWeight: '800',
                  }}
                >
                  Productos en esta orden de embalaje
                </h4>
                <div style={{ display: 'grid', gap: '6px' }}>
                  {getDisplayItemsForOrder(detailOrder).map((it) => (
                    <div
                      key={it.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px',
                        borderRadius: '8px',
                        backgroundColor: '#f9fafb',
                        border: '1px solid #e5e7eb',
                      }}
                    >
                      {it.product_image_url && (
                        <img
                          src={it.product_image_url}
                          alt={it.product_code || ''}
                          onClick={() => {
                            setZoomImageUrl(it.product_image_url);
                            setZoomImageTitle(
                              `${it.product_code || ''} - ${
                                it.product_description || ''
                              }`
                            );
                          }}
                          style={{
                            width: '40px',
                            height: '40px',
                            objectFit: 'cover',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        />
                      )}
                      <div style={{ flex: 1, fontSize: '13px' }}>
                        <strong>{it.product_code}</strong> —{' '}
                        {it.product_description}
                      </div>
                      <strong style={{ fontSize: '13px' }}>
                        {it.quantity_required} und.
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tarjeta resumen de responsables registrados por nombre */}
              {detailOrder.packer_a_name &&
                detailOrder.packer_a_name !== 'No aplica' && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                      display: 'grid',
                      gap: '4px',
                    }}
                  >
                    <div style={{ fontWeight: '800', color: '#0F172A' }}>
                      👤 Responsables del Embalaje
                    </div>
                    <div>
                      <strong>Armado inicial por:</strong>{' '}
                      {detailOrder.packer_a_name}
                    </div>
                    <div>
                      <strong>Revisado y verificado por:</strong>{' '}
                      {detailOrder.packer_b_name || 'Pendiente'}
                    </div>
                    {(detailOrder.status === 'entregado' ||
                      detailOrder.status === 'enviado') &&
                      (() => {
                        const dispEv = (
                          historyByOrderId[detailOrder.order_id] || []
                        ).find(
                          (h) =>
                            h.event_type === 'entregado' ||
                            h.event_type === 'enviado'
                        );
                        if (!dispEv?.actor_name) return null;
                        return (
                          <div>
                            <strong>
                              {detailOrder.status === 'enviado'
                                ? 'Enviado por:'
                                : 'Entregado por:'}
                            </strong>{' '}
                            {dispEv.actor_name}
                          </div>
                        );
                      })()}
                  </div>
                )}

              {(detailOrder.packer_a_name === 'No aplica' ||
                (historyByOrderId[detailOrder.order_id] || []).some(
                  (h) => h.event_type === 'forzada_admin'
                )) && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#EEF2FF',
                    border: '1px solid #A5B4FC',
                    color: '#3730A3',
                    fontSize: '13px',
                    display: 'grid',
                    gap: '4px',
                  }}
                >
                  <div style={{ fontWeight: '800' }}>
                    🛡️ Etiqueta: Forzada Por Admin
                  </div>
                  <div>
                    <strong>Responsables:</strong> No aplica
                  </div>
                  <div>
                    <strong>Fotos de embalaje / entrega:</strong> No aplica
                  </div>
                </div>
              )}

              {(detailOrder.packing_photos?.length > 0 ||
                detailOrder.dispatch_photos?.length > 0) && (
                <div>
                  <h4
                    style={{
                      margin: '0 0 8px 0',
                      fontSize: '14px',
                      fontWeight: '800',
                    }}
                  >
                    Evidencias Fotográficas
                  </h4>
                  <div
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
                  >
                    {(detailOrder.packing_photos || []).map((url, idx) => (
                      <img
                        key={`pack-${idx}`}
                        src={url}
                        alt={`Embalaje ${idx + 1}`}
                        onClick={() => {
                          setZoomImageUrl(url);
                          setZoomImageTitle('Foto de Embalaje');
                        }}
                        style={{
                          width: '84px',
                          height: '84px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '2px solid #10B981',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                    {(detailOrder.dispatch_photos || []).map((url, idx) => (
                      <img
                        key={`disp-${idx}`}
                        src={url}
                        alt={`Despacho ${idx + 1}`}
                        onClick={() => {
                          setZoomImageUrl(url);
                          setZoomImageTitle('Foto de Entrega / Encomienda');
                        }}
                        style={{
                          width: '84px',
                          height: '84px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '2px solid #6366F1',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4
                  style={{
                    margin: '0 0 8px 0',
                    fontSize: '14px',
                    fontWeight: '800',
                  }}
                >
                  Historial Detallado de Cambios, Devoluciones y Eventos
                </h4>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {(historyByOrderId[detailOrder.order_id] || []).map((h) => {
                    const st = HISTORY_EVENT_STYLES[h.event_type] || {
                      label: h.event_type,
                      bg: '#F3F4F6',
                      color: '#374151',
                    };
                    const isDeleted =
                      h.event_type === 'eliminado' ||
                      h.event_type === 'reduccion_cantidad';
                    return (
                      <div
                        key={h.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: isDeleted
                            ? '1px solid #DC2626'
                            : '1px solid #e5e7eb',
                          backgroundColor: isDeleted ? '#FEF2F2' : '#ffffff',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: '8px',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '800',
                                padding: '2px 8px',
                                borderRadius: '6px',
                                backgroundColor: st.bg,
                                color: st.color,
                              }}
                            >
                              {st.label}
                            </span>
                            {h.actor_name && (
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontWeight: '800',
                                  padding: '2px 8px',
                                  borderRadius: '6px',
                                  backgroundColor: '#1c1917',
                                  color: '#D4AF37',
                                }}
                              >
                                👤 {h.actor_name}
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: '11px', color: '#6b7280' }}>
                            {new Date(h.created_at).toLocaleString()}
                          </span>
                        </div>
                        {h.product_code && (
                          <div
                            style={{
                              fontSize: '13px',
                              fontWeight: '700',
                              marginTop: '4px',
                              color: isDeleted ? '#991B1B' : '#111827',
                            }}
                          >
                            {h.product_code} — {h.product_description}
                          </div>
                        )}
                        <div
                          style={{
                            fontSize: '12px',
                            color: isDeleted ? '#7F1D1D' : '#374151',
                            marginTop: '4px',
                            lineHeight: '1.4',
                          }}
                        >
                          {h.details}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: LIMPIEZA DE HISTORIAL ANTIGUO (SOLO ADMINISTRADOR)
         ==================================================================== */}
      {showCleanupModal && isAdmin && (
        <div style={modalOverlayStyle}>
          <div style={modalCardStyle}>
            <div style={modalHeaderStyle}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800' }}>
                Limpiar Historial de Embalaje
              </h3>
              <button
                onClick={() => setShowCleanupModal(false)}
                style={closeBtnStyle}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '13px', color: '#4b5563' }}>
              Elimina únicamente los registros de embalaje y sus fotos en estado{' '}
              <strong>Entregado</strong> o <strong>Enviado</strong> más antiguos
              que los días indicados. Las Notas de Entrega comerciales y pagos
              no se modifican.
            </p>
            <label style={labelStyle}>Antigüedad mínima (en días):</label>
            <input
              type="number"
              min="1"
              value={cleanupDays}
              onChange={(e) => setCleanupDays(e.target.value)}
              style={{ ...inputStyle, marginBottom: '14px' }}
            />
            <button
              type="button"
              onClick={handleBulkCleanupHistory}
              disabled={cleaningHistory}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: '#dc2626',
                color: '#ffffff',
                fontWeight: '800',
                cursor: 'pointer',
              }}
            >
              {cleaningHistory
                ? 'Limpiando...'
                : `Eliminar Registros con +${cleanupDays} Días`}
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL DE CONFIRMACIÓN PERSONALIZADO (SIN window.confirm)
         ==================================================================== */}
      {confirmDialog && (
        <div style={{ ...modalOverlayStyle, zIndex: 100000 }}>
          <div style={{ ...modalCardStyle, maxWidth: '440px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '10px',
              }}
            >
              <AlertTriangle
                size={24}
                color={confirmDialog.danger ? '#DC2626' : '#D97706'}
              />
              <h3
                style={{
                  margin: 0,
                  fontSize: '17px',
                  fontWeight: '800',
                  color: '#111827',
                }}
              >
                {confirmDialog.title}
              </h3>
            </div>
            <p
              style={{
                margin: '0 0 18px 0',
                fontSize: '13px',
                color: '#374151',
                lineHeight: '1.5',
              }}
            >
              {confirmDialog.message}
            </p>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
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
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  const action = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  if (action) await action();
                }}
                style={{
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: confirmDialog.danger ? '#DC2626' : '#1c1917',
                  color: confirmDialog.danger ? '#ffffff' : '#D4AF37',
                  fontWeight: '800',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {confirmDialog.confirmLabel || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          VISOR DE IMAGEN AMPLIADA (PRODUCTOS Y FOTOS DE EVIDENCIA)
         ==================================================================== */}
      {zoomImageUrl && (
        <div
          onClick={() => setZoomImageUrl(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            zIndex: 100001,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              padding: '12px',
              maxWidth: '90vw',
              maxHeight: '85vh',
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
                gap: '12px',
              }}
            >
              <strong style={{ fontSize: '14px', color: '#111827' }}>
                {zoomImageTitle}
              </strong>
              <button
                onClick={() => setZoomImageUrl(null)}
                style={closeBtnStyle}
              >
                <X size={20} />
              </button>
            </div>
            <img
              src={zoomImageUrl}
              alt={zoomImageTitle}
              style={{
                maxWidth: '100%',
                maxHeight: '72vh',
                objectFit: 'contain',
                borderRadius: '8px',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// ESTILOS COMPARTIDOS
// ============================================================================
const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  fontSize: '14px',
  boxSizing: 'border-box',
};

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: '700',
  color: '#374151',
  marginBottom: '6px',
};

const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.6)',
  backdropFilter: 'blur(2px)',
  zIndex: 99990,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '14px',
};

const modalCardStyle = {
  backgroundColor: '#ffffff',
  borderRadius: '14px',
  padding: '20px',
  width: '100%',
  maxWidth: '520px',
  maxHeight: '90vh',
  overflowY: 'auto',
  boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
};

const modalHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  flexWrap: 'wrap',
  gap: '12px',
  marginBottom: '16px',
  paddingBottom: '10px',
  borderBottom: '1px solid #e5e7eb',
};

const closeBtnStyle = {
  background: '#f3f4f6',
  border: 'none',
  borderRadius: '8px',
  padding: '6px',
  cursor: 'pointer',
  color: '#374151',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
