import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useLoader } from '../context/LoaderContext';
import JSZip from 'jszip';
import {
  Package,
  Plus,
  Search,
  Edit3,
  Sliders,
  Image as ImageIcon,
  X,
  Check,
  AlertCircle,
  Upload,
  Trash2,
  Download,
  FileText,
  Archive,
  ChevronDown,
  FileSpreadsheet, // Icono para representar N.E.
  Save,
} from 'lucide-react';
export default function Inventory() {
  const { showLoader, hideLoader } = useLoader();
  const [activeCategory, setActiveCategory] = useState('bombillos');
  const [activeMainTab, setActiveMainTab] = useState('inventory');
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  // Estado para el rol del usuario actual
  const [userRole, setUserRole] = useState(null);
  // Estado para el menú dropdown en móvil
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  // Modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [adjustingStockProduct, setAdjustingStockProduct] = useState(null);
  const [selectedImageModal, setSelectedImageModal] = useState(null);
  // Modal para ver Notas de Entrega asociadas
  const [neModalProduct, setNeModalProduct] = useState(null);
  const [neList, setNeList] = useState([]);
  const [neLoading, setNeLoading] = useState(false);
  // Modales de Importación/Exportación
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importWithImages, setImportWithImages] = useState(false);
  const [exportProcessing, setExportProcessing] = useState(false);
  const [importProcessing, setImportProcessing] = useState(false);
  // Formulario de Registro / Edición de Producto
  const [formCode, setFormCode] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState('bombillos');
  const [formPrice, setFormPrice] = useState(''); // Precio Full
  const [formBasePrice, setFormBasePrice] = useState(''); // Precio Base (Nuevo)
  const [formStock, setFormStock] = useState('');
  const [formImageFile, setFormImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  // Formulario de Ajuste Rápido de Stock
  const [stockAdjustmentValue, setStockAdjustmentValue] = useState('');
  const [stockAdjustmentType, setStockAdjustmentType] = useState('add');
  // Estados para Modificación Masiva
  const [massProducts, setMassProducts] = useState([]);
  const [massChanges, setMassChanges] = useState({}); // { [productId]: { field: value } }
  const [massSaving, setMassSaving] = useState(false);
  const [massSearch, setMassSearch] = useState('');
  const [massOnlyZeroStock, setMassOnlyZeroStock] = useState(false);
  const [massMaxStock, setMassMaxStock] = useState('');
  const [massExcludeZero, setMassExcludeZero] = useState(false);
  // NUEVOS ESTADOS PARA MODIFICACIÓN MASIVA (ELIMINACIÓN Y REGISTRO RÁPIDO)
  const [massDeleteIds, setMassDeleteIds] = useState(new Set());
  const [quickRegisterProducts, setQuickRegisterProducts] = useState([
    {
      code: '',
      description: '',
      category: 'bombillos',
      price_usd: '',
      base_price: '',
      stock_current: '',
    },
  ]);
  // Obtener el rol del usuario autenticado
  useEffect(() => {
    async function fetchUserRole() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();
          if (profile) {
            setUserRole(profile.role);
          }
        }
      } catch (err) {
        console.error('Error al obtener el rol del usuario:', err);
      }
    }
    fetchUserRole();
  }, []);
  // Verificar si el usuario tiene permiso de gestión (administrador o stock)
  const canManage = userRole === 'administrador' || userRole === 'stock';
  // Verificar si el usuario puede ver N.E. (administrador o tecnico)
  const canViewNE = userRole === 'administrador' || userRole === 'tecnico';
  // Verificar si el usuario puede ver la Modificación Masiva (administrador, tecnico o stock)
  const canMassModify =
    userRole === 'administrador' ||
    userRole === 'tecnico' ||
    userRole === 'stock';
  // Si no tiene permisos y está en la pestaña restringida, redirigir al inventario
  useEffect(() => {
    if (activeMainTab === 'import_export' && userRole !== null && !canManage) {
      setActiveMainTab('inventory');
      setActiveCategory('bombillos');
    }
    if (
      activeMainTab === 'mass_modification' &&
      userRole !== null &&
      !canMassModify
    ) {
      setActiveMainTab('inventory');
      setActiveCategory('bombillos');
    }
  }, [userRole, activeMainTab, canManage, canMassModify]);
  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  useEffect(() => {
    if (activeMainTab === 'inventory') {
      fetchProducts();
    } else if (activeMainTab === 'mass_modification') {
      fetchMassProducts();
    }
  }, [activeCategory, activeMainTab]);
  // Sistema de alerta beforeunload si hay cambios pendientes en Modificación Masiva
  const hasUnsavedChanges = Object.keys(massChanges).length > 0;
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);
  const fetchProducts = async () => {
    setLoading(true);
    showLoader('Cargando inventario...');
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('category', activeCategory)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error('Error al cargar productos:', err);
      setErrorMsg('No se pudo cargar el inventario.');
    } finally {
      setLoading(false);
      hideLoader();
    }
  };
  const fetchMassProducts = async () => {
    setLoading(true);
    showLoader('Cargando inventario maestro...');
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('category', { ascending: true })
        .order('description', { ascending: true });
      if (error) throw error;
      setMassProducts(data || []);
      setMassChanges({});
      setMassDeleteIds(new Set()); // Resetear selecciones de eliminación
    } catch (err) {
      console.error('Error al cargar productos para modificación masiva:', err);
      setErrorMsg('No se pudo cargar el inventario maestro.');
    } finally {
      setLoading(false);
      hideLoader();
    }
  };
  const handleMassFieldChange = (productId, field, value) => {
    setMassChanges((prev) => {
      const productOriginal = massProducts.find((p) => p.id === productId);
      const currentProductChanges = prev[productId] || {};
      const originalValue = productOriginal ? productOriginal[field] : '';
      // Si el valor ingresado es igual al original, removemos el cambio de este campo
      if (String(value) === String(originalValue ?? '')) {
        const updatedProductChanges = { ...currentProductChanges };
        delete updatedProductChanges[field];
        if (Object.keys(updatedProductChanges).length === 0) {
          const newPrev = { ...prev };
          delete newPrev[productId];
          return newPrev;
        }
        return { ...prev, [productId]: updatedProductChanges };
      }
      return {
        ...prev,
        [productId]: {
          ...currentProductChanges,
          [field]: value,
        },
      };
    });
  };
  // Lógica para manejar la selección de eliminación
  const toggleMassDelete = (productId) => {
    setMassDeleteIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  };
  // Lógica para Registro Rápido
  const handleQuickRegisterChange = (index, field, value) => {
    const newProducts = [...quickRegisterProducts];
    newProducts[index][field] = value;
    setQuickRegisterProducts(newProducts);
    // Comportamiento Dinámico: Agregar nueva fila si se llena la última
    if (index === quickRegisterProducts.length - 1) {
      if (value.trim() !== '') {
        // Verificar si los campos obligatorios de la fila actual tienen contenido básico para decidir agregar
        // Agregamos siempre que se escriba en la última fila para flujo continuo
        setQuickRegisterProducts([
          ...newProducts,
          {
            code: '',
            description: '',
            category: 'bombillos',
            price_usd: '',
            base_price: '',
            stock_current: '',
          },
        ]);
      }
    }
  };
  const handleSaveQuickRegister = async () => {
    // Filtrar productos válidos (con código y descripción)
    const validProducts = quickRegisterProducts.filter(
      (p) => p.code.trim() !== '' && p.description.trim() !== ''
    );

    if (validProducts.length === 0) {
      setErrorMsg(
        'Debe ingresar al menos un producto con Código y Descripción.'
      );
      return;
    }

    setMassSaving(true);
    showLoader('Registrando productos...');
    setErrorMsg('');
    setSuccessMsg('');

    let successCount = 0;
    let failCount = 0;

    try {
      for (const prod of validProducts) {
        const insertData = {
          code: prod.code,
          description: prod.description,
          category: prod.category,
          price_usd: parseFloat(prod.price_usd) || 0,
          stock_current: parseInt(prod.stock_current) || 0,
          image_url: null,
        };
        if (prod.base_price !== undefined && prod.base_price !== '') {
          insertData.base_price = parseFloat(prod.base_price) || 0;
        }

        const { error } = await supabase.from('products').insert([insertData]);
        if (error) {
          console.error('Error al insertar producto rápido:', error);
          failCount++;
        } else {
          successCount++;
        }
      }
    } finally {
      setMassSaving(false);
      hideLoader();
    }
    if (successCount > 0) {
      setSuccessMsg(
        `Se registraron exitosamente ${successCount} productos.${
          failCount > 0 ? ` Hubo ${failCount} errores.` : ''
        }`
      );
      // Resetear formulario pero dejar una fila vacía
      setQuickRegisterProducts([
        {
          code: '',
          description: '',
          category: 'bombillos',
          price_usd: '',
          base_price: '',
          stock_current: '',
        },
      ]);
      fetchMassProducts();
    } else {
      setErrorMsg('Ocurrió un error al guardar los productos rápidos.');
    }
  };

  const handleSaveAllMassChanges = async () => {
    const productIdsToUpdate = Object.keys(massChanges);
    const productIdsToDelete = Array.from(massDeleteIds);

    if (productIdsToUpdate.length === 0 && productIdsToDelete.length === 0)
      return;

    // Validación previa de datos para EDICIÓN
    for (const id of productIdsToUpdate) {
      const changes = massChanges[id];
      const prod = massProducts.find((p) => p.id === id);
      const finalPrice =
        changes.price_usd !== undefined
          ? parseFloat(changes.price_usd)
          : prod.price_usd;
      const finalBasePrice =
        changes.base_price !== undefined
          ? parseFloat(changes.base_price)
          : prod.base_price;
      const finalStock =
        changes.stock_current !== undefined
          ? parseInt(changes.stock_current)
          : prod.stock_current;
      if (
        finalPrice < 0 ||
        (finalBasePrice !== null &&
          finalBasePrice !== undefined &&
          finalBasePrice < 0)
      ) {
        setErrorMsg(
          `Error de validación: Los precios no pueden ser negativos en el producto ${
            prod.code || id
          }.`
        );
        return;
      }
      if (isNaN(finalStock) || finalStock < 0) {
        setErrorMsg(
          `Error de validación: El stock actual debe ser un número válido mayor o igual a 0 en el producto ${
            prod.code || id
          }.`
        );
        return;
      }
    }

    // Validación previa para ELIMINACIÓN (Verificar N.E. activas)
    if (productIdsToDelete.length > 0) {
      showLoader('Verificando notas de entrega...');
      let items = null;
      let itemsError = null;
      try {
        // Obtener todos los order_items asociados a estos productos
        const res = await supabase
          .from('order_items')
          .select('order_id, product_id')
          .in('product_id', productIdsToDelete);
        items = res.data;
        itemsError = res.error;
      } finally {
        hideLoader();
      }

      if (itemsError) {
        setErrorMsg('Error al verificar notas de entrega antes de eliminar.');
        return;
      }

      if (items && items.length > 0) {
        // Identificar qué productos tienen N.E.
        const productsWithNE = new Set(items.map((item) => item.product_id));
        const blockedProducts = massProducts
          .filter((p) => productsWithNE.has(p.id))
          .map((p) => p.code);

        if (blockedProducts.length > 0) {
          setErrorMsg(
            `No se pueden eliminar los siguientes productos porque tienen Notas de Entrega asociadas: ${blockedProducts.join(
              ', '
            )}`
          );
          return;
        }
      }

      // Confirmación de seguridad
      if (
        !window.confirm(
          `¿Estás seguro de que deseas eliminar ${productIdsToDelete.length} productos seleccionados? Esta acción no se puede deshacer.`
        )
      ) {
        return;
      }
    }

    setMassSaving(true);
    showLoader('Guardando cambios masivos...');
    setErrorMsg('');
    setSuccessMsg('');
    let successCount = 0;
    let failCount = 0;

    try {
      // 1. Ejecutar Eliminaciones
      for (const id of productIdsToDelete) {
        // Eliminar referencias en order_items primero (ya validamos que no tengan NE activas, pero por seguridad limpiamos huellas si existieran items huérfanos o cancelados)
        // Nota: La validación anterior bloquea si HAY items. Si llegamos aquí, es seguro borrar.
        await supabase.from('order_items').delete().eq('product_id', id);

        // Eliminar imagen si existe
        const prod = massProducts.find((p) => p.id === id);
        if (prod && prod.image_url) {
          try {
            const urlParts = prod.image_url.split('/');
            const fileName = urlParts[urlParts.length - 1];
            if (fileName) {
              await supabase.storage.from('products').remove([fileName]);
            }
          } catch (imgErr) {
            console.warn('No se pudo eliminar la imagen del storage:', imgErr);
          }
        }

        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) {
          console.error(`Error al eliminar producto ID ${id}:`, error);
          failCount++;
        } else {
          successCount++;
        }
      }

      // 2. Ejecutar Actualizaciones
      for (const id of productIdsToUpdate) {
        const changes = massChanges[id];
        const updatePayload = {
          ...changes,
          updated_at: new Date(),
        };
        if (updatePayload.price_usd !== undefined)
          updatePayload.price_usd = parseFloat(updatePayload.price_usd);
        if (updatePayload.base_price !== undefined)
          updatePayload.base_price = parseFloat(updatePayload.base_price || 0);
        if (updatePayload.stock_current !== undefined)
          updatePayload.stock_current = parseInt(
            updatePayload.stock_current || 0
          );
        const { error } = await supabase
          .from('products')
          .update(updatePayload)
          .eq('id', id);
        if (error) {
          console.error(`Error al actualizar producto ID ${id}:`, error);
          failCount++;
        } else {
          successCount++;
        }
      }
    } finally {
      setMassSaving(false);
      hideLoader();
    }
    if (successCount > 0) {
      setSuccessMsg(
        `Operación completada: ${successCount} productos procesados exitosamente.${
          failCount > 0 ? ` Hubo ${failCount} errores.` : ''
        }`
      );
      fetchMassProducts();
    } else if (failCount > 0) {
      setErrorMsg('Ocurrieron errores al procesar los cambios masivos.');
    }
  };
  const handleTabSwitchAttempt = (targetTab, targetCategory = 'bombillos') => {
    if (hasUnsavedChanges) {
      const confirmLeave = window.confirm(
        'Tienes cambios sin guardar. ¿Deseas salir sin guardar?'
      );
      if (!confirmLeave) {
        return;
      }
    }
    if (targetTab === 'mass_modification') {
      setActiveMainTab('mass_modification');
    } else if (targetTab === 'import_export') {
      setActiveMainTab('import_export');
    } else {
      setActiveMainTab('inventory');
      setActiveCategory(targetCategory);
    }
  };
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    showLoader(
      editingProduct ? 'Actualizando producto...' : 'Registrando producto...'
    );
    try {
      let imageUrl = editingProduct ? editingProduct.image_url : null;
      if (formImageFile) {
        const fileExt = formImageFile.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;
        const { error: uploadError } = await supabase.storage
          .from('products')
          .upload(filePath, formImageFile);
        if (uploadError) throw uploadError;
        const { data: publicUrlData } = supabase.storage
          .from('products')
          .getPublicUrl(filePath);
        imageUrl = publicUrlData.publicUrl;
      } else if (!imagePreview) {
        imageUrl = null;
      }
      if (editingProduct) {
        const updateData = {
          code: formCode,
          description: formDescription,
          category: formCategory,
          price_usd: parseFloat(formPrice),
          image_url: imageUrl,
          updated_at: new Date(),
        };
        if (canManage) {
          updateData.base_price = parseFloat(formBasePrice || 0);
        }
        const { error } = await supabase
          .from('products')
          .update(updateData)
          .eq('id', editingProduct.id);
        if (error) throw error;
        setSuccessMsg('Producto actualizado exitosamente.');
      } else {
        const insertData = {
          code: formCode,
          description: formDescription,
          category: formCategory,
          price_usd: parseFloat(formPrice),
          stock_current: parseInt(formStock || 0),
          image_url: imageUrl,
        };
        if (canManage) {
          insertData.base_price = parseFloat(formBasePrice || 0);
        }
        const { error } = await supabase.from('products').insert([insertData]);
        if (error) throw error;
        setSuccessMsg('Producto registrado exitosamente.');
      }
      closeModals();
      fetchProducts();
    } catch (err) {
      console.error('Error al guardar producto:', err);
      setErrorMsg(
        err.message || 'Error al guardar el producto. Verifique los datos.'
      );
    } finally {
      hideLoader();
    }
  };
  const handleDeleteProduct = async (product) => {
    if (
      !window.confirm(
        `¿Estás seguro de que deseas eliminar el producto "${product.description}"?\n\nADVERTENCIA: Esto también eliminará el producto de cualquier nota de entrega (N.E.) donde haya sido utilizado.`
      )
    ) {
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    showLoader('Eliminando producto...');
    try {
      if (product.image_url) {
        try {
          const urlParts = product.image_url.split('/');
          const fileName = urlParts[urlParts.length - 1];
          if (fileName) {
            await supabase.storage.from('products').remove([fileName]);
          }
        } catch (imgErr) {
          console.warn('No se pudo eliminar la imagen del storage:', imgErr);
        }
      }
      const { error: itemsError } = await supabase
        .from('order_items')
        .delete()
        .eq('product_id', product.id);
      if (itemsError) {
        console.warn('Error al eliminar order_items relacionados:', itemsError);
      }
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);
      if (error) throw error;
      setSuccessMsg(
        `Producto "${product.description}" eliminado exitosamente (incluyendo referencias en N.E.).`
      );
      if (activeMainTab === 'inventory') {
        fetchProducts();
      } else if (activeMainTab === 'mass_modification') {
        fetchMassProducts();
      }
    } catch (err) {
      console.error('Error al eliminar producto:', err);
      setErrorMsg(err.message || 'Error al eliminar el producto.');
    } finally {
      setLoading(false);
      hideLoader();
    }
  };
  const handleQuickStockAdjustment = async (e) => {
    e.preventDefault();
    if (!adjustingStockProduct) return;
    showLoader('Ajustando inventario...');
    try {
      let newStock = adjustingStockProduct.stock_current;
      const amount = parseInt(stockAdjustmentValue);
      if (isNaN(amount)) throw new Error('Cantidad inválida');
      if (stockAdjustmentType === 'add') {
        newStock += amount;
      } else if (stockAdjustmentType === 'subtract') {
        newStock = Math.max(0, newStock - amount);
      } else if (stockAdjustmentType === 'set') {
        newStock = Math.max(0, amount);
      }
      const { error } = await supabase
        .from('products')
        .update({ stock_current: newStock, updated_at: new Date() })
        .eq('id', adjustingStockProduct.id);
      if (error) throw error;
      setSuccessMsg('Inventario ajustado correctamente.');
      closeModals();
      if (activeMainTab === 'inventory') {
        fetchProducts();
      } else if (activeMainTab === 'mass_modification') {
        fetchMassProducts();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error al ajustar el stock.');
    } finally {
      hideLoader();
    }
  };
  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormCode(product.code);
    setFormDescription(product.description);
    setFormCategory(product.category);
    setFormPrice(product.price_usd);
    setFormBasePrice(product.base_price || '');
    setFormStock(product.stock_current);
    setImagePreview(product.image_url || '');
    setFormImageFile(null);
    setShowAddModal(true);
  };
  const openNewModal = () => {
    setEditingProduct(null);
    setFormCode('');
    setFormDescription('');
    setFormCategory(activeCategory);
    setFormPrice('');
    setFormBasePrice('');
    setFormStock('');
    setImagePreview('');
    setFormImageFile(null);
    setShowAddModal(true);
  };
  const closeModals = () => {
    setShowAddModal(false);
    setEditingProduct(null);
    setAdjustingStockProduct(null);
    setStockAdjustmentValue('');
    setIsMobileMenuOpen(false);
    setNeModalProduct(null);
    setNeList([]);
  };
  const openNeModal = async (product) => {
    setNeModalProduct(product);
    setNeLoading(true);
    showLoader('Cargando notas de entrega...');
    setNeList([]);
    try {
      const { data: items, error } = await supabase
        .from('order_items')
        .select('order_id')
        .eq('product_id', product.id);
      if (error) throw error;
      if (items && items.length > 0) {
        const orderIds = items.map((item) => item.order_id);
        const { data: orders, error: orderError } = await supabase
          .from('sales_orders')
          .select('transaction_number')
          .in('id', orderIds)
          .order('transaction_number', { ascending: false });
        if (orderError) throw orderError;
        setNeList(orders || []);
      }
    } catch (err) {
      console.error('Error al cargar N.E. asociadas:', err);
      setErrorMsg('No se pudieron cargar las notas de entrega.');
    } finally {
      setNeLoading(false);
      hideLoader();
    }
  };
  const filteredProducts = products.filter(
    (p) =>
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredMassProducts = massProducts.filter((p) => {
    const matchesText =
      p.code.toLowerCase().includes(massSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(massSearch.toLowerCase());
    if (!matchesText) return false;

    const currentStock = Number(p.stock_current ?? 0);
    if (massOnlyZeroStock && currentStock !== 0) {
      return false;
    }

    if (massMaxStock !== '' && !isNaN(Number(massMaxStock))) {
      const maxVal = Number(massMaxStock);
      if (currentStock > maxVal) {
        return false;
      }
      if (massExcludeZero && currentStock === 0) {
        return false;
      }
    }

    return true;
  });
  const bombillosMassProducts = filteredMassProducts.filter(
    (p) => p.category === 'bombillos'
  );
  const fluidosMassProducts = filteredMassProducts.filter(
    (p) => p.category === 'fluidos'
  );
  const exportToCSV = async (withImages) => {
    setExportProcessing(true);
    showLoader(
      withImages
        ? 'Exportando inventario con imágenes...'
        : 'Exportando inventario...'
    );
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const { data: allProducts, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      if (!allProducts || allProducts.length === 0) {
        setErrorMsg('No hay productos para exportar.');
        return;
      }
      const csvHeaders = [
        'code',
        'description',
        'category',
        'price_usd',
        'base_price',
        'stock_current',
        'image_url',
      ];
      const csvRows = allProducts.map((p) => [
        p.code || '',
        p.description || '',
        p.category || '',
        p.price_usd || 0,
        p.base_price || 0,
        p.stock_current || 0,
        p.image_url || '',
      ]);
      const csvContent = [csvHeaders, ...csvRows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');
      if (!withImages) {
        const blob = new Blob(['\ufeff' + csvContent], {
          type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `inventario_${
          new Date().toISOString().split('T')[0]
        }.csv`;
        link.click();
        URL.revokeObjectURL(url);
        setSuccessMsg('Inventario exportado exitosamente (sin imágenes).');
      } else {
        const zip = new JSZip();
        zip.file('inventario.csv', csvContent);
        const imageFolder = zip.folder('imagenes');
        const imagePromises = allProducts
          .filter((p) => p.image_url)
          .map(async (p) => {
            try {
              const response = await fetch(p.image_url);
              if (!response.ok) throw new Error('Fetch failed');
              const blob = await response.blob();
              const fileName = p.image_url.split('/').pop().split('?')[0];
              const safeName = fileName || `producto_${p.code}.jpg`;
              imageFolder.file(safeName, blob);
            } catch (err) {
              console.warn(
                `No se pudo descargar la imagen: ${p.image_url}`,
                err
              );
            }
          });
        await Promise.all(imagePromises);
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `inventario_completo_${
          new Date().toISOString().split('T')[0]
        }.zip`;
        link.click();
        URL.revokeObjectURL(url);
        setSuccessMsg('Inventario exportado exitosamente (con imágenes).');
      }
      setShowExportModal(false);
    } catch (err) {
      console.error('Error al exportar:', err);
      setErrorMsg(err.message || 'Error al exportar el inventario.');
    } finally {
      setExportProcessing(false);
      hideLoader();
    }
  };
  const importFromCSV = async (csvContent, withImages, zipFile = null) => {
    setImportProcessing(true);
    showLoader(
      withImages
        ? 'Importando inventario con imágenes...'
        : 'Importando inventario...'
    );
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const lines = csvContent
        .split('\n')
        .map((line) => line.replace(/\r$/, ''))
        .filter((line) => line.trim());
      if (lines.length < 2) {
        throw new Error('El archivo CSV está vacío o no tiene datos válidos.');
      }
      const headers = lines[0]
        .split(',')
        .map((h) => h.replace(/^"|"$/g, '').trim());
      const productsToImport = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i]
          .split(',')
          .map((v) => v.replace(/^"|"$/g, '').trim());
        const product = {};
        headers.forEach((header, index) => {
          product[header] = values[index] || '';
        });
        if (product.code) {
          productsToImport.push(product);
        }
      }
      if (withImages && zipFile) {
        const zip = await JSZip.loadAsync(zipFile);
        const imageFolder = zip.folder('imagenes');
        if (imageFolder) {
          for (const product of productsToImport) {
            if (product.image_url) {
              const fileName = product.image_url.split('/').pop().split('?')[0];
              const imageFile = imageFolder.file(fileName);
              if (imageFile) {
                const imageBlob = await imageFile.async('blob');
                const fileExt = fileName.split('.').pop() || 'jpg';
                const newFileName = `${Date.now()}_${Math.random()
                  .toString(36)
                  .substring(7)}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                  .from('products')
                  .upload(newFileName, imageBlob);
                if (!uploadError) {
                  const { data: publicUrlData } = supabase.storage
                    .from('products')
                    .getPublicUrl(newFileName);
                  product.image_url = publicUrlData.publicUrl;
                }
              }
            }
          }
        }
      }
      let importedCount = 0;
      let updatedCount = 0;
      for (const product of productsToImport) {
        const { data: existingProduct } = await supabase
          .from('products')
          .select('id')
          .eq('code', product.code)
          .single();
        if (existingProduct) {
          const updateData = {
            description: product.description,
            category: product.category,
            price_usd: parseFloat(product.price_usd) || 0,
            stock_current: parseInt(product.stock_current) || 0,
            image_url: product.image_url || null,
            updated_at: new Date(),
          };
          if (product.base_price !== undefined) {
            updateData.base_price = parseFloat(product.base_price) || 0;
          }
          const { error } = await supabase
            .from('products')
            .update(updateData)
            .eq('id', existingProduct.id);
          if (error) {
            console.warn('Error al actualizar producto:', error);
          } else {
            updatedCount++;
          }
        } else {
          const insertData = {
            code: product.code,
            description: product.description,
            category: product.category || 'bombillos',
            price_usd: parseFloat(product.price_usd) || 0,
            stock_current: parseInt(product.stock_current) || 0,
            image_url: product.image_url || null,
          };
          if (product.base_price !== undefined) {
            insertData.base_price = parseFloat(product.base_price) || 0;
          }
          const { error } = await supabase
            .from('products')
            .insert([insertData]);
          if (error) {
            console.warn('Error al insertar producto:', error);
          } else {
            importedCount++;
          }
        }
      }
      setSuccessMsg(
        `Importación completada: ${importedCount} productos nuevos creados, ${updatedCount} productos actualizados${
          withImages ? ' (con imágenes)' : ''
        }.`
      );
      setShowImportModal(false);
      setImportFile(null);
      setImportWithImages(false);
      fetchProducts();
    } catch (err) {
      console.error('Error al importar:', err);
      setErrorMsg(err.message || 'Error al importar el inventario.');
    } finally {
      setImportProcessing(false);
      hideLoader();
    }
  };
  const handleImportFile = async (e) => {
    if (e) e.preventDefault();
    if (!importFile) {
      setErrorMsg('Por favor seleccione un archivo.');
      return;
    }
    showLoader('Procesando archivo...');
    try {
      if (importWithImages) {
        if (!importFile.name.toLowerCase().endsWith('.zip')) {
          throw new Error(
            'Para importar con imágenes debe seleccionar un archivo ZIP.'
          );
        }
        const zip = await JSZip.loadAsync(importFile);
        const csvFile = zip.file('inventario.csv');
        if (!csvFile) {
          throw new Error(
            'El archivo ZIP no contiene un archivo "inventario.csv". Asegúrese de que el ZIP fue generado por este sistema.'
          );
        }
        const csvContent = await csvFile.async('string');
        await importFromCSV(csvContent, true, importFile);
      } else {
        if (!importFile.name.toLowerCase().endsWith('.csv')) {
          throw new Error(
            'Para importar sin imágenes debe seleccionar un archivo CSV.'
          );
        }
        const csvContent = await importFile.text();
        await importFromCSV(csvContent, false);
      }
    } catch (err) {
      console.error('Error al procesar archivo:', err);
      setErrorMsg(err.message || 'Error al procesar el archivo.');
    } finally {
      hideLoader();
    }
  };
  // Opciones del menú (Agregando "Modificación Masiva" para admin y tecnico)
  const menuOptions = [
    {
      id: 'bombillos',
      label: 'Bombillos',
      icon: Package,
      tabType: 'inventory',
      category: 'bombillos',
    },
    {
      id: 'fluidos',
      label: 'Fluidos',
      icon: Package,
      tabType: 'inventory',
      category: 'fluidos',
    },
    ...(canMassModify
      ? [
          {
            id: 'mass_modification',
            label: 'Modificación Masiva',
            icon: Edit3,
            tabType: 'mass_modification',
          },
        ]
      : []),
    ...(canManage
      ? [
          {
            id: 'import_export',
            label: 'Importación/Exportación',
            icon: Archive,
            tabType: 'import_export',
          },
        ]
      : []),
  ];
  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Estilos CSS para responsividad y edición masiva */}
      <style>{`@media (max-width: 768px) { .desktop-tabs { display: none !important; } .mobile-dropdown { display: block !important; } .desktop-table { display: none !important; } .mobile-cards { display: block !important; } } @media (min-width: 769px) { .desktop-tabs { display: flex !important; } .mobile-dropdown { display: none !important; } .desktop-table { display: block !important; } .mobile-cards { display: none !important; } } /* Estilos para tarjetas móviles */ .mobile-card { background-color: #ffffff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); padding: 16px; margin-bottom: 12px; border: 1px solid #e5e7eb; } .mobile-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #e5e7eb; } .mobile-card-field { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #f3f4f6; gap: 8px; } .mobile-card-field:last-child { border-bottom: none; } .mobile-card-label { font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; flex-shrink: 0; width: 100px; } .mobile-card-value { font-size: 14px; color: #111827; font-weight: 500; flex: 1; } .mobile-card-value input, .mobile-card-value textarea, .mobile-card-value select { width: 100%; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 13px; box-sizing: border-box; } .mobile-card-actions { display: flex; gap: 8px; margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb; } .mobile-card-actions button { flex: 1; padding: 8px; border-radius: 6px; border: 1px solid; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 12px; font-weight: 600; } .mass-input { width: 100%; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 13px; box-sizing: border-box; background-color: #fff; transition: border-color 0.2s, background-color 0.2s; } .mass-input:focus { outline: none; border-color: #dc2626; box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.1); } .mass-input.modified { background-color: #fef2f2; border-color: #f87171; font-weight: 600; }`}</style>
      {/* Encabezado del Módulo */}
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
            <Package color="#dc2626" size={28} /> Gestión de Inventario
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px' }}>
            Visualice y administre productos en tiempo real.
          </p>
        </div>
        {/* Botón de Registrar Producto restringido a administrador y stock */}
        {canManage && activeMainTab === 'inventory' && (
          <button
            onClick={openNewModal}
            style={{
              backgroundColor: '#000000',
              color: '#ffffff',
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            }}
          >
            <Plus size={18} /> Registrar Producto
          </button>
        )}
      </div>
      {/* Alertas de Feedback */}
      {errorMsg && (
        <div
          style={{
            padding: '12px',
            backgroundColor: '#fee2e2',
            color: '#b91c1c',
            borderRadius: '6px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <AlertCircle size={18} /> {errorMsg}
        </div>
      )}
      {successMsg && (
        <div
          style={{
            padding: '12px',
            backgroundColor: '#d1fae5',
            color: '#065f46',
            borderRadius: '6px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Check size={18} /> {successMsg}
        </div>
      )}
      {/* ========================================== */}
      {/* MENÚ DE NAVEGACIÓN RESPONSIVO                 */}
      {/* ========================================== */}
      {/* Versión Escritorio: Pestañas Horizontales */}
      <div
        className="desktop-tabs"
        style={{
          gap: '8px',
          borderBottom: '2px solid #e5e7eb',
          marginBottom: '24px',
          overflowX: 'auto',
        }}
      >
        {menuOptions.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.tabType === 'mass_modification'
              ? activeMainTab === 'mass_modification'
              : tab.tabType === 'import_export'
              ? activeMainTab === 'import_export'
              : activeMainTab === 'inventory' &&
                activeCategory === tab.category;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabSwitchAttempt(tab.tabType, tab.category)}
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
              {tab.tabType === 'mass_modification' && hasUnsavedChanges && (
                <span
                  style={{
                    backgroundColor: '#dc2626',
                    color: '#fff',
                    borderRadius: '50%',
                    width: '8px',
                    height: '8px',
                    display: 'inline-block',
                  }}
                  title="Cambios sin guardar"
                />
              )}
            </button>
          );
        })}
      </div>
      {/* Versión Móvil: Dropdown Compacto */}
      <div
        className="mobile-dropdown"
        ref={mobileMenuRef}
        style={{ position: 'relative', marginBottom: '24px' }}
      >
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          style={{
            width: '100%',
            padding: '12px 16px',
            backgroundColor: '#ffffff',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '15px',
            fontWeight: '600',
            color: '#111827',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {activeMainTab === 'mass_modification' ? (
              <Edit3 size={18} color="#dc2626" />
            ) : activeMainTab === 'import_export' ? (
              <Archive size={18} color="#dc2626" />
            ) : (
              <Package size={18} color="#dc2626" />
            )}
            {activeMainTab === 'mass_modification'
              ? 'Modificación Masiva'
              : activeMainTab === 'import_export'
              ? 'Importación/Exportación'
              : activeCategory === 'bombillos'
              ? 'Bombillos'
              : 'Fluidos'}
            {hasUnsavedChanges && activeMainTab !== 'mass_modification' && (
              <span style={{ color: '#dc2626', fontSize: '12px' }}>
                (Cambios pendientes)
              </span>
            )}
          </span>
          <ChevronDown
            size={18}
            color="#6b7280"
            style={{
              transform: isMobileMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s',
            }}
          />
        </button>
        {isMobileMenuOpen && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: '4px',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
              zIndex: 50,
              overflow: 'hidden',
            }}
          >
            {menuOptions.map((tab) => {
              const Icon = tab.icon;
              const isActive =
                tab.tabType === 'mass_modification'
                  ? activeMainTab === 'mass_modification'
                  : tab.tabType === 'import_export'
                  ? activeMainTab === 'import_export'
                  : activeMainTab === 'inventory' &&
                    activeCategory === tab.category;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    handleTabSwitchAttempt(tab.tabType, tab.category);
                    setIsMobileMenuOpen(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    border: 'none',
                    backgroundColor: isActive ? '#fef2f2' : 'transparent',
                    color: isActive ? '#dc2626' : '#374151',
                    fontWeight: isActive ? '600' : '500',
                    textAlign: 'left',
                    borderBottom: '1px solid #f3f4f6',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={18} color={isActive ? '#dc2626' : '#9ca3af'} />
                  {tab.label}
                  {tab.tabType === 'mass_modification' && hasUnsavedChanges && (
                    <span
                      style={{
                        fontSize: '11px',
                        backgroundColor: '#dc2626',
                        color: '#fff',
                        padding: '2px 6px',
                        borderRadius: '10px',
                        marginLeft: '4px',
                      }}
                    >
                      Modificado
                    </span>
                  )}
                  {isActive && (
                    <Check size={16} style={{ marginLeft: 'auto' }} />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {/* ========================================== */}
      {/* CONTENIDO DE LA PESTAÑA DE INVENTARIO       */}
      {/* ========================================== */}
      {activeMainTab === 'inventory' && (
        <>
          {/* Barra de Búsqueda */}
          <div style={{ position: 'relative', marginBottom: '20px' }}>
            <Search
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#9ca3af',
              }}
              size={20}
            />
            <input
              type="text"
              placeholder="Buscar por código o descripción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px 10px 40px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                outline: 'none',
                fontSize: '14px',
                backgroundColor: '#ffffff',
              }}
            />
          </div>
          {/* Tabla de Escritorio */}
          <div
            className="desktop-table"
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              overflowX: 'auto',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: '14px',
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    borderBottom: '1px solid #e5e7eb',
                  }}
                >
                  <th style={{ padding: '12px 16px' }}>Foto</th>
                  <th style={{ padding: '12px 16px' }}>Código</th>
                  <th style={{ padding: '12px 16px' }}>Descripción</th>
                  <th style={{ padding: '12px 16px' }}>Categoría</th>
                  <th style={{ padding: '12px 16px' }}>Precio Full</th>
                  {canManage && (
                    <th style={{ padding: '12px 16px' }}>Precio Base</th>
                  )}
                  <th style={{ padding: '12px 16px' }}>Stock Actual</th>
                  {canViewNE && (
                    <th style={{ padding: '12px 16px', textAlign: 'center' }}>
                      N.E.
                    </th>
                  )}
                  {canManage && (
                    <th style={{ padding: '12px 16px', textAlign: 'center' }}>
                      Acciones
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={
                        canManage
                          ? canViewNE
                            ? '9'
                            : '8'
                          : canViewNE
                          ? '8'
                          : '7'
                      }
                      style={{
                        textAlign: 'center',
                        padding: '24px',
                        color: '#6b7280',
                      }}
                    >
                      Cargando inventario...
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={
                        canManage
                          ? canViewNE
                            ? '9'
                            : '8'
                          : canViewNE
                          ? '8'
                          : '7'
                      }
                      style={{
                        textAlign: 'center',
                        padding: '24px',
                        color: '#6b7280',
                      }}
                    >
                      No se encontraron productos registrados en esta categoría.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => (
                    <tr
                      key={p.id}
                      style={{ borderBottom: '1px solid #e5e7eb' }}
                    >
                      <td style={{ padding: '12px 16px' }}>
                        {p.image_url ? (
                          <img
                            src={p.image_url}
                            alt={p.code}
                            style={{
                              width: '40px',
                              height: '40px',
                              objectFit: 'cover',
                              borderRadius: '6px',
                              cursor: 'pointer',
                            }}
                            onClick={() => setSelectedImageModal(p.image_url)}
                          />
                        ) : (
                          <div
                            style={{
                              width: '40px',
                              height: '40px',
                              backgroundColor: '#e5e7eb',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#9ca3af',
                            }}
                          >
                            <ImageIcon size={20} />
                          </div>
                        )}
                      </td>
                      <td
                        style={{
                          padding: '12px 16px',
                          fontWeight: '600',
                          color: '#111827',
                        }}
                      >
                        {p.code}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#374151' }}>
                        {p.description}
                      </td>
                      <td
                        style={{
                          padding: '12px 16px',
                          textTransform: 'capitalize',
                          color: '#4b5563',
                        }}
                      >
                        {p.category}
                      </td>
                      <td
                        style={{
                          padding: '12px 16px',
                          fontWeight: 'bold',
                          color: '#059669',
                        }}
                      >
                        ${Number(p.price_usd).toFixed(2)}
                      </td>
                      {canManage && (
                        <td
                          style={{
                            padding: '12px 16px',
                            fontWeight: '600',
                            color: '#374151',
                          }}
                        >
                          ${Number(p.base_price || 0).toFixed(2)}
                        </td>
                      )}
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            backgroundColor:
                              p.stock_current > 5 ? '#d1fae5' : '#fee2e2',
                            color: p.stock_current > 5 ? '#065f46' : '#b91c1c',
                            fontWeight: '600',
                          }}
                        >
                          {p.stock_current} un.
                        </span>
                      </td>
                      {canViewNE && (
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'center',
                          }}
                        >
                          <button
                            onClick={() => openNeModal(p)}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              backgroundColor: '#eff6ff',
                              color: '#1d4ed8',
                              fontWeight: 'bold',
                              fontSize: '13px',
                            }}
                            title="Ver Notas de Entrega asociadas"
                          >
                            <FileSpreadsheet size={14} />
                            Ver
                          </button>
                        </td>
                      )}
                      {canManage && (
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
                              type="button"
                              onClick={() => openEditModal(p)}
                              title="Editar Producto"
                              style={{
                                padding: '6px',
                                backgroundColor: '#f3f4f6',
                                border: '1px solid #d1d5db',
                                borderRadius: '4px',
                                cursor: 'pointer',
                              }}
                            >
                              <Edit3 size={16} color="#374151" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setAdjustingStockProduct(p)}
                              title="Ajuste de Inventario"
                              style={{
                                padding: '6px',
                                backgroundColor: '#fef3c7',
                                border: '1px solid #f59e0b',
                                borderRadius: '4px',
                                cursor: 'pointer',
                              }}
                            >
                              <Sliders size={16} color="#d97706" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p)}
                              title="Eliminar Producto"
                              style={{
                                padding: '6px',
                                backgroundColor: '#fee2e2',
                                border: '1px solid #ef4444',
                                borderRadius: '4px',
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={16} color="#dc2626" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Tarjetas para Móvil */}
          <div className="mobile-cards">
            {loading ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '24px',
                  color: '#6b7280',
                }}
              >
                Cargando inventario...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '24px',
                  color: '#6b7280',
                }}
              >
                No se encontraron productos registrados en esta categoría.
              </div>
            ) : (
              filteredProducts.map((p) => (
                <div key={p.id} className="mobile-card">
                  <div className="mobile-card-header">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.code}
                        style={{
                          width: '50px',
                          height: '50px',
                          objectFit: 'cover',
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                        onClick={() => setSelectedImageModal(p.image_url)}
                      />
                    ) : (
                      <div
                        style={{
                          width: '50px',
                          height: '50px',
                          backgroundColor: '#e5e7eb',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#9ca3af',
                        }}
                      >
                        <ImageIcon size={24} />
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontWeight: '700',
                          fontSize: '16px',
                          color: '#111827',
                          marginBottom: '4px',
                        }}
                      >
                        {p.code}
                      </div>
                      <div style={{ fontSize: '13px', color: '#6b7280' }}>
                        {p.description}
                      </div>
                    </div>
                  </div>
                  <div className="mobile-card-field">
                    <span className="mobile-card-label">Categoría</span>
                    <span
                      className="mobile-card-value"
                      style={{ textTransform: 'capitalize' }}
                    >
                      {p.category}
                    </span>
                  </div>
                  <div className="mobile-card-field">
                    <span className="mobile-card-label">Precio Full</span>
                    <span
                      className="mobile-card-value"
                      style={{ color: '#059669', fontWeight: '700' }}
                    >
                      ${Number(p.price_usd).toFixed(2)}
                    </span>
                  </div>
                  {canManage && (
                    <div className="mobile-card-field">
                      <span className="mobile-card-label">Precio Base</span>
                      <span
                        className="mobile-card-value"
                        style={{ color: '#374151', fontWeight: '600' }}
                      >
                        ${Number(p.base_price || 0).toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="mobile-card-field">
                    <span className="mobile-card-label">Stock</span>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor:
                          p.stock_current > 5 ? '#d1fae5' : '#fee2e2',
                        color: p.stock_current > 5 ? '#065f46' : '#b91c1c',
                        fontWeight: '600',
                        fontSize: '13px',
                      }}
                    >
                      {p.stock_current} un.
                    </span>
                  </div>
                  {canViewNE && (
                    <div className="mobile-card-field">
                      <span className="mobile-card-label">N.E. Asociadas</span>
                      <button
                        onClick={() => openNeModal(p)}
                        style={{
                          background: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          color: '#1d4ed8',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <FileSpreadsheet size={12} /> Ver Lista
                      </button>
                    </div>
                  )}
                  {canManage && (
                    <div className="mobile-card-actions">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        style={{
                          backgroundColor: '#f3f4f6',
                          borderColor: '#d1d5db',
                          color: '#374151',
                        }}
                      >
                        <Edit3 size={14} /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdjustingStockProduct(p)}
                        style={{
                          backgroundColor: '#fef3c7',
                          borderColor: '#f59e0b',
                          color: '#d97706',
                        }}
                      >
                        <Sliders size={14} /> Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p)}
                        style={{
                          backgroundColor: '#fee2e2',
                          borderColor: '#ef4444',
                          color: '#dc2626',
                        }}
                      >
                        <Trash2 size={14} /> Eliminar
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
      {/* ========================================== */}
      {/* NUEVA PESTAÑA: "MODIFICACIÓN MASIVA"        */}
      {/* ========================================== */}
      {activeMainTab === 'mass_modification' && canMassModify && (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '24px',
            position: 'relative',
            paddingBottom: '90px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <h2
                style={{
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#111827',
                  marginBottom: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Edit3 size={22} color="#dc2626" /> Modificación Masiva de
                Inventario
              </h2>
              <p style={{ color: '#6b7280', fontSize: '14px' }}>
                Modifique cualquier campo directamente en las tablas o tarjetas
                por categoría y guarde todos los cambios a la vez.
              </p>
            </div>
          </div>

          {/* SECCIÓN SUPERIOR: REGISTRO RÁPIDO DE PRODUCTOS */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '20px',
              marginBottom: '32px',
            }}
          >
            <h3
              style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#1e293b',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Plus size={18} color="#dc2626" /> Registro Rápido de Productos
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '13px',
                }}
              >
                <thead>
                  <tr
                    style={{
                      backgroundColor: '#f1f5f9',
                      borderBottom: '1px solid #e2e8f0',
                    }}
                  >
                    <th style={{ padding: '8px', textAlign: 'left' }}>
                      Código *
                    </th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>
                      Descripción *
                    </th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>
                      Categoría
                    </th>
                    <th
                      style={{
                        padding: '8px',
                        textAlign: 'left',
                        width: '100px',
                      }}
                    >
                      Precio Full
                    </th>
                    <th
                      style={{
                        padding: '8px',
                        textAlign: 'left',
                        width: '100px',
                      }}
                    >
                      Precio Base
                    </th>
                    <th
                      style={{
                        padding: '8px',
                        textAlign: 'left',
                        width: '80px',
                      }}
                    >
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {quickRegisterProducts.map((prod, index) => (
                    <tr
                      key={index}
                      style={{ borderBottom: '1px solid #f1f5f9' }}
                    >
                      <td style={{ padding: '6px' }}>
                        <input
                          type="text"
                          className="mass-input"
                          placeholder="Código"
                          value={prod.code}
                          onChange={(e) =>
                            handleQuickRegisterChange(
                              index,
                              'code',
                              e.target.value
                            )
                          }
                          onBlur={() => {
                            // Si es la última fila y tiene código, asegurar que haya otra fila disponible
                            if (
                              index === quickRegisterProducts.length - 1 &&
                              prod.code.trim() !== ''
                            ) {
                              // La lógica de onChange ya maneja la adición, pero onBlur asegura consistencia
                            }
                          }}
                        />
                      </td>
                      <td style={{ padding: '6px' }}>
                        <input
                          type="text"
                          className="mass-input"
                          placeholder="Descripción"
                          value={prod.description}
                          onChange={(e) =>
                            handleQuickRegisterChange(
                              index,
                              'description',
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td style={{ padding: '6px' }}>
                        <select
                          className="mass-input"
                          value={prod.category}
                          onChange={(e) =>
                            handleQuickRegisterChange(
                              index,
                              'category',
                              e.target.value
                            )
                          }
                        >
                          <option value="bombillos">Bombillos</option>
                          <option value="fluidos">Fluidos</option>
                        </select>
                      </td>
                      <td style={{ padding: '6px' }}>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          className="mass-input"
                          placeholder="0.00"
                          value={prod.price_usd}
                          onChange={(e) =>
                            handleQuickRegisterChange(
                              index,
                              'price_usd',
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td style={{ padding: '6px' }}>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          className="mass-input"
                          placeholder="0.00"
                          value={prod.base_price}
                          onChange={(e) =>
                            handleQuickRegisterChange(
                              index,
                              'base_price',
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td style={{ padding: '6px' }}>
                        <input
                          type="number"
                          min="0"
                          className="mass-input"
                          placeholder="0"
                          value={prod.stock_current}
                          onChange={(e) =>
                            handleQuickRegisterChange(
                              index,
                              'stock_current',
                              e.target.value
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                marginTop: '16px',
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <button
                onClick={handleSaveQuickRegister}
                disabled={massSaving}
                style={{
                  backgroundColor: '#059669',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: massSaving ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Save size={16} /> Guardar Lote Actual
              </button>
            </div>
          </div>

          {/* Barra de Búsqueda y Filtros para Modificación Masiva */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
              marginBottom: '24px',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 260px' }}>
              <Search
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#9ca3af',
                }}
                size={20}
              />
              <input
                type="text"
                placeholder="Filtrar productos en modificación masiva..."
                value={massSearch}
                onChange={(e) => setMassSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  outline: 'none',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 14px',
                borderRadius: '8px',
                border: `1px solid ${
                  massOnlyZeroStock ? '#dc2626' : '#d1d5db'
                }`,
                backgroundColor: massOnlyZeroStock ? '#fef2f2' : '#ffffff',
                color: massOnlyZeroStock ? '#dc2626' : '#374151',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              <input
                type="checkbox"
                checked={massOnlyZeroStock}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setMassOnlyZeroStock(checked);
                  if (checked) setMassExcludeZero(false);
                }}
                style={{
                  width: '16px',
                  height: '16px',
                  accentColor: '#dc2626',
                  cursor: 'pointer',
                }}
              />
              Solo stock en 0
            </label>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 12px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                backgroundColor: '#ffffff',
              }}
            >
              <span
                style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151',
                  whiteSpace: 'nowrap',
                }}
              >
                Stock &le;
              </span>
              <input
                type="number"
                min="0"
                placeholder="Ej: 10"
                value={massMaxStock}
                onChange={(e) => {
                  const val = e.target.value;
                  setMassMaxStock(val);
                  if (val === '') setMassExcludeZero(false);
                }}
                style={{
                  width: '80px',
                  padding: '5px 8px',
                  borderRadius: '6px',
                  border: '1px solid #e5e7eb',
                  outline: 'none',
                  fontSize: '14px',
                  textAlign: 'center',
                }}
              />
              {massMaxStock !== '' && (
                <button
                  type="button"
                  onClick={() => {
                    setMassMaxStock('');
                    setMassExcludeZero(false);
                  }}
                  title="Limpiar filtro de stock"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '2px',
                    cursor: 'pointer',
                    color: '#9ca3af',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {massMaxStock !== '' && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: `1px solid ${
                    massExcludeZero ? '#dc2626' : '#d1d5db'
                  }`,
                  backgroundColor: massExcludeZero ? '#fef2f2' : '#ffffff',
                  color: massExcludeZero ? '#dc2626' : '#374151',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={massExcludeZero}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setMassExcludeZero(checked);
                    if (checked) setMassOnlyZeroStock(false);
                  }}
                  style={{
                    width: '16px',
                    height: '16px',
                    accentColor: '#dc2626',
                    cursor: 'pointer',
                  }}
                />
                Excluir los que están en 0
              </label>
            )}
          </div>
          {loading ? (
            <div
              style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}
            >
              Cargando catálogo maestro...
            </div>
          ) : (
            <>
              {/* SECCIÓN 1: BOMBILLOS */}
              <div style={{ marginBottom: '32px' }}>
                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    borderLeft: '4px solid #dc2626',
                    marginBottom: '16px',
                  }}
                >
                  <h3
                    style={{
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: '#1e293b',
                      margin: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <Package size={18} color="#dc2626" /> 1. Bombillos (
                    {bombillosMassProducts.length})
                  </h3>
                </div>
                {/* Tabla de Escritorio - Bombillos */}
                <div
                  className="desktop-table"
                  style={{
                    overflowX: 'auto',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                >
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      textAlign: 'left',
                      fontSize: '13px',
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          backgroundColor: '#f1f5f9',
                          color: '#334155',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        <th
                          style={{
                            padding: '10px 12px',
                            textAlign: 'center',
                            width: '50px',
                          }}
                        >
                          Eliminar
                        </th>
                        <th style={{ padding: '10px 12px' }}>Código</th>
                        <th style={{ padding: '10px 12px' }}>Descripción</th>
                        <th style={{ padding: '10px 12px' }}>Categoría</th>
                        <th style={{ padding: '10px 12px' }}>
                          Precio Full ($)
                        </th>
                        <th style={{ padding: '10px 12px' }}>
                          Precio Base ($)
                        </th>
                        <th style={{ padding: '10px 12px' }}>Stock Actual</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bombillosMassProducts.length === 0 ? (
                        <tr>
                          <td
                            colSpan="7"
                            style={{
                              textAlign: 'center',
                              padding: '16px',
                              color: '#6b7280',
                            }}
                          >
                            No hay bombillos registrados.
                          </td>
                        </tr>
                      ) : (
                        bombillosMassProducts.map((p) => {
                          const changes = massChanges[p.id] || {};
                          const isMarkedForDeletion = massDeleteIds.has(p.id);
                          const currentCode =
                            changes.code !== undefined ? changes.code : p.code;
                          const currentDesc =
                            changes.description !== undefined
                              ? changes.description
                              : p.description;
                          const currentCat =
                            changes.category !== undefined
                              ? changes.category
                              : p.category;
                          const currentPrice =
                            changes.price_usd !== undefined
                              ? changes.price_usd
                              : p.price_usd;
                          const currentBasePrice =
                            changes.base_price !== undefined
                              ? changes.base_price
                              : p.base_price ?? '';
                          const currentStock =
                            changes.stock_current !== undefined
                              ? changes.stock_current
                              : p.stock_current;
                          return (
                            <tr
                              key={p.id}
                              style={{
                                borderBottom: '1px solid #f1f5f9',
                                backgroundColor: isMarkedForDeletion
                                  ? '#fee2e2'
                                  : 'transparent',
                              }}
                            >
                              <td
                                style={{
                                  padding: '8px 12px',
                                  textAlign: 'center',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isMarkedForDeletion}
                                  onChange={() => toggleMassDelete(p.id)}
                                  style={{
                                    cursor: 'pointer',
                                    width: '16px',
                                    height: '16px',
                                  }}
                                />
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                <input
                                  type="text"
                                  className={`mass-input ${
                                    changes.code !== undefined ? 'modified' : ''
                                  }`}
                                  value={currentCode}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'code',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                <input
                                  type="text"
                                  className={`mass-input ${
                                    changes.description !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentDesc}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'description',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                <select
                                  className={`mass-input ${
                                    changes.category !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentCat}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'category',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                >
                                  <option value="bombillos">Bombillos</option>
                                  <option value="fluidos">Fluidos</option>
                                </select>
                              </td>
                              <td
                                style={{ padding: '8px 12px', width: '120px' }}
                              >
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  className={`mass-input ${
                                    changes.price_usd !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentPrice}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'price_usd',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                              <td
                                style={{ padding: '8px 12px', width: '120px' }}
                              >
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  className={`mass-input ${
                                    changes.base_price !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentBasePrice}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'base_price',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                              <td
                                style={{ padding: '8px 12px', width: '100px' }}
                              >
                                <input
                                  type="number"
                                  min="0"
                                  className={`mass-input ${
                                    changes.stock_current !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentStock}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'stock_current',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                {/* Tarjetas Móvil - Bombillos */}
                <div className="mobile-cards">
                  {bombillosMassProducts.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '16px',
                        color: '#6b7280',
                      }}
                    >
                      No hay bombillos registrados.
                    </div>
                  ) : (
                    bombillosMassProducts.map((p) => {
                      const changes = massChanges[p.id] || {};
                      const isMarkedForDeletion = massDeleteIds.has(p.id);
                      const currentCode =
                        changes.code !== undefined ? changes.code : p.code;
                      const currentDesc =
                        changes.description !== undefined
                          ? changes.description
                          : p.description;
                      const currentCat =
                        changes.category !== undefined
                          ? changes.category
                          : p.category;
                      const currentPrice =
                        changes.price_usd !== undefined
                          ? changes.price_usd
                          : p.price_usd;
                      const currentBasePrice =
                        changes.base_price !== undefined
                          ? changes.base_price
                          : p.base_price ?? '';
                      const currentStock =
                        changes.stock_current !== undefined
                          ? changes.stock_current
                          : p.stock_current;
                      return (
                        <div
                          key={p.id}
                          className="mobile-card"
                          style={{
                            backgroundColor: isMarkedForDeletion
                              ? '#fee2e2'
                              : '#ffffff',
                          }}
                        >
                          <div
                            className="mobile-card-field"
                            style={{
                              justifyContent: 'flex-start',
                              gap: '12px',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isMarkedForDeletion}
                              onChange={() => toggleMassDelete(p.id)}
                              style={{
                                cursor: 'pointer',
                                width: '18px',
                                height: '18px',
                              }}
                            />
                            <span
                              className="mobile-card-label"
                              style={{ width: 'auto' }}
                            >
                              Marcar para Eliminar
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">Código</span>
                            <span className="mobile-card-value">
                              <input
                                type="text"
                                className={
                                  changes.code !== undefined ? 'modified' : ''
                                }
                                value={currentCode}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'code',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">
                              Descripción
                            </span>
                            <span className="mobile-card-value">
                              <textarea
                                rows={2}
                                className={
                                  changes.description !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentDesc}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'description',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">Categoría</span>
                            <span className="mobile-card-value">
                              <select
                                className={
                                  changes.category !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentCat}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'category',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              >
                                <option value="bombillos">Bombillos</option>
                                <option value="fluidos">Fluidos</option>
                              </select>
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">
                              Precio Full ($)
                            </span>
                            <span className="mobile-card-value">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                className={
                                  changes.price_usd !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentPrice}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'price_usd',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">
                              Precio Base ($)
                            </span>
                            <span className="mobile-card-value">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                className={
                                  changes.base_price !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentBasePrice}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'base_price',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">
                              Stock Actual
                            </span>
                            <span className="mobile-card-value">
                              <input
                                type="number"
                                min="0"
                                className={
                                  changes.stock_current !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentStock}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'stock_current',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
              {/* SECCIÓN 2: FLUIDOS */}
              <div style={{ marginBottom: '24px' }}>
                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    borderLeft: '4px solid #059669',
                    marginBottom: '16px',
                  }}
                >
                  <h3
                    style={{
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: '#1e293b',
                      margin: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <Package size={18} color="#059669" /> 2. Fluidos (
                    {fluidosMassProducts.length})
                  </h3>
                </div>
                {/* Tabla de Escritorio - Fluidos */}
                <div
                  className="desktop-table"
                  style={{
                    overflowX: 'auto',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                >
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      textAlign: 'left',
                      fontSize: '13px',
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          backgroundColor: '#f1f5f9',
                          color: '#334155',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        <th
                          style={{
                            padding: '10px 12px',
                            textAlign: 'center',
                            width: '50px',
                          }}
                        >
                          Eliminar
                        </th>
                        <th style={{ padding: '10px 12px' }}>Código</th>
                        <th style={{ padding: '10px 12px' }}>Descripción</th>
                        <th style={{ padding: '10px 12px' }}>Categoría</th>
                        <th style={{ padding: '10px 12px' }}>
                          Precio Full ($)
                        </th>
                        <th style={{ padding: '10px 12px' }}>
                          Precio Base ($)
                        </th>
                        <th style={{ padding: '10px 12px' }}>Stock Actual</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fluidosMassProducts.length === 0 ? (
                        <tr>
                          <td
                            colSpan="7"
                            style={{
                              textAlign: 'center',
                              padding: '16px',
                              color: '#6b7280',
                            }}
                          >
                            No hay fluidos registrados.
                          </td>
                        </tr>
                      ) : (
                        fluidosMassProducts.map((p) => {
                          const changes = massChanges[p.id] || {};
                          const isMarkedForDeletion = massDeleteIds.has(p.id);
                          const currentCode =
                            changes.code !== undefined ? changes.code : p.code;
                          const currentDesc =
                            changes.description !== undefined
                              ? changes.description
                              : p.description;
                          const currentCat =
                            changes.category !== undefined
                              ? changes.category
                              : p.category;
                          const currentPrice =
                            changes.price_usd !== undefined
                              ? changes.price_usd
                              : p.price_usd;
                          const currentBasePrice =
                            changes.base_price !== undefined
                              ? changes.base_price
                              : p.base_price ?? '';
                          const currentStock =
                            changes.stock_current !== undefined
                              ? changes.stock_current
                              : p.stock_current;
                          return (
                            <tr
                              key={p.id}
                              style={{
                                borderBottom: '1px solid #f1f5f9',
                                backgroundColor: isMarkedForDeletion
                                  ? '#fee2e2'
                                  : 'transparent',
                              }}
                            >
                              <td
                                style={{
                                  padding: '8px 12px',
                                  textAlign: 'center',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isMarkedForDeletion}
                                  onChange={() => toggleMassDelete(p.id)}
                                  style={{
                                    cursor: 'pointer',
                                    width: '16px',
                                    height: '16px',
                                  }}
                                />
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                <input
                                  type="text"
                                  className={`mass-input ${
                                    changes.code !== undefined ? 'modified' : ''
                                  }`}
                                  value={currentCode}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'code',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                <input
                                  type="text"
                                  className={`mass-input ${
                                    changes.description !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentDesc}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'description',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                <select
                                  className={`mass-input ${
                                    changes.category !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentCat}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'category',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                >
                                  <option value="bombillos">Bombillos</option>
                                  <option value="fluidos">Fluidos</option>
                                </select>
                              </td>
                              <td
                                style={{ padding: '8px 12px', width: '120px' }}
                              >
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  className={`mass-input ${
                                    changes.price_usd !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentPrice}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'price_usd',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                              <td
                                style={{ padding: '8px 12px', width: '120px' }}
                              >
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  className={`mass-input ${
                                    changes.base_price !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentBasePrice}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'base_price',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                              <td
                                style={{ padding: '8px 12px', width: '100px' }}
                              >
                                <input
                                  type="number"
                                  min="0"
                                  className={`mass-input ${
                                    changes.stock_current !== undefined
                                      ? 'modified'
                                      : ''
                                  }`}
                                  value={currentStock}
                                  onChange={(e) =>
                                    handleMassFieldChange(
                                      p.id,
                                      'stock_current',
                                      e.target.value
                                    )
                                  }
                                  disabled={isMarkedForDeletion}
                                />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                {/* Tarjetas Móvil - Fluidos */}
                <div className="mobile-cards">
                  {fluidosMassProducts.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '16px',
                        color: '#6b7280',
                      }}
                    >
                      No hay fluidos registrados.
                    </div>
                  ) : (
                    fluidosMassProducts.map((p) => {
                      const changes = massChanges[p.id] || {};
                      const isMarkedForDeletion = massDeleteIds.has(p.id);
                      const currentCode =
                        changes.code !== undefined ? changes.code : p.code;
                      const currentDesc =
                        changes.description !== undefined
                          ? changes.description
                          : p.description;
                      const currentCat =
                        changes.category !== undefined
                          ? changes.category
                          : p.category;
                      const currentPrice =
                        changes.price_usd !== undefined
                          ? changes.price_usd
                          : p.price_usd;
                      const currentBasePrice =
                        changes.base_price !== undefined
                          ? changes.base_price
                          : p.base_price ?? '';
                      const currentStock =
                        changes.stock_current !== undefined
                          ? changes.stock_current
                          : p.stock_current;
                      return (
                        <div
                          key={p.id}
                          className="mobile-card"
                          style={{
                            backgroundColor: isMarkedForDeletion
                              ? '#fee2e2'
                              : '#ffffff',
                          }}
                        >
                          <div
                            className="mobile-card-field"
                            style={{
                              justifyContent: 'flex-start',
                              gap: '12px',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isMarkedForDeletion}
                              onChange={() => toggleMassDelete(p.id)}
                              style={{
                                cursor: 'pointer',
                                width: '18px',
                                height: '18px',
                              }}
                            />
                            <span
                              className="mobile-card-label"
                              style={{ width: 'auto' }}
                            >
                              Marcar para Eliminar
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">Código</span>
                            <span className="mobile-card-value">
                              <input
                                type="text"
                                className={
                                  changes.code !== undefined ? 'modified' : ''
                                }
                                value={currentCode}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'code',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">
                              Descripción
                            </span>
                            <span className="mobile-card-value">
                              <textarea
                                rows={2}
                                className={
                                  changes.description !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentDesc}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'description',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">Categoría</span>
                            <span className="mobile-card-value">
                              <select
                                className={
                                  changes.category !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentCat}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'category',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              >
                                <option value="bombillos">Bombillos</option>
                                <option value="fluidos">Fluidos</option>
                              </select>
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">
                              Precio Full ($)
                            </span>
                            <span className="mobile-card-value">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                className={
                                  changes.price_usd !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentPrice}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'price_usd',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">
                              Precio Base ($)
                            </span>
                            <span className="mobile-card-value">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                className={
                                  changes.base_price !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentBasePrice}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'base_price',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                          <div className="mobile-card-field">
                            <span className="mobile-card-label">
                              Stock Actual
                            </span>
                            <span className="mobile-card-value">
                              <input
                                type="number"
                                min="0"
                                className={
                                  changes.stock_current !== undefined
                                    ? 'modified'
                                    : ''
                                }
                                value={currentStock}
                                onChange={(e) =>
                                  handleMassFieldChange(
                                    p.id,
                                    'stock_current',
                                    e.target.value
                                  )
                                }
                                disabled={isMarkedForDeletion}
                              />
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
          {/* Botón Flotante / Prominente de Guardado Masivo con Contador */}
          <div
            style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#111827',
              padding: '12px 20px',
              borderRadius: '30px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
            }}
          >
            <span
              style={{ color: '#ffffff', fontSize: '13px', fontWeight: '600' }}
            >
              {Object.keys(massChanges).length} editados | {massDeleteIds.size}{' '}
              para eliminar
            </span>
            <button
              onClick={handleSaveAllMassChanges}
              disabled={
                (!hasUnsavedChanges && massDeleteIds.size === 0) || massSaving
              }
              style={{
                backgroundColor:
                  hasUnsavedChanges || massDeleteIds.size > 0
                    ? '#dc2626'
                    : '#4b5563',
                color: '#ffffff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '20px',
                fontWeight: 'bold',
                fontSize: '14px',
                cursor:
                  (hasUnsavedChanges || massDeleteIds.size > 0) && !massSaving
                    ? 'pointer'
                    : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'background-color 0.2s',
              }}
            >
              <Save size={18} />
              {massSaving ? 'Guardando...' : `Guardar Cambios`}
            </button>
          </div>
        </div>
      )}
      {/* ========================================== */}
      {/* CONTENIDO DE IMPORTACIÓN/EXPORTACIÓN        */}
      {/* ========================================== */}
      {activeMainTab === 'import_export' && canManage && (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '24px',
          }}
        >
          <div style={{ marginBottom: '24px' }}>
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 'bold',
                color: '#111827',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Archive size={24} color="#dc2626" /> Importación y Exportación de
              Inventario
            </h2>
            <p style={{ color: '#6b7280', fontSize: '14px' }}>
              Gestione la importación y exportación de datos del inventario con
              o sin imágenes.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '20px',
              marginBottom: '24px',
              width: '100%',
            }}
          >
            {/* Tarjeta de Exportación */}
            <div
              style={{
                backgroundColor: '#f0fdf4',
                border: '2px solid #bbf7d0',
                borderRadius: '12px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#166534',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Download size={20} /> Exportar Inventario
                </h3>
                <p
                  style={{
                    color: '#15803d',
                    fontSize: '14px',
                    marginBottom: '16px',
                  }}
                >
                  Descargue todos los datos del inventario en formato CSV o ZIP
                  con imágenes.
                </p>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <button
                  onClick={() => setShowExportModal(true)}
                  style={{
                    padding: '12px 20px',
                    backgroundColor: '#059669',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'all 0.2s',
                  }}
                >
                  <Download size={18} /> Exportar Datos
                </button>
              </div>
            </div>
            {/* Tarjeta de Importación */}
            <div
              style={{
                backgroundColor: '#eff6ff',
                border: '2px solid #bfdbfe',
                borderRadius: '12px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#1e40af',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Upload size={20} /> Importar Inventario
                </h3>
                <p
                  style={{
                    color: '#1d4ed8',
                    fontSize: '14px',
                    marginBottom: '16px',
                  }}
                >
                  Cargue datos del inventario desde un archivo CSV o ZIP con
                  imágenes.
                </p>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <button
                  onClick={() => setShowImportModal(true)}
                  style={{
                    padding: '12px 20px',
                    backgroundColor: '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'all 0.2s',
                  }}
                >
                  <Upload size={18} /> Importar Datos
                </button>
              </div>
            </div>
          </div>
          <div
            style={{
              padding: '16px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
            }}
          >
            <h4
              style={{
                fontSize: '14px',
                fontWeight: 'bold',
                color: '#374151',
                marginBottom: '12px',
              }}
            >
              Información Importante:
            </h4>
            <ul
              style={{
                color: '#6b7280',
                fontSize: '13px',
                lineHeight: '1.6',
                paddingLeft: '20px',
                margin: 0,
              }}
            >
              <li>
                Al exportar sin imágenes, se genera un archivo CSV con todos los
                datos del inventario.
              </li>
              <li>
                Al exportar con imágenes, se genera un archivo ZIP que contiene
                el CSV y todas las imágenes.
              </li>
              <li>
                Al importar sin imágenes, se actualizan o crean productos desde
                un archivo CSV.
              </li>
              <li>
                Al importar con imágenes, se procesa un archivo ZIP que contiene
                el CSV y las imágenes asociadas.
              </li>
              <li>
                Los productos existentes se actualizan según su código único.
              </li>
              <li>Los productos nuevos se crean automáticamente.</li>
            </ul>
          </div>
        </div>
      )}
      {/* ========================================== */}
      {/* MODALES (Exportación, Importación, etc.)    */}
      {/* ========================================== */}
      {/* Modal de Notas de Entrega Asociadas */}
      {neModalProduct && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '16px',
            boxSizing: 'border-box',
          }}
          onClick={() => setNeModalProduct(null)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '500px',
              maxHeight: '80vh',
              display: 'flex',
              flexDirection: 'column',
              padding: '24px',
              boxShadow:
                '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                borderBottom: '1px solid #e5e7eb',
                paddingBottom: '12px',
                flexShrink: 0,
              }}
            >
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#111827',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  margin: 0,
                }}
              >
                <FileSpreadsheet size={20} color="#1d4ed8" />
                N.E. Asociadas a: {neModalProduct.code}
              </h2>
              <button
                onClick={() => setNeModalProduct(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={20} color="#6b7280" />
              </button>
            </div>
            {neLoading ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '20px',
                  color: '#6b7280',
                }}
              >
                Cargando notas de entrega...
              </div>
            ) : neList.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '20px',
                  color: '#6b7280',
                  fontStyle: 'italic',
                }}
              >
                Este producto no está asignado a ninguna Nota de Entrega.
              </div>
            ) : (
              <div
                style={{
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  paddingRight: '4px',
                  flexGrow: 1,
                }}
              >
                {neList.map((ne, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '10px 12px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span
                      style={{
                        fontWeight: '600',
                        color: '#334155',
                        fontSize: '14px',
                      }}
                    >
                      N.E. #{ne.transaction_number}
                    </span>
                    <FileText size={16} color="#94a3b8" />
                  </div>
                ))}
              </div>
            )}
            <div
              style={{
                marginTop: '20px',
                display: 'flex',
                justifyContent: 'flex-end',
                borderTop: '1px solid #e5e7eb',
                paddingTop: '12px',
                flexShrink: 0,
              }}
            >
              <button
                onClick={() => setNeModalProduct(null)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal de Exportación */}
      {showExportModal && canManage && (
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
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#111827',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Download size={20} color="#059669" /> Exportar Inventario
              </h2>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={20} color="#6b7280" />
              </button>
            </div>
            <p
              style={{
                fontSize: '14px',
                color: '#374151',
                marginBottom: '20px',
                textAlign: 'center',
                fontWeight: '600',
              }}
            >
              ¿Desea exportar con imágenes o sin imágenes?
            </p>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <button
                onClick={() => exportToCSV(false)}
                disabled={exportProcessing}
                style={{
                  padding: '14px 20px',
                  backgroundColor: '#f0fdf4',
                  color: '#166534',
                  border: '2px solid #bbf7d0',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: exportProcessing ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  transition: 'all 0.2s',
                }}
              >
                <FileText size={18} />{' '}
                {exportProcessing ? 'Procesando...' : 'Sin Imágenes (CSV)'}
              </button>
              <button
                onClick={() => exportToCSV(true)}
                disabled={exportProcessing}
                style={{
                  padding: '14px 20px',
                  backgroundColor: '#eff6ff',
                  color: '#1e40af',
                  border: '2px solid #bfdbfe',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: exportProcessing ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  transition: 'all 0.2s',
                }}
              >
                <Archive size={18} />{' '}
                {exportProcessing ? 'Procesando...' : 'Con Imágenes (ZIP)'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal de Importación */}
      {showImportModal && canManage && (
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
              maxWidth: '500px',
              padding: '24px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#111827',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Upload size={20} color="#2563eb" /> Importar Inventario
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowImportModal(false);
                  setImportFile(null);
                  setImportWithImages(false);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={20} color="#6b7280" />
              </button>
            </div>
            <p
              style={{
                fontSize: '14px',
                color: '#374151',
                marginBottom: '20px',
                textAlign: 'center',
                fontWeight: '600',
              }}
            >
              ¿Desea importar con imágenes o sin imágenes?
            </p>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '20px',
              }}
            >
              <button
                onClick={() => {
                  setImportWithImages(false);
                  document.getElementById('import-file-input').click();
                }}
                disabled={importProcessing}
                style={{
                  padding: '14px 20px',
                  backgroundColor:
                    importWithImages === false && importFile
                      ? '#f0fdf4'
                      : '#f9fafb',
                  color:
                    importWithImages === false && importFile
                      ? '#166534'
                      : '#374151',
                  border:
                    importWithImages === false && importFile
                      ? '2px solid #bbf7d0'
                      : '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: importProcessing ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  transition: 'all 0.2s',
                }}
              >
                <FileText size={18} /> Sin Imágenes (CSV)
              </button>
              <button
                onClick={() => {
                  setImportWithImages(true);
                  document.getElementById('import-file-input').click();
                }}
                disabled={importProcessing}
                style={{
                  padding: '14px 20px',
                  backgroundColor:
                    importWithImages === true && importFile
                      ? '#eff6ff'
                      : '#1e40af',
                  color:
                    importWithImages === true && importFile
                      ? '#1e40af'
                      : '#374151',
                  border:
                    importWithImages === true && importFile
                      ? '2px solid #bfdbfe'
                      : '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: importProcessing ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  transition: 'all 0.2s',
                }}
              >
                <Archive size={18} /> Con Imágenes (ZIP)
              </button>
            </div>
            <input
              type="file"
              id="import-file-input"
              accept={importWithImages ? '.zip' : '.csv'}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setImportFile(e.target.files[0]);
                }
              }}
              style={{ display: 'none' }}
            />
            {importFile && (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '6px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Check size={16} color="#059669" />
                <span
                  style={{
                    fontSize: '13px',
                    color: '#166534',
                    fontWeight: '600',
                  }}
                >
                  Archivo seleccionado: {importFile.name}
                </span>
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
                type="button"
                onClick={() => {
                  setShowImportModal(false);
                  setImportFile(null);
                  setImportWithImages(false);
                }}
                style={{
                  padding: '10px 16px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleImportFile}
                disabled={importProcessing || !importFile}
                style={{
                  padding: '10px 20px',
                  backgroundColor:
                    importProcessing || !importFile ? '#9ca3af' : '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '600',
                  cursor:
                    importProcessing || !importFile ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                {importProcessing ? 'Procesando...' : 'Importar'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal de Registro / Edición */}
      {showAddModal && canManage && (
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
              maxWidth: '500px',
              padding: '24px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#111827',
                }}
              >
                {editingProduct
                  ? 'Editar Producto'
                  : 'Registrar Nuevo Producto'}
              </h2>
              <button
                type="button"
                onClick={closeModals}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={20} color="#6b7280" />
              </button>
            </div>
            <form
              onSubmit={handleSaveProduct}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: '600',
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  Categoría
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    backgroundColor: '#fff',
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
                    fontSize: '13px',
                    fontWeight: '600',
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  Código Único
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. BOM-001"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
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
                    fontSize: '13px',
                    fontWeight: '600',
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  Descripción y Especificaciones
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Nombre y detalles del producto..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: '600',
                      marginBottom: '6px',
                      color: '#374151',
                    }}
                  >
                    Precio Full ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="0.00"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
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
                      fontSize: '13px',
                      fontWeight: '600',
                      marginBottom: '6px',
                      color: '#374151',
                    }}
                  >
                    Precio Base ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formBasePrice}
                    onChange={(e) => setFormBasePrice(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
              {!editingProduct && (
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: '600',
                      marginBottom: '6px',
                      color: '#374151',
                    }}
                  >
                    Stock Inicial
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="0"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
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
                    fontSize: '13px',
                    fontWeight: '600',
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  Foto del Producto (Única)
                </label>
                {!imagePreview ? (
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '10px',
                      padding: '12px 16px',
                      backgroundColor: '#f8fafc',
                      color: '#111827',
                      border: '2px dashed #d1d5db',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '14px',
                    }}
                  >
                    <Upload size={18} color="#dc2626" />
                    <span>Seleccionar Imagen...</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const file = e.target.files[0];
                          setFormImageFile(file);
                          setImagePreview(URL.createObjectURL(file));
                          e.target.value = null;
                        }
                      }}
                    />
                  </label>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '8px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      backgroundColor: '#f9fafb',
                    }}
                  >
                    <img
                      src={imagePreview}
                      alt="Vista previa"
                      style={{
                        width: '60px',
                        height: '60px',
                        objectFit: 'cover',
                        borderRadius: '6px',
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        fontSize: '13px',
                        color: '#374151',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {formImageFile
                        ? formImageFile.name
                        : 'Imagen actual del producto'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormImageFile(null);
                        setImagePreview('');
                        if (editingProduct) {
                          setEditingProduct({
                            ...editingProduct,
                            image_url: null,
                          });
                        }
                      }}
                      style={{
                        background: '#fee2e2',
                        border: 'none',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: '#b91c1c',
                      }}
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '12px',
                  marginTop: '10px',
                }}
              >
                <button
                  type="button"
                  onClick={closeModals}
                  style={{
                    padding: '10px 16px',
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#dc2626',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal de Ajuste de Stock */}
      {adjustingStockProduct && canManage && (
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
              maxWidth: '400px',
              padding: '24px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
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
              <h2
                style={{
                  fontSize: '16px',
                  fontWeight: 'bold',
                  color: '#111827',
                }}
              >
                Ajuste de Inventario
              </h2>
              <button
                type="button"
                onClick={closeModals}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={20} color="#6b7280" />
              </button>
            </div>
            <p
              style={{
                fontSize: '13px',
                color: '#6b7280',
                marginBottom: '16px',
              }}
            >
              Producto: <strong>{adjustingStockProduct.description}</strong>
              <br />
              Stock Actual:{' '}
              <span style={{ color: '#059669', fontWeight: 'bold' }}>
                {adjustingStockProduct.stock_current} unidades
              </span>
            </p>
            <form
              onSubmit={handleQuickStockAdjustment}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: '600',
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  Tipo de Ajuste
                </label>
                <select
                  value={stockAdjustmentType}
                  onChange={(e) => setStockAdjustmentType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                  }}
                >
                  <option value="add">Incrementar Stock (+)</option>
                  <option value="subtract">Decrementar Stock (-)</option>
                  <option value="set">Establecer Cantidad Exacta</option>
                </select>
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: '600',
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  Cantidad
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="Ingrese cantidad"
                  value={stockAdjustmentValue}
                  onChange={(e) => setStockAdjustmentValue(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    boxSizing: 'border-box',
                  }}
                />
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
                  onClick={closeModals}
                  style={{
                    padding: '8px 14px',
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#f59e0b',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Aplicar Ajuste
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal para Ampliar Imagen */}
      {selectedImageModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            padding: '16px',
          }}
          onClick={() => setSelectedImageModal(null)}
        >
          <div
            style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%' }}
          >
            <button
              type="button"
              onClick={() => setSelectedImageModal(null)}
              style={{
                position: 'absolute',
                top: '-40px',
                right: '0',
                background: 'none',
                border: 'none',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              <X size={28} />
            </button>
            <img
              src={selectedImageModal}
              alt="Ampliada"
              style={{
                maxWidth: '100%',
                maxHeight: '80vh',
                borderRadius: '8px',
                objectFit: 'contain',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
